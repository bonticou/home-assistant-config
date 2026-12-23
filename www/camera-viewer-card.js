// One stream at a time; all media stays behind Home Assistant's existing auth.
const cameraDay = 86400000;
const cameraActivityCache = new Map();
const cameraMotionCache = new Map();
let cameraFoldersPromise;
const cameraNameKey = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function cameraMediaChildren(node) { return (node?.children || []).filter(item => item.can_play && item.media_class === 'video'); }
function cameraEventCaption(title) {
  const text = String(title || 'Recorded event');
  const clock = text.match(/\b(\d{1,2}):(\d{2}):\d{2}\s*(AM|PM)?/i);
  let time = text;
  if (clock) {
    const hour = Number(clock[1]);
    time = `${hour % 12 || 12}:${clock[2]} ${clock[3]?.toUpperCase() || (hour >= 12 ? 'PM' : 'AM')}`;
  }
  const label = text.includes('Object Detection - ') ? text.split('Object Detection - ')[1]
    : text.includes('Audio Detection - ') ? text.split('Audio Detection - ')[1]
    : text.includes('Motion Event') ? 'Motion' : text.includes('Ring Event') ? 'Doorbell' : 'Recorded event';
  return { time, label };
}
function cameraMotionStart(rows, start) {
  let previous, latest = 0;
  for (const row of rows) {
    const at = Date.parse(row.last_changed || row.last_updated);
    if (row.state === 'on' && previous === 'off' && at > start) latest = Math.max(latest, at);
    previous = row.state;
  }
  return latest;
}
function cameraDeepElements(root) {
  const result = [];
  function visit(node) {
    for (const child of node?.children || []) {
      result.push(child); if (child.shadowRoot) visit(child.shadowRoot); visit(child);
    }
  }
  visit(root); return result;
}
const cameraViewerStyles = `
 :host{display:block;color:#e5e8ed;font:400 14px/1.4 var(--primary-font-family,system-ui,sans-serif)}
 [hidden]{display:none!important} *{box-sizing:border-box} .sheet{background:#101b29;border:1px solid #293544;border-radius:24px;overflow:hidden;padding:12px 14px 8px}
 header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px}
 h2{font:italic 400 clamp(27px,8.6vw,34px)/1.08 Baskerville,Georgia,serif;letter-spacing:-.015em;font-synthesis:none;margin:0}
 button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px;padding:8px}
 button:disabled{opacity:.45;cursor:default} button:focus{outline:none} button:focus-visible{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px} button.icon:focus-visible{background:#526173}
 .icon{width:44px;flex:none;display:grid;place-items:center} ha-icon{--mdc-icon-size:20px}
 .stage{position:relative;aspect-ratio:16/9;background:#080f18;border-radius:5px;overflow:hidden;touch-action:pan-y}
 .stage>*{display:block;width:100%;height:100%} .stage video{object-fit:contain}
 .live-picture{--ha-card-border-width:0;--ha-card-border-radius:0;--ha-card-background:transparent;--ha-card-box-shadow:none}
 .status{display:flex;justify-content:space-between;align-items:baseline;gap:10px;min-height:43px;padding:11px 2px;color:#9eacbc;font-size:12px}
 .signal{display:flex;align-items:center;gap:7px;flex:none;color:#d9e1e7}.dot{width:6px;height:6px;border-radius:50%;background:#8d99a7}.dot[data-live]{background:#86b69b}
 .motion{text-align:right}.controls{display:flex;align-items:center;justify-content:space-between;gap:4px;border-block:1px solid #293544}
 .controls button{display:flex;align-items:center;justify-content:center;gap:7px;font-size:12px;padding:8px 2px}
 .message{margin:8px 0 0;color:#b6c2cf;font-size:12px}.message:empty{display:none}
 .activity{padding:15px 0 12px} .section-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
 h3{font-size:15px;font-weight:500;margin:0}.period{font-size:11px;color:#9eacbc}
 .filmstrip{display:flex;gap:9px;overflow-x:auto;padding:2px 1px 6px;scroll-snap-type:x proximity}
 .event{flex:0 0 calc((100% - 18px)/3);min-width:95px;padding:0;text-align:left;scroll-snap-align:start;line-height:1.4}
 .thumb{position:relative;display:block;aspect-ratio:16/9;background:#1c2938;border-radius:7px;overflow:hidden;margin-bottom:5px}
 .thumb img{width:100%;height:100%;object-fit:cover}.thumb ha-icon{position:absolute;bottom:3px;left:4px;--mdc-icon-size:17px;filter:drop-shadow(0 1px 3px #000)}
 .event-time{display:block;font-size:12px}.event-type{display:block;font-size:11px;color:#9eacbc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .empty{font-size:12px;color:#9eacbc;margin:4px 0 8px}.activity-actions{display:flex;gap:14px}.activity-actions button{font-size:12px;color:#c7d0da;padding:0}
 nav{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #293544;padding-top:5px;touch-action:pan-y}
 .camera-label{text-align:center;font-size:13px}.count{display:block;font-size:11px;color:#9eacbc;margin-top:1px}
 .stage:fullscreen{background:#000;display:grid;place-items:center;width:100%;height:100%;border-radius:0}.stage:fullscreen>*{max-height:100vh}
 @media(max-width:360px){.sheet{padding-inline:10px}.status{font-size:11px}.controls button{font-size:11px}}
`;
class CameraViewerCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this._index=0;this._generation=0;this._activityGeneration=0;this._muted=true;this._mode='live';this._thumbUrls=[];this._lastMotion=new Map();}
  setConfig(config){
    if(!Array.isArray(config.cameras)||!config.cameras.length)throw Error('Camera list required');
    this.config=config;this._index=Math.max(0,config.cameras.findIndex(c=>c.entity===config.entity));
    this.build();if(this.isConnected&&this._hass)this.selectCamera(this._index);
  }
  get camera(){return this.config.cameras[this._index];}
  set hass(hass){
    const before=this._hass;this._hass=hass;
    if(this.picture)this.picture.hass=hass;
    for(const camera of this.config?.cameras||[])for(const id of camera.motion||[]){
      if(hass.states[id]?.state==='on'&&before?.states[id]?.state==='off')this._lastMotion.set(camera.entity,Date.parse(hass.states[id].last_changed));
    }
    if(this.isConnected&&this.config&&!this._started)this.selectCamera(this._index);
    this.updateStatus();
  }
  connectedCallback(){
    this._ticker=window.setInterval(()=>this.updateStatus(),750);
    if(this.config&&this._hass)this.selectCamera(this._index);
  }
  disconnectedCallback(){window.clearInterval(this._ticker);this._generation++;this._started=false;this.stopMedia();this.clearThumbnails();}
  getCardSize(){return 7;}
  build(){
    this.shadowRoot.innerHTML=`<style>${cameraViewerStyles}</style><article class="sheet" aria-labelledby="camera-title">
      <header><h2 id="camera-title"></h2><button class="icon close" aria-label="Close camera"><ha-icon icon="mdi:close"></ha-icon></button></header>
      <div class="stage" aria-label="Camera video"></div>
      <div class="status"><span class="signal"><span class="dot"></span><span class="connection" aria-live="polite">Connecting</span></span><span class="motion"></span></div>
      <div class="controls"><button class="sound" aria-label="Turn camera sound on"><ha-icon icon="mdi:volume-off"></ha-icon><span>Sound off</span></button><button class="return" hidden>Return to live</button><button class="fullscreen"><ha-icon icon="mdi:fullscreen"></ha-icon>Full screen</button></div>
      <p class="message" role="status"></p><section class="activity" aria-labelledby="activity-title"><div class="section-head"><h3 id="activity-title">Recent activity</h3><span class="period">Last 24 hours</span></div><div class="filmstrip"></div><p class="empty">Loading recent activity…</p><div class="activity-actions"><button class="retry" hidden>Try again</button><button class="older" hidden>Look back 7 days</button></div></section>
      <nav aria-label="Switch camera"><button class="icon prev" aria-label="Previous camera"><ha-icon icon="mdi:chevron-left"></ha-icon></button><div class="camera-label"><span class="camera-name"></span><span class="count"></span></div><button class="icon next" aria-label="Next camera"><ha-icon icon="mdi:chevron-right"></ha-icon></button></nav>
    </article>`;
    this.$=selector=>this.shadowRoot.querySelector(selector);this.stage=this.$('.stage');
    this.$('.close').onclick=()=>this.dispatchEvent(new CustomEvent('ll-custom',{bubbles:true,composed:true,detail:{browser_mod:{service:'browser_mod.close_popup',data:{}}}}));
    this.$('.prev').onclick=()=>this.step(-1);this.$('.next').onclick=()=>this.step(1);
    this.$('.sound').onclick=()=>this.toggleSound();this.$('.fullscreen').onclick=()=>this.fullscreen();
    this.$('.return').onclick=()=>this.startLive(this._generation);this.$('.retry').onclick=()=>this.loadActivity(this._generation,this._days||1,true);
    this.$('.older').onclick=()=>this.loadActivity(this._generation,7);
    for(const area of [this.stage,this.$('nav')]){
      area.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0&&this._mode==='live'&&!e.composedPath().some(node=>node.tagName==='BUTTON')){this._swipe={id:e.pointerId,x:e.clientX,y:e.clientY};area.setPointerCapture(e.pointerId);}});
      area.addEventListener('pointerup',e=>{const s=this._swipe;this._swipe=null;if(!s||s.id!==e.pointerId)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){this._suppressClick=true;this.step(dx<0?1:-1);}});
      area.addEventListener('pointercancel',()=>{this._swipe=null;});
    }
    this.stage.onclick=()=>{if(this._suppressClick){this._suppressClick=false;return;}if(this._mode==='live')this.fullscreen();};
  }
  step(direction){this.selectCamera((this._index+direction+this.config.cameras.length)%this.config.cameras.length);}
  async selectCamera(index){
    this._index=index;this._started=true;const generation=++this._generation;this._days=1;this._muted=true;this._swipe=null;
    this.$('h2').textContent=this.camera.name;this.$('.camera-name').textContent=this.camera.name;this.$('.count').textContent=`${index+1} of ${this.config.cameras.length}`;
    this.$('.prev').disabled=this.$('.next').disabled=this.config.cameras.length<2;this.$('.message').textContent='';
    this.startLive(generation);this.loadActivity(generation);this.loadMotion(generation);this.updateStatus();
  }
  stopMedia(){
    for(const video of cameraDeepElements(this.stage).filter(e=>e.tagName==='VIDEO')){video.pause();if(video===this.clip){video.removeAttribute('src');video.load();}}
    this.picture=null;this.clip=null;this.stage?.replaceChildren();
  }
  async startLive(generation){
    this._mode='live';this._clipSelection=null;this._mediaError='';this.$('.message').textContent='';this.stopMedia();this.$('.return').hidden=true;this.updateStatus();
    try{
      const helpers=await window.loadCardHelpers();if(generation!==this._generation||!this.isConnected||this._mode!=='live')return;
      const picture=helpers.createCardElement({type:'picture-entity',entity:this.camera.entity,camera_image:this.camera.entity,camera_view:'live',aspect_ratio:'16x9',fit_mode:'contain',show_name:false,show_state:false,tap_action:{action:'none'},hold_action:{action:'none'}});
      picture.className='live-picture';picture.hass=this._hass;this.picture=picture;this.stage.append(picture);
    }catch{if(generation===this._generation){this._mediaError='Video unavailable';this.$('.message').textContent='Could not open this camera. Switch cameras or reopen to retry.';}}
  }
  updateStatus(){
    if(!this.$||!this._hass||!this.config)return;
    const elements=cameraDeepElements(this.stage);const stream=elements.find(e=>e.tagName==='HA-CAMERA-STREAM');
    const video=this.clip||stream?.videoElement||elements.find(e=>e.tagName==='VIDEO'&&e.readyState>=2)||elements.find(e=>e.tagName==='VIDEO');
    for(const el of elements){if(['HA-CAMERA-STREAM','HA-HLS-PLAYER','HA-WEB-RTC-PLAYER','VIDEO'].includes(el.tagName)){el.muted=this._muted;if(el.tagName==='VIDEO'&&this._mode==='live')el.controls=false;}}
    if(this._mode==='live'&&video&&video.paused&&this._playAttempt!==video){
      this._playAttempt=video;video.play().catch(()=>{});
    }
    const state=this._hass.states[this.camera.entity];
    let status=this._mode==='clip'?'Recorded clip':'Connecting';
    if(this._mode==='live'){
      if(!state||state.state==='unavailable')status='Unavailable';
      else if(video?.readyState>=2&&!video.paused&&!video.ended)status='Live';
      else if(video?.error)status='Video unavailable';
      else if(elements.some(e=>e.tagName==='IMG'&&e.complete&&e.naturalWidth))status='Preview';
    }
    if(this._mediaError)status=this._mediaError;
    this.$('.connection').textContent=status;this.$('.dot').toggleAttribute('data-live',status==='Live');
    const active=(this.camera.motion||[]).some(id=>this._hass.states[id]?.state==='on');const last=this._lastMotion.get(this.camera.entity);
    const mins=last?Math.max(0,Math.floor((Date.now()-last)/60000)):0;
    this.$('.motion').textContent=active?'Motion now':last?`Last motion ${mins<1?'just now':mins<60?mins+' min ago':mins<1440?Math.floor(mins/60)+' hr ago':Math.floor(mins/1440)+' days ago'}`:'No recent motion time';
    this.$('.sound').disabled=!video;this.$('.sound span').textContent=this._muted?'Sound off':'Sound on';
    this.$('.sound ha-icon').setAttribute('icon',this._muted?'mdi:volume-off':'mdi:volume-high');this.$('.sound').setAttribute('aria-label',this._muted?'Turn camera sound on':'Mute camera');
  }
  toggleSound(){this._muted=!this._muted;this.updateStatus();}
  async fullscreen(){
    try{const video=cameraDeepElements(this.stage).find(e=>e.tagName==='VIDEO');if(this.stage.requestFullscreen)await this.stage.requestFullscreen();else if(video?.webkitEnterFullscreen)video.webkitEnterFullscreen();else this.$('.message').textContent='Full screen is not available in this browser.';}
    catch{this.$('.message').textContent='Could not open full screen. Try again once the video is playing.';}
  }
  async loadMotion(generation){
    const camera=this.camera;const start=Date.now()-7*cameraDay;
    const cached=cameraMotionCache.get(camera.entity);
    if(cached&&Date.now()-cached.at<120000){if(cached.time)this._lastMotion.set(camera.entity,Math.max(cached.time,this._lastMotion.get(camera.entity)||0));this.updateStatus();return;}
    try{
      const rows=await this._hass.callApi('GET',`history/period/${new Date(start).toISOString()}?filter_entity_id=${encodeURIComponent((camera.motion||[]).join(','))}&end_time=${encodeURIComponent(new Date().toISOString())}&no_attributes`);
      const latest=Math.max(0,...rows.map(series=>cameraMotionStart(series,start)),this._lastMotion.get(camera.entity)||0);
      cameraMotionCache.set(camera.entity,{at:Date.now(),time:latest});
      if(latest)this._lastMotion.set(camera.entity,latest);if(generation===this._generation)this.updateStatus();
    }catch{/* Do not turn a history failure into a false motion timestamp. */}
  }
  async cameraFolder(camera){
    const browse=media_content_id=>this._hass.callWS({type:'media_source/browse_media',media_content_id});
    if(!cameraFoldersPromise)cameraFoldersPromise=browse('media-source://unifiprotect').catch(error=>{cameraFoldersPromise=null;throw error;});
    const root=await cameraFoldersPromise;
    const matches=(root.children||[]).filter(child=>cameraNameKey(child.title)===cameraNameKey(camera.name));
    if(matches.length!==1)throw Error('Camera media folder unavailable');
    return matches[0].media_content_id;
  }
  clearThumbnails(){for(const url of this._thumbUrls)URL.revokeObjectURL(url);this._thumbUrls=[];}
  async loadActivity(generation,days=1,force=false){
    const request=++this._activityGeneration;
    const camera=this.camera;this._days=days;const key=`${camera.entity}:${days}`;
    this.clearThumbnails();this.$('.filmstrip').replaceChildren();this.$('.empty').textContent='Loading recent activity…';
    this.$('.period').textContent=days===1?'Last 24 hours':'Last 7 days';this.$('.retry').hidden=true;this.$('.older').hidden=true;
    try{
      let cached=cameraActivityCache.get(key);
      if(force||!cached||Date.now()-cached.at>120000){
        const folder=await this.cameraFolder(camera);if(generation!==this._generation||request!==this._activityGeneration||!this.isConnected)return;
        const result=await this._hass.callWS({type:'media_source/browse_media',media_content_id:`${folder}:all:recent:${days}`});
        cached={at:Date.now(),items:cameraMediaChildren(result).slice(0,6)};cameraActivityCache.set(key,cached);
      }
      if(generation!==this._generation||request!==this._activityGeneration||!this.isConnected)return;
      this.$('.empty').textContent=cached.items.length?'':`No recorded events in the last ${days===1?'24 hours':'7 days'}.`;
      this.$('.older').hidden=days!==1;this.$('.retry').hidden=false;this.$('.retry').textContent='Refresh';
      for(const item of cached.items)this.addEvent(item,generation);
    }catch{if(generation===this._generation&&request===this._activityGeneration&&this.isConnected){this.$('.empty').textContent='Recent clips are unavailable right now.';this.$('.retry').hidden=false;this.$('.retry').textContent='Try again';}}
  }
  async addEvent(item,generation){
    const button=document.createElement('button');button.className='event';button.title=item.title;button.setAttribute('aria-label',`Play ${item.title}`);
    const thumb=document.createElement('span');thumb.className='thumb';const image=document.createElement('img');image.alt='';
    const play=document.createElement('ha-icon');play.setAttribute('icon','mdi:play');thumb.append(image,play);
    const {time,label}=cameraEventCaption(item.title);const stamp=document.createElement('span');stamp.className='event-time';stamp.textContent=this._days===7?`${String(item.title).split(' ')[0]} · ${time}`:time;
    const type=document.createElement('span');type.className='event-type';type.textContent=label;button.append(thumb,stamp,type);
    button.onclick=()=>this.playEvent(item,generation);this.$('.filmstrip').append(button);
    if(item.thumbnail)try{
      const response=await this._hass.fetchWithAuth(item.thumbnail);if(!response.ok)throw Error('Thumbnail unavailable');const blob=await response.blob();
      if(generation!==this._generation||!button.isConnected)return;
      const url=URL.createObjectURL(blob);this._thumbUrls.push(url);image.src=url;
    }catch{image.remove();}
  }
  async playEvent(item,generation){
    this._mode='clip';this._mediaError='Loading clip';this.stopMedia();this.$('.return').hidden=false;this.$('.message').textContent=`${cameraEventCaption(item.title).label} · ${cameraEventCaption(item.title).time}`;this.updateStatus();
    const selection=Symbol();this._clipSelection=selection;
    try{
      const media=await this._hass.callWS({type:'media_source/resolve_media',media_content_id:item.media_content_id});
      if(generation!==this._generation||!this.isConnected||this._mode!=='clip'||selection!==this._clipSelection)return;
      const video=document.createElement('video');video.controls=true;video.autoplay=true;video.playsInline=true;video.muted=this._muted;
      video.src=this._hass.hassUrl(media.url);video.onloadeddata=()=>{this._mediaError='';this.updateStatus();};video.onerror=()=>{this._mediaError='Clip unavailable';this.updateStatus();};
      this.clip=video;this.stage.append(video);video.play().catch(()=>{this._mediaError='Tap play';this.updateStatus();});
    }catch{if(generation===this._generation&&selection===this._clipSelection){this._mediaError='Clip unavailable';this.updateStatus();}}
  }
}
if(!customElements.get('camera-viewer-card'))customElements.define('camera-viewer-card',CameraViewerCard);
