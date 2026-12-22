const generatorStatuses = new Set(["Ready", "Running", "Exercising", "Warning", "Stopped"]);
const unavailable = ["muted", "Status unavailable", "No current Generac status", "Check Mobile Link"];

function generatorStatus(status, connected, warning, maintenance) {
  if (!connected || !generatorStatuses.has(status)) return unavailable;
  if (status === "Stopped") {
    return ["warning", "Generator stopped", "Reported by Mobile Link", "See status in Mobile Link"];
  }
  if (status === "Warning" || warning === "on") {
    return ["warning", "Generator warning", "Active Generac warning", "See warning in Mobile Link"];
  }
  if (maintenance === "on") {
    return ["service", "Maintenance due", "Service flagged by Generac", "See service in Mobile Link"];
  }
  if (status === "Running") return ["active", "Generator running", "Reported by Mobile Link"];
  if (status === "Exercising") return ["active", "Self-test running", "Scheduled self-test"];
  if (warning === "off" && maintenance === "off") return ["ready", "Ready to run", "No active alerts"];
  return unavailable;
}

function numberOrNull(state) {
  if (typeof state !== "string" || !state.trim()) return null;
  const parsed = Number(state);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

class GeneratorStatusCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; color: #f1f4f8; --quiet: #aebccd; --line: #2a394b; }
        h3, h4, p, dl, dd { margin: 0; }
        .body { --accent: #b3c0d0; }
        .body[data-tone="ready"] { --accent: #9ed7c4; }
        .body[data-tone="active"] { --accent: #afcce6; }
        .body[data-tone="service"] { --accent: var(--calm-pale-yellow, #efcd96); }
        .body[data-tone="warning"] { --accent: #f4a6ab; }
        .verdict {
          display: grid; align-items: center; grid-template-columns: 42px minmax(0, 1fr);
          gap: 10px; padding: 12px 10px; border-radius: 15px; color: var(--accent);
          background: color-mix(in srgb, var(--accent) 8%, #0f1927);
        }
        .mark {
          display: grid; place-items: center; width: 42px; height: 42px;
          border-radius: 11px; background: color-mix(in srgb, var(--accent) 10%, transparent);
        }
        .mark ha-icon { --mdc-icon-size: 29px; }
        h3 { font-size: clamp(18px, 5.4vw, 22px); font-weight: 600; line-height: 1.16; letter-spacing: -.025em; }
        h4 { font-size: 13px; font-weight: 590; line-height: 1.35; }
        p { color: var(--quiet); font-size: 13px; line-height: 1.4; }
        .subtitle { margin-top: 3px; }
        .power {
          display: grid; grid-template-columns: 17px minmax(0, 1fr); align-items: start;
          gap: 9px; padding: 11px 3px 12px;
        }
        .power ha-icon { color: var(--quiet); --mdc-icon-size: 16px; }
        .power p { margin-top: 2px; }
        details { border-block: 1px solid var(--line); }
        summary, a {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          min-height: 44px; padding-inline: 3px; border-radius: 7px; font-size: 13px;
        }
        summary { list-style: none; font-weight: 550; cursor: pointer; }
        summary::-webkit-details-marker { display: none; }
        summary ha-icon, a ha-icon { color: inherit; --mdc-icon-size: 16px; }
        summary ha-icon { color: var(--quiet); }
        details[open] summary ha-icon { transform: rotate(180deg); }
        .reading-group { padding: 3px 3px 10px; }
        .reading-group h4, .reading-group dl div {
          display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 8px;
        }
        .reading-group h4 span { color: var(--quiet); font-size: 12px; font-weight: 400; }
        dl { margin-top: 3px; font-size: 13px; line-height: 1.75; }
        dt { color: var(--quiet); }
        dd { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
        a { margin-top: 4px; color: var(--quiet); text-decoration: none; }
        a[data-emphasized] {
          padding-inline: 9px; color: var(--accent);
          background: color-mix(in srgb, var(--accent) 9%, transparent);
        }
        :is(summary, a):focus-visible { text-decoration: underline; text-underline-offset: 4px; outline: none; }
      </style>
      <div class="body">
        <div class="verdict" role="status">
          <span class="mark"><ha-icon icon="calm:generator" aria-hidden="true"></ha-icon></span>
          <div><h3 data-field="title"></h3><p class="subtitle" data-field="subtitle"></p></div>
        </div>
        <div class="power">
          <ha-icon icon="mdi:power-plug-outline" aria-hidden="true"></ha-icon>
          <div><h4>House power</h4><p data-field="power"></p></div>
        </div>
        <details>
          <summary>Readings <ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary>
          <div class="reading-group">
            <h4>Generac <span data-field="connection"></span></h4>
            <dl>
              <div><dt>Starter battery</dt><dd data-field="battery"></dd></div>
              <div><dt>Lifetime runtime</dt><dd data-field="runtime"></dd></div>
            </dl>
          </div>
          <div class="reading-group">
            <h4>Ting</h4>
            <dl><div><dt>House voltage</dt><dd data-field="voltage"></dd></div></dl>
          </div>
        </details>
        <a href="https://app.mobilelinkgen.com/" target="_blank" rel="noopener noreferrer">
          <span data-field="action"></span><ha-icon icon="mdi:open-in-new" aria-hidden="true"></ha-icon>
        </a>
      </div>
    `;
    this.body = this.shadowRoot.querySelector(".body");
    this.link = this.shadowRoot.querySelector("a");
    this.readings = this.shadowRoot.querySelector("details");
    this.fields = Object.fromEntries([...this.shadowRoot.querySelectorAll("[data-field]")]
      .map((element) => [element.dataset.field, element]));
  }

  setConfig(config) {
    this.config = config;
    this.update();
  }

  set hass(hass) {
    this._hass = hass;
    this.update();
  }

  connectedCallback() {
    this.timer = setInterval(() => this.update(), 30000);
    this.update();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    this.readings.open = false;
  }

  update() {
    if (!this._hass || !this.config) return;
    const entities = this._hass.states;
    const read = (key) => entities[this.config[key]]?.state;
    const status = read("entity");
    const connected = read("connection") === "on";
    const [tone, title, subtitle, action] = generatorStatus(status, connected, read("warning"), read("maintenance"));
    const battery = numberOrNull(read("battery"));
    const runtime = numberOrNull(read("runtime"));
    const outlet = entities[this.config.voltage];
    const voltage = numberOrNull(outlet?.state);
    // This Ting integration can retain a numeric value after its voltage stream goes quiet.
    const fresh = voltage !== null && Date.now() - Date.parse(outlet?.last_updated) < 5 * 60 * 1000;
    const power = !fresh ? "Ting voltage unavailable" : voltage === 0 ? "No power at monitored outlet" :
      status === "Running" && connected ? "Outlet powered · Source unknown" : "Monitored outlet powered";
    const fields = {
      title, subtitle, power,
      connection: connected ? "Mobile Link connected" : "Last reported values",
      battery: battery === null ? "Unavailable" : `${battery.toFixed(1)} V`,
      runtime: runtime === null ? "Unavailable" : `${runtime.toFixed(1)} hr`,
      voltage: fresh ? `${voltage.toFixed(1)} V` : "Unavailable",
      action: action ?? "Open Mobile Link",
    };
    this.body.dataset.tone = tone;
    this.link.toggleAttribute("data-emphasized", Boolean(action));
    for (const [name, value] of Object.entries(fields)) {
      if (this.fields[name].textContent !== value) this.fields[name].textContent = value;
    }
  }
}

if (!customElements.get("generator-status-card")) {
  customElements.define("generator-status-card", GeneratorStatusCard);
}
