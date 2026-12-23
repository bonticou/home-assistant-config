"""Record replay, interrupted delivery, stale dates and fixed capability scope."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('house_records', Path(__file__).resolve().parents[1] / 'addons/codex_ha_admin/house_records.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class RecordTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.states = {'input_datetime.piano_last_tuned': '2026-09-11', 'sensor.piano_next_tuning_due': '2027-09-11'}
        self.projection = []; self.writes = []; self.fail_publish = False
        def api(path, method='GET', body=None):
            if '/services/' in path:
                if '/services/script/' in path:
                    return {}
                self.writes.append(body)
                self.states[body['entity_id']] = body.get('date', body.get('datetime', body.get('value')))
                if 'paid_cycle' in body['entity_id']:
                    self.states['sensor.casey_winston_llc_wy_annual_report_due_date'] = str(int(body['value']) + 1) + '-01-01'
                else:
                    self.states['sensor.piano_next_tuning_due'] = '2027-09-11'
            elif '/events/' in path:
                if self.fail_publish: raise ConnectionError('Offline')
                self.projection = body['records']
            elif path.endswith('sensor.house_records'):
                return {'attributes': {'records': self.projection}}
            else: return {'state': self.states[path.split('/')[-1]]}
        def write(path, data, mode):
            path.parent.mkdir(parents=True, exist_ok=True); path.write_bytes(data)
        self.bridge = module.Records(self.tmp.name, api, write, sleep=lambda _: None)
        self.record = dict(id='piano-tuning', revision='a'*64, source_sha256='b'*64, kind='piano_tuning', title='Steinway tuning', summary='Service recorded.', source_label='Service record', service_date='2026-09-11', next_due='2027-09-11', facts=[], timeline=[])

    def test_real_case_replay_is_verified_noop(self):
        for _ in range(2):
            result = self.bridge.sync(self.record)
            self.assertEqual(result['record']['sync_state'], 'verified')
            self.assertTrue(result['dashboard_verified'])
        self.assertEqual(self.writes, [])
        self.assertEqual(len(self.bridge.read()['records']), 1)

    def test_new_completed_service_updates_once_and_readbacks(self):
        self.states['input_datetime.piano_last_tuned'] = '2025-09-26'
        self.bridge.sync(self.record); self.bridge.sync(self.record)
        self.assertEqual(len(self.writes), 1)
        self.assertEqual(self.writes[0]['date'], '2026-09-11')

    def test_dryer_adapter_has_its_own_fixed_target_and_cadence(self):
        self.states.update({'input_datetime.dryer_vent_last_cleaned':'2026-04-29',
                            'sensor.dryer_vent_next_cleaning_due':'2027-04-29'})
        value=dict(self.record, id='dryer-vent-cleaning', kind='dryer_vent_cleaning',
                   service_date='2026-04-29', next_due='2027-04-29')
        result=self.bridge.sync(value)['record']
        self.assertEqual(result['sync_state'],'verified')
        self.assertEqual(result['helper_entity'],'input_datetime.dryer_vent_last_cleaned')
        self.assertEqual(self.writes,[])

    def test_old_receipt_does_not_roll_back_newer_helper(self):
        self.states['input_datetime.piano_last_tuned'] = '2026-10-01'
        self.assertEqual(self.bridge.sync(self.record)['record']['sync_state'], 'needs_review')
        self.assertEqual(self.writes, [])

    def test_failed_delivery_retains_pending_and_retry_reconciles(self):
        self.states['input_datetime.piano_last_tuned'] = '2025-09-26'
        self.fail_publish = True
        self.assertEqual(self.bridge.sync(self.record)['delivery_state'], 'pending')
        self.assertEqual(self.bridge.read()['records']['piano-tuning']['sync_state'], 'pending')
        self.fail_publish = False
        self.assertEqual(self.bridge.sync(self.record)['record']['sync_state'], 'verified')
        self.assertEqual(len(self.writes), 1)

    def test_unavailable_helper_does_not_become_today(self):
        self.states['input_datetime.piano_last_tuned'] = 'unavailable'
        self.assertEqual(self.bridge.sync(self.record)['record']['sync_state'], 'needs_review')
        self.assertEqual(self.writes, [])

    def test_incorrect_derived_due_is_not_reported_verified(self):
        self.states['sensor.piano_next_tuning_due'] = '2028-01-01'
        self.assertEqual(self.bridge.sync(self.record)['record']['sync_state'], 'pending')

    def test_revision_collision_rejected_and_history_preserved(self):
        self.bridge.sync(self.record)
        with self.assertRaises(ValueError): self.bridge.sync(dict(self.record, summary='Changed facts'))
        self.assertEqual(len(list(Path(self.tmp.name).glob('revisions/*/*.json'))), 1)

    def test_scope_and_cadence_cannot_be_supplied_by_record(self):
        for values in ({'helper_entity':'light.kitchen'}, {'kind':'paid'}, {'next_due':'2028-09-11'}, {'service_date':'2099-01-01','next_due':'2100-01-01'}, {'id':'../escape'}):
            with self.assertRaises(ValueError): self.bridge.sync(dict(self.record, **values))
        self.assertEqual(self.writes, [])

    def test_status_detects_later_manual_change(self):
        self.bridge.sync(self.record)
        self.states['input_datetime.piano_last_tuned'] = '2026-10-01'
        self.assertEqual(self.bridge.status()['records'][0]['sync_state'], 'needs_review')

    def test_older_revision_does_not_replace_newer_record_facts(self):
        newer = dict(self.record, revision='c'*64, service_date='2026-10-01', next_due='2027-10-01')
        self.states.update({'input_datetime.piano_last_tuned':'2026-10-01','sensor.piano_next_tuning_due':'2027-10-01'})
        self.bridge.sync(newer)
        result = self.bridge.sync(self.record)
        self.assertEqual(result['record']['service_date'], '2026-10-01')
        self.assertEqual(result['record']['sync_state'], 'needs_review')
        self.assertEqual(len(list(Path(self.tmp.name).glob('revisions/*/*.json'))), 2)
        self.assertEqual(self.writes, [])

    def annual_record(self):
        self.states.update({'input_text.casey_winston_llc_wy_annual_report_paid_cycle':'',
                            'input_datetime.casey_winston_llc_wy_annual_report_last_paid_at':'1970-01-01 00:00:00',
                            'sensor.casey_winston_llc_wy_annual_report_due_date':'2027-01-01'})
        value = dict(self.record, id='casey-winston-wy-annual-report', kind='annual_cycle',
                     completed_cycle='2027', completed_on='2026-12-15', next_due='2028-01-01')
        value.pop('service_date')
        return value

    def test_filed_cycle_uses_source_date_and_replay_never_advances_another_year(self):
        value = self.annual_record()
        for _ in range(2):
            result = self.bridge.sync(value)
            self.assertEqual(result['record']['sync_state'], 'verified')
            self.assertTrue(result['dashboard_verified'])
        self.assertEqual(len(self.writes), 2)
        self.assertEqual(self.states['input_datetime.casey_winston_llc_wy_annual_report_last_paid_at'], '2026-12-15 00:00:00')
        self.assertEqual(self.states['input_text.casey_winston_llc_wy_annual_report_paid_cycle'], '2027')
        self.assertEqual(result['record']['completion_precision'], 'day')

    def test_annual_completion_cannot_replace_a_newer_cycle_or_unknown_helper(self):
        value = self.annual_record()
        helper = 'input_text.casey_winston_llc_wy_annual_report_paid_cycle'
        for state in ('2028', 'unavailable', 'unknown', 'garbled'):
            self.states[helper] = state
            self.assertEqual(self.bridge.sync(value)['record']['sync_state'], 'needs_review')
        self.assertEqual(self.writes, [])

    def test_annual_cycle_rejects_guessed_targets_dates_and_successors(self):
        value = self.annual_record()
        for changes in ({'id':'arbitrary-payment'}, {'completed_cycle':'current'},
                        {'completed_on':'2099-01-01'}, {'next_due':'2029-01-01'},
                        {'helper_entity':'input_text.other'}):
            with self.assertRaises(ValueError): self.bridge.sync(dict(value, **changes))
        self.assertEqual(self.writes, [])

    def test_annual_drift_includes_the_source_completion_date(self):
        self.bridge.sync(self.annual_record())
        self.states['input_datetime.casey_winston_llc_wy_annual_report_last_paid_at'] = '2026-12-23 00:00:00'
        self.assertEqual(self.bridge.status()['records'][0]['sync_state'], 'needs_review')

    def test_owner_report_stops_cycle_demands_without_inventing_payment_date(self):
        value = dict(self.annual_record(), completion_basis='owner_reported')
        value.pop('completed_on')
        result = self.bridge.sync(value)
        self.assertEqual(result['record']['sync_state'], 'waiting')
        self.assertEqual(self.states['input_text.casey_winston_llc_wy_annual_report_paid_cycle'], '2027')
        self.assertEqual(self.states['input_datetime.casey_winston_llc_wy_annual_report_last_paid_at'], '1970-01-01 00:00:00')
        self.assertEqual(len(self.writes), 1)

    def test_dated_completion_closes_only_the_named_cycle_and_replays_once(self):
        self.states['input_text.ny_biennial_2027_filed_at'] = ''
        value = dict(self.annual_record(), id='bonticou-real-assets-ny-biennial-2027', kind='dated_completion')
        value.pop('next_due')
        for _ in range(2):
            self.assertEqual(self.bridge.sync(value)['record']['sync_state'], 'verified')
        self.assertEqual(self.states['input_text.ny_biennial_2027_filed_at'], '2026-12-15')
        self.assertEqual(len(self.writes), 1)
        with self.assertRaises(ValueError):
            self.bridge.sync(dict(value, completed_cycle='2029'))

    def test_loaded_never_used_helpers_are_initialized_from_the_confirmed_record(self):
        value = self.annual_record()
        cycle = 'input_text.casey_winston_llc_wy_annual_report_paid_cycle'
        completed = 'input_datetime.casey_winston_llc_wy_annual_report_last_paid_at'
        self.states[cycle] = self.states[completed] = 'unknown'
        base = self.bridge.api
        def api(path, method='GET', body=None):
            result = base(path, method, body)
            if method == 'GET' and path.endswith(cycle):
                result.update(entity_id=cycle, attributes={'max':16})
            if method == 'GET' and path.endswith(completed):
                result.update(entity_id=completed, attributes={'has_date':True, 'has_time':True})
            return result
        self.bridge.api = api
        self.assertEqual(self.bridge.sync(value)['record']['sync_state'], 'verified')
        self.assertEqual(self.states[cycle], '2027')
        self.assertEqual(self.states[completed], '2026-12-15 00:00:00')

    def test_property_tax_projection_never_invokes_a_payment_or_helper_action(self):
        value = dict(id='school-tax-jan-2027', kind='tax_cycle', revision='d'*64, source_sha256='b'*64,
                     title='School tax', summary='Outstanding per the owning record.', source_label='House Manager',
                     cycle_state='open', opens_on='2027-01-01', due_on='2027-02-01', facts=[], timeline=[])
        result = self.bridge.sync(value)
        self.assertTrue(result['dashboard_verified'])
        self.assertEqual(result['record']['cycle_state'],'open')
        self.assertEqual(self.writes,[])
        with self.assertRaises(ValueError): self.bridge.sync(dict(value,id='school-tax-jan-2028'))


class OutboxTests(unittest.TestCase):
    def test_ack_requires_existing_event_and_preserves_original_journal(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory); path = root/'action-stamps.jsonl'
            event = {'event_id':'a'*20,'action':'paid','source':'home_assistant_dashboard_action'}
            original = (json.dumps(event)+'\n').encode(); path.write_bytes(original)
            def write(path, data, mode): path.write_bytes(data)
            outbox = module.ActionOutbox(root,write)
            self.assertEqual(outbox.pending()['pending_count'],1)
            with self.assertRaises(ValueError):outbox.acknowledge({'b'*20:'c'*64})
            self.assertEqual(outbox.acknowledge({'a'*20:'c'*64})['pending_count'],0)
            self.assertEqual(outbox.acknowledge({'a'*20:'c'*64})['pending_count'],0)
            with self.assertRaises(ValueError):outbox.acknowledge({'a'*20:'d'*64})
            self.assertEqual(path.read_bytes(),original)


if __name__ == '__main__': unittest.main()
