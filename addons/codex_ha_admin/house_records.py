"""Source-bound House record projection and two approved maintenance adapters.

Called only over the existing authenticated admin socket. No arbitrary entity,
service, URL, path, financial action or notification can be supplied by a record.
"""
from datetime import date, datetime, timedelta, timezone
import hashlib
import json
from pathlib import Path
import re
import time

ADAPTERS = {
    'piano_tuning': ('input_datetime.piano_last_tuned', 'sensor.piano_next_tuning_due', 'piano-tuning'),
    'dryer_vent_cleaning': ('input_datetime.dryer_vent_last_cleaned', 'sensor.dryer_vent_next_cleaning_due', 'dryer-vent-cleaning'),
}


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def validate(value):
    allowed = {'id', 'revision', 'kind', 'title', 'summary', 'facts', 'timeline',
               'service_date', 'next_due', 'source_sha256', 'source_label', 'record_state'}
    if not isinstance(value, dict) or set(value) - allowed:
        raise ValueError('Unsupported record fields')
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,79}', value.get('id', '')):
        raise ValueError('Invalid record ID')
    for name in ('revision', 'source_sha256'):
        if not re.fullmatch(r'[a-f0-9]{64}', value.get(name, '')):
            raise ValueError('A source and canonical revision hash are required')
    if value.get('kind') not in {*ADAPTERS, 'record'}:
        raise ValueError('Unsupported reminder adapter')
    if value.get('record_state', 'recorded') not in {'recorded', 'waiting'}:
        raise ValueError('Invalid record status')
    for name, limit in [('title', 100), ('summary', 600), ('source_label', 160)]:
        if not isinstance(value.get(name), str) or not 1 <= len(value[name]) <= limit:
            raise ValueError('Invalid ' + name)
    for name in ('facts', 'timeline'):
        lines = value.get(name, [])
        if not isinstance(lines, list) or len(lines) > 12 or any(not isinstance(x, str) or len(x) > 500 for x in lines):
            raise ValueError('Invalid ' + name)
    if value['kind'] in ADAPTERS:
        service = date.fromisoformat(value.get('service_date', ''))
        # Existing HA reminders use 365 days. Do not silently change that policy.
        if value.get('next_due') != (service + timedelta(days=365)).isoformat():
            raise ValueError('Canonical next date disagrees with the approved reminder cadence')
        if service > datetime.now(timezone.utc).date():
            raise ValueError('A future appointment is not a completed service')
    elif 'service_date' in value or 'next_due' in value:
        raise ValueError('Unmapped records cannot request reminder changes')
    if len(json.dumps(value).encode()) > 10000:
        raise ValueError('Record too large')
    return dict(value)


class Records:
    def __init__(self, directory, api, write, sleep=time.sleep):
        self.directory = Path(directory)
        self.api, self.write, self.sleep = api, write, sleep

    def read(self):
        p = self.directory / 'records.json'
        return json.loads(p.read_text()) if p.exists() else {'schema': 1, 'records': {}}

    def save(self, state):
        self.directory.mkdir(parents=True, exist_ok=True)
        self.write(self.directory / 'records.json', json.dumps(state, sort_keys=True).encode(), 0o600)

    def entity(self, entity):
        return self.api('core/api/states/' + entity).get('state')

    def publish(self, state):
        records = list(state['records'].values())
        self.api('core/api/events/house_records_updated', 'POST', {'records': records, 'checked_at': stamp()})
        for _ in range(6):
            observed = self.api('core/api/states/sensor.house_records').get('attributes', {}).get('records')
            if observed == records:
                return True
            self.sleep(.5)
        return False

    def sync(self, value):
        value = validate(value)
        state = self.read()
        existing = state['records'].get(value['id'])
        fingerprint = hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()
        if existing and existing['revision'] == value['revision'] and existing['payload_hash'] != fingerprint:
            raise ValueError('The same canonical revision cannot describe different facts')
        if not existing and len(state['records']) >= 40:
            raise ValueError('Record capacity reached; review the projection before adding more')
        record = dict(value, payload_hash=fingerprint, sync_state='pending', checked_at=stamp())
        if value['kind'] in ADAPTERS:
            helper, due, notice = ADAPTERS[value['kind']]
            record.update(helper_entity=helper, helper_value=value['service_date'], due_entity=due, notice_id=notice)
        revision_path = self.directory / 'revisions' / value['id'] / (value['revision'] + '.json')
        if revision_path.exists():
            if json.loads(revision_path.read_text()) != value:
                raise ValueError('Revision conflicts with preserved source intent')
        else:
            self.write(revision_path, json.dumps(value, sort_keys=True).encode(), 0o600)
        if (existing and existing.get('service_date') and value.get('service_date')
                and existing['service_date'] > value['service_date']):
            existing.update(sync_state='needs_review', outcome='An older service record arrived; the newer record and reminder date are preserved')
            self.save(state)
            return {'record': existing, 'dashboard_verified': self.publish(state), 'delivery_state':'pending'}
        state['records'][value['id']] = record
        # Save intent before any HA write, including when the last attempt was uncertain.
        self.save(state)
        try:
            if value['kind'] == 'record':
                record.update(sync_state=value.get('record_state', 'recorded'), outcome='No reminder change requested')
            else:
                current = self.entity(helper)
                try:
                    observed_date = date.fromisoformat(current)
                except (ValueError, TypeError):
                    record.update(sync_state='needs_review', outcome='Reminder date unavailable; no change made')
                else:
                    if observed_date > date.fromisoformat(value['service_date']):
                        record.update(sync_state='needs_review', outcome='The reminder has a newer service date; no change made')
                    else:
                        changed = current != value['service_date']
                        if changed:
                            self.api('core/api/services/input_datetime/set_datetime', 'POST', {'entity_id': helper, 'date': value['service_date']})
                        for _ in range(8):
                            if self.entity(helper) == value['service_date'] and self.entity(due) == value['next_due']:
                                record.update(sync_state='verified', verified_at=stamp(), outcome='Updated and checked' if changed else 'Already correct; checked without changing the date')
                                break
                            self.sleep(.5)
                        else:
                            record['outcome'] = 'Record saved; reminder readback did not match yet'
            self.save(state)
            published = self.publish(state)
            return {'record': record, 'dashboard_verified': published, 'delivery_state': 'verified' if published else 'pending'}
        except Exception:
            # Keep the exact pending revision. A replay reconciles readback before writing.
            record.update(sync_state='pending', outcome='Record saved; Home Assistant check needs retry')
            record.pop('verified_at', None)
            self.save(state)
            try:
                self.publish(state)
            except Exception:
                pass
            return {'record': record, 'dashboard_verified': False, 'delivery_state': 'pending'}

    def status(self):
        state = self.read()
        for record in state['records'].values():
            if record.get('sync_state') == 'verified':
                try:
                    if self.entity(record['helper_entity']) != record['helper_value'] or self.entity(record['due_entity']) != record['next_due']:
                        record.update(sync_state='needs_review', outcome='Live reminder differs from the filed record')
                except Exception:
                    record.update(sync_state='pending', outcome='Live reminder could not be checked')
        self.save(state)
        return {'records': list(state['records'].values()), 'dashboard_verified': self.publish(state)}


class ActionOutbox:
    """Immutable HA action events, acknowledged only by a canonical receipt hash."""
    def __init__(self, directory, write):
        self.directory, self.write = Path(directory), write

    def events(self):
        path = self.directory / 'action-stamps.jsonl'
        if not path.exists(): return {}
        if path.stat().st_size > 16 * 1024 * 1024:
            raise ValueError('Action ledger needs archival review')
        result = {}
        for line in path.read_text().splitlines():
            if not line.strip(): continue
            event = json.loads(line)
            key = event.get('event_id', '')
            if not re.fullmatch('[a-f0-9]{20}', key): raise ValueError('Invalid action event')
            if key in result and result[key] != event: raise ValueError('Conflicting duplicate action event')
            result[key] = event
        return result

    def acknowledgments(self):
        path = self.directory / 'canonical-receipts.json'
        return json.loads(path.read_text()) if path.exists() else {}

    def pending(self):
        ack = self.acknowledgments()
        pending = [e for key, e in self.events().items() if key not in ack]
        return {'events': pending[:50], 'pending_count': len(pending)}

    def acknowledge(self, receipts):
        if not isinstance(receipts, dict) or not 1 <= len(receipts) <= 50:
            raise ValueError('Expected 1–50 canonical receipt hashes')
        events, ack = self.events(), self.acknowledgments()
        for key, sha in receipts.items():
            if key not in events or not isinstance(sha, str) or not re.fullmatch('[a-f0-9]{64}', sha):
                raise ValueError('Receipt does not match an existing event')
            if key in ack and ack[key] != sha: raise ValueError('Canonical receipt changed')
        ack.update(receipts)
        self.write(self.directory / 'canonical-receipts.json', json.dumps(ack, sort_keys=True).encode(), 0o600)
        return self.pending()
