const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let Card;
const root = {innerHTML:'', querySelectorAll:()=>[], querySelector:()=>null};
class Element {attachShadow(){this.shadowRoot={...root};return this.shadowRoot;} }
const context = {HTMLElement:Element,customElements:{define:(name,klass)=>{Card=klass;},get:()=>undefined},window:{customCards:[],confirm:()=>false},console,Intl,Date,Set,Map,JSON,Number,String,Array,Math,document:{}};
vm.runInNewContext(fs.readFileSync('www/house-notices-card.js','utf8'),context);
const card = new Card();card.setConfig({});
const tomorrow = new Date(Date.now()+86400000).toISOString().slice(0,10);
const inWeek = new Date(Date.now()+7*86400000).toISOString().slice(0,10);
card.hass = {states:{
 'sensor.house_notice_timeline':{attributes:{items_json:JSON.stringify([
  {id:'ready',title:'Annual filing',state:'due',date:inWeek,actions:[]},
  {id:'soon',title:'Coffee care',state:'upcoming',date:tomorrow,actions:[]}
 ])}},
 'sensor.house_notice_history':{attributes:{events_json:'[]'}},
 'sensor.house_records':{state:'1',attributes:{records:[{id:'piano-tuning',title:'Piano',sync_state:'verified',helper_entity:'input_datetime.piano_last_tuned',helper_value:'2026-09-11',due_entity:'sensor.piano_next_tuning_due',next_due:'2027-09-11'}]}},
 'input_datetime.piano_last_tuned':{state:'2026-09-11'},
 'sensor.piano_next_tuning_due':{state:'2027-09-11'}
}};
assert.match(card.shadowRoot.innerHTML,/Notes from the desk/);
assert.equal(card.shadowRoot.innerHTML.includes('With Eames'),true);
assert.match(card.shadowRoot.innerHTML,/Needs attention/);
assert.match(card.shadowRoot.innerHTML,/Coming up/);
assert.match(card.shadowRoot.innerHTML,/Further ahead/);
assert.doesNotMatch(card.shadowRoot.innerHTML,/>Recent</);
assert.equal(card.isAttentionItem({state:'due',date:inWeek}),true);
assert.equal(card.recordNeedsAttention(card.houseRecords()[0]),false);
card._hass.states['input_datetime.piano_last_tuned'].state='2026-10-01';
assert.equal(card.recordNeedsAttention(card.houseRecords()[0]),true);
card._page='records';card.render();
assert.match(card.shadowRoot.innerHTML,/Still open/);
assert.match(card.shadowRoot.innerHTML,/Reminder changed/);
assert.equal(card.shadowRoot.innerHTML.includes('<h1 class="page-title">House notes'),false);
assert.match(card.renderItem({id:'unsafe',title:'<script>bad</script>',date:'',narrative:''}),/&lt;script&gt;/);
assert.doesNotMatch(card.renderItem({id:'unsafe',title:'<script>bad</script>',date:'',narrative:''}),/<script>/);
card._page='calendar';card.render();assert.match(card.shadowRoot.innerHTML,/Next two months/);
console.log('House notes rendering, action-window, escaping and live-drift checks passed.');

let renders=0; const originalRender=card.render.bind(card); card.render=()=>{renders++;originalRender();};
card.hass={...card._hass,states:{...card._hass.states,'sensor.unrelated':{state:'changed'}}};
assert.equal(renders,0);
card.hass={...card._hass,states:{...card._hass.states,'input_datetime.piano_last_tuned':{state:'2026-11-01'}}};
assert.equal(renders,1);

const annual = {id:'casey-winston-wy-annual-report',title:'Wyoming report',sync_state:'verified',helper_entity:'input_text.wy_cycle',helper_value:'2027',due_entity:'sensor.wy_due',next_due:'2028-01-01',completion_entity:'input_datetime.wy_paid',completion_value:'2026-12-15 00:00:00'};
card._hass.states['input_text.wy_cycle']={state:'2027'};
card._hass.states['sensor.wy_due']={state:'2028-01-01'};
card._hass.states['input_datetime.wy_paid']={state:'2026-12-15 00:00:00'};
assert.equal(card.recordNeedsAttention(annual),false);
card._hass.states['input_datetime.wy_paid']={state:'2026-12-23 00:00:00'};
assert.equal(card.recordNeedsAttention(annual),true);
