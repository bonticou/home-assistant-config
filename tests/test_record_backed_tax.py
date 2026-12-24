"""Exercise the actual timeline, date and sender templates without sending alerts."""
from datetime import datetime, timedelta
from pathlib import Path
import unittest
import re
import json

import jinja2
import yaml

ROOT = Path(__file__).resolve().parents[1]


class TaxRecordTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 23, 12)
        self.records = [dict(id='school-tax-jan-2027', kind='tax_cycle', sync_state='recorded',
                             cycle_state='open', due_on='2027-02-01', opens_on='2027-01-01',
                             title='School tax · second installment',
                             summary='Checked source deadline.', facts=['Town tax website checked.'])]
        for key, due, opens in [('school-tax-sep-2026','2026-09-30','2026-09-01'),
                                ('town-tax-apr-2026','2026-04-30','2026-04-01')]:
            self.records.append(dict(id=key, kind='tax_cycle', sync_state='recorded', cycle_state='paid',
                                     due_on=due, opens_on=opens, summary='Paid on record.', facts=[]))
        self.env = jinja2.Environment(undefined=jinja2.StrictUndefined)
        self.env.filters['regex_match']=lambda value,pattern: re.match(pattern,str(value)) is not None
        self.env.globals.update(now=lambda:self.now, timedelta=timedelta, strptime=datetime.strptime,
                                states=lambda key:'', is_state=lambda key,value:value=='on',
                                state_attr=lambda key, attr:self.records if key=='sensor.house_records' else None)

    def timeline(self):
        text = (ROOT/'helpers/templates/20-notices.yaml').read_text()
        start = text.index('{% set tax_items = [')
        end = text.index('{% set llc_due =',start)
        template = self.env.from_string('{% set ns=namespace(items=[]) %}'+text[start:end]+'{{ ns.items | tojson }}')
        import json
        return json.loads(template.render(today=self.now.strftime('%Y-%m-%d'),
                                         horizon=(self.now+timedelta(days=365)).strftime('%Y-%m-%d'),
                                         north_castle_tax_url='https://example.invalid'))

    def test_checked_deadline_replaces_estimate_and_paid_installments_disappear(self):
        items = {i['id']:i for i in self.timeline()}
        self.assertEqual(items['school-tax-jan-2027']['date'],'2027-02-01')
        self.assertNotIn('town-tax-apr-2026',items)
        self.assertNotIn('school-tax-sep-2026',items)
        self.assertEqual(items['school-tax-jan-2027']['actions'],[])
        self.assertEqual(items['school-tax-jan-2027']['title'],'School tax · second installment')

    def test_unrecorded_bill_is_an_expected_window_and_weekend_moves_forward(self):
        self.records=[]
        self.now=datetime(2026,1,1,12)
        item=next(i for i in self.timeline() if i['id']=='school-tax-jan-2026')
        self.assertEqual(item['date'],'2026-02-02')  # January 31 is Saturday.
        self.now=datetime(2027,1,1,12)
        item=next(i for i in self.timeline() if i['id']=='school-tax-jan-2027')
        self.assertEqual(item['date'],'2027-02-01')  # January 31 is Sunday.
        self.assertEqual(item['due_prefix'],'Expected deadline')
        self.assertIn('bill and amount are not on record yet',item['narrative'])
        self.now=datetime(2028,4,1,12)
        item=next(i for i in self.timeline() if i['id']=='town-tax-apr-2028')
        self.assertEqual(item['date'],'2028-05-01')  # April 30 is Sunday.
        self.now=datetime(2029,9,1,12)
        item=next(i for i in self.timeline() if i['id']=='school-tax-sep-2029')
        self.assertEqual(item['date'],'2029-10-01')  # September 30 is Sunday.

    def test_unlinked_due_sensors_match_weekend_extension(self):
        self.records=[]
        self.now=datetime(2027,1,1,12)
        groups=yaml.safe_load((ROOT/'helpers/templates/30-house-care.yaml').read_text())
        sensor=next(s for g in groups for s in g.get('sensor',[]) if s.get('unique_id')=='school_tax_january_due_date')
        self.assertEqual(self.env.from_string(sensor['state']).render().strip(),'2027-02-01')
        scripts=yaml.safe_load((ROOT/'scripts.yaml').read_text())
        for name in ['property_tax_send_reminder','property_tax_mark_paid']:
            variables=next(s['variables'] for s in scripts[name]['sequence'] if 'due' in s.get('variables',{}))
            rendered=self.env.from_string(variables['due']).render(tax_kind='school',month_number=1,bill_year='2027')
            self.assertEqual(rendered.strip(),'2027-02-01')

    def test_completed_cycle_does_not_suppress_next_year(self):
        self.records[0]['cycle_state']='paid'
        self.assertNotIn('school-tax-jan-2027',{i['id'] for i in self.timeline()})
        self.now=datetime(2028,1,10,12)
        self.assertIn('school-tax-jan-2028',{i['id'] for i in self.timeline()})

    def test_due_sensor_and_push_guard_read_the_same_record(self):
        self.now=datetime(2027,1,15,12)
        groups=yaml.safe_load((ROOT/'helpers/templates/30-house-care.yaml').read_text())
        sensor=next(s for g in groups for s in g.get('sensor',[]) if s.get('unique_id')=='school_tax_january_due_date')
        self.assertEqual(self.env.from_string(sensor['state']).render().strip(),'2027-02-01')
        scripts=yaml.safe_load((ROOT/'scripts.yaml').read_text())
        sequence=scripts['property_tax_send_reminder']['sequence']
        guard=next(s['value_template'] for s in sequence if s.get('condition')=='template' and 'house_records' in s.get('value_template',''))
        def permitted():
            return self.env.from_string(guard).render(tax_kind='school',month_number=1,bill_year='2027').strip()
        self.assertEqual(permitted(),'True')
        self.records[0]['cycle_state']='reported_paid'
        self.assertEqual(permitted(),'False')

    def test_daily_guard_survives_reload_and_stamps_only_after_send(self):
        scripts=yaml.safe_load((ROOT/'scripts.yaml').read_text())
        sender=scripts['property_tax_send_reminder'];sequence=sender['sequence']
        self.assertEqual(sender['mode'],'queued')
        guard=next(s['value_template'] for s in sequence if s.get('condition')=='template' and 'notification_dates is mapping' in s.get('value_template',''))
        render=lambda value:self.env.from_string(guard).render(notification_dates=value,notification_slot='school-1',notification_day='2027-01-25').strip()
        self.assertEqual(render({'school-1':'2027-01-25'}),'False')
        self.assertEqual(render({'school-1':'2027-01-24'}),'True')
        self.assertEqual(render(None),'False')
        self.assertEqual(render({'unrelated':'2027-01-25'}),'False')
        self.assertEqual(render({'town-4':'not-a-date'}),'False')
        send=next(i for i,s in enumerate(sequence) if s.get('action')=='script.notify_trevor_phone')
        stamp=next(i for i,s in enumerate(sequence) if s.get('action')=='input_text.set_value')
        self.assertGreater(stamp,send)

    def test_never_used_loaded_helper_is_distinct_from_missing_or_malformed_state(self):
        sender=yaml.safe_load((ROOT/'scripts.yaml').read_text())['property_tax_send_reminder']
        expression=sender['sequence'][0]['variables']['notification_dates']
        def decode(raw,default):
            try:return json.loads(raw)
            except (ValueError,TypeError):return default
        self.env.filters['from_json']=decode
        self.env.globals['state_attr']=lambda entity,attribute:255
        render=lambda raw:self.env.from_string(expression).render(notification_dates_raw=raw).strip()
        self.assertEqual(render('unknown'),'{}')
        self.assertEqual(render(''),'{}')
        self.assertEqual(render('broken-json'),'None')
        self.env.globals['state_attr']=lambda entity,attribute:None
        self.assertEqual(render('unknown'),'None')


if __name__ == '__main__': unittest.main()
