"""Exercise production daily-plan templates and script actions without HA calls."""
import ast
from datetime import datetime, timedelta
from pathlib import Path
import random
import unittest
from zoneinfo import ZoneInfo

import yaml
from jinja2 import StrictUndefined
from jinja2.nativetypes import NativeEnvironment

ROOT = Path(__file__).resolve().parents[1]
TZ = ZoneInfo('America/New_York')


class StopScript(Exception):
    pass


class Model:
    helper_definition = yaml.safe_load((ROOT/'helpers/vacation_lighting.yaml').read_text())['sensor']
    script_definition = yaml.safe_load((ROOT/'scripts.yaml').read_text())['vacation_activity_apply']['sequence']

    def __init__(self, when, elevation=-5, rising=False, guest='off', mode='on'):
        self.now = when
        self.values = {'input_boolean.vacation_mode': mode,
                       'input_boolean.away_motion_security_guest_stay': guest,
                       'sun.sun': 'above_horizon' if elevation >= 0 else 'below_horizon'}
        self.attrs = {('sun.sun', 'elevation'): elevation, ('sun.sun', 'rising'): rising}
        self.env = NativeEnvironment(undefined=StrictUndefined)
        def shuffle(values, seed=None):
            result = list(values)
            random.Random(seed).shuffle(result)
            return result
        self.context = {'now': lambda: self.now,
                        'today_at': lambda s: self.now.replace(hour=int(s[:2]), minute=int(s[3:5]), second=0, microsecond=0),
                        'as_timestamp': lambda d, default=None: d.timestamp() if isinstance(d, datetime) else float(d),
                        'shuffle': shuffle, 'states': lambda e: self.values.get(e, 'unknown'),
                        'state_attr': lambda e, a: self.attrs.get((e, a)),
                        'is_state': lambda e, v: self.values.get(e, 'unknown') == v,
                        'is_state_attr': lambda e, a, v: self.attrs.get((e, a)) == v}
        self.calls = []
        self.helper = self.helper_definition
        self.script = self.script_definition
        self.plan = self.render(self.helper[0]['attributes']['schedule'])
        self.attrs['sensor.vacation_lighting_plan', 'schedule'] = self.plan
        self.refresh()

    def render(self, value, extra=None):
        if not isinstance(value, str):
            return value
        rendered = self.env.from_string(value).render(**(self.context | (extra or {})))
        if isinstance(rendered, str):
            try:
                return ast.literal_eval(rendered.strip())
            except (ValueError, SyntaxError):
                return rendered.strip()
        return rendered

    def refresh(self):
        w = self.helper[1]
        self.values['sensor.vacation_activity_window'] = self.render(w['state'])
        for key, template in w['attributes'].items():
            self.attrs['sensor.vacation_activity_window', key] = self.render(template)

    def condition(self, item, ctx):
        if isinstance(item, str):
            return bool(self.render(item, ctx))
        if isinstance(item, list):
            return all(self.condition(x, ctx) for x in item)
        if item['condition'] == 'state':
            return self.values.get(item['entity_id']) == item['state']
        return bool(self.render(item['value_template'], ctx))

    def run(self, sequence=None, ctx=None):
        ctx = {} if ctx is None else ctx
        try:
            self.steps(self.script if sequence is None else sequence, ctx)
        except StopScript:
            pass
        return self.calls

    def steps(self, sequence, ctx):
        for step in sequence:
            if 'condition' in step:
                if not self.condition(step, ctx):
                    raise StopScript
            elif 'variables' in step:
                for key, value in step['variables'].items():
                    ctx[key] = self.render(value, ctx)
            elif 'repeat' in step:
                for item in self.render(step['repeat']['for_each'], ctx):
                    self.steps(step['repeat']['sequence'], ctx | {'repeat': {'item': item}})
            elif 'if' in step:
                self.steps(step.get('then' if self.condition(step['if'], ctx) else 'else', []), ctx)
            elif 'choose' in step:
                selected = next((x['sequence'] for x in step['choose'] if self.condition(x['conditions'], ctx)), step.get('default', []))
                self.steps(selected, ctx)
            elif 'action' in step:
                action = self.render(step['action'], ctx)
                ids = self.render(step.get('target', {}).get('entity_id', []), ctx)
                ids = ids if isinstance(ids, list) else [ids]
                data = {k: self.render(v, ctx) for k, v in step.get('data', {}).items()}
                self.calls.append((action, ids, data))

    def available(self):
        # Simulate both off and on outputs, including binary lights without brightness.
        for room in self.script[4]['variables']['rooms']:
            for entity in room['lights'] + room['switches']:
                self.values[entity] = 'off'


class VacationPlanTests(unittest.TestCase):
    def test_daily_variation_is_bounded_stable_and_not_a_repeating_rotation(self):
        signatures = set()
        profiles = set()
        garage_counts = set()
        garage_times = set()
        for day in range(120):
            dt = datetime(2026, 12, 1, 18, tzinfo=TZ) + timedelta(days=day)
            m = Model(dt)
            p = m.plan
            self.assertEqual(p, Model(dt.replace(hour=23)).plan)
            late = datetime.fromtimestamp(p['late_at'], TZ)
            quiet = datetime.fromtimestamp(p['quiet_at'], TZ)
            self.assertTrue((21, 10) <= (late.hour, late.minute) <= (21, 50))
            self.assertTrue((23, 25) <= (quiet.hour, quiet.minute) <= (23, 55))
            self.assertLess(p['bedtime_start'], p['bedtime_end'])
            self.assertLess(p['office_end'], p['family_end'])
            self.assertLess(p['family_end'], p['quiet_at'])
            self.assertTrue(9 <= p['evening_elevation'] <= 11)
            self.assertTrue(-14.6 <= p['morning_start'] <= -13.4)
            signatures.add((p['late_at'] % 86400, p['quiet_at'] % 86400, p['family_elevation'], p['move_at'] % 86400))
            profiles.add(p['profile'])
            starts = p['garage_starts']
            garage_counts.add(len(starts))
            garage_times.update(t % 86400 for t in starts)
            self.assertIn(len(starts), [0, 1] if p['profile'] == 'early_night' else [0, 1, 2])
            if starts:
                self.assertTrue(65 * 60 <= p['late_at'] - starts[0] <= 135 * 60)
                self.assertLess(starts[-1] + 360, p['quiet_at'])
            if len(starts) == 2:
                self.assertTrue(8 * 60 <= p['late_at'] - starts[1] <= 35 * 60)
                self.assertGreaterEqual(starts[1] - starts[0], 30 * 60)
        self.assertEqual(len(signatures), 120)
        self.assertEqual(profiles, {'family_evening', 'office_evening', 'early_night'})
        self.assertEqual(garage_counts, {0, 1, 2})
        self.assertGreater(len(garage_times), 30)

    def garage_model(self, seconds=0, **kwargs):
        start = datetime(2026, 12, 23, 19, tzinfo=TZ)
        m = Model(start + timedelta(seconds=seconds), **kwargs)
        m.plan['garage_starts'] = [start.timestamp()]
        m.refresh()
        m.available()
        m.values['switch.garage_garage_lights'] = 'off'
        return m

    def test_garage_starts_once_then_leaves_shutoff_to_existing_owner(self):
        for seconds in [-1, 0, 30, 60, 299, 359, 360, 600]:
            m = self.garage_model(seconds)
            calls = [call for call in m.run() if 'switch.garage_garage_lights' in call[1]]
            self.assertEqual(calls, [('switch.turn_on', ['switch.garage_garage_lights'], {})]
                             if 0 <= seconds < 60 else [])
            self.assertEqual('garage' in m.attrs['sensor.vacation_activity_window', 'active_rooms'],
                             0 <= seconds < 360)
        m = self.garage_model()
        m.values['switch.garage_garage_lights'] = 'on'
        self.assertFalse(any('switch.garage_garage_lights' in ids for _, ids, _ in m.run()))

    def test_garage_respects_guest_return_sun_and_availability_guards(self):
        for field, value in [('input_boolean.away_motion_security_guest_stay', 'on'),
                             ('input_boolean.away_motion_security_guest_stay', 'unknown'),
                             ('input_boolean.vacation_mode', 'off'),
                             ('person.bonticou', 'home'), ('person.casey', 'home'),
                             ('switch.garage_garage_lights', 'unavailable')]:
            m = self.garage_model()
            m.values[field] = value
            m.refresh()
            self.assertFalse(any('switch.garage_garage_lights' in ids for _, ids, _ in m.run()))
        for elevation, rising in [(5, False), (-8, True)]:
            m = self.garage_model(elevation=elevation, rising=rising)
            self.assertFalse(any('switch.garage_garage_lights' in ids for _, ids, _ in m.run()))

    def test_garage_away_exemption_is_only_the_brief_planned_visit(self):
        inv = yaml.safe_load((ROOT/'helpers/household_lighting.yaml').read_text())['sensor'][0]['attributes']['away_notification_exclusions']
        for seconds, guest, mode, expected in [(0, 'off', 'on', True), (359, 'off', 'on', True),
                                               (360, 'off', 'on', False), (0, 'on', 'on', False),
                                               (0, 'off', 'off', False)]:
            m = self.garage_model(seconds, guest=guest, mode=mode)
            self.assertEqual('switch.garage_garage_lights' in m.render(inv), expected)

    def test_garage_cleanup_retains_five_quiet_minutes_and_real_activity_guards(self):
        from types import SimpleNamespace
        rule = next(r for r in yaml.safe_load((ROOT/'automations/10-lighting-security.yaml').read_text())
                    if r['id'] == 'garage_light_auto_off')
        self.assertTrue(rule['initial_state'])
        self.assertIn({'minutes': 5}, [t.get('for') for t in rule['triggers']])
        m = self.garage_model()
        old = m.now - timedelta(minutes=6)
        class States(dict):
            def __missing__(self, key):
                return None
        states = States({'switch.garage_garage_lights': SimpleNamespace(state='on', last_changed=old)})
        self.assertTrue(m.condition(rule['conditions'][0], {'states': states}))
        camera = 'binary_sensor.g6_instant_motion_3'
        for state, age, expected in [('on', 600, False), ('off', 100, False), ('off', 301, True)]:
            states[camera] = SimpleNamespace(state=state, last_changed=m.now-timedelta(seconds=age))
            self.assertEqual(m.condition(rule['conditions'][1], {'states': states}), expected)
        targets = str(rule['actions'])
        self.assertIn('switch.garage_garage_lights', targets)
        self.assertNotIn('cover.', targets)

    def test_guest_pause_unknown_guest_and_return_produce_no_commands(self):
        for guest in ['on', 'unknown', 'unavailable']:
            m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ), guest=guest)
            self.assertEqual(m.run(), [])
        m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ))
        m.values['person.casey'] = 'home'
        self.assertEqual(m.run(), [])

    def test_wynn_stays_off_at_dawn_and_after_simulated_bedtime(self):
        for dt, rising, elevation in [(datetime(2026, 12, 22, 6, tzinfo=TZ), True, -6),
                                       (datetime(2026, 12, 22, 22, tzinfo=TZ), False, -30)]:
            m = Model(dt, elevation=elevation, rising=rising)
            m.available()
            for action, ids, _ in m.run():
                if action.endswith('turn_on'):
                    self.assertFalse(any('wynn' in entity for entity in ids))

    def test_overnight_foyer_and_scheduled_entry_are_retained(self):
        m = Model(datetime(2026, 12, 22, 23, 59, tzinfo=TZ), elevation=-30)
        m.values['binary_sensor.door_lights_schedule_active'] = 'on'
        m.refresh()
        m.available()
        calls = m.run()
        self.assertIn(('light.turn_on', ['light.front_foyer_chandelier'], {'brightness_pct':20,'transition':20}), calls)
        self.assertIn(('switch.turn_on', ['switch.exterior_mud_room_stairs'], {}), calls)
        self.assertEqual(len(calls), 2)

    def test_stale_plan_and_missing_sun_fail_closed(self):
        for bad in ['stale', 'sun']:
            m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ))
            if bad == 'stale':
                m.plan['day'] = '2026-12-21'
            else:
                m.attrs['sun.sun', 'elevation'] = None
            m.refresh()
            self.assertEqual(m.run(), [])

    def test_dawn_brightness_fades_and_room_starts_are_staggered(self):
        m = Model(datetime(2026, 12, 22, 6, tzinfo=TZ), rising=True)
        m.attrs['sun.sun', 'elevation'] = m.plan['morning_start'] + .1
        m.refresh()
        start_rooms = m.attrs['sensor.vacation_activity_window', 'active_rooms']
        self.assertNotEqual('office' in start_rooms, 'family' in start_rooms)
        levels = []
        for elevation in [-4, 3.8]:
            m = Model(datetime(2026, 12, 22, 6, tzinfo=TZ), elevation=elevation, rising=True)
            m.available()
            levels.append(next(data['brightness_pct'] for action, ids, data in m.run()
                               if action == 'light.turn_on' and 'light.front_foyer_chandelier' in ids))
        self.assertGreater(levels[0], levels[1])

    def test_daylight_label_uses_actual_daylight_both_sides_of_noon(self):
        for hour, rising in [(9, True), (13, False)]:
            m = Model(datetime(2026, 12, 22, hour, tzinfo=TZ), elevation=20, rising=rising)
            self.assertEqual(m.attrs['sensor.vacation_activity_window', 'detail_phase'], 'daylight')

    def test_unavailable_office_does_not_block_other_rooms(self):
        m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ), elevation=-10)
        m.available()
        m.values['light.office_office_main_lights'] = 'unavailable'
        calls = m.run()
        self.assertTrue(any('light.family_room_main_lights_1' in ids for _, ids, _ in calls))
        self.assertFalse(any('light.office_office_main_lights' in ids for _, ids, _ in calls))

    def test_start_and_end_while_paused_leave_guest_lights_alone(self):
        scripts = yaml.safe_load((ROOT/'scripts.yaml').read_text())
        for key in ['vacation_mode_start', 'vacation_mode_end']:
            m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ), guest='on')
            self.assertFalse(any(action.startswith(('light.', 'switch.'))
                                 for action, _, _ in m.run(scripts[key]['sequence'])))

    def test_binary_patio_uses_no_brightness_payload(self):
        m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ), elevation=-10)
        m.available()
        patio = next(data for action, ids, data in m.run()
                     if action == 'light.turn_on' and 'light.back_patio_light' in ids)
        self.assertEqual(patio, {})

    def test_light_settling_grace_never_delays_entry_issues(self):
        rules = yaml.safe_load((ROOT/'automations/10-lighting-security.yaml').read_text())
        actions = next(r for r in rules if r['id']=='away_security_unsecured_reminder')['actions']
        i = next(i for i, x in enumerate(actions) if x.get('then') == [{'delay': {'seconds':20}}])
        self.assertIn('variables', actions[i+1])  # Read current facts after the grace.
        m = Model(datetime(2026, 12, 22, 18, tzinfo=TZ))
        m.values['sensor.away_security_active_lights'] = '1'
        for entry, expected in [('0', True), ('1', False)]:
            m.values['sensor.away_security_entry_point_issues'] = entry
            self.assertEqual(m.condition(actions[i]['if'], {'trigger': {'id':'issue_changed'}}), expected)


if __name__ == '__main__':
    unittest.main()
