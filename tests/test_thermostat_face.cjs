const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const timers = new Map();
let timerId = 0;
const context = {
  HTMLElement: class { attachShadow() { this.shadowRoot = {}; } },
  customElements: {get() { return false; }, define() {}},
  document: {createElement() { return {}; }},
  setTimeout(fn) { timers.set(++timerId, fn); return timerId; },
  clearTimeout(id) { timers.delete(id); },
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('www/thermostat-face-card.js', 'utf8') + '\nthis.Card = ThermostatFaceCard;', context);
const plain = value => JSON.parse(JSON.stringify(value));
const select = () => ({dataset: {}, parentElement: {}, replaceChildren(...options) { this.options = options; }});

function face(entity = 'climate.dining_room') {
  const card = new context.Card(), calls = [];
  card.config = {entity, sensors: [], temperature: 'sensor.room', humidity: 'sensor.humidity'};
  for (const key of ['status', 'readout', 'degree', 'source', 'system', 'range']) card[key] = {};
  card.mode = select(); card.fan = select(); card.rows = [];
  card.adjustments = Object.fromEntries(['temperature', 'target_temp_low', 'target_temp_high'].map(field =>
    [field, {group: {classList: {toggle() {}}}, lower: {}, raise: {}, value: {}}]));
  card._hass = {
    connected: true,
    config: {unit_system: {temperature: '°F'}},
    states: {
      [entity]: {state: 'heat', attributes: {temperature: 54, min_temp: 45, max_temp: 90,
        current_temperature: 55, current_humidity: 38, hvac_action: 'idle',
        hvac_modes: ['heat', 'cool', 'heat_cool', 'off'], fan_mode: 'auto', fan_modes: ['auto', 'on']}},
      'sensor.room': {state: '60'}, 'sensor.humidity': {state: '31'},
    },
    async callService(...args) { calls.push(plain(args)); },
  };
  card.update();
  return {card, state: card.thermostat(), calls};
}

test('temperature respects device limits, reported increments, units and HVAC state', async () => {
  const {card, state, calls} = face();
  assert.equal(card.stepState(1), 55);
  state.attributes.temperature = 45; assert.equal(card.stepState(-1), null);
  state.attributes.temperature = 90; assert.equal(card.stepState(1), null);
  card._hass.config.unit_system.temperature = '°C';
  Object.assign(state.attributes, {temperature: 20, min_temp: 10, max_temp: 30});
  assert.equal(card.stepState(1), 20.5);
  state.attributes.target_temp_step = 0.2; assert.equal(card.stepState(1), 20.2);
  state.state = 'off'; await card.change(1); assert.equal(calls.length, 0);
});

test('one request at a time; displays acknowledged values and routes to the configured zone', async () => {
  const {card, state, calls} = face('climate.master_2');
  await card.change(1);
  assert.deepEqual(calls, [['climate', 'set_temperature', {temperature: 55}, {entity_id: 'climate.master_2'}]]);
  assert.equal(card.adjustments.temperature.value.textContent, '54°');
  assert(card.mode.disabled && card.fan.disabled);
  await card.change(1); await card.changeOption('fan_mode', 'on'); assert.equal(calls.length, 1);
  state.attributes.temperature = 55; card.update();
  assert.equal(card.pending, null); assert.equal(card.adjustments.temperature.value.textContent, '55°');
  assert.equal(card.mode.disabled, false);
});

test('mode and fan use supported values and wait for reported state', async () => {
  const {card, state, calls} = face();
  await card.changeOption('hvac_mode', 'made-up'); await card.changeOption('fan_mode', 'turbo');
  assert.equal(calls.length, 0);
  await card.changeOption('hvac_mode', 'cool');
  assert.equal(card.mode.value, 'heat');
  assert.deepEqual(calls[0], ['climate', 'set_hvac_mode', {hvac_mode: 'cool'}, {entity_id: 'climate.dining_room'}]);
  state.state = 'cool'; card.update(); assert.equal(card.pending, null); assert.equal(card.mode.value, 'cool');
  await card.changeOption('fan_mode', 'on'); assert.equal(card.fan.value, 'auto');
  assert.deepEqual(calls[1], ['climate', 'set_fan_mode', {fan_mode: 'on'}, {entity_id: 'climate.dining_room'}]);
  state.attributes.fan_mode = 'on'; card.update(); assert.equal(card.pending, null); assert.equal(card.fan.value, 'on');
});

test('heat/cool editing preserves both endpoints, prevents crossing and rejects missing endpoints', async () => {
  const {card, state, calls} = face();
  state.state = 'heat_cool'; Object.assign(state.attributes, {target_temp_low: 60, target_temp_high: 70}); card.update();
  assert.equal(card.range.hidden, false); assert.equal(card.adjustments.temperature.group.hidden, true);
  await card.change(1, 'target_temp_low');
  assert.deepEqual(calls[0][2], {target_temp_low: 61, target_temp_high: 70});
  state.attributes.target_temp_low = 61; card.update(); assert.equal(card.pending, null);
  state.attributes.target_temp_low = 69; assert.equal(card.stepState(1, 'target_temp_low'), null);
  assert.equal(card.stepState(-1, 'target_temp_high'), null);
  state.attributes.target_temp_high = null; assert.equal(card.stepState(1, 'target_temp_low'), null);
  card._hass.config.unit_system.temperature = '°C'; state.attributes.target_temp_low = -5;
  Object.assign(state.attributes, {min_temp: -10, max_temp: 30});
  assert.equal(card.stepState(1, 'target_temp_low'), null);
});

test('offline and unavailable states never dispatch writes or present unknown targets as zero', async () => {
  const {card, state, calls} = face();
  card._hass.connected = false; await card.change(1); await card.changeOption('hvac_mode', 'off');
  assert.equal(calls.length, 0);
  card._hass.connected = true; state.state = 'unavailable'; card.update();
  await card.changeOption('fan_mode', 'on'); assert.equal(calls.length, 0);
  assert.equal(card.adjustments.temperature.value.textContent, '—'); assert(card.mode.disabled);
  state.state = 'heat'; state.attributes.temperature = ' '; card.update();
  assert.equal(card.adjustments.temperature.value.textContent, '—');
  assert.equal(card.stepState(1), null);
});

test('errors, external mode changes and timeouts release the guard without inventing success', async () => {
  const {card, state} = face();
  card._hass.callService = async () => { throw new Error('rejected'); };
  await card.change(1); assert.equal(card.pending, null); assert.match(card.status.textContent, /Couldn’t/);
  card._hass.callService = async () => {};
  await card.change(1); state.state = 'cool'; card.update();
  assert.equal(card.pending, null); assert.match(card.status.textContent, /mode changed/);
  await card.changeOption('fan_mode', 'on'); timers.get(card.pending.timer)();
  assert.equal(card.pending, null); assert.match(card.status.textContent, /hasn’t confirmed/);
  await card.change(1); const id = card.pending.timer; card.disconnectedCallback();
  assert.equal(timers.has(id), false); assert.equal(card.pending, null);
});
