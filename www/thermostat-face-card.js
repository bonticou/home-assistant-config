const ACTION_LABELS = {
  heating: "Heating", cooling: "Cooling", idle: "System idle",
  fan: "Fan running", off: "System off", drying: "Drying",
};

function numeric(value) {
  if (value == null || value === "") return null;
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
        .reading { padding: 12px 0 20px; text-align: center; }
        .current { display: inline-flex; align-items: flex-start; font-size: 80px; font-weight: 350; letter-spacing: -.06em; line-height: .95; font-variant-numeric: tabular-nums; }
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
        button:focus-visible { outline: 2px solid #cbd5e1; outline-offset: 3px; }
        button:disabled { opacity: .45; cursor: default; }
        output { text-align: center; line-height: 1.15; font-variant-numeric: tabular-nums; }
        output strong { display: block; font-size: 23px; font-weight: 500; color: var(--calm-pale-yellow, #efcd96); }
        output small { color: var(--quiet); font-size: 11px; }
        .status { text-align: center; color: var(--quiet); font-size: 12px; margin-top: 5px; }
        .status:empty { display: none; }
        details { margin-top: 18px; border-top: 1px solid var(--line); }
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
      <div class="adjust" role="group" aria-label="Target temperature">
        <button type="button" aria-label="Lower target">−</button>
        <output aria-live="polite"><strong></strong><small>Target</small></output>
        <button type="button" aria-label="Raise target">+</button>
      </div>
      <p class="status" role="status"></p>
      <details><summary>Room sensors<ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary><dl></dl></details>
    `;
    const root = this.shadowRoot;
    this.adjust = root.querySelector(".adjust");
    [this.lower, this.raise] = this.adjust.querySelectorAll("button");
    this.lower.addEventListener("click", () => this.change(-1));
    this.raise.addEventListener("click", () => this.change(1));
    this.targetValue = root.querySelector("output strong");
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

  thermostat() {
    return this._hass?.states[this.config.entity];
  }

  stepState(direction) {
    const thermostat = this.thermostat();
    const options = thermostat?.attributes;
    const value = numeric(options?.temperature);
    const low = numeric(options?.min_temp);
    const high = numeric(options?.max_temp);
    if (!["heat", "cool"].includes(thermostat?.state) ||
        value === null || low === null || high === null) return null;
    const unit = this._hass.config?.unit_system?.temperature;
    const reportedStep = numeric(options.target_temp_step);
    if (!(reportedStep > 0) && !["°F", "°C"].includes(unit)) return null;
    const step = reportedStep > 0 ? reportedStep : unit === "°C" ? 0.5 : 1;
    const next = Number((value + direction * step).toFixed(3));
    return next >= low && next <= high ? next : null;
  }

  update() {
    if (!this.config || !this._hass) return;
    const thermostat = this.thermostat();
    const options = thermostat?.attributes;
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
    const currentTarget = available ? numeric(options.temperature) : null;
    const low = available ? numeric(options.target_temp_low) : null;
    const high = available ? numeric(options.target_temp_high) : null;
    this.targetValue.textContent = low !== null && high !== null
      ? `${degrees(low)}–${degrees(high)}` : degrees(currentTarget);
    if (this.pending && (currentTarget === this.pending.target || thermostat?.state !== this.pending.mode)) {
      this.clearPending();
      this.status.textContent = "";
    }
    const canAdjust = ["heat", "cool"].includes(thermostat?.state) && currentTarget !== null;
    const canWrite = this._hass.connected !== false && !this.pending;
    this.adjust.classList.toggle("read-only", !canAdjust);
    this.lower.hidden = this.raise.hidden = !canAdjust;
    this.lower.disabled = !canWrite || this.stepState(-1) === null;
    this.raise.disabled = !canWrite || this.stepState(1) === null;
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

  async change(direction) {
    const target = this.stepState(direction);
    if (target === null || this.pending || this._hass.connected === false) return;
    const pending = { target, mode: this.thermostat().state };
    this.pending = pending;
    pending.timer = setTimeout(() => {
      this.clearPending();
      this.status.textContent = "Thermostat hasn’t confirmed the target yet.";
      this.update();
    }, 10000);
    this.status.textContent = "Updating target…";
    this.update();
    try {
      await this._hass.callService("climate", "set_temperature",
        { temperature: target }, { entity_id: this.config.entity });
    } catch {
      if (this.pending !== pending) return;
      this.clearPending();
      this.status.textContent = "Couldn’t change the target.";
      this.update();
    }
  }

  getCardSize() { return 4; }
}

if (!customElements.get("thermostat-face-card")) {
  customElements.define("thermostat-face-card", ThermostatFaceCard);
}
