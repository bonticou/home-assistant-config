from pathlib import Path
from types import SimpleNamespace as N
import yaml,jinja2
x=next(a for a in yaml.safe_load((Path(__file__).resolve().parents[1] / 'automations/10-lighting-security.yaml').read_text()) if a['id']=='office_ecobee_motion_main_light')
seq=x['actions'][1]['parallel'][0]['sequence']; final=seq[-2]['value_template'];timeout=seq[3]['repeat']['sequence'][1]['timeout']['seconds']
env=jinja2.Environment();now=2000
cases=[('quiet15','off','off',1000,1100,'on','500',51,True),('quiet14','off','off',1000,1160,'on','500',51,False),('motion','on','off',1900,1000,'on','500',51,False),('unknown','unknown','off',900,900,'on','500',51,False),('manual_cycle','off','off',900,900,'on','1500',51,False),('manual_brightness','off','off',900,900,'on','500',100,False),('off','off','off',900,900,'off','500',51,False)]
class Stamp:
 def __init__(self,x):self.x=x
 def isoformat(self):return str(self.x)
def ts(v):return float(v.x if isinstance(v,Stamp) else v)
for name,a,b,at,bt,light,stamp,bright,want in cases:
 states=N(binary_sensor=N(office_office_motion=N(state=a,last_changed=Stamp(at)),office_motion_2=N(state=b,last_changed=Stamp(bt))),light=N(office_office_main_lights=N(last_changed=Stamp(stamp))))
 ctx=dict(states=states,on_stamp='500',now=lambda:now,as_timestamp=ts,is_state=lambda e,s:light==s,state_attr=lambda e,k:bright)
 got=env.from_string(final).render(**ctx).strip()=='True';assert got==want,(name,got,want)
 if name=='quiet14':assert float(env.from_string(timeout).render(**ctx))==60
print('7 production-template shutoff cases and clear-time calculation passed')
