const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let Card;
const root = {innerHTML:'', querySelectorAll:()=>[], querySelector:()=>null};
class Element {attachShadow(){this.shadowRoot={...root};return this.shadowRoot;} }
const context = {HTMLElement:Element,customElements:{define:(name,klass)=>{Card=klass;},get:()=>undefined},window:{customCards:[],confirm:()=>false},console,Intl,Date,URL,Set,Map,JSON,Number,String,Array,Math,document:{}};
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
assert.match(card.shadowRoot.innerHTML,/All upcoming dates/);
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

// Documentary uncertainty must not turn a reconciled owner report into an
// open bill. Failed delivery and subsequent live drift still need attention.
const reported = {id:'bonticou-de-franchise-tax',kind:'annual_cycle',title:'Delaware tax',
  source_label:'Estate · entity-compliance register',completion_basis:'owner_reported',sync_state:'waiting',verified_at:'2026-12-23T20:00:00Z',
  helper_entity:'input_text.de_cycle',helper_value:'2026',due_entity:'sensor.de_due',next_due:'2027-06-01',
  summary:'Prior payment recalled; next tax year 2026 is due June 1, 2027.'};
card._hass.states['input_text.de_cycle']={state:'2026'};
card._hass.states['sensor.de_due']={state:'2027-06-01'};
assert.equal(card.recordNeedsAttention(reported),false);
assert.equal(card.recordNotice(reported).badge,'Completion reported');
assert.doesNotMatch(card.recordNotice(reported).details.after_action || "",/Send the confirmation|Ask Eames/);
card._hass.states['sensor.house_records'].attributes.records=[reported];
assert.doesNotMatch(card.renderRecords([reported]),/Still open|Waiting on confirmation/);
assert.match(card.renderRecords([reported]),/On file/);
assert.equal(card.recordNeedsAttention({...reported,verified_at:undefined}),true);
assert.equal(card.recordNeedsAttention({...reported,sync_state:'pending'}),true);
card._hass.states['input_text.de_cycle']={state:'2025'};
assert.equal(card.recordNeedsAttention(reported),true);
assert.match(card.recordNotice(reported).badge,/Reminder changed/);

assert.match(card.renderDetailSheet(card.recordNotice(reported)),/Estate · Reminder checked/);

// A record opens as a short note; attribution and history remain available
// without turning a missing receipt into another instruction to the owner.
card._hass.states['input_text.de_cycle']={state:'2026'};
const delaware=card.recordNotice({...reported,
  summary:'Tax year 2025: Trevor said, “I am pretty sure I paid it.” The next tax year is 2026, due 2027-06-01.',
  facts:['Next tax year: 2026','Next deadline: 2027-06-01','Owner statement recorded: 2026-12-23'],
  timeline:['Next cycle due: 2027-06-01']});
const delawareSheet=card.renderDetailSheet(delaware);
const delawareFirst=delawareSheet.split('<details')[0];
assert.match(delawareFirst,/Next due Jun 1, 2027/);
assert.match(delawareFirst,/recall paying.*receipt is still unconfirmed/);
assert.match(delawareFirst,/Next tax year: 2026/);
assert.doesNotMatch(delawareFirst,/Owner statement recorded|Trevor said|What happens next|Timeline|Last reminder check/);
assert.match(card.recordNotice({...reported,sync_state:'pending'}).details.brief_summary,/receipt is still unconfirmed/);
assert.match(delawareSheet,/I am pretty sure I paid it/);
assert.match(delawareSheet,/<details[^>]*data-extra-detail="record:bonticou-de-franchise-tax"\s*>/);
assert.doesNotMatch(delawareSheet,/>Close<\/button>/);
card._detailMoreOpen.add(delaware.id);
assert.match(card.renderDetailSheet(delaware),/<details[^>]*data-extra-detail[^>]* open>/);

// A future filing retains its copyable portal identifier and state fee in the
// first view, but cannot expose a completion action before its action window.
const filing={id:'bonticou-real-assets-ny-biennial-2027',title:'New York statement',
  group:'Business admin',state:'upcoming',date:'2027-06-30',url:'https://example.test/filing',
  actions:[{label:'Filed',service:'script.mark_filed',confirm:true}],
  details:{summary:'File the 2027 New York biennial statement in the state portal.',
    facts:[{label:'File number',value:'1234567',copy_value:'1234567'},'State fee: $9','Filing opens: June 1, 2027'],
    after_action:'Mark filed only after state acceptance.'}};
const filingFirst=card.renderDetailSheet(filing).split('<details')[0];
assert.match(filingFirst,/data-copy-value="1234567"/);
assert.match(filingFirst,/State fee: \$9/);
assert.match(filingFirst,/data-open=/);
assert.doesNotMatch(filingFirst,/data-action-for=/);
const actionable=card.renderDetailSheet({...filing,state:'due'}).split('<details')[0];
assert.match(actionable,/data-action-for=.*data-action-index="0"/);

// Safety guidance stays in the first view. Supporting telemetry is retained,
// and untrusted source strings remain escaped in both parts of the sheet.
const hazard={id:'ting-watch',title:'Ting watch',state:'active',severity:'critical',
  narrative:'Electrical hazard reported',url:'/calm-mobile/home',
  details:{facts:['Hazard status: Confirmed','Voltage: 118 V','Warning: <script>unsafe</script>']}};
const hazardSheet=card.renderDetailSheet(hazard);
const hazardFirst=hazardSheet.split('<details')[0];
assert.match(hazardFirst,/Electrical hazard reported/);
assert.match(hazardFirst,/cannot shut off power/);
assert.match(hazardFirst,/Hazard status: Confirmed/);
assert.match(hazardFirst,/&lt;script&gt;unsafe/);
assert.doesNotMatch(hazardSheet,/<script>/);
assert.match(hazardSheet,/Voltage: 118 V/);
assert.doesNotMatch(hazardFirst,/Voltage: 118 V/);
const declaredSafety=card.renderDetailSheet({...hazard,details:{
  essential_facts:['Leave the affected circuit off.'],note:'Follow the electrician’s instructions.',
  facts:['Leave the affected circuit off.','Source reviewed yesterday.']}}).split('<details')[0];
assert.match(declaredSafety,/Leave the affected circuit off/);
assert.match(declaredSafety,/Follow the electrician/);
assert.equal((declaredSafety.match(/Leave the affected circuit off/g) || []).length,1);
assert.doesNotMatch(delawareSheet,/Next deadline: Jun 1, 2027|Next cycle due: Jun 1, 2027/);
console.log('Compact sheet, disclosure, safety, copyable identifiers and action-window checks passed.');

// Escape must work even after a live rerender has moved focus outside the
// sheet; the global listener must also be removed when the card disconnects.
let listener;
context.window.addEventListener=(name,fn,capture)=>{assert.equal(name,'keydown');assert.equal(capture,true);listener=fn;};
context.window.removeEventListener=(name,fn,capture)=>{assert.equal(name,'keydown');assert.equal(fn,listener);assert.equal(capture,true);listener=null;};
card.connectedCallback();card._detailItemId=delaware.id;
let prevented=false,stopped=false;
listener({key:'Escape',defaultPrevented:false,preventDefault(){prevented=true;},stopPropagation(){stopped=true;}});
assert.equal(card._detailItemId,null);assert.equal(prevented,true);assert.equal(stopped,true);
prevented=false;
listener({key:'Escape',defaultPrevented:false,preventDefault(){prevented=true;},stopPropagation(){}});
assert.equal(prevented,false);
card.disconnectedCallback();assert.equal(listener,null);

// Observed navigation/content failures: a live alert is not a dated event,
// self-links cannot pretend to be useful destinations, and paused renewal is
// distinct from expiry or completion.
assert.equal(card.isInUpcomingWindow({state:'active',date:tomorrow}),false);
assert.equal(card.isInUpcomingWindow({state:'active',date:tomorrow,show_in_upcoming:true}),true);
assert.equal(card.destination({id:'nwp-parking-pass-2026',url:'/calm-mobile/notices'}),null);
assert.equal(card.destination({id:'piano-tuning',url:'/calm-mobile/home'}),null);
const pausedPassport=card.renderDetailSheet({id:'trevor-passport',title:'Trevor passport',date:inWeek,state:'upcoming',narrative:'Snoozed',url:'/calm-mobile/notices'});
assert.match(pausedPassport,/Expires /);assert.match(pausedPassport,/Renewal reminders are paused/);
assert.match(pausedPassport,/U.S. passport renewal/);assert.doesNotMatch(pausedPassport,/Open page|data-open="\/calm-mobile\/notices"/);
const tax=card.recordNotice({id:'school-tax-jan-2027',kind:'tax_cycle',title:'School tax',sync_state:'recorded',cycle_state:'open',due_on:inWeek,summary:'Second installment, unpaid at the December 20 check.',facts:['Amount: $12,162.62','Parcel: example-parcel']});
const taxFirst=card.renderDetailSheet(tax).split('<details')[0];
assert.match(taxFirst,/Amount: \$12,162.62/);assert.match(taxFirst,/data-copy-value="example-parcel"/);
assert.match(taxFirst,/North Castle tax bills/);assert.doesNotMatch(taxFirst,/Open page|portal/);
const paidTax=card.recordNotice({...tax.record,cycle_state:'paid'});
assert.equal(paidTax.record_summary,'Paid');assert.equal(paidTax.date,'');
const env=card.noticeDetail({id:'environment-guard',narrative:'Bedroom low temp',details:{after_action:'Snooze basement 24h',tracking:'Basement humidity'},actions:[]});
assert.equal(env.summary,'Master low temp');assert.equal(env.afterAction,'');assert.doesNotMatch(env.tracking,/humidity/i);
assert.equal(card.noticeDetail({id:'espresso-maintenance',narrative:'Clean',details:{brief_summary:'Backflush with water only.'}}).summary,'Backflush with water only.');

// Keyboard containment is behavioral: Tab enters the sheet from the page,
// wraps at either end, and leaves normal movement inside the sheet alone.
let focus='';
const controlA={focus:()=>focus='first'},controlB={focus:()=>focus='last'};
card.sheetControls=()=>[controlA,controlB];card.connectedCallback();card._detailItemId='test';
function tab(active,shiftKey=false){card.shadowRoot.activeElement=active;let blocked=false;listener({key:'Tab',shiftKey,defaultPrevented:false,preventDefault(){blocked=true;},stopPropagation(){}});return blocked;}
assert.equal(tab(null),true);assert.equal(focus,'first');
assert.equal(tab(controlB),true);assert.equal(focus,'first');
assert.equal(tab(controlA,true),true);assert.equal(focus,'last');
assert.equal(tab(controlA),false);
card._detailItemId=null;card.disconnectedCallback();
console.log('Named destinations, tax facts, calendar semantics and keyboard containment checks passed.');

// The future Delaware item must not borrow this year's paid status. Its tax
// year comes from the linked owning record for that exact next deadline.
card._hass.states['sensor.house_records'].attributes.records=[{...reported,facts:['Next tax year: 2026']}];
const futureTax={id:'bonticou-de-franchise-tax-2027',title:'Delaware tax',state:'upcoming',date:'2027-06-01',basis_date:'2027-05-01',details:{facts:['Current status: Paid for 2026']}};
const futureSheet=card.renderDetailSheet(futureTax);
assert.match(futureSheet,/Next annual LLC tax/);assert.match(futureSheet,/Reminders begin May 1, 2027/);
assert.match(futureSheet,/Tax year: 2026/);assert.doesNotMatch(futureSheet,/Paid for 2026|this year/);
const futureNy=card.renderDetailSheet({...filing,basis_date:'2027-06-01',details:{...filing.details,facts:[...filing.details.facts,'Due: June 30, 2027']}});
assert.match(futureNy.split('<details')[0],/Filing opens Jun 1, 2027/);
assert.doesNotMatch(futureNy,/Due: June 30, 2027/);
for(const id of ['wine-warranty','wine-cleaning','wine-charcoal','wine-rating-plate'])assert.equal(card.destination({id,url:'/calm-mobile/wine'}),null);
assert.equal(card.noticeDetail({id:'piano-tuning',basis_date:'2026-09-11',basis_prefix:'based on',basis_suffix:'tuning'}).supportingFacts[0],'Last tuning: Sep 11, 2026');
assert.match(card.noticeDetail({id:'northwest-roth-registered-agent-renewal-2027',narrative:'Review the Roth LLC registered-agent renewal.'}).summary,/Roth LLC/);
console.log('Future-cycle status, filing window, care destination and supporting-date checks passed.');

assert.doesNotMatch(card.renderDetailSheet({...futureTax,state:"due"}),/Paid for 2026|this year/);
