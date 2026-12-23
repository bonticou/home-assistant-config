const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const ctx={HTMLElement:class{attachShadow(){this.shadowRoot={};}},customElements:{get:()=>false,define(){}},URL,console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('www/camera-viewer-card.js','utf8')+'\nthis.Card=CameraViewerCard;this.caption=cameraEventCaption;this.motion=cameraMotionStart;this.children=cameraMediaChildren;',ctx);
test('event captions preserve actual detection, distinguish noon and midnight',()=>{
 assert.deepEqual({...ctx.caption('12/22/26 19:24:35 7s Motion Event')},{time:'7:24 PM',label:'Motion'});
 assert.deepEqual({...ctx.caption('12/22/26 00:02:05 7s Object Detection - Vehicle')},{time:'12:02 AM',label:'Vehicle'});
 assert.equal(ctx.caption('12/22/26 12:00:05 7s Motion Event').time,'12:00 PM');
 assert.equal(ctx.caption('Unexpected upstream title').time,'Unexpected upstream title');
});
test('motion time uses real off-to-on edges, not boundary snapshots or motion ending',()=>{
 assert.equal(ctx.motion([{state:'on',last_changed:new Date(1000).toISOString()},{state:'off',last_changed:new Date(2000).toISOString()}],0),0);
 assert.equal(ctx.motion([{state:'off',last_changed:new Date(1000).toISOString()},{state:'on',last_changed:new Date(2000).toISOString()},{state:'off',last_changed:new Date(3000).toISOString()}],0),2000);
});
test('filmstrip accepts only playable videos',()=>{assert.equal(ctx.children({children:[{can_play:true,media_class:'video'},{can_play:true,media_class:'image'},{can_expand:true}]}).length,1);});
test('camera navigation wraps without changing the configured order',()=>{
 const c=new ctx.Card();c.config={cameras:[1,2,3,4,5,6]};c.selectCamera=i=>{c._index=i;};c.step(-1);assert.equal(c._index,5);c.step(1);assert.equal(c._index,0);
});
test('folder mapping survives navigation during discovery and refuses ambiguous names',async()=>{
 const c=new ctx.Card();let resolve;c._hass={callWS:()=>new Promise(r=>resolve=r)};
 const requested={name:'Mudroom'};const lookup=c.cameraFolder(requested);
 resolve({children:[{title:'Mud room',media_content_id:'correct'},{title:'Garage',media_content_id:'wrong'}]});
 assert.equal(await lookup,'correct');await assert.rejects(c.cameraFolder({name:'Missing'}));
});
test('motion query has explicit end time and a bounded camera filter',async()=>{
 const c=new ctx.Card();c.config={cameras:[{entity:'camera.test',motion:['binary_sensor.test']}]};c.updateStatus=()=>{};let request;
 c._hass={callApi:async(_method,path)=>{request=path;return [];}};
 await c.loadMotion(0);const url=new URL(request,'http://example.test');
 assert.equal(url.searchParams.get('filter_entity_id'),'binary_sensor.test');assert(url.searchParams.has('end_time'));
 assert(Math.abs(Date.parse(url.searchParams.get('end_time'))-Date.now())<1000);
});
