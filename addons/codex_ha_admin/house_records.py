"""Source-bound record projections and fixed reminder adapters.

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
# Source records may close only these named annual reminder cycles. They cannot
# choose entities or invoke the dashboard's current-cycle/"paid now" actions.
ANNUAL_CYCLES = {
    'casey-winston-wy-annual-report': ('casey_winston_llc_wy_annual_report', '-01-01'),
    'bonticou-de-franchise-tax': ('bonticou_llc_de_franchise_tax', '-06-01'),
}
DATED_COMPLETIONS = {
    'bonticou-real-assets-ny-biennial-2027': 'input_text.ny_biennial_2027_filed_at',
    'northwest-roth-registered-agent-renewal-2027': 'input_text.northwest_renewal_2027_reviewed_at',
    'garden-planning-2027': 'input_text.garden_planning_2027_done_at',
}


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='seconds')


def validate(value):
    allowed = {'id', 'revision', 'kind', 'title', 'summary', 'facts', 'timeline',
               'service_date', 'next_due', 'source_sha256', 'source_label', 'record_state',
               'completed_cycle', 'completed_on', 'completion_basis', 'due_on', 'opens_on', 'cycle_state'}
    if not isinstance(value, dict) or set(value) - allowed:
        raise ValueError('Unsupported record fields')
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,79}', value.get('id', '')):
        raise ValueError('Invalid record ID')
    for name in ('revision', 'source_sha256'):
        if not re.fullmatch(r'[a-f0-9]{64}', value.get(name, '')):
            raise ValueError('A source and canonical revision hash are required')
    if value.get('kind') not in {*ADAPTERS, 'record', 'annual_cycle', 'dated_completion', 'tax_cycle'}:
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
    elif value['kind'] in {'annual_cycle', 'dated_completion'}:
        expected = ANNUAL_CYCLES if value['kind'] == 'annual_cycle' else DATED_COMPLETIONS
        if value['id'] not in expected or 'service_date' in value:
            raise ValueError('Unsupported source-backed reminder')
        cycle = value.get('completed_cycle', '')
        if not isinstance(cycle, str) or not re.fullmatch(r'20\d{2}', cycle):
            raise ValueError('An explicit completed due-year cycle is required')
        basis = value.get('completion_basis', 'documented')
        if basis not in {'documented', 'owner_reported'}:
            raise ValueError('Invalid completion basis')
        completed = date.fromisoformat(value['completed_on']) if value.get('completed_on') else None
        if completed is None and basis != 'owner_reported':
            raise ValueError('Documented completion requires its source date')
        if completed and completed > datetime.now(timezone.utc).date():
            raise ValueError('Future completion needs review')
        if value['kind'] == 'annual_cycle':
            suffix = ANNUAL_CYCLES[value['id']][1]
            if value.get('next_due') != str(int(cycle) + 1) + suffix:
                raise ValueError('Next deadline must be the explicit successor cycle')
            if completed and completed >= date.fromisoformat(value['next_due']):
                raise ValueError('Late completion needs deliberate cycle reconciliation')
        elif cycle != value['id'][-4:] or 'next_due' in value:
            raise ValueError('A dated task can close only its named cycle')
    elif value['kind'] == 'tax_cycle':
        if 'service_date' in value or 'next_due' in value:
            raise ValueError('Property-tax records cannot request service/helper changes')
        match = re.fullmatch(r'(school-tax-jan|town-tax-apr|school-tax-sep)-(20\d{2})', value['id'])
        if not match or value.get('cycle_state') not in {'open', 'paid', 'reported_paid'}:
            raise ValueError('Invalid property-tax cycle')
        due, opens = date.fromisoformat(value.get('due_on', '')), date.fromisoformat(value.get('opens_on', ''))
        month = {'school-tax-jan':1, 'town-tax-apr':4, 'school-tax-sep':9}[match[1]]
        if opens.isoformat() != match[2] + f'-{month:02d}-01' or due < opens or due.year != int(match[2]):
            raise ValueError('Property-tax dates must belong to the named installment')
    elif 'service_date' in value or 'next_due' in value:
        raise ValueError('Unmapped records cannot request reminder changes')
    if value['kind'] not in {'annual_cycle', 'dated_completion'} and any(k in value for k in ('completed_cycle', 'completed_on', 'completion_basis')):
        raise ValueError('Unmapped completion fields')
    if value['kind'] != 'tax_cycle' and any(k in value for k in ('due_on', 'opens_on', 'cycle_state')):
        raise ValueError('Unmapped deadline fields')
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
        elif value['kind'] == 'annual_cycle':
            prefix, _ = ANNUAL_CYCLES[value['id']]
            helper = 'input_text.' + prefix + '_paid_cycle'
            due = 'sensor.' + prefix + '_due_date'
            record.update(helper_entity=helper, helper_value=value['completed_cycle'],
                          due_entity=due, notice_id=value['id'])
            if value.get('completed_on'):
                record.update(completion_entity='input_datetime.' + prefix + '_last_paid_at',
                              completion_value=value['completed_on'] + ' 00:00:00', completion_precision='day')
        elif value['kind'] == 'dated_completion':
            record.update(helper_entity=DATED_COMPLETIONS[value['id']], notice_id=value['id'],
                          helper_value=value.get('completed_on') or 'owner_reported:' + value['completed_cycle'])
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
        if (existing and existing.get('completed_cycle') and value.get('completed_cycle')
                and existing['completed_cycle'] > value['completed_cycle']):
            existing.update(sync_state='needs_review', outcome='An older completed cycle arrived; the newer cycle is preserved')
            self.save(state)
            return {'record': existing, 'dashboard_verified': self.publish(state), 'delivery_state':'pending'}
        state['records'][value['id']] = record
        # Save intent before any HA write, including when the last attempt was uncertain.
        self.save(state)
        try:
            if value['kind'] in {'record', 'tax_cycle'}:
                record.update(sync_state=value.get('record_state', 'recorded'), outcome='No reminder change requested')
            elif value['kind'] == 'annual_cycle':
                self.sync_annual(record, existing)
            elif value['kind'] == 'dated_completion':
                current = self.entity(record['helper_entity'])
                if current in {None, 'unknown', 'unavailable'}:
                    record.update(sync_state='needs_review', outcome='Task helper unavailable; no change made')
                elif current and current != record['helper_value'] and not current.startswith('owner_reported:'):
                    record.update(sync_state='needs_review', outcome='Existing completion differs; reconcile the source dates')
                else:
                    if current != record['helper_value']:
                        self.api('core/api/services/input_text/set_value', 'POST',
                                 {'entity_id': record['helper_entity'], 'value': record['helper_value']})
                    if self.entity(record['helper_entity']) == record['helper_value']:
                        record.update(sync_state='waiting' if record.get('completion_basis') == 'owner_reported' else 'verified',
                                      verified_at=stamp(), outcome='This dated task is closed; future cycles remain separate')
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

    def sync_annual(self, record, existing=None):
        helper_state = self.api('core/api/states/' + record['helper_entity'])
        current = helper_state.get('state')
        # HA uses unknown for a loaded input_text that has never been set. Only
        # initialize it when the actual entity and its typed metadata are present.
        if (current == 'unknown' and helper_state.get('entity_id') == record['helper_entity']
                and isinstance(helper_state.get('attributes', {}).get('max'), int)):
            current = ''
        completion = None
        if record.get('completion_entity'):
            date_state = self.api('core/api/states/' + record['completion_entity'])
            completion = date_state.get('state')
            if (completion == 'unknown' and date_state.get('entity_id') == record['completion_entity']
                    and date_state.get('attributes', {}).get('has_date') is True
                    and date_state.get('attributes', {}).get('has_time') is True):
                completion = '1970-01-01 00:00:00'
        if (current in {None, 'unknown', 'unavailable'}
                or (record.get('completion_entity') and completion in {None, 'unknown', 'unavailable'})
                or (current and not re.fullmatch(r'20\d{2}', current))):
            record.update(sync_state='needs_review', outcome='Reminder state unavailable; no change made')
            return
        if current and current > record['completed_cycle']:
            record.update(sync_state='needs_review', outcome='A newer completed cycle is already recorded; no change made')
            return
        if record.get('completion_entity'):
            try:
                observed_completion = date.fromisoformat(completion[:10])
            except (ValueError, TypeError):
                record.update(sync_state='needs_review', outcome='Completion date unavailable; no change made')
                return
        # A date-only source has no exact time. Midnight is storage precision,
        # explicitly labeled as such, never the date/time of this import.
        if record.get('completion_entity') and completion != record['completion_value']:
            if observed_completion > date.fromisoformat(record['completed_on']):
                record.update(sync_state='needs_review', outcome='Completion dates disagree; no change made')
                return
            self.api('core/api/services/input_datetime/set_datetime', 'POST',
                     {'entity_id': record['completion_entity'], 'datetime': record['completion_value']})
        if current != record['completed_cycle']:
            self.api('core/api/services/input_text/set_value', 'POST',
                     {'entity_id': record['helper_entity'], 'value': record['completed_cycle']})
        for _ in range(8):
            if (self.entity(record['helper_entity']) == record['helper_value']
                    and (not record.get('completion_entity') or self.entity(record['completion_entity']) == record['completion_value'])
                    and self.entity(record['due_entity']) == record['next_due']):
                record.update(sync_state='verified', verified_at=stamp(),
                              outcome='Filed cycle and source completion date reconciled; next annual deadline checked')
                if not (existing and existing.get('revision') == record['revision'] and existing.get('notification_cleared')):
                    prefix, _ = ANNUAL_CYCLES[record['id']]
                    self.api('core/api/services/script/' + prefix + '_clear_notification', 'POST', {})
                record['notification_cleared'] = True
                if record.get('completion_basis') == 'owner_reported':
                    record.update(sync_state='waiting', outcome='Owner-reported completion carried into reminders; documentary evidence remains to reconcile')
                return
            self.sleep(.5)
        record['outcome'] = 'Filed cycle saved; reminder readback did not match yet'

    def status(self):
        state = self.read()
        for record in state['records'].values():
            if record.get('sync_state') == 'verified' or (record.get('sync_state') == 'waiting' and record.get('helper_entity')):
                try:
                    if (self.entity(record['helper_entity']) != record['helper_value']
                            or (record.get('due_entity') and self.entity(record['due_entity']) != record['next_due'])
                            or (record.get('completion_entity') and self.entity(record['completion_entity']) != record['completion_value'])):
                        record.update(sync_state='needs_review', outcome='Live reminder differs from the filed record')
                except Exception:
                    record.update(sync_state='pending', outcome='Live reminder could not be checked')
        self.save(state)
        result = {'records': list(state['records'].values()), 'dashboard_verified': self.publish(state)}
        try:
            timeline = self.api('core/api/states/sensor.house_notice_timeline')
            items = timeline.get('attributes', {}).get('items_json', [])
            if isinstance(items, str):
                items = json.loads(items)
            if not isinstance(items, list) or len(items) > 200:
                raise ValueError('Timeline needs review')
            prefixes = ('casey-winston-wy-annual-report-', 'bonticou-de-franchise-tax-',
                        'bonticou-real-assets-ny-biennial-', 'school-tax-jan-', 'school-tax-sep-', 'town-tax-apr-')
            result.update(timeline_available=timeline.get('state') not in {None, 'unknown', 'unavailable'},
                          managed_timeline=[{k:i.get(k) for k in ('id', 'date', 'state')}
                                            for i in items if isinstance(i, dict) and str(i.get('id', '')).startswith(prefixes)])
        except Exception:
            result['timeline_available'] = False
        return result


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
