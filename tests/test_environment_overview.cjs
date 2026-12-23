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
 await card.history(['sensor.a'],7);assert.equal(calls,1);
 const url=new URL(path,'http://example.test');assert.equal(url.searchParams.get('filter_entity_id'),'sensor.a,sensor.b');assert(url.searchParams.has('end_time'));
 resolve([[{entity_id:'sensor.b',state:'40',last_changed:new Date().toISOString()}]]);await first;
 assert.equal(card.cache.get('sensor.a:7').rows.length,0);assert.equal(card.cache.get('sensor.b:7').rows[0].state,'40');
 await card.history(['sensor.a','sensor.b'],7);assert.equal(calls,1);
});
test('history failures are explicit and throttled',async()=>{
 const card=new context.Card();let calls=0;card._hass={callApi:async()=>{calls++;throw new Error('offline');}};
 await card.history(['sensor.a'],1);assert(card.errors.has('sensor.a:1'));assert(!card.cache.has('sensor.a:1'));
 await card.history(['sensor.a'],1);assert.equal(calls,1);
});
