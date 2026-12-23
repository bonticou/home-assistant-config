const closeHazard = "binary_sensor.garage_close_hazard_active";
const motionGuest = "input_boolean.away_motion_security_guest_stay";
const motionCleaner = "binary_sensor.away_motion_security_housekeeper_window";
const motionUntil = "input_datetime.away_motion_security_snooze_until";

const coverStates = {
  closed: "closed", open: "open", opening: "opening", closing: "closing", stopped: "stopped",
};
const lockStates = {
  locked: "locked", unlocked: "unlocked", locking: "locking", unlocking: "unlocking", jammed: "jammed",
};

const plaque = "<svg class=\"plaque\" viewBox=\"0 0 62 38\" aria-hidden=\"true\">\n          <path class=\"plaque-face\" d=\"M6 1.7h50l4.3 4.3v26L56 36.3H6L1.7 32V6z\"/>\n          <path class=\"molding\" d=\"M6.8 5.1h48.4l1.5 1.5v24.8l-1.5 1.5H6.8l-1.5-1.5V6.6z\"/>\n          <path class=\"numerals\" fill-rule=\"evenodd\" transform=\"translate(15 8.5) scale(.095)\" d=\"M129 4H98C93 4 91 8 88 12L12 114C8 120 3 126 2 132L1 141C0 148 3 152 9 152H80C88 152 92 154 92 162V177C92 187 87 193 75 195L69 196L68 206L139 209C143 209 144 206 142 201L136 197C129 195 124 192 124 184L125 154L157 153C162 153 164 151 164 147L164 123C164 119 160 118 155 119L151 124C146 130 141 132 133 132H129C125 132 124 130 124 125L129 4ZM82 63C85 60 88 61 88 65L86 125C86 129 84 131 80 131L35 131C31 131 30 128 33 124L77 68L82 63ZM225 18H295C308 18 318 15 326 10L332 10L330 48C330 53 327 56 321 56H245C240 56 238 59 238 63L236 93C236 99 239 100 245 100C275 98 300 102 315 114C333 127 339 147 338 168C337 189 324 207 303 215C287 221 272 222 259 221C237 220 219 214 205 204C202 202 202 200 203 195L207 171C208 168 212 168 216 169L229 171C233 173 233 177 235 184C239 196 248 202 261 203C275 204 285 198 290 187C296 175 296 160 292 147C288 131 276 123 260 121C245 119 235 120 224 124L213 118L214 104L219 25C219 21 222 18 225 18Z\"/>\n        </svg>";

// Ford: https://tsdr.uspto.gov/img/90356221/large
// Tesla: https://commons.wikimedia.org/wiki/File:Tesla_T_symbol.svg
const vehicleMarks = {
  bronco: "<svg class=\"vehicle-mark\" viewBox=\"0 0 89.0 109.6\" aria-hidden=\"true\"><path fill=\"currentColor\" fill-rule=\"evenodd\" d=\"M36.0 109.3L40.3 108.0L41.9 106.3L42.1 104.3L41.4 102.3L42.7 99.3L41.4 95.3L41.0 84.3L41.7 81.3L41.5 77.3L43.5 68.3L50.3 64.3L52.3 62.5L57.3 53.3L61.3 56.2L67.3 55.8L67.7 56.3L67.0 57.3L61.3 62.2L59.3 68.1L59.3 69.3L62.3 74.5L63.3 75.3L64.3 74.0L65.3 74.1L67.3 76.0L68.3 75.4L68.6 74.3L69.1 67.3L67.2 65.3L70.3 61.5L83.3 52.4L86.2 47.3L85.3 46.2L73.7 45.3L78.5 39.3L79.1 37.3L78.3 32.8L75.3 25.3L76.3 24.0L84.3 21.3L87.3 19.1L89.0 14.3L88.1 9.3L86.3 6.1L84.3 5.8L82.3 3.7L78.4 1.3L74.3 0.2L68.3 0.3L65.3 1.6L61.1 5.3L62.3 5.7L65.3 4.8L66.0 5.3L64.3 7.3L65.3 7.6L69.3 6.7L72.2 7.3L73.2 8.3L72.5 9.3L76.3 11.6L78.3 14.3L78.1 16.3L76.3 18.1L68.3 20.9L58.8 22.3L56.3 23.2L35.3 37.8L34.3 37.8L34.1 37.3L35.1 32.3L34.3 31.4L29.3 36.4L26.3 37.9L25.8 36.3L26.3 34.3L25.3 33.7L22.3 35.6L20.3 37.9L19.3 37.3L18.3 33.1L15.6 38.3L8.4 47.3L7.3 47.6L4.3 44.0L3.3 43.6L3.0 44.3L3.9 50.3L3.0 60.3L2.3 61.2L0.1 61.3L0.5 65.3L1.6 67.3L4.7 70.3L5.9 74.3L14.2 83.3L15.7 86.3L17.3 87.0L21.0 86.3L19.3 83.5L19.3 81.5L20.3 81.2L22.3 84.2L23.3 84.2L24.2 82.3L22.8 80.3L20.4 74.3L20.6 67.3L19.6 65.3L21.3 64.0L24.3 64.3L28.9 69.3L30.4 76.3L29.1 90.3L28.0 94.3L26.3 96.8L25.6 100.3L22.3 105.3L23.3 106.1L25.3 105.9L30.3 105.1L31.0 104.3L31.3 102.3L30.6 100.3L32.3 97.4L32.6 94.3L35.3 88.4L35.9 89.3L36.6 95.3L36.2 102.3L34.3 104.5L33.0 108.3L33.3 109.6L35.3 109.4Z\"/></svg>",
  tesla: "<svg class=\"vehicle-mark\" viewBox=\"0 0 254.58401 253.502\" aria-hidden=\"true\"><g transform=\"translate(-45.84,-64.297)\" fill=\"currentColor\"><path d=\"M 173.146,317.299 208.622,117.78 c 33.815,0 44.481,3.708 46.021,18.843 0,0 22.684,-8.458 34.125,-25.636 C 244.122,90.299 199.263,89.366 199.263,89.366 l -26.176,31.882 0.059,-0.004 -26.176,-31.883 c 0,0 -44.86,0.934 -89.5,21.622 11.431,17.178 34.124,25.636 34.124,25.636 1.549,-15.136 12.202,-18.844 45.79,-18.868 l 35.762,199.548\"/><path d=\"m 173.132,80.157 c 36.09,-0.276 77.399,5.583 119.687,24.014 5.652,-10.173 7.105,-14.669 7.105,-14.669 C 253.697,71.213 210.406,64.954 173.127,64.797 135.85,64.954 92.561,71.214 46.34,89.502 c 0,0 2.062,5.538 7.1,14.669 42.28,-18.431 83.596,-24.29 119.687,-24.014 h 0.005\"/></g></svg>",
};

const styles = `
  :host { display: block; }
  .sheet {
    --security-night: #111d2c;
    --security-muted: #aebccd;
    --security-line: #2b394a;
    --security-status: #aedbc5;
    --security-attention: #edafb5;
    box-sizing: border-box;
    padding: 12px 17px 17px;
    border: 1px solid var(--security-line);
    border-radius: 25px;
    background: var(--security-night);
    color: #edf3fa;
    font: 400 14px/1.4 var(--primary-font-family, system-ui, sans-serif);
  }
  .sheet[data-attention] { --security-status: var(--security-attention); }
  header { display: flex; align-items: center; justify-content: space-between; }
  h2 { font: italic 400 clamp(27px, 8.6vw, 34px)/1.08 Baskerville, Georgia, serif; letter-spacing: -.015em; font-synthesis: none; margin: 0; }
  h3 { font: inherit; font-weight: 550; margin: 0; }
  button { color: inherit; font: inherit; cursor: pointer; }
  button:disabled { opacity: .65; cursor: default; }
  button:focus { outline: none; }
  button:focus-visible { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .close:focus-visible { background: #526173; }
  .close {
    display: grid; width: 44px; height: 44px; place-items: center;
    margin-inline-end: -9px; padding: 0; border: 0; border-radius: 10px;
    background: transparent; color: var(--security-muted);
  }
  .close ha-icon { --mdc-icon-size: 20px; }
  .verdict { display: grid; justify-items: center; padding: 9px 0 18px; text-align: center; }
  .plaque { display: block; width: 62px; height: 38px; color: var(--security-status); }
  .plaque-face { fill: #0c1726; stroke: currentColor; stroke-width: 1.4; stroke-linejoin: round; }
  .molding { fill: none; stroke: currentColor; stroke-width: .8; opacity: .75; }
  .numerals { fill: #eef2ed; }
  .verdict strong { color: var(--security-status); margin: 7px 0 4px; font-size: 23px; font-weight: 540; line-height: 1.25; }
  .verdict p { color: var(--security-muted); font-size: 13px; margin: 3px 0 0; }
  section { border-top: 1px solid var(--security-line); padding-top: 11px; }
  section + section { margin-top: 13px; }
  .section-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 7px; margin-bottom: 9px; }
  .motion-state { font-size: 12px; color: var(--security-muted); text-align: end; }
  .motion-state[data-inactive] { color: var(--calm-pale-yellow, #efcd96); }
  .actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
  .actions button, .lock-both {
    box-sizing: border-box; display: flex; align-items: center; gap: 7px;
    min-height: 46px; padding: 6px 8px; background: #182839; text-align: start;
    border: 1px solid var(--security-line); border-radius: 11px; font-size: 12px; line-height: 1.25;
  }
  .actions button span { min-width: 0; }
  .actions ha-icon, .vehicle-mark, .lock-both ha-icon { flex: none; color: var(--security-muted); --mdc-icon-size: 16px; }
  .vehicle-mark { width: 17px; height: 17px; color: #d4dee7; }
  .actions button[data-attention] { border-color: #75545f; }
  .actions button[data-attention] :is(svg, ha-icon) { color: var(--security-attention); }
  .lock-both { margin-top: 7px; width: 100%; }
  .confirmation { margin-top: 9px; padding: 9px; border: 1px solid var(--security-line); border-radius: 11px; }
  .confirmation p { margin: 0 0 8px; }
  .confirmation button { justify-content: center; }
  .feedback { margin: 9px 0 0; color: var(--security-attention); font-size: 12px; }
  [hidden] { display: none !important; }
`;

function garageStatus(state) {
  switch (state) {
    case "closed": return { command: "open", status: state };
    case "open":
    case "opening":
    case "stopped": return { command: "close", status: state };
    default: return { status: coverStates[state] || "unavailable" };
  }
}

function lockStatus(state) {
  switch (state) {
    case "locked": return { command: "unlock", status: state };
    case "unlocked": return { command: "lock", status: state };
    default: return { status: lockStates[state] || "unavailable" };
  }
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

class SecurityHouseCheckCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this.entries = [...config.doors.map(entry => ({ ...entry, kind: "door" })),
      ...config.locks.map(entry => ({ ...entry, kind: "lock" }))];
    this.pending = null;
    this.build();
    this.update();
  }

  set hass(hass) {
    this._hass = hass;
    this.update();
  }

  connectedCallback() {
    this.clock = window.setInterval(() => this.update(), 15_000);
  }

  disconnectedCallback() {
    window.clearInterval(this.clock);
    this.pending = null;
    if (this.confirmation) this.confirmation.hidden = true;
  }

  getCardSize() { return 10; }

  state(entity) { return this._hass?.states[entity]?.state; }

  status(entry) {
    const state = this.state(entry.entity);
    return entry.kind === "door" ? garageStatus(state) : lockStatus(state);
  }

  build() {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <article class="sheet" aria-labelledby="security-heading">
        <header><h2 id="security-heading">Security</h2>
          <button type="button" class="close" aria-label="Close Security"><ha-icon icon="mdi:close"></ha-icon></button>
        </header>
        <div class="verdict" aria-live="polite">${plaque}<strong></strong><p class="door-summary"></p><p class="lock-summary"></p></div>
        <section aria-labelledby="motion-heading">
          <div class="section-heading"><h3 id="motion-heading">Away motion alerts</h3><span class="motion-state" aria-live="polite"></span></div>
          <div class="actions motion-actions">
            <button type="button" data-service="away_motion_security_snooze_30"><ha-icon icon="mdi:timer-outline" aria-hidden="true"></ha-icon><span>Pause 30 min</span></button>
            <button type="button" data-service="away_motion_security_guest_stay_start"><ha-icon icon="mdi:account-group-outline" aria-hidden="true"></ha-icon><span>Guests</span></button>
            <button type="button" data-service="away_motion_security_housekeeper_today"><ha-icon icon="mdi:broom" aria-hidden="true"></ha-icon><span>Cleaner</span></button>
            <button type="button" data-service="away_motion_security_resume"><ha-icon icon="mdi:bell-ring-outline" aria-hidden="true"></ha-icon><span>Resume alerts</span></button>
          </div>
        </section>
        <section aria-labelledby="entry-heading">
          <div class="section-heading"><h3 id="entry-heading">Entry controls</h3></div>
          <div class="actions entry-actions"></div>
          <button type="button" class="lock-both" hidden><ha-icon icon="mdi:lock-outline" aria-hidden="true"></ha-icon>Lock both</button>
          <div class="confirmation" hidden>
            <p id="security-confirmation"></p>
            <div class="actions" role="group" aria-labelledby="security-confirmation">
              <button type="button" class="cancel">Cancel</button><button type="button" class="confirm">Confirm</button>
            </div>
          </div>
          <p class="feedback" role="alert" hidden></p>
        </section>
      </article>
    `;
    const root = this.shadowRoot;
    this.sheet = root.querySelector(".sheet");
    this.verdict = root.querySelector(".verdict strong");
    this.doorSummary = root.querySelector(".door-summary");
    this.lockSummary = root.querySelector(".lock-summary");
    this.motionStatus = root.querySelector(".motion-state");
    this.feedback = root.querySelector(".feedback");
    this.confirmation = root.querySelector(".confirmation");
    this.confirmationText = root.querySelector("#security-confirmation");
    this.cancel = root.querySelector(".cancel");
    this.closeButton = root.querySelector(".close");
    this.closeButton.addEventListener("click", () => this.browserAction("close_popup"));
    this.cancel.addEventListener("click", () => this.clearConfirmation());
    root.querySelector(".confirm").addEventListener("click", () => this.confirmEntry());
    this.lockBoth = root.querySelector(".lock-both");
    this.lockBoth.addEventListener("click", () => this.askEntry(this.lockBoth, null, "lock both"));
    this.motionButtons = [...root.querySelectorAll("[data-service]")];
    for (const button of this.motionButtons) {
      button.addEventListener("click", () => this.send(button, "script", button.dataset.service));
    }
    const entryActions = root.querySelector(".entry-actions");
    this.entryButtons = this.entries.map(entry => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = (vehicleMarks[entry.mark] || '<ha-icon icon="mdi:lock-outline" aria-hidden="true"></ha-icon>') + "<span></span>";
      button.addEventListener("click", () => {
        const { command } = this.status(entry);
        if (!command || this.busy) return;
        if (entry.kind === "door" && command === "close" && this.showCloseHazard()) return;
        this.askEntry(button, entry, command);
      });
      entryActions.append(button);
      return button;
    });
  }

  update() {
    if (!this.sheet || !this._hass) return;
    const statuses = this.entries.map(entry => this.status(entry));
    const doors = this.entries.flatMap((entry, index) => entry.kind === "door" && statuses[index].status !== "closed"
      ? [entry.label + " garage " + statuses[index].status] : []);
    const locks = this.entries.flatMap((entry, index) => entry.kind === "lock" && statuses[index].status !== "locked"
      ? [titleCase(entry.label) + " " + statuses[index].status] : []);
    const attention = Boolean(doors.length || locks.length);
    this.sheet.toggleAttribute("data-attention", attention);
    setText(this.verdict, attention ? "Needs attention" : "All secure");
    setText(this.doorSummary, doors.join(" · ") || "Both garage doors closed");
    setText(this.lockSummary, locks.join(" · ") || "Both locks secured");
    this.entryButtons.forEach((button, index) => {
      const entry = this.entries[index];
      const { command, status } = statuses[index];
      setText(button.querySelector("span"), command ? titleCase(command) + " " + entry.label : titleCase(entry.label) + " " + status);
      button.disabled = Boolean(this.busy || !command || this._hass.connected === false);
      button.toggleAttribute("data-attention", status !== "closed" && status !== "locked");
    });
    this.lockBoth.hidden = !this.bothUnlocked();
    this.lockBoth.disabled = Boolean(this.busy || this._hass.connected === false);
    for (const button of this.motionButtons) button.disabled = Boolean(this.busy || this._hass.connected === false);
    this.updateMotion();
  }

  updateMotion() {
    const guest = this.state(motionGuest);
    const cleaner = this.state(motionCleaner);
    const stamp = (this.state(motionUntil) || "").replace(" ", "T");
    const until = new Date(stamp);
    let label = "Armed";
    if (guest === "on") label = "Guest stay";
    else if (cleaner === "on") label = "Cleaner";
    else if (until.getTime() > Date.now()) {
      label = "Until " + until.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } else if (guest !== "off" || cleaner !== "off" || !Number.isFinite(until.getTime())) label = "Status unavailable";
    setText(this.motionStatus, label);
    this.motionStatus.toggleAttribute("data-inactive", label !== "Armed");
  }

  bothUnlocked() {
    return this.entries.filter(entry => entry.kind === "lock").every(entry => this.state(entry.entity) === "unlocked");
  }

  browserAction(action, data = {}) {
    this.dispatchEvent(new CustomEvent("ll-custom", {
      detail: { browser_mod: { service: "browser_mod." + action, data } },
      bubbles: true, composed: true,
    }));
  }

  message(text) {
    setText(this.feedback, text);
    this.feedback.hidden = !text;
  }

  showCloseHazard() {
    const hazard = this.state(closeHazard);
    if (hazard === "off") return false;
    if (hazard === "on") this.browserAction("popup", { popup_card_id: "garage-close-hazard-popup" });
    else this.message("Garage path status is unavailable. Check the path before closing.");
    return true;
  }

  askEntry(button, entry, command) {
    if (this.busy || this._hass?.connected === false) return;
    this.message("");
    this.pending = { button, entry, command };
    const name = entry ? entry.label + (entry.kind === "door" ? " garage door" : "") : "";
    setText(this.confirmationText, entry ? titleCase(command) + " " + name + "?" : "Lock both entry doors?");
    this.confirmation.hidden = false;
    this.cancel.focus();
  }

  clearConfirmation() {
    const pending = this.pending;
    this.pending = null;
    this.confirmation.hidden = true;
    (pending?.button.hidden || pending?.button.disabled ? this.closeButton : pending?.button)?.focus();
    return pending;
  }

  async confirmEntry() {
    const pending = this.clearConfirmation();
    if (!pending || this.busy || this._hass?.connected === false) return;
    const { button, entry, command } = pending;
    // Confirm the original direction against the current state, never toggle
    // the door after an external change during the confirmation.
    if (entry ? this.status(entry).command !== command : !this.bothUnlocked()) {
      this.message("The entry status changed. Check it before trying again.");
      return;
    }
    if (!entry) return this.send(button, "script", "away_security_lock_unlocked_entry_doors");
    if (entry.kind === "lock") return this.send(button, "lock", command, {}, { entity_id: entry.entity });
    if (command === "open") return this.send(button, "cover", "open_cover", {}, { entity_id: entry.entity });
    if (!this.showCloseHazard()) {
      return this.send(button, "script", "away_security_close_garage_door", { garage_cover: entry.entity });
    }
  }

  async send(button, domain, service, data = {}, target) {
    if (this.busy || !this._hass || this._hass.connected === false) return;
    this.message("");
    this.busy = true;
    this.update();
    try {
      await this._hass.callService(domain, service, data, target);
    } catch {
      this.message("Command failed. Check the current status before retrying.");
    } finally {
      this.busy = false;
      this.update();
      if (this.isConnected && !this.shadowRoot.activeElement) {
        (button.hidden || button.disabled ? this.closeButton : button).focus();
      }
    }
  }
}

if (!customElements.get("security-house-check-card")) {
  customElements.define("security-house-check-card", SecurityHouseCheckCard);
}
