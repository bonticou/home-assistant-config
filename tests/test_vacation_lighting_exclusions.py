"""Regression test for vacation lighting exclusions and retained status notifications."""
import ast, pathlib, yaml
from jinja2.nativetypes import NativeEnvironment
import unittest

class VacationLightingTests(unittest.TestCase):
    def test_vacation_expected_light_reporting(self):
        root=pathlib.Path(__file__).resolve().parents[1]
        h=yaml.safe_load((root/'helpers/household_lighting.yaml').read_text())['sensor']; a=yaml.safe_load((root/'automations/10-lighting-security.yaml').read_text()); s=yaml.safe_load((root/'scripts.yaml').read_text());
        assert any(x['id']=='vacation_activity_window_notifications' for x in a)
        assert any(x['id']=='vacation_activity_schedule_sync' for x in a)
        assert any(x['id']=='away_security_unsecured_reminder' for x in a)
        assert any(x['id']=='security_entry_ring_notifications' for x in a)
        assert 'script.notify_trevor_phone' in str(s['vacation_mode_start'])
        env=NativeEnvironment(); inv=h[0]['attributes']['away_notification_exclusions']; sens=h[1];
        def render(template,values,phase,elev=5,exclusions=None):
         rooms = (['office','family','foyer','mudroom','exterior','entry'] + (['wynn'] if values.get('sensor.vacation_activity_window') == 'evening' else [])) if values.get('sensor.vacation_activity_window') in ['evening','pre_sunrise'] else ['foyer'] if elev < 0 and values.get('sensor.vacation_activity_window') == 'off' else []
         values.setdefault('input_boolean.away_motion_security_guest_stay', 'off')
         attrs={('sensor.vacation_activity_window','active_rooms'):rooms,('sensor.vacation_activity_window','detail_phase'):phase,('sun.sun','elevation'):elev,('sensor.household_lighting_inventory','targets'):targets,('sensor.household_lighting_inventory','away_notification_exclusions'):exclusions or []}
         r=env.from_string(template).render(states=lambda e:values.get(e,'unknown'),is_state=lambda e,x:values.get(e,'unknown')==x,state_attr=lambda e,k:attrs.get((e,k)))
         return ast.literal_eval(r.strip()) if isinstance(r,str) and r.strip().startswith(('[','{')) else r
        base={'light.family_room_main_lights_1':'Family', 'light.wynn_s_room_chandelier':'Wynn', 'light.kitchen_main':'Kitchen','light.front_foyer_chandelier':'Foyer','switch.exterior_mud_room_stairs':'Exterior','switch.garage_garage_lights':'Garage'};targets=base
        for mode,window,phase,elev,expected in [
         ('on','evening','evening_lived_in',-5,{'light.kitchen_main','switch.garage_garage_lights'}),('on','evening','late_glow',-16,{'light.kitchen_main','switch.garage_garage_lights'}),('on','pre_sunrise','morning_glow',-8,{'light.kitchen_main','light.wynn_s_room_chandelier','switch.garage_garage_lights'}),('on','off','daylight',30,set(base)),('on','off','night_quiet',-20,set(base)-{'light.front_foyer_chandelier'}),('off','evening','evening_lived_in',-5,set(base)),('on','unknown','unknown',30,set(base))]:
         values={**dict.fromkeys(base,'on'),'input_boolean.vacation_mode':mode,'sensor.vacation_activity_window':window};ex=render(inv,values,phase,elev); count=render(sens['state'],values,phase,elev,ex);ids=render(sens['attributes']['entity_ids'],values,phase,elev,ex);assert int(count)==len(expected),(mode,window,phase,count,expected);assert set(ids.strip().split('||'))==expected,(mode,window,phase,ids,expected);print(mode,window,phase,'PASS',len(expected),'unexpected lights remain')
        print('Verified 7 cases and four notification/simulation/security rules. No physical changes.')
