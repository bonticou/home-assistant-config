"""Non-actuating checks of the actual Master motion templates and bindings."""
from pathlib import Path
from types import SimpleNamespace as N
import jinja2
import yaml

rules = [a for a in yaml.safe_load((Path(__file__).resolve().parents[1] / 'automations/10-lighting-security.yaml').read_text()) if a['id'].startswith('master_evening_motion_')]
assert len(rules) == 2
class Stamp:
    def __init__(self, value): self.value = value
    def isoformat(self): return str(self.value)
def timestamp(value): return float(value.value if isinstance(value, Stamp) else value)
env = jinja2.Environment()
checks = 0
for rule in rules:
    assert rule['triggers'][0]['entity_id'] == ['binary_sensor.master_motion_2']
    assert rule['triggers'][0]['from'] == 'off'
    assert rule['conditions'][0] == {'condition': 'state', 'entity_id': 'input_select.lighting_active_scene', 'state': 'Evening'}
    seq = rule['actions'][1]['parallel'][0]['sequence']
    command = rule['actions'][1]['parallel'][1]['sequence']
    pct = 30 if rule['id'].endswith('lantern') else 50
    assert command[-1]['data'] == {'brightness_pct': pct, 'transition': 5}
    assert seq[3] == {'delay': 5}
    light = command[-1]['target']['entity_id']
    for name, motion, changed, mode, lamp, stamp, brightness, bedtime, expected in [
        ('due', 'off', 1000, 'Evening', 'on', '500', 51, False, True),
        ('29_minutes', 'off', 1260, 'Evening', 'on', '500', 51, False, False),
        ('motion', 'on', 1000, 'Evening', 'on', '500', 51, False, False),
        ('unknown', 'unknown', 1000, 'Evening', 'on', '500', 51, False, False),
        ('manual_cycle', 'off', 1000, 'Evening', 'on', '1500', 51, False, False),
        ('manual_dim', 'off', 1000, 'Evening', 'on', '500', 100, False, False),
        ('sleep', 'off', 1000, 'Sleep', 'on', '500', 51, False, False),
        ('bedtime_running', 'off', 1000, 'Evening', 'on', '500', 51, True, False),
        ('already_off', 'off', 1000, 'Evening', 'off', '500', 51, False, False),
    ]:
        brightness = round(pct * 255 / 100) if brightness == 51 else brightness
        values = {light: lamp, 'input_select.lighting_active_scene': mode, 'script.lights_bedtime_scene': 'on' if bedtime else 'off', 'script.lights_all_off_scene': 'off'}
        states = N(binary_sensor=N(master_motion_2=N(state=motion, last_changed=Stamp(changed))), light=N(**{light.split('.')[1]:N(last_changed=Stamp(stamp))}))
        ctx = dict(states=states, now=lambda:3000, as_timestamp=timestamp, on_stamp='500', is_state=lambda e,s:values.get(e)==s, state_attr=lambda e,k:brightness)
        actual = env.from_string(seq[-2]['value_template']).render(**ctx).strip() == 'True'
        assert actual == expected, (rule['id'],name,actual)
        if name == '29_minutes':
            assert float(env.from_string(seq[4]['repeat']['sequence'][1]['timeout']['seconds']).render(**ctx)) == 60
        checks += 1
    if rule['id'].endswith('sconces'):
        assert {'condition':'state','entity_id':'light.master_bedroom_sconce_r','state':'off'} in rule['conditions']
        assert "is_state('light.master_bedroom_sconce_r', 'off')" in command[1]['value_template']
print(f'{checks} production-template cases passed; mode, pair guards and 30-minute timing checked')
