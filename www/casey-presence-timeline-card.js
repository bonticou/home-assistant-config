class CaseyPresenceTimelineCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._history = null;
    this._loading = false;
    this._error = "";
    this._historyScheduled = false;
    this._historyTimer = null;
  }

  setConfig(config) {
    this._config = {
      entity: "device_tracker.unifi_default_42_15_78_4a_d9_f8",
      hours: 24,
      limit: 24,
      ...config,
    };
  }

  set hass(hass) {
    this._hass = hass;
    this.render();
    this.scheduleHistoryLoad();
  }

  connectedCallback() {
    this.render();
    this.scheduleHistoryLoad();
  }

  disconnectedCallback() {
    if (this._historyTimer) window.clearTimeout(this._historyTimer);
    this._historyTimer = null;
    this._historyScheduled = false;
  }

  scheduleHistoryLoad(force = false) {
    if (!this.isConnected || !this._hass || !this._config.entity) return;
    if (!force && this._historyScheduled) return;
    this._historyScheduled = true;
    const load = () => {
      this._historyTimer = window.setTimeout(() => {
        this._historyScheduled = false;
        this._historyTimer = null;
        this.ensureHistory(force);
      }, force ? 0 : 700);
    };
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(load);
    } else {
      load();
    }
  }

  async ensureHistory(force = false) {
    if (!this._hass || !this._config.entity) return;
    if (this._loading) return;
    if (!force && this._history && Date.now() - this._history.fetchedAt < 90 * 1000) return;

    this._loading = true;
    this._error = "";
    this.render();

    try {
      const end = new Date();
      const start = new Date(end.getTime() - Number(this._config.hours || 24) * 60 * 60 * 1000);
      const path = `history/period/${start.toISOString()}?filter_entity_id=${encodeURIComponent(this._config.entity)}&end_time=${encodeURIComponent(end.toISOString())}`;
      const response = await this._hass.callApi("GET", path);
      const rows = Array.isArray(response?.[0]) ? response[0] : [];
      this._history = {
        rows,
        start: start.getTime(),
        end: end.getTime(),
        fetchedAt: Date.now(),
      };
    } catch (error) {
      this._error = "Could not load Casey's history.";
    } finally {
      this._loading = false;
      this.render();
    }
  }

  currentEntity() {
    return this._hass?.states?.[this._config.entity] || null;
  }

  validState(state) {
    return state === "home" || state === "not_home";
  }

  labelFor(state) {
    return state === "home" ? "Home" : "Not home";
  }

  rowTime(row) {
    const value = row?.last_changed || row?.last_updated || row?.last_reported || "";
    const time = new Date(value).getTime();
    return Number.isFinite(time) ? time : null;
  }

  periods(start, end) {
    const entity = this.currentEntity();
    const rows = this._history?.rows || [];
    const points = [...rows, ...(entity ? [entity] : [])]
      .map(row => ({ state: this.validState(row.state) ? row.state : "unknown", at: this.rowTime(row) }))
      .filter(point => point.at !== null && point.at <= end)
      .sort((a, b) => a.at - b.at);
    const periods = [];
    let active = null;
    for (const point of points) {
      const at = Math.max(point.at, start);
      if (active?.state === point.state) continue;
      if (active && at > active.start) periods.push({ ...active, end: at });
      active = { state: point.state, start: at };
    }
    if (active && end > active.start) periods.push({ ...active, end, current: true });
    return periods;
  }

  timeLabel(time) {
    const date = new Date(time);
    if (!Number.isFinite(date.getTime())) return "recently";
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  periodLabel(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const sameDay = startDate.toDateString() === endDate.toDateString();
    if (sameDay) return `${this.timeLabel(start)} - ${this.timeLabel(end)}`;
    const startLabel = `${startDate.toLocaleDateString([], { month: "short", day: "numeric" })} ${this.timeLabel(start)}`;
    const endLabel = `${endDate.toLocaleDateString([], { month: "short", day: "numeric" })} ${this.timeLabel(end)}`;
    return `${startLabel} - ${endLabel}`;
  }

  dayWord(time) {
    const date = new Date(time);
    if (!Number.isFinite(date.getTime())) return "";
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return "today";
    if (date.toDateString() === yesterday.toDateString()) return "yesterday";
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  }

  renderBar(periods, start, end) {
    const percent = time => 100 * (time - start) / (end - start);
    const segments = periods.map(period =>
      `<span class="segment ${period.state}" style="left:${percent(period.start)}%;width:${percent(period.end) - percent(period.start)}%"></span>`
    ).join("");
    const tick = new Date(start);
    tick.setMinutes(0, 0, 0);
    const markers = [];
    for (let time = tick.getTime(); time < end; time += 3600000) {
      const hour = new Date(time).getHours();
      const at = percent(time);
      if (hour % 6 !== 0 || at < 8 || at > 86) continue;
      const label = { 0: "Midnight", 6: "6 AM", 12: "Noon", 18: "6 PM" }[hour];
      markers.push(`<span style="left:${at}%">${label}</span>`);
    }
    const known = periods.filter(period => this.validState(period.state));
    const legend = periods.some(period => !this.validState(period.state)) || periods[0]?.start !== start
      ? '<span><i class="unknown"></i>No data</span>' : "";
    const description = known.length
      ? known.map(period => `${this.labelFor(period.state)} ${this.periodLabel(period.start, period.end)}`).join("; ")
      : "No presence readings";
    return `
      <div class="bar" role="img" aria-label="${description}">${segments}</div>
      <div class="axis">${markers.join("")}<span class="now">Now</span></div>
      <div class="keys"><span><i class="home"></i>${this.labelFor("home")}</span><span><i class="not_home"></i>${this.labelFor("not_home")}</span>${legend}</div>
    `;
  }

  renderPeriod(period) {
    const label = this.labelFor(period.state);
    const startLabel = `${this.dayWord(period.start)} ${this.timeLabel(period.start)}`;
    const endLabel = period.current ? "now" : `${this.dayWord(period.end)} ${this.timeLabel(period.end)}`;
    return `<li><strong>${label}</strong><span>${startLabel} – ${endLabel}</span></li>`;
  }

  render() {
    if (!this.shadowRoot) return;
    const end = Date.now();
    const hours = Number(this._config.hours || 24);
    const start = end - hours * 3600000;
    const periods = this.periods(start, end);
    const rows = periods.filter(period => this.validState(period.state)).reverse()
      .slice(0, Number(this._config.limit || 24)).map(period => this.renderPeriod(period)).join("");
    const message = this._error || (!this._history && this._loading ? "Loading history…" :
      !rows ? "No presence history available." : "");
    const expanded = this.shadowRoot.querySelector("details")?.open;
    const summaryFocused = this.shadowRoot.activeElement?.tagName === "SUMMARY";

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; color: #f5f7fb; --quiet: #adb9ca; }
        ha-card { padding: 4px 5px 0; border: none; background: none; box-shadow: none; }
        .bar { position: relative; height: 8px; border-radius: 5px; overflow: hidden; background: #293649; }
        .segment { position: absolute; inset-block: 0; }
        .home { background: #83c4b0; }
        .not_home { background: #6c829c; }
        .unknown { background: #293649; }
        .axis { position: relative; height: 23px; color: var(--quiet); font-size: 11px; white-space: nowrap; }
        .axis span { position: absolute; top: 7px; transform: translateX(-50%); }
        .axis span::before { content: ""; position: absolute; height: 4px; left: 50%; top: -6px; border-left: 1px solid #728298; }
        .axis .now { right: 0; transform: none; }
        .axis .now::before { left: auto; right: 0; }
        .keys { display: flex; flex-wrap: wrap; gap: 6px 12px; color: var(--quiet); font-size: 11px; margin-bottom: 7px; }
        .keys span { display: inline-flex; align-items: center; gap: 5px; }
        .keys i { width: 7px; height: 7px; border-radius: 50%; }
        summary {
          box-sizing: border-box; display: flex; align-items: center; min-height: 44px;
          padding: 12px 0; font-size: 14px; font-weight: 620; list-style: none; cursor: pointer;
        }
        summary::-webkit-details-marker { display: none; }
        summary svg {
          width: 17px; height: 17px; flex: none;
          margin-inline-start: auto; color: var(--quiet);
        }
        details[open] summary svg { transform: rotate(180deg); }
        ul { margin: 0; padding: 0; list-style: none; }
        li { display: grid; grid-template-columns: 62px minmax(0, 1fr); column-gap: 10px;
          border-top: 1px solid #293649; padding: 7px 0; font-size: 13px; }
        li span { color: var(--quiet); font-size: 12px; text-align: left; }
        p { margin: 0 0 6px; color: var(--quiet); font-size: 12px; }
      </style>
      <ha-card>
        ${this.renderBar(periods, start, end)}
        <details ${expanded ? "open" : ""}>
          <summary>
            <span>Last ${hours} hours</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </summary>
          ${message ? `<p>${message}</p>` : ""}
          ${rows ? `<ul>${rows}</ul>` : ""}
        </details>
      </ha-card>
    `;
    if (summaryFocused) this.shadowRoot.querySelector("summary")?.focus();
  }
}

if (!customElements.get("casey-presence-timeline-card")) {
  customElements.define("casey-presence-timeline-card", CaseyPresenceTimelineCard);
}
