const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
const dialog={addEventListener(){}};
const context={HTMLElement:class{attachShadow(){this.shadowRoot={innerHTML:'',addEventListener(){},querySelector(){return dialog;}};}},customElements:{get:()=>false,define(){}},window:{},Date,Map,Set,console};
vm.createContext(context);
vm.runInContext(fs.readFileSync('www/environment-overview-card.js','utf8')+'\nthis.Card=EnvironmentOverviewCard;this.number=envNumber;this.value=envValue;this.series=envSeries;this.reduce=envReduce;this.plot=envPlot;',context);
test('missing, unavailable and blank readings never become zero',()=>{
 for(const value of [undefined,null,'',' ','unknown','unavailable'])assert.equal(context.number(value),null);
 assert.equal(context.number('0'),0);assert.equal(context.value('0','°C','temperature'),32);
 assert.equal(context.value(74,'Bq/m³','radon'),2);assert.equal(context.value(2,'pCi/L','radon'),2);
 assert.equal(context.value(20,'unexpected','temperature'),null);
});
test('history preserves unavailable gaps and clipped initial state',()=>{
 const data=context.series([{state:'60',last_changed:new Date(0).toISOString()},{state:'unavailable',last_changed:new Date(200).toISOString()},{state:'62',last_changed:new Date(300).toISOString()}],'°F','temperature',100,400);
 assert.equal(data[0].t,100);assert.equal(data[1].v,null);
 const chart=context.plot(data,100,400,100,30);
 assert.equal((chart.path.match(/M/g)||[]).length,2);
 assert.equal(chart.low,60);assert.equal(chart.high,62);
 assert(chart.top>62&&chart.bottom<60);
});
test('downsampling retains real extremes and does not bridge missing data',()=>{
 const values=[60,61,80,40,62].map((v,t)=>({v,t}));
 const reduced=context.reduce(values,0,1000,1);
 assert(reduced.some(p=>p.v===80));assert(reduced.some(p=>p.v===40));
 assert.equal(context.plot([{v:null,t:0}],0,10,100,30),null);
 const flat=context.plot([{v:60,t:0},{v:60,t:10}],0,10,100,30);
 assert(flat.top-flat.bottom>=4);
});
test('history is bounded, deduplicated, and maps results by entity instead of response order',async()=>{
 const card=new context.Card();let resolve,calls=0,path;
 card._hass={callApi:(_method,p)=>{calls++;path=p;return new Promise(r=>resolve=r);}};
 const first=card.history(['sensor.a','sensor.b'],7);
 const duplicate=card.history(['sensor.a'],7);assert.equal(calls,1);
 const url=new URL(path,'http://example.test');assert.equal(url.searchParams.get('filter_entity_id'),'sensor.a,sensor.b');assert(url.searchParams.has('end_time'));
 resolve([[{entity_id:'sensor.b',state:'40',last_changed:new Date().toISOString()}]]);await Promise.all([first,duplicate]);
 assert.equal(card.cache.get('sensor.a:7').rows.length,0);assert.equal(card.cache.get('sensor.b:7').rows[0].state,'40');
 await card.history(['sensor.a','sensor.b'],7);assert.equal(calls,1);
});
test('history failures are explicit and throttled',async()=>{
 const card=new context.Card();let calls=0;card._hass={callApi:async()=>{calls++;throw new Error('offline');}};
 await card.history(['sensor.a'],1);assert(card.errors.has('sensor.a:1'));assert(!card.cache.has('sensor.a:1'));
 await card.history(['sensor.a'],1);assert.equal(calls,1);
});
function detailFixture(){
 const card=new context.Card();card.room={id:'master',temperature:'sensor.t',humidity:'sensor.h'};
 card.dialog={open:true,setPointerCapture(id){this.captured=id;}};card.isConnected=true;
 card.renderDetail=()=>{};card.update=()=>{};return card;
}
function dragChart(card,dx,dy=0,extra={}){
 card.startSwipe({isPrimary:true,button:0,pointerId:1,clientX:200,clientY:200,target:{closest:()=>true}});
 card.finishSwipe({pointerId:1,clientX:200+dx,clientY:200+dy,stopPropagation(){},...extra});
}
test('chart swipe moves 24h to 7d to 30d and back without wrapping',()=>{
 const card=detailFixture();let loads=0;card.loadDetail=()=>{loads++;};
 dragChart(card,-80);assert.equal(card.period,7);assert.equal(card.dialog.captured,1);
 dragChart(card,-80);dragChart(card,-80);assert.equal(card.period,30);
 dragChart(card,80);dragChart(card,80);dragChart(card,80);assert.equal(card.period,1);assert.equal(loads,4);
});
test('chart gestures ignore scrolls, taps, other pointers and changed room or range',()=>{
 const card=detailFixture();card.loadDetail=()=>{};
 dragChart(card,20);dragChart(card,-60,100);dragChart(card,-80,0,{pointerId:2});assert.equal(card.period,1);
 card.finishSwipe({pointerId:1,clientX:120,clientY:200,stopPropagation(){}});assert.equal(card.period,7);
 card.startSwipe({isPrimary:true,button:0,pointerId:1,clientX:200,clientY:200,target:{closest:()=>true}});
 card.room={id:'office'};card.finishSwipe({pointerId:1,clientX:120,clientY:200});assert.equal(card.period,7);
 card.startSwipe({isPrimary:true,button:0,pointerId:1,clientX:200,clientY:200,target:{closest:()=>true}});
 card.startSwipe({isPrimary:false});assert.equal(card.swipe,null);
 card.startSwipe({isPrimary:true,button:0,target:{closest:()=>false}});assert.equal(card.swipe,null);
});
test('timeframe buttons share selection and ignore invalid or repeated ranges',()=>{
 const card=detailFixture();let loads=0;card.loadDetail=()=>{loads++;};
 card.selectPeriod('7');card.selectPeriod(7);card.selectPeriod(999);assert.equal(card.period,7);assert.equal(loads,1);
});
test('wider history keeps only the boundary state and real shorter-range extrema',()=>{
 const rows=[{state:'120',last_changed:new Date(0).toISOString()},{state:'unavailable',last_changed:new Date(50).toISOString()},
  {state:'61',last_changed:new Date(90).toISOString()},{state:'62',last_changed:new Date(200).toISOString()}];
 const points=context.series(rows,'°F','temperature',100,300);assert.equal(points.length,2);
 assert.equal(points[0].t,100);assert.equal(points[0].v,61);assert.equal(context.plot(points,100,300,100,30).high,62);
 const gap=context.series(rows.slice(0,2),'°F','temperature',100,300);assert.equal(gap.length,1);assert.equal(gap[0].v,null);
});
test('opened room loads visible history first, then one shared 30-day response warms every range and metric',async()=>{
 const card=detailFixture();const requests=[];
 card._hass={states:{'sensor.t':{state:'62',attributes:{unit_of_measurement:'°F'}},'sensor.h':{state:'40',attributes:{unit_of_measurement:'%'}}},
  callApi:(_method,path)=>new Promise(resolve=>requests.push({path,resolve}))};
 const open=card.loadDetail(true);assert.equal(requests.length,1);
 requests[0].resolve([]);await new Promise(setImmediate);assert.equal(requests.length,2);
 const now=Date.now();requests[1].resolve([
  [{entity_id:'sensor.t',state:'120',last_changed:new Date(now-20*86400000).toISOString()},
   {entity_id:'sensor.t',state:'61',last_changed:new Date(now-8*86400000).toISOString()},
   {entity_id:'sensor.t',state:'62',last_changed:new Date(now-2*86400000).toISOString()}],
  [{entity_id:'sensor.h',state:'40',last_changed:new Date(now-10*86400000).toISOString()}],
 ]);await open;
 for(const request of requests){const url=new URL(request.path,'http://example.test');assert.equal(url.searchParams.get('filter_entity_id'),'sensor.t,sensor.h');assert(url.searchParams.has('end_time'));}
 for(const days of [1,7,30])await card.history(['sensor.t','sensor.h'],days);
 await card.loadDetail(true);assert.equal(requests.length,2);
 const week=card.data('sensor.t','temperature',7);assert.equal(Math.max(...week.points.map(p=>p.v)),62);
 assert.equal(card.data('sensor.h','humidity',7).points[0].v,40);
});
test('swiping while the long preload is pending shares that request',async()=>{
 const card=detailFixture();const requests=[];card._hass={callApi:(_method,path)=>new Promise(resolve=>requests.push({path,resolve}))};
 const long=card.history(['sensor.t','sensor.h'],30);
 const short=card.history(['sensor.t','sensor.h'],7);assert.equal(requests.length,1);
 requests[0].resolve([]);await Promise.all([long,short]);assert.equal(requests.length,1);
});
test('failed long preload leaves a shorter range usable and stale failures are throttled',async()=>{
 const card=detailFixture();let calls=0;card._hass={callApi:async()=>{calls++;if(calls===1)throw Error('offline');return [];}};
 await card.history(['sensor.t'],30);await card.history(['sensor.t'],7);assert.equal(calls,2);
 card.cache.get('sensor.t:7').at=Date.now()-400000;card._hass.callApi=async()=>{calls++;throw Error('offline');};
 await card.history(['sensor.t'],7);await card.history(['sensor.t'],7);assert.equal(calls,3);
});
test('closing or changing rooms during the visible load prevents unused preloading',async()=>{
 const card=detailFixture();let resolve,calls=0;card._hass={callApi:()=>{calls++;return new Promise(r=>resolve=r);}};
 const loading=card.loadDetail(true);card.room={id:'office'};resolve([]);await loading;assert.equal(calls,1);
 card.room={id:'master',temperature:'sensor.other'};const closing=card.loadDetail(true);card.dialog.open=false;resolve([]);await closing;assert.equal(calls,2);
});
