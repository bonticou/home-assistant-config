const ACTION_LABELS = {
  heating: "Heating", cooling: "Cooling", idle: "System idle",
  fan: "Fan running", off: "System off", drying: "Drying",
};

const MODE_LABELS = { heat: "Heat", cool: "Cool", heat_cool: "Heat / cool", off: "Off", auto: "Auto", fan_only: "Fan only", dry: "Dry" };

function numeric(value) {
  if (value == null || String(value).trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function degrees(value) {
  return value === null ? "—" : `${value}°`;
}

class ThermostatFaceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    if (!config.entity || !Array.isArray(config.sensors)) {
      throw new Error("Thermostat face requires a climate entity and room sensors.");
    }
    this.config = config;
    this.clearPending();
    this.build();
    this.update();
  }

  set hass(hass) {
    this._hass = hass;
    this.update();
  }

  disconnectedCallback() {
    this.clearPending();
    if (this.status) this.status.textContent = "";
  }

  sensor(ids) {
    for (const id of Array.isArray(ids) ? ids : [ids]) {
      const reading = numeric(this._hass.states[id]?.state);
      if (reading !== null) return reading;
    }
    return null;
  }

  build() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; color: #f4f7fc; --quiet: #b2bdcc; --line: rgba(198, 215, 236, .12); font-size: 13px; }
        *, *::before, *::after { box-sizing: border-box; }
        [hidden] { display: none !important; }
        p, dl, dd { margin: 0; }
        .reading { padding: 8px 0 16px; text-align: center; }
        .current { display: inline-flex; align-items: flex-start; font-size: 72px; font-weight: 350; letter-spacing: -.06em; line-height: .95; font-variant-numeric: tabular-nums; }
        .degree { font-size: .46em; line-height: 1; margin: 5px 0 0 5px; }
        .source { margin-top: 4px; font-size: 13px; color: #e0e6ef; }
        .system { margin-top: 5px; color: var(--quiet); font-size: 12px; }
        .adjust {
          display: grid; grid-template-columns: 44px minmax(0,1fr) 44px; align-items: center;
          gap: 8px; padding: 5px; max-width: 244px; margin: auto;
          border: 1px solid var(--line); border-radius: 18px; background: rgba(6, 15, 26, .28);
          box-shadow: inset 0 1px 3px rgba(0, 0, 0, .12);
        }
        .adjust.read-only { grid-template-columns: minmax(0,1fr); min-height: 44px; }
        button {
          min-width: 44px; min-height: 44px; padding: 0; border: 1px solid var(--line); border-radius: 13px;
          background: linear-gradient(150deg, rgba(222, 234, 250, .11), rgba(172, 196, 226, .04));
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, .07);
          color: inherit; font: inherit; font-size: 23px; cursor: pointer; touch-action: manipulation;
        }
        button:active { background: rgba(222, 234, 250, .17); }
        button:focus-visible, select:focus-visible { outline: none; background-color: rgba(222, 234, 250, .18); }
        button:disabled, select:disabled { opacity: .45; cursor: default; }
        .range { display: grid; gap: 8px; }
        .range .adjust { width: 100%; }
        .controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin-top: 14px; }
        .controls label { min-width: 0; color: var(--quiet); font-size: 11px; }
        .controls span { display: block; margin: 0 8px 4px; }
        select { width: 100%; min-height: 44px; padding: 0 8px; border: 1px solid var(--line); border-radius: 13px; color: #f4f7fc; font: inherit; font-size: 16px; background: rgba(205, 222, 244, .06); cursor: pointer; }
        option { background: #142233; color: #f4f7fc; }
        output { text-align: center; line-height: 1.15; font-variant-numeric: tabular-nums; }
        output strong { display: block; font-size: 23px; font-weight: 500; color: var(--calm-pale-yellow, #efcd96); }
        output small { color: var(--quiet); font-size: 11px; }
        .status { text-align: center; color: var(--quiet); font-size: 12px; margin-top: 5px; }
        .status:empty { display: none; }
        details { margin-top: 14px; border-top: 1px solid var(--line); }
        summary { min-height: 44px; padding: 0 3px; display: flex; align-items: center; justify-content: space-between; font-weight: 520; list-style: none; cursor: pointer; }
        summary::-webkit-details-marker { display: none; }
        summary:focus { outline: none; }
        summary:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
        summary ha-icon { color: var(--quiet); --mdc-icon-size: 16px; margin-right: 3px; }
        details[open] summary ha-icon { transform: rotate(180deg); }
        .sensor { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 13px; }
        .sensor small { display: block; color: var(--quiet); font-size: 11px; }
        .sensor dd { white-space: nowrap; font-variant-numeric: tabular-nums; }
      </style>
      <div class="reading">
        <div class="current"><span class="reading-value"></span><span class="degree">°</span></div>
        <p class="source"></p><p class="system"></p>
      </div>
      ${this.adjustmentMarkup("temperature", "Target")}
      <div class="range" hidden>
        ${this.adjustmentMarkup("target_temp_low", "Heat to")}
        ${this.adjustmentMarkup("target_temp_high", "Cool to")}
      </div>
      <div class="controls">
        <label><span>Mode</span><select aria-label="Thermostat mode"></select></label>
        <label><span>Fan</span><select aria-label="Fan mode"></select></label>
      </div>
      <p class="status" role="status"></p>
      <details><summary>Room sensors<ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary><dl></dl></details>
    `;
    const root = this.shadowRoot;
    this.adjustments = Object.fromEntries(["temperature", "target_temp_low", "target_temp_high"].map(field => {
      const group = root.querySelector(`[data-field="${field}"]`);
      const [lower, raise] = group.querySelectorAll("button");
      lower.addEventListener("click", () => this.change(-1, field));
      raise.addEventListener("click", () => this.change(1, field));
      return [field, { group, lower, raise, value: group.querySelector("strong") }];
    }));
    this.range = root.querySelector(".range");
    this.mode = root.querySelector('[aria-label="Thermostat mode"]');
    this.fan = root.querySelector('[aria-label="Fan mode"]');
    this.mode.addEventListener("change", () => this.changeOption("hvac_mode", this.mode.value));
    this.fan.addEventListener("change", () => this.changeOption("fan_mode", this.fan.value));
    this.status = root.querySelector(".status");
    this.readout = root.querySelector(".reading-value");
    this.degree = root.querySelector(".degree");
    this.source = root.querySelector(".source");
    this.system = root.querySelector(".system");
    const list = root.querySelector("dl");
    this.rows = this.config.sensors.map(sensor => {
      const row = document.createElement("div");
      row.className = "sensor";
      const label = document.createElement("dt");
      const note = document.createElement("small");
      const reading = document.createElement("dd");
      label.append(sensor.name, note);
      row.append(label, reading);
      list.append(row);
      return { sensor, note, reading };
    });
  }

  adjustmentMarkup(field, label) {
    return `<div class="adjust" data-field="${field}" role="group" aria-label="${label} temperature">
      <button type="button" aria-label="Lower ${label.toLowerCase()} temperature">−</button>
      <output aria-live="polite"><strong></strong><small>${label}</small></output>
      <button type="button" aria-label="Raise ${label.toLowerCase()} temperature">+</button>
    </div>`;
  }

  thermostat() {
    return this._hass?.states[this.config.entity];
  }

  stepState(direction, field = "temperature") {
    const thermostat = this.thermostat();
    const options = thermostat?.attributes || {};
    const value = numeric(options?.[field]);
    const low = numeric(options?.min_temp);
    const high = numeric(options?.max_temp);
    const supported = field === "temperature" ? ["heat", "cool"].includes(thermostat?.state)
      : ["target_temp_low", "target_temp_high"].includes(field) && thermostat?.state === "heat_cool";
    if (!supported || value === null || low === null || high === null) return null;
    const unit = this._hass.config?.unit_system?.temperature;
    const reportedStep = numeric(options.target_temp_step);
    if (!(reportedStep > 0) && !["°F", "°C"].includes(unit)) return null;
    const step = reportedStep > 0 ? reportedStep : unit === "°C" ? 0.5 : 1;
    const next = Number((value + direction * step).toFixed(3));
    if (next < low || next > high) return null;
    // Never cross the heating and cooling targets or invent a missing range endpoint.
    if (field !== "temperature") {
      const heating = numeric(options.target_temp_low), cooling = numeric(options.target_temp_high);
      if (heating === null || cooling === null ||
          (field === "target_temp_low" ? next >= cooling : next <= heating)) return null;
    }
    return next;
  }

  update() {
    if (!this.config || !this._hass) return;
    const thermostat = this.thermostat();
    const options = thermostat?.attributes || {};
    const available = !!thermostat && !["unknown", "unavailable"].includes(thermostat.state);
    const roomTemperature = this.sensor(this.config.temperature);
    const measured = roomTemperature ?? numeric(options?.current_temperature);
    const humidity = this.sensor(this.config.humidity) ?? numeric(options?.current_humidity);
    this.readout.textContent = measured === null ? "—" : String(Math.round(measured));
    this.degree.hidden = measured === null;
    this.source.textContent = roomTemperature !== null
      ? this.config.reading_label || "Current temperature" : measured !== null
        ? "Thermostat reading" : "Temperature unavailable";
    const activity = available ? (ACTION_LABELS[options.hvac_action] || "System status unavailable") : "Thermostat unavailable";
    this.system.textContent = humidity === null ? activity : `${activity} · ${Math.round(humidity)}% humidity`;
    if (this.pending) {
      const confirmed = Object.entries(this.pending.expected).every(([field, value]) =>
        (field === "hvac_mode" ? thermostat?.state : options?.[field]) === value);
      const modeChanged = thermostat?.state !== this.pending.mode &&
        !("hvac_mode" in this.pending.expected && thermostat?.state === this.pending.expected.hvac_mode);
      if (confirmed || modeChanged || !available) {
        this.clearPending();
        this.status.textContent = confirmed ? "" : available ? "Thermostat mode changed." : "Thermostat unavailable.";
      }
    }
    const canWrite = available && this._hass.connected !== false && !this.pending;
    const isRange = available && thermostat.state === "heat_cool";
    this.range.hidden = !isRange;
    for (const [field, {group, lower, raise, value}] of Object.entries(this.adjustments)) {
      group.hidden = field === "temperature" ? isRange : !isRange;
      value.textContent = degrees(available ? numeric(options[field]) : null);
      const canAdjust = this.stepState(-1, field) !== null || this.stepState(1, field) !== null;
      group.classList.toggle("read-only", !canAdjust);
      lower.hidden = raise.hidden = !canAdjust;
      lower.disabled = !canWrite || this.stepState(-1, field) === null;
      raise.disabled = !canWrite || this.stepState(1, field) === null;
    }
    this.updateSelect(this.mode, options?.hvac_modes, available ? thermostat.state : null, canWrite);
    this.updateSelect(this.fan, options?.fan_modes, available ? options.fan_mode : null, canWrite);
    for (const {sensor, note, reading} of this.rows) {
      const temp = this.sensor(sensor.temperature);
      const rh = this.sensor(sensor.humidity);
      const battery = this.sensor(sensor.battery);
      note.textContent = battery === null ? sensor.note || "" : `Battery ${Math.round(battery)}%`;
      note.hidden = !note.textContent;
      reading.textContent = [temp === null ? "" : degrees(Math.round(temp)),
        rh === null ? "" : `${Math.round(rh)}%`].filter(Boolean).join(" · ") || "Unavailable";
    }
  }

  clearPending() {
    if (this.pending) clearTimeout(this.pending.timer);
    this.pending = null;
  }

  updateSelect(select, reported, current, canWrite) {
    const choices = Array.isArray(reported) ? reported.filter(value => typeof value === "string" && value) : [];
    select.parentElement.hidden = choices.length === 0;
    // Include an unknown current value for truthful readback, but never offer it as an action.
    const values = choices.includes(current) ? choices : [current || "", ...choices];
    const signature = JSON.stringify(values);
    if (select.dataset.choices !== signature) {
      select.replaceChildren(...values.map(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = MODE_LABELS[value] || (value ? value[0].toUpperCase() + value.slice(1).replaceAll("_", " ") : "Unavailable");
        option.disabled = !choices.includes(value);
        return option;
      }));
      select.dataset.choices = signature;
    }
    select.value = current || "";
    select.disabled = !canWrite || choices.length < 2 || !choices.includes(current);
  }

  async change(direction, field = "temperature") {
    const target = this.stepState(direction, field);
    if (target === null) return;
    const data = field === "temperature" ? {temperature: target} : {
      target_temp_low: numeric(this.thermostat().attributes.target_temp_low),
      target_temp_high: numeric(this.thermostat().attributes.target_temp_high),
      [field]: target,
    };
    await this.request("set_temperature", data, data);
  }

  async changeOption(field, value) {
    if (!["hvac_mode", "fan_mode"].includes(field)) return;
    const thermostat = this.thermostat();
    const supported = thermostat?.attributes[field === "hvac_mode" ? "hvac_modes" : "fan_modes"];
    const current = field === "hvac_mode" ? thermostat?.state : thermostat?.attributes.fan_mode;
    if (!Array.isArray(supported) || !supported.includes(value) || value === current) return;
    await this.request(field === "hvac_mode" ? "set_hvac_mode" : "set_fan_mode", {[field]: value}, {[field]: value});
  }

  async request(service, data, expected) {
    const thermostat = this.thermostat();
    if (!thermostat || ["unknown", "unavailable"].includes(thermostat.state) ||
        this.pending || this._hass.connected === false) { this.update(); return; }
    const pending = {expected, mode: thermostat.state};
    this.pending = pending;
    pending.timer = setTimeout(() => {
      if (this.pending !== pending) return;
      this.clearPending();
      this.status.textContent = "Thermostat hasn’t confirmed the change yet.";
      this.update();
    }, 10000);
    this.status.textContent = "Updating thermostat…";
    this.update();
    try {
      await this._hass.callService("climate", service, data, {entity_id: this.config.entity});
    } catch {
      if (this.pending !== pending) return;
      this.clearPending();
      this.status.textContent = "Couldn’t update the thermostat.";
      this.update();
    }
  }

  getCardSize() { return 4; }
}

if (!customElements.get("thermostat-face-card")) {
  customElements.define("thermostat-face-card", ThermostatFaceCard);
}
