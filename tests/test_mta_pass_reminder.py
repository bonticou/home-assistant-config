"""Exercise the monthly ticket's real templates without calling HA services."""
import json
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

import yaml
from jinja2.nativetypes import NativeEnvironment

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = yaml.safe_load((ROOT / 'scripts.yaml').read_text())
TEMPLATES = yaml.safe_load((ROOT / 'helpers/templates/32-mta-pass.yaml').read_text())
TZ = ZoneInfo('America/New_York')
EXPIRY = 'input_datetime.mta_pass_expiration_date'
SNOOZE = 'input_datetime.mta_pass_snooze_until'
STAMP = 'input_datetime.mta_pass_renewed_at'
CYCLE = 'input_text.mta_pass_renewed_expiration_date'


class House:
    def __init__(self, at='2026-12-26 07:30:00', expires='2026-12-31'):
        self.now = datetime.fromisoformat(at).replace(tzinfo=TZ)
        self.states = {EXPIRY: expires, SNOOZE: 'unknown', STAMP: 'unknown', CYCLE: 'unknown',
                       'input_datetime.nwp_parking_pass_expiration_date': '2027-03-31'}
        self.calls = []
        self.env = NativeEnvironment()
        self.env.globals.update(now=lambda: self.now, states=lambda k:self.states.get(k, 'unknown'),
            is_state=lambda k,v:self.states.get(k)==v,
            state_attr=lambda k,a:self.timestamp(self.states.get(k,'')) if a=='timestamp' else None,
            as_timestamp=lambda d:d.timestamp(), strptime=datetime.strptime, timedelta=timedelta,
            today_at=lambda t:datetime.combine(self.now.date(),datetime.strptime(t,'%H:%M:%S').time(),TZ))
        self.env.filters['to_json'] = json.dumps

    def timestamp(self, value):
        try: return datetime.fromisoformat(value).replace(tzinfo=TZ).timestamp()
        except ValueError: return 0

    def render(self, value, context=None):
        if isinstance(value, str):
            result = self.env.from_string(value).render(**(context or {}))
            if isinstance(result,str):
                result=result.strip()
                if result.lower() in ('true','false'): return result.lower()=='true'
            return result
        if isinstance(value,dict): return {k:self.render(v,context) for k,v in value.items()}
        if isinstance(value,list): return [self.render(v,context) for v in value]
        return value

    def run(self, name, **context):
        for step in SCRIPTS[name]['sequence']:
            if step.get('condition')=='template':
                if not self.render(step['value_template'],context): return
            elif 'variables' in step:
                for k,v in step['variables'].items(): context[k]=self.render(v,context)
            else:
                action=step['action'];data=self.render(step.get('data',{}),context)
                if action.startswith('input_'):
                    targets=step['target']['entity_id']
                    if isinstance(targets,str): targets=[targets]
                    for target in targets:
                        assert target.startswith(('input_datetime.mta_pass_','input_text.mta_pass_'))
                        self.states[target]=str(next(iter(data.values())))
                else: self.calls.append((action,data))

    def due(self):
        block=next(x['binary_sensor'][0] for x in TEMPLATES if 'binary_sensor' in x)
        return self.render(block['state'])

    def notice(self):
        text=(ROOT/'helpers/templates/20-notices.yaml').read_text()
        start=text.index('            {% set mta_expires')
        end=text.index('            {% set north_castle_tax_url',start)
        self.states['binary_sensor.mta_pass_due']='on' if self.due() else 'off'
        if self.states[EXPIRY] not in ['unknown','unavailable','none','']:
            self.states['sensor.mta_pass_reminder_opens']=(datetime.strptime(self.states[EXPIRY],'%Y-%m-%d')-timedelta(days=5)).strftime('%Y-%m-%d')
        prefix="{% set ns=namespace(items=[]) %}{% set today=now().strftime('%Y-%m-%d') %}{% set horizon=(now()+timedelta(days=365)).strftime('%Y-%m-%d') %}"
        result=self.env.from_string(prefix+text[start:end]+'{{ ns.items|to_json }}').render()
        return json.loads(result) if isinstance(result,str) else result


class MonthlyTicket(unittest.TestCase):
    def test_calendar_rollover(self):
        cases=[('2026-12-26 12:00:00','2026-12-31','2027-01-31'),
               ('2027-01-26 12:00:00','2027-01-31','2027-02-28'),
               ('2028-01-26 12:00:00','2028-01-31','2028-02-29'),
               ('2027-04-25 12:00:00','2027-04-30','2027-05-31'),
               ('2026-12-23 12:00:00','2026-10-31','2026-12-31')]
        for at,expiry,want in cases:
            with self.subTest(expiry=expiry,at=at):
                h=House(at,expiry);h.run('mta_pass_mark_renewed',cycle=expiry,months=3)
                self.assertEqual(h.states[EXPIRY],want)
                self.assertEqual(h.states[CYCLE],expiry)
                self.assertEqual(h.states['input_datetime.nwp_parking_pass_expiration_date'],'2027-03-31')

    def test_duplicate_stale_and_missing_cycle(self):
        h=House();h.run('mta_pass_mark_renewed',cycle='2026-12-31')
        settled=dict(h.states)
        for cycle in ('2026-12-31','2026-11-30','unknown',''):
            h.run('mta_pass_mark_renewed',cycle=cycle)
            h.run('mta_pass_snooze',cycle=cycle)
            self.assertEqual(h.states,settled)
        h.run('mta_pass_mark_renewed')
        self.assertEqual(h.states,settled)

    def test_five_day_and_clock_boundary(self):
        for at,send in [('2026-12-25 07:30:00',False),('2026-12-26 07:29:59',False),
                        ('2026-12-26 07:30:00',True),('2027-01-01 07:30:00',True)]:
            h=House(at);h.run('mta_pass_send_reminder')
            self.assertEqual(bool(h.calls),send)
        for missing in ['unknown','unavailable','none','']:
            h=House(expires=missing);h.run('mta_pass_send_reminder')
            self.assertFalse(h.calls);self.assertFalse(h.due());self.assertEqual(h.notice(),[])

    def test_restored_snooze_and_daily_idempotence(self):
        h=House();h.run('mta_pass_send_reminder')
        self.assertEqual(h.states[SNOOZE],'2026-12-27 07:30:00')
        self.assertEqual(h.calls[0][1]['data']['tag'],'mta-pass')
        self.assertEqual(h.calls[0][1]['data']['actions'][0]['action'],'MTA_PASS_RENEWED_2026-12-31')
        restored=House('2026-12-26 08:00:00');restored.states=dict(h.states)
        restored.run('mta_pass_send_reminder');self.assertFalse(restored.calls)
        restored.now=datetime(2026,12,27,7,30,tzinfo=TZ)
        restored.run('mta_pass_send_reminder');self.assertEqual(len(restored.calls),1)

    def test_snooze_uses_local_morning_across_dst(self):
        for at,want in [('2027-03-13 12:00:00','2027-03-14 07:30:00'),
                        ('2027-11-06 12:00:00','2027-11-07 07:30:00')]:
            h=House(at);h.run('mta_pass_snooze',cycle='2026-12-31',days=1)
            self.assertEqual(h.states[SNOOZE],want)

    def test_separate_timeline_and_handled_cycle(self):
        h=House('2026-12-23 12:00:00');row=h.notice()[0]
        self.assertEqual((row['id'],row['title'],row['date'],row['state']),
                         ('mta-pass-2026-12-31','MTA pass','2026-12-31','upcoming'))
        self.assertEqual(row['actions'],[])
        h.now=datetime(2026,12,26,7,30,tzinfo=TZ);row=h.notice()[0]
        self.assertEqual(row['actions'][0]['data'],{'cycle':'2026-12-31'})
        self.assertEqual(row['actions'][0]['label'],'Renewed')
        self.assertNotIn('3-month',json.dumps(row))
        h.run('mta_pass_mark_renewed',cycle='2026-12-31')
        self.assertEqual(h.notice()[0]['date'],'2027-01-31')
        self.assertFalse(h.due())


if __name__=='__main__': unittest.main()
