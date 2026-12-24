const styles = `
  :host {
    display: block;
    color-scheme: dark;
    color: #edf0f1;
    --midnight-page: #071321;
    --midnight-surface: #101e2c;
    --midnight-muted: #a6b2bd;
    --midnight-line: #273542;
    --midnight-track: #34414b;
    --midnight-fill: #cbb993;
    background: var(--midnight-page);
    box-sizing: border-box;
    padding: 12px 8px 20px;
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  button, summary { color: inherit; font: inherit; cursor: pointer; }
  button:focus, summary:focus, input:focus { outline: none; }
  button:focus-visible, summary:focus-visible {
    text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px;
  }
  input:focus-visible { filter: brightness(1.5); }
  h1, h2, p { margin: 0; }
  h1 { font: italic 400 36px/1.15 Baskerville, "Times New Roman", serif; letter-spacing: -.5px; }
  h2 { display: flex; align-items: center; gap: 10px; font-size: 13px; line-height: 1.4; font-weight: 400; color: var(--midnight-muted); margin: 0 0 10px; }
  h2::after { content: ""; flex: 1; height: 1px; background: var(--midnight-line); }
  .scenes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0; margin-top: 20px; border: 1px solid #283541; border-radius: 13px; overflow: hidden; }
  .scene {
    display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 7px; min-height: 66px;
    padding: 8px 2px; background: #101c28; position: relative;
    border: 0; border-radius: 0; font-size: 12px; font-weight: 400; text-align: center;
  }
  .scene + .scene { border-left: 1px solid #283541; }
  .scene[aria-pressed="true"] { background: #24251f; color: var(--calm-pale-yellow, #efcd96); }
  .scene[aria-pressed="true"]::after { content: ""; position: absolute; bottom: 5px; width: 18px; height: 1px; background: currentColor; }
  .check { display: none; }
  ha-icon { --mdc-icon-size: 18px; flex: none; }
  summary { list-style: none; }
  summary::-webkit-details-marker { display: none; }
  details[open] > summary .chevron { transform: rotate(180deg); }
  .chevron { --mdc-icon-size: 16px; color: var(--midnight-muted); }
  .settings { margin: 8px 0 16px; border: 0; }
  .settings > summary {
    display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 9px 0;
    font-size: 14px; color: var(--midnight-muted);
  }
  .settings > summary .chevron { margin-left: auto; }
  .settings-menu { padding: 0 0 8px 28px; }
  .settings-entry { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 60px; padding: 11px 0; border: 0; background: transparent; text-align: left; }
  .settings-entry > span { flex: 1; min-width: 0; font-size: 14px; }
  .settings-entry small { display: block; margin-top: 2px; color: var(--midnight-muted); font-size: 12px; line-height: 1.45; }
  .vacation-stripe { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 6px 0; border: 0; background: transparent; color: var(--midnight-muted); font-size: 13px; text-align: left; }
  .vacation-stripe::after { content: ""; height: 1px; flex: 1; background: #303a3b; margin-left: 3px; }
  .vacation-dot { width: 5px; height: 5px; flex: none; border-radius: 50%; background: #94b0a1; }
  .vacation-stripe[data-uncertain="true"] .vacation-dot { background: transparent; border: 1px solid var(--midnight-muted); }
  .room { background: var(--midnight-surface); border: 1px solid #1e2d3a; border-radius: 14px; margin-bottom: 8px; }
  .room > summary { display: flex; align-items: center; gap: 11px; min-height: 66px; padding: 14px; }
  .room-name { flex: 1; min-width: 0; }
  .room-name strong { display: block; font-size: 16px; font-weight: 500; }
  .room-name small { display: block; margin-top: 3px; }
  .room-name small, .value { color: var(--midnight-muted); font-size: 12px; }
  .room-off { color: #9ba7b2; line-height: 0; }
  .room-off ha-icon { --mdc-icon-size: 18px; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap;
  }
  .value { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .room > summary .value { font-size: 13px; }
  .room-body { padding: 0 14px 8px; }
  .room > summary > .chevron { transform: rotate(-90deg); }
  .room[open] > summary > .chevron { transform: none; }
  .master { padding-bottom: 4px; border-bottom: 1px solid var(--midnight-line); }
  .master-head, .light summary, .unavailable-row, .controls {
    display: flex; align-items: center; gap: 9px; min-height: 44px;
  }
  .label { flex: 1; min-width: 0; font-size: 13px; }
  .light { border-bottom: 1px solid var(--midnight-line); }
  .light:last-child { border: 0; }
  .dot { width: 5px; height: 5px; border-radius: 50%; background: transparent; flex: none; }
  [data-on="true"] .dot { background: var(--midnight-fill); }
  .unavailable-row { color: var(--midnight-muted); }
  .power, .info {
    flex: none; display: grid; place-items: center; width: 44px; height: 44px;
    border: 0; border-radius: 50%; background: transparent; color: var(--midnight-muted); padding: 0;
  }
  .power[aria-pressed="true"] { background: #343a45; color: var(--midnight-fill); }
  button:disabled { opacity: .6; cursor: default; }
  .dimmer {
    --level: 0%; appearance: none; -webkit-appearance: none;
    display: block; flex: 1; width: 100%; min-width: 0; height: 44px;
    margin: 0; background: transparent; accent-color: var(--midnight-fill);
  }
  .dimmer::-webkit-slider-runnable-track {
    height: 4px; border-radius: 4px;
    background: linear-gradient(to right, var(--midnight-fill) var(--level), var(--midnight-track) var(--level));
  }
  .dimmer::-webkit-slider-thumb {
    appearance: none; -webkit-appearance: none; width: 15px; height: 15px;
    border-radius: 50%; background: var(--midnight-fill); margin-top: -5.5px;
  }
  .dimmer::-moz-range-track { height: 4px; border-radius: 4px; background: var(--midnight-track); }
  .dimmer::-moz-range-progress { height: 4px; border-radius: 4px; background: var(--midnight-fill); }
  .controls { padding-bottom: 4px; }
  .error { color: #ffd0c5; font-size: 13px; margin-top: 10px; }
`;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name, className) {
  const node = element("ha-icon", className);
  node.setAttribute("icon", name);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function lightStatus(state) {
  const on = state?.state === "on";
  const available = on || state?.state === "off";
  const brightness = state?.attributes?.brightness;
  const percent = on && Number.isFinite(brightness) ? Math.round(brightness * 100 / 255) : null;
  return {on, available, percent, label: !available ? "Unavailable" : !on ? "Off" : percent === null ? "On" : `${percent}%`};
}

function vacationStatus(states) {
  const mode = states['input_boolean.vacation_mode']?.state;
  const sensor = states['sensor.vacation_activity_window'];
  const phase = sensor?.attributes?.detail_phase;
  const labels = {
    morning_glow: 'Morning glow', daylight: 'Daylight watch',
    evening_lived_in: 'Evening presence', late_glow: 'Late glow',
    night_quiet: 'Night watch', guest_paused: 'Paused for houseguests',
  };
  const known = sensor && !['unknown', 'unavailable'].includes(sensor.state) && labels[phase];
  return {visible: mode === 'on', label: mode === 'off' ? 'Off' : mode === 'on' && known ? labels[phase] : 'Status unavailable', uncertain: !known || phase === 'guest_paused'};
}

// Reuse the configured popup actions; the menu itself never changes house state.
function settingsEntries(config) {
  const definitions = {
    'lights-schedules-popup': ['Schedules', 'Door, stairs & foyer'],
    'lights-overrides-popup': ['Overrides', 'Guest and sleep holds'],
    'vacation-mode-popup': ['Vacation lighting', ''],
  };
  const chips = config.settings?.chips;
  if (!Array.isArray(chips) || chips.length !== 3) return null;
  const entries = chips.map(chip => {
    const action = chip.tap_action;
    const popup = action?.browser_mod?.data?.popup_card_id;
    const definition = definitions[popup];
    return definition && action.action === 'fire-dom-event' && action.browser_mod.service === 'browser_mod.popup'
      ? {popup, action, label: definition[0], subtitle: definition[1]} : null;
  });
  return entries.every(Boolean) && new Set(entries.map(entry => entry.popup)).size === 3 ? entries : null;
}

class LightsRoomFocusCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: "open"});
  }

  setConfig(config) {
    if (!config.scene_entity || !Array.isArray(config.scenes) || !Array.isArray(config.rooms) || !config.settings) {
      throw new Error("Room focus requires scenes, a scene entity, rooms and a settings card");
    }
    this.config = config;
    this.lights = [];
    this.rooms = [];
    this.menuEntries = settingsEntries(config);
    this.vacationSubtitle = null;
    const style = element("style", "", styles);
    const root = element("section");
    const sceneGrid = element("div", "scenes");
    sceneGrid.setAttribute("aria-label", "Scenes");
    this.scenes = config.scenes.map(scene => {
      const button = this._button("scene", scene.name, scene.icon, () =>
        this._call("script", "turn_on", {}, {entity_id: scene.entity}));
      const check = element("span", "check", "✓");
      check.setAttribute("aria-hidden", "true");
      button.append(element("span", "", scene.name), check);
      sceneGrid.append(button);
      return {scene, button};
    });
    const settings = element("details", "settings");
    const summary = element("summary");
    summary.append(icon("mdi:tune-variant"), element("span", "", "Schedules & settings"), icon("mdi:chevron-down", "chevron"));
    const settingsBody = element("div");
    settings.append(summary, settingsBody);
    settings.addEventListener("toggle", () => {
      if (settings.open && !this.settingsReady) this._mountSettings(config, settingsBody);
    });
    this.settingsCard = null;
    this.settingsReady = false;
    this.settingsLoading = false;
    const vacationAction = this.menuEntries?.find(entry => entry.popup === 'vacation-mode-popup')?.action;
    this.vacationStripe = element('button', 'vacation-stripe');
    this.vacationStripe.type = 'button';
    this.vacationStripe.hidden = true;
    const vacationDot = element('span', 'vacation-dot');
    vacationDot.setAttribute('aria-hidden', 'true');
    this.vacationLabel = element('span');
    this.vacationStripe.append(vacationDot, this.vacationLabel);
    this.vacationStripe.addEventListener('click', () => { if (vacationAction) this._openSettings(vacationAction); });
    this.error = element("p", "error");
    this.error.setAttribute("role", "alert");
    this.error.hidden = true;
    root.append(element("h1", "", "Lights"), sceneGrid, this.vacationStripe, settings, this.error, element("h2", "", "Rooms"));
    for (const room of config.rooms) root.append(this._room(room));
    this.shadowRoot.replaceChildren(style, root);
    if (this._hass) this._sync();
  }

  set hass(hass) {
    const previous = this._hass?.states;
    this._hass = hass;
    if (this.settingsCard) this.settingsCard.hass = hass;
    if (this.config && previous !== hass.states) this._sync(previous);
  }

  getCardSize() { return 12; }

  async _mountSettings(config, body) {
    if (this.menuEntries) {
      const menu = element('div', 'settings-menu');
      for (const entry of this.menuEntries) {
        const button = element('button', 'settings-entry');
        button.type = 'button';
        const copy = element('span', '', entry.label);
        const subtitle = element('small', '', entry.subtitle);
        if (entry.popup === 'vacation-mode-popup') {
          this.vacationSubtitle = subtitle;
          subtitle.textContent = vacationStatus(this._hass?.states || {}).label;
        }
        copy.append(subtitle);
        button.append(copy, icon('mdi:chevron-right', 'chevron'));
        button.addEventListener('click', () => this._openSettings(entry.action));
        menu.append(button);
      }
      body.replaceChildren(menu);
      this.settingsReady = true;
      return;
    }
    if (this.settingsLoading) return;
    this.settingsLoading = true;
    try {
      const helpers = await window.loadCardHelpers();
      if (this.config !== config || !body.isConnected) return;
      this.settingsCard = helpers.createCardElement(config.settings);
      this.settingsCard.hass = this._hass;
      body.replaceChildren(this.settingsCard);
      this.settingsReady = true;
    } catch {
      body.textContent = "Lighting settings could not load. Close and reopen to retry.";
    } finally {
      if (this.config === config) this.settingsLoading = false;
    }
  }

  _openSettings(action) {
    this.dispatchEvent(new CustomEvent('ll-custom', {bubbles: true, composed: true, detail: action}));
  }

  _button(className, label, symbol, handler) {
    const button = element("button", className);
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.append(icon(symbol));
    button.addEventListener("click", handler);
    return button;
  }

  _room(room) {
    const panel = element("details", "room");
    panel.open = Boolean(room.expanded);
    const summary = element("summary");
    const heading = element("span", "room-name");
    const status = element("small");
    const value = element("span", "value");
    const off = element("span", "room-off");
    const offLabel = element("span", "sr-only", "Lights off");
    off.append(icon("mdi:lightbulb-off-outline"), offLabel);
    off.hidden = true;
    heading.append(element("strong", "", room.name), status);
    summary.append(heading);
    if (room.group) summary.append(value);
    summary.append(off, icon("mdi:chevron-down", "chevron"));
    const body = element("div", "room-body");
    if (room.group) body.append(this._light(room.group, room.name, true));
    for (const light of room.lights) body.append(this._light(light, room.name));
    panel.append(summary, body);
    this.rooms.push({room, status, value, off, offLabel});
    return panel;
  }

  _light(light, room, group = false) {
    const name = group ? room : `${room} · ${light.name}`;
    const panel = element(group ? "div" : "details", group ? "master" : "light");
    const heading = element(group ? "div" : "summary", group ? "master-head" : "");
    const value = element("span", "value");
    const power = this._button("power", `${name} power`, "mdi:power", () => this._toggle(light));
    const info = this._button("info", `${name} details`, "mdi:information-outline", () => {
      this.dispatchEvent(new CustomEvent("hass-more-info", {bubbles: true, composed: true, detail: {entityId: light.entity}}));
    });
    const unavailable = element("div", "unavailable-row");
    unavailable.append(icon("mdi:lan-disconnect"), element("span", "label", light.name), element("span", "value", "Unavailable"));
    unavailable.hidden = true;
    const dimmer = light.entity.startsWith("light.") ? element("input", "dimmer") : null;
    if (!group) heading.append(element("span", "dot"));
    heading.append(element("span", "label", group ? "Room brightness" : light.name), value);
    const controls = element("div", "controls");
    if (dimmer) {
      dimmer.type = "range";
      dimmer.min = 0;
      dimmer.max = 100;
      dimmer.setAttribute("aria-label", `${name} brightness`);
      dimmer.addEventListener("input", () => {
        dimmer.style.setProperty("--level", `${dimmer.value}%`);
        value.textContent = dimmer.valueAsNumber ? `${dimmer.value}%` : "Off";
      });
      dimmer.addEventListener("change", () => this._setBrightness(light, dimmer.valueAsNumber));
      controls.append(dimmer);
    }
    if (group) heading.append(power);
    else {
      heading.append(icon("mdi:chevron-down", "chevron"));
      controls.append(power, info);
    }
    panel.append(heading, controls);
    this.lights.push({light, panel, power, value, dimmer, unavailable, group});
    if (group) return panel;
    const wrapper = element("div", "light");
    panel.classList.remove("light");
    wrapper.append(panel, unavailable);
    return wrapper;
  }

  _sync(previous) {
    const states = this._hass.states;
    const vacation = vacationStatus(states);
    this.vacationStripe.hidden = !this.menuEntries || !vacation.visible;
    this.vacationStripe.dataset.uncertain = String(vacation.uncertain);
    this.vacationLabel.textContent = `Vacation · ${vacation.label}`;
    if (this.vacationSubtitle) this.vacationSubtitle.textContent = vacation.label;
    const changed = entity => !previous || previous[entity] !== states[entity];
    if (changed(this.config.scene_entity) || this.scenes.some(({scene}) => changed(scene.entity))) {
      const current = states[this.config.scene_entity]?.state;
      for (const {scene, button} of this.scenes) {
        button.setAttribute("aria-pressed", String(current === scene.name));
        button.disabled = !lightStatus(states[scene.entity]).available;
      }
    }
    for (const {room, status, value, off, offLabel} of this.rooms) {
      if (!room.lights.some(light => changed(light.entity)) && !(room.group && changed(room.group.entity))) continue;
      const individual = room.lights.map(light => lightStatus(states[light.entity]));
      const on = individual.filter(light => light.on).length;
      const offline = individual.filter(light => !light.available).length;
      const allUnavailable = offline === individual.length;
      const group = room.group ? lightStatus(states[room.group.entity]) : null;
      const count = on ? `${on} ${on === 1 ? "light" : "lights"} on` : "";
      const availability = allUnavailable ? "Unavailable" : offline ? `${offline} unavailable` : "";
      status.textContent = [count, availability].filter(Boolean).join(" · ");
      status.hidden = !status.textContent;
      off.hidden = Boolean(on || allUnavailable || group?.on);
      offLabel.textContent = offline ? "Available lights off" : "Lights off";
      if (group) {
        value.textContent = group.label;
        value.hidden = group.label === "Off" || (allUnavailable && !group.available);
      }
    }
    for (const {light, panel, power, value, dimmer, unavailable, group} of this.lights) {
      if (!changed(light.entity)) continue;
      const state = states[light.entity];
      const current = lightStatus(state);
      panel.dataset.on = String(current.on);
      if (!group) {
        panel.hidden = !current.available;
        unavailable.hidden = current.available;
      }
      power.disabled = !current.available;
      power.setAttribute("aria-pressed", String(current.on));
      if (!dimmer?.matches(":active")) value.textContent = current.label;
      if (dimmer) {
        const modes = state?.attributes?.supported_color_modes;
        dimmer.hidden = !current.available || (Array.isArray(modes) && modes.every(mode => mode === "onoff" || mode === "unknown"));
        if (!dimmer.matches(":active")) {
          dimmer.value = current.percent ?? (current.on ? 100 : 0);
          dimmer.style.setProperty("--level", `${dimmer.value}%`);
        }
      }
    }
  }

  _toggle(light) {
    if (!lightStatus(this._hass?.states[light.entity]).available) return;
    const [domain] = light.entity.split(".");
    if (domain === "switch") return this._call("switch", "toggle", {}, {entity_id: light.entity});
    if (light.toggle_script) return this._call("script", light.toggle_script);
    return this._call("script", "light_transition_toggle", {light_entity: light.entity, transition_seconds: 3});
  }

  _setBrightness(light, percent) {
    if (!lightStatus(this._hass?.states[light.entity]).available) return;
    const target = {entity_id: light.entity};
    return percent === 0 ? this._call("light", "turn_off", {}, target) :
      this._call("light", "turn_on", {brightness_pct: percent}, target);
  }

  async _call(domain, service, data = {}, target) {
    this.error.hidden = true;
    try {
      await this._hass.callService(domain, service, data, target);
    } catch {
      this.error.textContent = "Home Assistant couldn’t complete the lighting action. Try again.";
      this.error.hidden = false;
    }
  }
}

if (!customElements.get("lights-room-focus-card")) {
  customElements.define("lights-room-focus-card", LightsRoomFocusCard);
}
