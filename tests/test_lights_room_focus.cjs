const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {
  HTMLElement: class { attachShadow() {} },
  customElements: {get() { return false; }, define() {}},
  CustomEvent: class { constructor(type, options) { this.type = type; Object.assign(this, options); } },
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('www/lights-room-focus-card.js', 'utf8') + '\nthis.Card = LightsRoomFocusCard;', context);
const plain = value => JSON.parse(JSON.stringify(value));
const popupIds = ['lights-schedules-popup', 'lights-overrides-popup', 'vacation-mode-popup'];
const config = () => ({settings: {chips: popupIds.map(id => ({tap_action: {
  action: 'fire-dom-event', browser_mod: {service: 'browser_mod.popup', data: {popup_card_id: id}},
}}))}});

test('settings preserve exact configured destinations and dispatch only a local popup event', () => {
  const cfg = config(), before = JSON.stringify(cfg);
  const entries = context.settingsEntries(cfg);
  assert.deepEqual(plain(entries.map(entry => entry.popup)), popupIds);
  const card = new context.Card(), events = [];
  card.dispatchEvent = event => events.push(event);
  card._hass = {callService() { throw new Error('Settings navigation must not call a device service'); }};
  entries.forEach(entry => card._openSettings(entry.action));
  assert.equal(JSON.stringify(cfg), before);
  events.forEach((event, index) => {
    assert.equal(event.type, 'll-custom');
    assert.equal(event.bubbles && event.composed, true);
    assert.equal(event.detail, cfg.settings.chips[index].tap_action);
  });
});

test('unrecognized settings retain the original card instead of silently losing actions', () => {
  const cfg = config();
  cfg.settings.chips[0].tap_action.browser_mod.service = 'browser_mod.sequence';
  assert.equal(context.settingsEntries(cfg), null);
  assert.equal(context.settingsEntries({settings: {type: 'entities'}}), null);
  const duplicate = config();
  duplicate.settings.chips[1] = duplicate.settings.chips[0];
  assert.equal(context.settingsEntries(duplicate), null);
});

test('Vacation derives observed phase and distinguishes off, unknown and houseguest pause', () => {
  const states = {'input_boolean.vacation_mode': {state: 'on'},
    'sensor.vacation_activity_window': {state: 'evening', attributes: {detail_phase: 'evening_lived_in'}}};
  assert.deepEqual(plain(context.vacationStatus(states)), {visible: true, label: 'Evening presence', uncertain: false});
  states['sensor.vacation_activity_window'].attributes.detail_phase = 'guest_paused';
  assert.equal(context.vacationStatus(states).label, 'Paused for houseguests');
  states['sensor.vacation_activity_window'].state = 'unavailable';
  assert.equal(context.vacationStatus(states).label, 'Status unavailable');
  states['input_boolean.vacation_mode'].state = 'off';
  assert.equal(context.vacationStatus(states).visible, false);
  assert.equal(context.vacationStatus(states).label, 'Off');
  assert.equal(context.vacationStatus({}).label, 'Status unavailable');
});

test('room summaries distinguish off, partially unavailable, on and fully unavailable', () => {
  const card = new context.Card();
  const entry = {room: {lights: [{entity: 'light.a'}, {entity: 'light.b'}]}, status: {}, value: {}, off: {}, offLabel: {}};
  card.config = {scene_entity: 'input_select.scene'}; card.scenes = []; card.lights = []; card.rooms = [entry];
  card.vacationStripe = {dataset: {}}; card.vacationLabel = {};
  for (const [a, b, hidden, label] of [
    ['off', 'off', false, 'Lights off'],
    ['off', 'unavailable', false, 'Available lights off'],
    ['on', 'off', true, 'Lights off'],
    ['unavailable', 'unknown', true, 'Available lights off'],
  ]) {
    card._hass = {states: {'light.a': {state: a}, 'light.b': {state: b}}};
    card._sync();
    assert.equal(entry.off.hidden, hidden);
    assert.equal(entry.offLabel.textContent, label);
  }
  assert.equal(entry.status.textContent, 'Unavailable');
});

test('existing switch, special script, transition and brightness routing is retained', async () => {
  const card = new context.Card(), calls = [];
  card._hass = {states: {'light.a': {state: 'off'}, 'switch.a': {state: 'on'}}};
  card._call = (...args) => calls.push(plain(args));
  card._toggle({entity: 'light.a'});
  card._toggle({entity: 'light.a', toggle_script: 'foyer_chandelier_toggle'});
  card._toggle({entity: 'switch.a'});
  card._setBrightness({entity: 'light.a'}, 45);
  card._setBrightness({entity: 'light.a'}, 0);
  card._toggle({entity: 'light.missing'});
  card._setBrightness({entity: 'light.missing'}, 70);
  assert.deepEqual(calls, [
    ['script', 'light_transition_toggle', {light_entity: 'light.a', transition_seconds: 3}],
    ['script', 'foyer_chandelier_toggle'], ['switch', 'toggle', {}, {entity_id: 'switch.a'}],
    ['light', 'turn_on', {brightness_pct: 45}, {entity_id: 'light.a'}],
    ['light', 'turn_off', {}, {entity_id: 'light.a'}],
  ]);
});
