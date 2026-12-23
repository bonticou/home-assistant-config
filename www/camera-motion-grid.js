import "./camera-viewer-card.js?v=5";

const day = 86_400_000;

function latestMotion(rows, start) {
  let latest = 0;
  let previous;
  for (const row of rows) {
    const time = Date.parse(row.last_changed || row.last_updated);
    // Recorder may supply a synthetic state at the window boundary.
    if (row.state === "on" && previous === "off" && time > start) latest = time;
    previous = row.state;
  }
  return latest;
}

function ageLabel(time, now) {
  const minutes = Math.floor(Math.max(0, now - time) / 60_000);
  if (minutes < 1) return "<1 min";
  if (minutes < 60) return minutes + " min";
  if (minutes < 1440) return Math.floor(minutes / 60) + " hr";
  const days = Math.floor(minutes / 1440);
  return days + (days === 1 ? " day" : " days");
}

const styles = `
  :host { display: block; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  button {
    display: block; width: 100%; padding: 0; overflow: hidden; text-align: left;
    border: 1px solid #283242; border-radius: 14px; background: #121d2c;
    color: var(--primary-text-color); font: inherit; cursor: pointer;
  }
  button:focus { outline: none; }
  button:focus-visible .caption { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .preview {
    display: block; aspect-ratio: 16 / 9;
    --ha-card-border-width: 0px; --ha-card-border-radius: 0px;
    --ha-card-background: transparent; --ha-card-box-shadow: none;
  }
  .caption {
    display: flex; align-items: center; justify-content: space-between; gap: 5px;
    min-height: 32px; padding: 4px 9px; box-sizing: border-box; line-height: 15px;
  }
  .name { font-size: 13px; font-weight: 620; }
  .age { flex: none; text-align: right; color: var(--secondary-text-color); font-size: 12px; font-weight: 400; white-space: nowrap; }
`;

class CameraMotionGrid extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this.config = config;
    this.historyStatus = "loading";
    this.lastMotion = new Map();
    this.motionSources = [...new Set(config.cameras.flatMap(camera => camera.motion))];
    const style = document.createElement("style");
    style.textContent = styles;
    const grid = document.createElement("div");
    grid.className = "grid";
    this.tiles = config.cameras.map(camera => this.makeTile(camera, grid));
    this.shadowRoot.replaceChildren(style, grid);
    this.mountPictures(config);
    this.refreshHistory();
  }

  makeTile(camera, grid) {
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId: camera.entity },
      }));
    });
    const preview = document.createElement("span");
    preview.className = "preview";
    preview.inert = true;
    const caption = document.createElement("span");
    caption.className = "caption";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = camera.name;
    const age = document.createElement("time");
    age.className = "age";
    caption.append(name, age);
    button.append(preview, caption);
    grid.append(button);
    return { camera, button, preview, age };
  }

  async mountPictures(config) {
    const helpers = await window.loadCardHelpers();
    if (this.config !== config) return;
    for (const tile of this.tiles) {
      tile.picture = helpers.createCardElement({
        type: "picture-entity", entity: tile.camera.entity, aspect_ratio: "16x9",
        fit_mode: "contain", show_name: false, show_state: false, tap_action: { action: "none" },
      });
      if (this._hass) tile.picture.hass = this._hass;
      tile.preview.append(tile.picture);
    }
  }

  connectedCallback() {
    this.refreshHistory();
    this.ageTimer = window.setInterval(() => this.renderAges(), 15_000);
  }

  disconnectedCallback() {
    window.clearInterval(this.ageTimer);
  }

  getCardSize() { return 9; }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    if (!this.config) return;
    for (const tile of this.tiles) if (tile.picture) tile.picture.hass = hass;
    for (const id of this.motionSources) {
      const state = hass.states[id];
      if (state?.state === "on" && previous?.states[id]?.state === "off") {
        this.remember(id, Date.parse(state.last_changed));
      }
    }
    this.renderAges();
    if (previous?.connected === false && hass.connected) this.historyStatus = "loading";
    this.refreshHistory();
  }

  remember(id, time) {
    if (time > (this.lastMotion.get(id) || 0)) this.lastMotion.set(id, time);
  }

  async refreshHistory() {
    if (!this.config || !this._hass?.connected || !this.isConnected ||
        this.historyStatus !== "loading" || this.historyRequest === this.config) return;
    const config = this.config;
    this.historyRequest = config;
    const end = Date.now();
    const start = end - 7 * day;
    const path = "history/period/" + new Date(start).toISOString() +
      "?end_time=" + encodeURIComponent(new Date(end).toISOString()) +
      "&filter_entity_id=" + encodeURIComponent(this.motionSources.join(",")) + "&no_attributes";
    try {
      const result = await this._hass.callApi("GET", path);
      if (this.config !== config) return;
      for (const rows of result) {
        if (rows.length) this.remember(rows[0].entity_id, latestMotion(rows, start));
      }
      this.historyStatus = "ready";
    } catch {
      if (this.config === config) this.historyStatus = "unavailable";
    } finally {
      if (this.historyRequest === config) this.historyRequest = null;
      this.renderAges();
    }
  }

  renderAges() {
    const now = Date.now();
    for (const { camera, button, age } of this.tiles || []) {
      const time = Math.max(0, ...camera.motion.map(id => this.lastMotion.get(id) || 0));
      if (time) {
        const stamp = new Date(time);
        age.textContent = ageLabel(time, now);
        age.dateTime = stamp.toISOString();
        button.setAttribute("aria-label", camera.name + ", last motion " + stamp.toLocaleString());
      } else {
        age.textContent = { loading: "…", ready: "No time", unavailable: "Unavailable" }[this.historyStatus];
        age.removeAttribute("datetime");
        button.setAttribute("aria-label", camera.name + ", last motion time " +
          (this.historyStatus === "loading" ? "loading" : "unavailable"));
      }
    }
  }
}

if (!customElements.get("camera-motion-grid")) customElements.define("camera-motion-grid", CameraMotionGrid);
