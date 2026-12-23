/* Read-only room overview. Recorder requests are scoped, cached and lazy. */
const ENV_DAY = 86400000;
const ENV_PERIODS = [1,7,30];
const ENV_CACHE_MS = 300000;
const envEscape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function envNumber(value) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function envValue(value, unit, metric) {
  const n = envNumber(value);
  if (n === null) return null;
  if (metric === 'radon') return unit === 'Bq/m³' ? n / 37 : unit === 'pCi/L' ? n : null;
  if (metric === 'temperature') return unit === '°C' ? n * 9 / 5 + 32 : unit === '°F' ? n : null;
  return n;
}
function envSeries(rows, unit, metric, start, end) {
  const points = rows.map(row => ({
    t: Date.parse(row.last_changed || row.last_updated),
    v: envValue(row.state, row.attributes?.unit_of_measurement || unit, metric),
  })).filter(p => Number.isFinite(p.t) && p.t <= end)
    .sort((a,b) => a.t-b.t);
  // A wider cached response contributes only its last state at the boundary.
  // Older extrema and unavailable markers must not leak into a shorter range.
  const first = points.findIndex(p=>p.t>=start);
  const index = first<0?points.length:first;
  return [
    ...(index>0 && points[index]?.t!==start?[{...points[index-1],t:start}]:[]),
    ...points.slice(index),
  ];
}
// Keep extrema as well as endpoints within each pixel bucket. Invalid states
// split paths; neither missing history nor unavailable readings become zero.
function envReduce(points, start, end, buckets = 96) {
  const out = []; let bucket = [], key;
  const flush = () => {
    if (!bucket.length) return;
    const min = bucket.reduce((a,b) => a.v < b.v ? a : b);
    const max = bucket.reduce((a,b) => a.v > b.v ? a : b);
    out.push(...[...new Set([bucket[0],min,max,bucket[bucket.length-1]])].sort((a,b)=>a.t-b.t));
    bucket = [];
  };
  for (const p of points) {
    if (p.v === null) { flush(); out.push(p); key = undefined; continue; }
    const next = Math.floor((p.t-start) / Math.max(1,end-start) * buckets);
    if (next !== key) flush();
    key = next; bucket.push(p);
  }
  flush(); return out;
}
function envPlot(points, start, end, width, height, minSpan = 4) {
  const values = points.filter(p=>p.v !== null).map(p=>p.v);
  if (!values.length) return null;
  const low = Math.min(...values), high = Math.max(...values);
  const span = Math.max(minSpan,high-low) * 1.16, mid = (low+high)/2;
  const bottom=mid-span/2, top=mid+span/2;
  let pen = false;
  const path = envReduce(points,start,end,Math.round(width)).map(p => {
    if (p.v === null) {pen=false;return '';}
    const x=Math.max(0,Math.min(width,(p.t-start)/(end-start)*width));
    const y=height-(p.v-bottom)/span*height;
    const command=pen?'L':'M';pen=true;return `${command}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
  return {path,low,high,bottom,top,count:values.length};
}

class EnvironmentOverviewCard extends HTMLElement {
  constructor() {
    super(); this.attachShadow({mode:'open'});
    this.cache = new Map(); this.pending = new Map(); this.errors = new Map();
    this.period=1;this.metric='temperature';this.visible=false;
    this.shadowRoot.innerHTML=`<style>${EnvironmentOverviewCard.styles}</style><button class="launcher" data-overview aria-haspopup="dialog"><span class="launcher-dot" aria-hidden="true"></span><span>Indoor conditions · <span class="launcher-range"></span></span><span class="launcher-rule"></span></button><dialog class="overview-dialog" aria-labelledby="env-overview-title"><header class="overview-header"><h2 id="env-overview-title" tabindex="-1">Environment</h2><button class="close" data-overview-close aria-label="Close Environment">×</button></header><section class="overview"></section></dialog><dialog class="room-dialog" aria-labelledby="env-room-title"><div class="sheet"></div></dialog>`;
    this.shadowRoot.addEventListener('click',event=>this.handleClick(event));
    this.dialog=this.shadowRoot.querySelector('.room-dialog');
    this.overviewDialog=this.shadowRoot.querySelector('.overview-dialog');
    // Capture on the persistent dialog: history updates replace the chart DOM.
    this.shadowRoot.addEventListener('pointerdown',event=>this.startSwipe(event));
    this.shadowRoot.addEventListener('pointerup',event=>this.finishSwipe(event));
    for(const type of ['pointercancel','lostpointercapture'])this.shadowRoot.addEventListener(type,()=>{this.swipe=null;});
    this.dialog.addEventListener('click',event=>{
      if(event.target!==this.dialog)return;
      const r=this.dialog.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)this.close();
    });
    this.dialog.addEventListener('close',()=>{this.room=null;this.swipe=null;});
    this.overviewDialog.addEventListener('click',event=>{if(event.target===this.overviewDialog)this.overviewDialog.close();});
    this.overviewDialog.addEventListener('close',()=>{this.visible=false;});
  }
  setConfig(config) {
    this.config=config;this.rooms=config.rooms||[];this.locals=config.local_readings||[];
    this.all=[...this.rooms,...this.locals];this.signature='';this.update();
  }
  set hass(value) {
    this._hass=value;
    const ids=this.ids();
    const signature=ids.map(id=>`${id}:${value.states[id]?.state}:${value.states[id]?.last_updated}`).join('|');
    if(signature!==this.signature){this.signature=signature;this.update();}
    if(this.visible)this.loadOverview();
  }
  connectedCallback() {
    this.timer=setInterval(()=>{if(this.visible){this.loadOverview();if(this.room)this.loadDetail();}},60000);
  }
  disconnectedCallback(){clearInterval(this.timer);this.swipe=null;if(this.dialog.open)this.close();if(this.overviewDialog.open)this.overviewDialog.close();}
  getCardSize(){return 1;}
  ids(){return [...new Set([...this.all?.flatMap(r=>[r.temperature,r.humidity,r.radon,...(r.sources||[]).flatMap(s=>[s.temperature,s.humidity])])||[],this.config?.outside].filter(Boolean))];}
  state(id,metric='temperature') {
    const s=this._hass?.states[id];
    return envValue(s?.state,s?.attributes?.unit_of_measurement,metric);
  }
  format(id,metric='temperature',digits=0) {
    const n=this.state(id,metric);return n===null?'—':`${n.toFixed(digits)}${metric==='humidity'?'%':metric==='radon'?'':'°'}`;
  }
  key(id,days){return `${id}:${days}`;}
  cachedHistory(id,days){
    const cached=ENV_PERIODS.filter(p=>p>=days).map(p=>this.cache.get(this.key(id,p))).filter(Boolean).sort((a,b)=>b.end-a.end)[0];
    return cached?{...cached,start:cached.end-days*ENV_DAY}:null;
  }
  async history(ids,days=1) {
    if(!this._hass || !ids.length)return;
    // Reuse a covering request already in flight. If it fails, the requested
    // shorter range can still load independently instead of inheriting failure.
    const waiting=new Set(ids.flatMap(id=>ENV_PERIODS.filter(p=>p>=days).map(p=>this.pending.get(this.key(id,p)))).filter(Boolean));
    if(waiting.size)await Promise.all(waiting);
    const now=Date.now();
    const needed=[...new Set(ids)].filter(id=>!this.pending.has(this.key(id,days)) &&
      now-(this.cachedHistory(id,days)?.at||0)>ENV_CACHE_MS &&
      now-(this.errors.get(this.key(id,days))||0)>ENV_CACHE_MS);
    if(!needed.length)return;
    const start=now-days*ENV_DAY;
    const request=(async()=>{
      try {
        const response=await this._hass.callApi('GET',`history/period/${new Date(start).toISOString()}?filter_entity_id=${encodeURIComponent(needed.join(','))}&end_time=${encodeURIComponent(new Date(now).toISOString())}&no_attributes`);
        if(!Array.isArray(response))throw new Error('Invalid history response');
        for(const id of needed){
          const rows=response.find(group=>group?.[0]?.entity_id===id)||[];
          this.cache.set(this.key(id,days),{rows,start,end:now,at:now});
          for(const period of ENV_PERIODS.filter(p=>p<=days))this.errors.delete(this.key(id,period));
        }
      }catch{
        for(const id of needed)this.errors.set(this.key(id,days),Date.now());
      }finally{
        for(const id of needed)this.pending.delete(this.key(id,days));
        if(this.isConnected && this.visible)this.update();
      }
    })();
    for(const id of needed)this.pending.set(this.key(id,days),request);
    return request;
  }
  loadOverview(){return this.history(this.rooms.map(r=>r.temperature||r.radon).filter(Boolean));}
  async loadDetail(preload=false){
    const room=this.room;if(!room)return;
    const ids=[room.temperature,room.humidity,room.radon].filter(Boolean);
    await this.history(ids,this.period);
    // Only the opened room warms long history, after its visible range settles.
    // One 30-day response supplies both 7d and 30d, for both room measurements.
    if(preload && this.isConnected && this.dialog.open && this.room===room)await this.history(ids,30);
  }
  selectPeriod(period){
    period=Number(period);
    if(!this.room || !ENV_PERIODS.includes(period) || period===this.period)return;
    this.period=period;this.renderDetail();this.loadDetail();
  }
  startSwipe(event){
    if(!event.isPrimary){this.swipe=null;return;}
    if(event.button!==0 || !this.dialog.open || !event.target.closest?.('.chart'))return;
    this.swipe={id:event.pointerId,x:event.clientX,y:event.clientY,room:this.room?.id,period:this.period};
    this.dialog.setPointerCapture(event.pointerId);
  }
  finishSwipe(event){
    const start=this.swipe;
    if(!start || start.id!==event.pointerId)return;
    this.swipe=null;
    if(!this.dialog.open || start.room!==this.room?.id || start.period!==this.period)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(Math.abs(dx)<40 || Math.abs(dx)<Math.abs(dy)*1.5)return;
    const next=Math.max(0,Math.min(ENV_PERIODS.length-1,ENV_PERIODS.indexOf(this.period)+(dx<0?1:-1)));
    event.stopPropagation();this.selectPeriod(ENV_PERIODS[next]);
  }
  data(id,metric,days=1){
    const cached=this.cachedHistory(id,days);if(!cached)return null;
    const points=envSeries(cached.rows,this._hass.states[id]?.attributes?.unit_of_measurement,metric,cached.start,cached.end);
    // A numeric Recorder state remains in effect until its next transition.
    // Extend only a known last state; never fill through an unavailable marker.
    const last=points.at(-1);
    if(last && last.v!==null && this.state(id,metric)!==null)points.push({t:cached.end,v:last.v});
    return {...cached,points};
  }
  spark(room){
    const metric=room.radon?'radon':'temperature',id=room[metric];
    const data=this.data(id,metric),plot=data&&envPlot(data.points,data.start,data.end,76,25,metric==='radon'?.6:4);
    if(!plot||plot.count<2)return `<span class="spark empty" aria-label="${this.errors.has(this.key(id,1))?'History unavailable':'Trend loading or no history'}">—</span>`;
    return `<svg class="spark" viewBox="0 0 76 25" role="img" aria-label="${envEscape(room.name)}: last 24 hours, ${plot.low.toFixed(1)} to ${plot.high.toFixed(1)} ${metric==='radon'?'pCi/L':'degrees Fahrenheit'}"><path d="${plot.path}"/></svg>`;
  }
  row(room){
    const radon=!!room.radon;
    return `<button class="reading ${radon?'radon':''}" data-room="${envEscape(room.id)}" aria-label="${envEscape(room.name)}, ${this.format(radon?room.radon:room.temperature,radon?'radon':'temperature',radon?1:0)} ${radon?'pCi/L':'Fahrenheit'}${room.humidity?', '+this.format(room.humidity,'humidity')+' humidity':''}, open details"><span class="room-name">${envEscape(room.name)}</span>${this.spark(room)}<span class="number">${this.format(radon?room.radon:room.temperature,radon?'radon':'temperature',radon?1:0)}${radon?'<small> pCi/L</small>':''}</span>${radon?'':`<span class="humidity">${room.humidity?this.format(room.humidity,'humidity'):''}</span>`}<span class="chevron" aria-hidden="true">›</span></button>`;
  }
  update(){
    if(!this.config||!this._hass)return;
    const root=this.shadowRoot.querySelector('.overview');
    const focused=this.shadowRoot.activeElement?.dataset;
    const temps=this.rooms.filter(r=>r.group==='living').map(r=>this.state(r.temperature)).filter(v=>v!==null);
    const incomplete=this.rooms.filter(r=>r.group==='living').some(r=>this.state(r.temperature)===null);
    const range=temps.length?`${Math.round(Math.min(...temps))}–${Math.round(Math.max(...temps))}°F`:'Unavailable';
    this.shadowRoot.querySelector('.launcher-range').textContent=range.replace('°F','°')+(incomplete?' · Partial':'');
    this.shadowRoot.querySelector('.launcher').setAttribute('aria-label',`Indoor conditions, living spaces ${range}${incomplete?', partial readings':''}. Open Environment`);
    const outside=this.format(this.config.outside);
    const wine=this.rooms.find(r=>r.id==='wine'),radon=this.rooms.find(r=>r.radon);
    root.innerHTML=`<div class="summary"><p>Living spaces ${range}${incomplete?' · Partial readings':''}<span class="summary-rule"></span></p><div>Outside ${outside==='—'?'unavailable':outside+'F'}${wine?` · Cellar ${this.state(wine.temperature)===null?'unavailable':this.format(wine.temperature)+'F'}`:''}${radon?` · Radon ${this.format(radon.radon,'radon',1)} pCi/L`:''}</div></div>
      <section class="group"><div class="column-labels"><span>Living spaces</span><span>24h</span><span>°F</span><span>RH</span><span></span></div>${this.rooms.filter(r=>r.group==='living').map(r=>this.row(r)).join('')}
      <div class="column-labels utility"><span>Utility spaces</span><span></span><span></span><span></span><span></span></div>${this.rooms.filter(r=>r.group==='utility').map(r=>this.row(r)).join('')}</section>`;
    if(this.room)this.renderDetail();
    if(focused?.room&&!this.dialog.open)root.querySelector(`[data-room="${CSS.escape(focused.room)}"]`)?.focus({preventScroll:true});
  }
  handleClick(event){
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.overview!==undefined){
      this.visible=true;this.update();this.overviewDialog.showModal();this.overviewDialog.querySelector("h2").focus({preventScroll:true});this.loadOverview();
    }else if(button.dataset.overviewClose!==undefined){this.overviewDialog.close();}
    else if(button.dataset.room){
      this.room=this.all.find(r=>r.id===button.dataset.room);if(!this.room)return;
      this.period=1;this.metric=this.room.radon?'radon':'temperature';this.renderDetail();
      this.swipe=null;
      if(!this.dialog.open)this.dialog.showModal();this.dialog.querySelector("h2").focus({preventScroll:true});this.loadDetail(true);
    }else if(button.dataset.period){this.selectPeriod(button.dataset.period);}
    else if(button.dataset.metric){this.metric=button.dataset.metric;this.renderDetail();}
    else if(button.dataset.close!==undefined)this.close();
  }
  close(){this.swipe=null;this.dialog.close();this.room=null;}
  renderDetail(){
    const room=this.room;if(!room)return;
    const sheet=this.shadowRoot.querySelector('.sheet');
    const focus=this.shadowRoot.activeElement?.dataset;
    const focusTitle=this.shadowRoot.activeElement?.id==='env-room-title';
    const id=room[this.metric],unit=this.metric==='radon'?'pCi/L':this.metric==='humidity'?'%':'°F';
    const value=this.state(id,this.metric),cached=this.data(id,this.metric,this.period);
    const plot=cached&&envPlot(cached.points,cached.start,cached.end,440,150,this.metric==='humidity'?10:this.metric==='radon'?.6:4);
    const periodLabel=this.period===1?'24 hours':`${this.period} days`;
    const source=room.source||'Local sensor';
    const updated=this._hass.states[id]?.last_updated;
    const updatedLabel=updated?new Date(updated).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Unavailable';
    const lo=plot?.low.toFixed(1),hi=plot?.high.toFixed(1);
    sheet.innerHTML=`<header><div><h2 id="env-room-title" tabindex="-1">${envEscape(room.name)}</h2><p class="muted">${envEscape(source)}</p></div><button class="close" data-close aria-label="Close room details">×</button></header>
      <div class="hero"><span class="hero-value">${value===null?'—':value.toFixed(this.metric==='radon'?1:0)}</span><span class="hero-unit">${unit}<small>Current ${this.metric}</small></span></div>
      <p class="updated">${value===null?'Reading unavailable':`Updated ${envEscape(updatedLabel)}`}</p>
      <div class="chart-controls">${room.temperature&&room.humidity?`<div class="metrics" role="group" aria-label="Measurement"><button data-metric="temperature" aria-pressed="${this.metric==='temperature'}">Temperature</button><button data-metric="humidity" aria-pressed="${this.metric==='humidity'}">Humidity</button></div>`:''}<div class="periods" role="group" aria-label="Chart timeframe">${[1,7,30].map(p=>`<button data-period="${p}" aria-pressed="${this.period===p}">${p===1?'24h':p+'d'}</button>`).join('')}</div></div>
      <div class="chart">${plot&&plot.count>1?`<div class="scale"><span>${plot.top.toFixed(1)}</span><span>${plot.bottom.toFixed(1)}</span></div><svg viewBox="0 0 440 150" preserveAspectRatio="none" role="img" aria-label="${envEscape(room.name)} ${this.metric}, last ${periodLabel}. Lowest ${lo}, highest ${hi} ${unit}."><path class="gridline" d="M0 1H440 M0 75H440 M0 149H440"/><path d="${plot.path}"/></svg>`:`<p class="history-message">${this.errors.has(this.key(id,this.period))?'History unavailable. Try again shortly.':this.pending.has(this.key(id,this.period))||!cached?'Loading history…':'No recorded history for this period.'}</p>`}</div>
      <div class="axis"><span>${cached?new Date(cached.start).toLocaleDateString(undefined,{month:'short',day:'numeric'}):''}</span><span>Last ${periodLabel}</span><span>${cached?new Date(cached.end).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):''}</span></div>
      ${plot?`<div class="range"><span>Lowest <strong>${lo} ${unit}</strong></span><span>Highest <strong>${hi} ${unit}</strong></span></div>`:''}
      ${room.humidity&&this.metric!=='humidity'?`<div class="fact"><span>Humidity</span><span>${this.format(room.humidity,'humidity')}</span></div>`:''}
      ${room.temperature&&this.metric==='humidity'?`<div class="fact"><span>Temperature</span><span>${this.state(room.temperature)===null?'Unavailable':this.format(room.temperature)+'F'}</span></div>`:''}
      ${room.note?`<p class="placement">${envEscape(room.note)}</p>`:''}
      ${(room.sources||[]).length?`<section class="sources"><h3>Other readings</h3>${room.sources.map(s=>`<div class="fact"><span>${envEscape(s.name)}</span><span>${s.temperature?this.format(s.temperature):''}${s.humidity?`${s.temperature?' · ':''}${this.format(s.humidity,'humidity')}`:''}</span></div>`).join('')}</section>`:''}
      ${this.locals.some(l=>l.room===room.id)?`<section class="sources"><h3>Around the room</h3><p class="placement">Local readings near appliances</p>${this.locals.filter(l=>l.room===room.id).map(l=>`<button class="local-row" data-room="${envEscape(l.id)}"><span>${envEscape(l.name)}</span><span>${this.format(l.temperature)} <span class="muted">· ${this.format(l.humidity,'humidity')}</span></span><span class="chevron">›</span></button>`).join('')}</section>`:''}`;
    if(focus?.period)sheet.querySelector(`[data-period="${focus.period}"]`)?.focus({preventScroll:true});
    if(focus?.metric)sheet.querySelector(`[data-metric="${focus.metric}"]`)?.focus({preventScroll:true});
    if(focusTitle)sheet.querySelector('h2')?.focus({preventScroll:true});
    if(focus?.close!==undefined)sheet.querySelector('[data-close]')?.focus({preventScroll:true});
  }
  static styles=`
    :host{display:block;color:var(--primary-text-color,#e8edf1);font-family:var(--primary-font-family,system-ui);--env-muted:#a3adb8;--env-line:rgba(166,180,193,.16);--env-trend:#86aa9a;--env-bg:#0d1b27;font-variant-numeric:tabular-nums}
    *{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}:is(button,summary,dialog,h2):focus{outline:none}button:focus-visible,summary:focus-visible{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}.close:focus-visible{text-decoration:none;background:#526173;border-radius:50%}
    .launcher{display:flex;align-items:center;gap:8px;width:100%;min-height:24px;padding:0 8px;text-align:left;font-size:12px;line-height:20px;font-weight:400;color:#9ca7b2}.launcher-dot{flex:0 0 3px;width:3px;height:3px;border-radius:50%;background:#b4a084}.launcher-range{white-space:nowrap}.launcher-rule{flex:1;height:1px;min-width:14px;background:rgba(53,64,71,.60)}.overview-header{padding:25px 24px 20px}.overview-dialog .overview{padding:0 24px 24px}.overview-dialog{width:min(540px,calc(100vw - 28px))}
    .overview{padding:0 10px 12px}.summary{padding:1px 0 14px}.summary p{display:flex;gap:16px;align-items:center;margin:0 0 6px;font-size:16px;line-height:1.45}.summary-rule{height:1px;background:var(--env-line);flex:1}.summary>div{font-size:12px;line-height:1.6;color:var(--env-muted)}
    .group{padding:0 0 4px}h3{font-size:16px;font-weight:550;letter-spacing:-.01em;margin:0 0 13px}.column-labels,.reading{display:grid;grid-template-columns:minmax(0,1fr) 60px 43px 42px 8px;column-gap:8px;align-items:center}.column-labels{font-size:10px;letter-spacing:.05em;color:var(--env-muted);margin:0 0 4px;text-align:right}.column-labels>span:first-child{text-align:left}.column-labels>span:nth-child(2){text-align:center}.utility{margin-top:17px}
    .reading{width:100%;text-align:left;min-height:44px;padding:6px 0;font-size:14px}.reading:hover,.local-row:hover{background:rgba(160,180,190,.045)}.room-name{line-height:1.3}.number{text-align:right;white-space:nowrap}.humidity{text-align:right;color:var(--env-muted);font-size:13px}.chevron{font-size:17px;color:#6f7d89}.spark{width:60px;height:25px;overflow:visible}.spark.empty{color:#60707b;text-align:center;font-size:11px}svg path{fill:none;stroke:var(--env-trend);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.radon .number{grid-column:3/5;font-size:14px}.number small{font-size:10px;color:var(--env-muted)}
    details{border-top:1px solid var(--env-line);padding-top:14px}summary{display:flex;justify-content:space-between;align-items:center;gap:10px;list-style:none;cursor:pointer;min-height:44px;font-size:14px}summary::-webkit-details-marker{display:none}summary small{display:block;font-size:11px;color:var(--env-muted);margin-top:5px}.detail-count{white-space:nowrap;color:var(--env-muted);font-size:11px}.detail-count .chevron{display:inline-block;margin-left:6px}details[open] .detail-count .chevron{transform:rotate(90deg)}.placement{font-size:12px;line-height:1.6;color:var(--env-muted);margin:10px 0}.local-row{width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto 8px;gap:10px;text-align:left;align-items:center;min-height:44px;padding:7px 0;font-size:13px}.muted{color:var(--env-muted)}
    dialog{position:fixed;margin:auto;width:min(540px,calc(100vw - 28px));max-height:calc(100dvh - 48px);padding:0;background:var(--env-bg);color:#e8edf1;border:1px solid rgba(162,180,195,.22);border-radius:26px;box-shadow:0 24px 90px #0006;overflow:auto;overscroll-behavior:contain}dialog::backdrop{background:rgba(2,8,18,.65);backdrop-filter:blur(7px)}.sheet{padding:25px 24px 27px}header{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}h2{font-family:Baskerville,Georgia,serif;font-size:clamp(27px,6vw,34px);font-style:italic;font-weight:400;line-height:1.08;letter-spacing:-.015em;margin:0}header p{font-size:12px;margin:8px 0 0}.close{font-size:28px;font-weight:300;line-height:1;min-width:44px;min-height:44px;margin:-9px -10px 0 0;color:#b9c4cb}.hero{display:flex;gap:13px;align-items:center;margin-top:27px}.hero-value{font-size:64px;line-height:1.1;font-weight:350;letter-spacing:-.035em}.hero-unit{font-size:19px;color:var(--env-muted)}.hero-unit small{display:block;font-size:11px;margin-top:7px;letter-spacing:0}.updated{font-size:10px;color:var(--env-muted);margin:8px 0 22px}.chart-controls{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--env-line);margin-bottom:20px}.metrics,.periods{display:flex;gap:6px}.chart-controls button{min-height:40px;padding:0 7px;font-size:12px;color:var(--env-muted);border-bottom:1px solid transparent}.chart-controls button[aria-pressed=true]{color:#e8edf1;border-bottom-color:#b8ae93}.chart{display:flex;gap:10px;height:150px;touch-action:pan-y pinch-zoom;user-select:none}.chart svg{width:calc(100% - 34px);height:150px;overflow:visible}.chart .gridline{stroke:var(--env-line);stroke-width:.7}.scale{width:28px;display:flex;flex-direction:column;justify-content:space-between;font-size:9px;color:var(--env-muted)}.history-message{margin:auto;color:var(--env-muted);font-size:12px}.axis{display:flex;justify-content:space-between;gap:8px;color:var(--env-muted);font-size:9px;margin:10px 0 20px}.range{display:flex;gap:30px;font-size:11px;color:var(--env-muted);padding-bottom:20px}.range strong{display:block;color:#e8edf1;font-size:20px;font-weight:400;margin-top:6px}.fact{display:flex;justify-content:space-between;gap:15px;padding:10px 0;font-size:13px;border-top:1px solid var(--env-line)}.fact>span:first-child{color:var(--env-muted)}.sources{margin-top:20px}.sources h3{font-size:14px;margin-bottom:8px}
    @media(max-width:370px){.overview{padding-left:5px;padding-right:5px}.column-labels,.reading{grid-template-columns:minmax(0,1fr) 45px 37px 35px 7px;column-gap:6px}.spark{width:45px}.reading{font-size:13px}.sheet{padding:23px 18px}.summary p{font-size:15px}}
  `;
}
if(!customElements.get('environment-overview-card'))customElements.define('environment-overview-card',EnvironmentOverviewCard);
window.customCards=window.customCards||[];
window.customCards.push({type:'environment-overview-card',name:'Environment overview',description:'Room conditions and quiet Recorder trends, with read-only room details.'});
