const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
let Card;
const context={HTMLElement:class{attachShadow(){this.shadowRoot={addEventListener(){}}}addEventListener(){}},customElements:{get:()=>false,define:(_,c)=>Card=c},window:{addEventListener(){}},document:{addEventListener(){}}};
vm.runInNewContext(fs.readFileSync('www/radon-air-quality-card.js','utf8'),context);
function fixture(){const card=new Card();card.render=()=>{};card.scheduleHistoryLoad=()=>{};return card;}
function swipe(card,dx,dy=0,id=1){card._swipe={id:1,x:100,y:100};card.finishSwipe({pointerId:id,clientX:100+dx,clientY:100+dy,stopPropagation(){}});}
test('swipe left lengthens horizon, right shortens, endpoints do not wrap',()=>{const c=fixture();swipe(c,-80);assert.equal(c._horizon,'7d');swipe(c,-80);assert.equal(c._horizon,'30d');swipe(c,-80);assert.equal(c._horizon,'30d');swipe(c,80);assert.equal(c._horizon,'7d');swipe(c,80);swipe(c,80);assert.equal(c._horizon,'24h');});
test('vertical scroll, taps and other pointers cannot switch horizon',()=>{const c=fixture();swipe(c,20);swipe(c,60,100);swipe(c,80,0,2);assert.equal(c._horizon,'24h');});
test('tab selection uses same loading path, invalid and repeated selections ignored',()=>{const c=fixture();let loads=0;c.scheduleHistoryLoad=force=>{assert.equal(force,true);loads++;};c.selectHorizon('30d');c.selectHorizon('30d');c.selectHorizon('bad');assert.equal(c._horizon,'30d');assert.equal(loads,1);});
test('period average and status follow selection; missing history is not current reading',()=>{const c=fixture();c._config={entity:'radon'};c._hass={states:{radon:{state:'37',last_changed:new Date().toISOString()}}};c._history={'24h':{raw:[[1,1.5],[2,1.9]]},'7d':{raw:[[1,3],[2,3.4]]},'30d':{raw:[[1,4.2],[2,4.6]]}};for(const [period,avg,label] of [['24h',1.7,'Good'],['7d',3.2,'Watch'],['30d',4.4,'Action band']]){c.selectHorizon(period);assert(Math.abs(c.statsFor(period).avg-avg)<1e-9);assert.equal(c.statusFor(c.statsFor(period).avg).label,label);}delete c._history['30d'];assert.equal(c.statsFor('30d').avg,null);});
test('opening preloads three periods, deduplicates in-flight loads and reuses warm caches',async()=>{
 const c=fixture();c._config={entity:'radon'};c.isConnected=true;
 const pending=[];c._hass={states:{},callApi:(_method,path)=>new Promise(resolve=>pending.push({path,resolve}))};
 const first=c.preloadHistory();assert.equal(pending.length,3);
 await c.preloadHistory();assert.equal(pending.length,3);
 c.selectHorizon('7d');await c.ensureHistory();assert.equal(pending.length,3);
 pending[2].resolve([[{state:'111',last_changed:new Date().toISOString()}]]);
 pending[0].resolve([[{state:'37',last_changed:new Date().toISOString()}]]);
 pending[1].resolve([[{state:'74',last_changed:new Date().toISOString()}]]);
 await first;
 assert.equal(c.statsFor('24h').avg,1);assert.equal(c.statsFor('7d').avg,2);assert.equal(c.statsFor('30d').avg,3);
 assert.equal(c._horizon,'7d');assert.equal(c._loadingKeys.size,0);
 for(const key of ['30d','24h','7d']){c.selectHorizon(key);await c.ensureHistory();}
 assert.equal(pending.length,3);
 c._history['30d'].fetchedAt=0;const refresh=c.preloadHistory();assert.equal(pending.length,4);pending[3].resolve([[]]);await refresh;
});
test('background failure is isolated and can retry without refetching successful periods',async()=>{
 const c=fixture();c._config={entity:'radon'};c.isConnected=true;let calls=0;
 c._hass={states:{},callApi:async()=>{calls++;if(calls===2)throw Error('offline');return [[]];}};
 await c.preloadHistory();assert(c._errors['7d']);assert.equal(c._errors['24h'],undefined);assert.equal(c._loadingKeys.size,0);
 await c.preloadHistory();assert.equal(calls,4);assert.equal(c._errors['7d'],undefined);
});
