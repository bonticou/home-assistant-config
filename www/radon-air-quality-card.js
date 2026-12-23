class RadonAirQualityCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._horizon = "24h";
    this._history = {};
    this._loadingKeys = new Set();
    this._errors = {};
    this._config = {};
    this._historyScheduled = false;
    this._historyTimer = null;
    this._swipe = null;
    // Delegate to the persistent root: history renders can replace chart nodes.
    this.shadowRoot.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || !event.target.closest?.(".chart-wrap")) return;
      this._swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      this.setPointerCapture(event.pointerId);
    });
    this.addEventListener("pointerup", (event) => this.finishSwipe(event));
    this.addEventListener("pointercancel", () => { this._swipe = null; });
    this.addEventListener("lostpointercapture", () => { this._swipe = null; });
  }

  selectHorizon(key) {
    if (!this.horizons()[key] || key === this._horizon) return;
    this._horizon = key;
    this.render();
    this.scheduleHistoryLoad(true);
  }

  finishSwipe(event) {
    const start = this._swipe;
    if (!start || start.id !== event.pointerId) return;
    this._swipe = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const keys = Object.keys(this.horizons());
    const index = keys.indexOf(this._horizon);
    const next = Math.max(0, Math.min(keys.length - 1, index + (dx < 0 ? 1 : -1)));
    event.stopPropagation();
    this.selectHorizon(keys[next]);
  }

  setConfig(config) {
    this._config = {
      entity: "sensor.basement_air_quality_radon",
      title: "Radon",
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
    this._swipe = null;
  }

  scheduleHistoryLoad(force = false) {
    if (!this.isConnected || !this._hass || !this._config.entity) return;
    if (this._historyScheduled && !force) return;
    if (this._historyTimer !== null) window.clearTimeout(this._historyTimer);
    this._historyScheduled = true;
    this._historyTimer = window.setTimeout(() => {
      this._historyScheduled = false;
      this._historyTimer = null;
      if (this.isConnected) this.preloadHistory();
    }, 0);
  }

  preloadHistory() {
    // Start the visible period first, then warm the other two without blocking it.
    const keys = [this._horizon, ...Object.keys(this.horizons()).filter(key => key !== this._horizon)];
    return Promise.all(keys.map(key => this.ensureHistory(key)));
  }

  horizons() {
    return {
      "24h": { label: "24h", title: "Last 24 hours", ms: 24 * 60 * 60 * 1000, bucket: 30 * 60 * 1000 },
      "7d": { label: "7d", title: "Last 7 days", ms: 7 * 24 * 60 * 60 * 1000, bucket: 4 * 60 * 60 * 1000 },
      "30d": { label: "30d", title: "Last 30 days", ms: 30 * 24 * 60 * 60 * 1000, bucket: 12 * 60 * 60 * 1000 },
    };
  }

  async ensureHistory(horizon = this._horizon) {
    if (!this._hass || !this._config.entity) return;
    const entity = this._config.entity;
    const key = `${entity}:${horizon}`;
    const cached = this._history[horizon];
    if (cached && cached.entity === entity && Date.now() - cached.fetchedAt < 4 * 60 * 1000) return;
    if (this._loadingKeys.has(key)) return;

    this._loadingKeys.add(key);
    delete this._errors[horizon];
    if (horizon === this._horizon) this.render();

    try {
      const horizonConfig = this.horizons()[horizon];
      const end = new Date();
      const start = new Date(end.getTime() - horizonConfig.ms);
      const path = `history/period/${start.toISOString()}?filter_entity_id=${encodeURIComponent(entity)}&end_time=${encodeURIComponent(end.toISOString())}`;
      const response = await this._hass.callApi("GET", path);
      if (entity !== this._config.entity) return;
      const rows = Array.isArray(response?.[0]) ? response[0] : [];
      const data = rows
        .map((row) => {
          const value = Number(row.state);
          const at = new Date(row.last_changed || row.last_updated || row.last_reported || "").getTime();
          if (!Number.isFinite(value) || !Number.isFinite(at)) return null;
          return [at, this.bqToPci(value)];
        })
        .filter(Boolean)
        .sort((a, b) => a[0] - b[0]);

      const current = this.currentPoint();
      if (current && (!data.length || data[data.length - 1][0] < current[0] - 60 * 1000)) data.push(current);

      this._history[horizon] = {
        entity,
        raw: data,
        bucketed: this.bucketData(data, horizonConfig.bucket),
        fetchedAt: Date.now(),
      };
    } catch (error) {
      if (entity === this._config.entity) this._errors[horizon] = "Could not load radon history.";
    } finally {
      this._loadingKeys.delete(key);
      if (horizon === this._horizon && this.isConnected) this.render();
    }
  }

  currentPoint() {
    const state = this._hass?.states?.[this._config.entity];
    const bq = Number(state?.state);
    if (!Number.isFinite(bq)) return null;
    const at = new Date(state.last_changed || state.last_updated || Date.now()).getTime();
    return [at, this.bqToPci(bq)];
  }

  bqToPci(value) {
    return value / 37;
  }

  bucketData(data, bucketMs) {
    if (!data.length) return [];
    const buckets = new Map();
    data.forEach(([at, value]) => {
      const bucket = Math.floor(at / bucketMs) * bucketMs;
      const existing = buckets.get(bucket) || { sum: 0, count: 0, lastAt: at };
      existing.sum += value;
      existing.count += 1;
      existing.lastAt = Math.max(existing.lastAt, at);
      buckets.set(bucket, existing);
    });
    return Array.from(buckets.entries())
      .map(([, item]) => [item.lastAt, item.sum / item.count])
      .sort((a, b) => a[0] - b[0]);
  }

  statusFor(value) {
    if (!Number.isFinite(value)) {
      return { label: "Waiting for data", className: "unknown", color: "#94a3b8", copy: "Waiting on the Airthings sensor." };
    }
    if (value >= 4) {
      return { label: "Action band", className: "high", color: "#da8f88", copy: "Basement radon is high enough to deserve attention if it stays here." };
    }
    if (value >= 2.7) {
      return { label: "Watch", className: "watch", color: "var(--radon-yellow)", copy: "Basement radon is elevated; the longer trend matters most." };
    }
    return { label: "Good", className: "good", color: "#80bd9c", copy: "Basement air is in the good range." };
  }

  statsFor(horizon) {
    const raw = this._history[horizon]?.raw || [];
    const values = raw.map(([, value]) => value).filter(Number.isFinite);
    if (!values.length) return { avg: null, min: null, max: null };
    const sum = values.reduce((total, value) => total + value, 0);
    return {
      avg: sum / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }

  render() {
    if (!this.shadowRoot) return;
    const current = this.currentPoint();
    const currentValue = current?.[1] ?? null;
    const horizons = this.horizons();
    const horizon = horizons[this._horizon] || horizons["30d"];
    const stats = this.statsFor(this._horizon);
    const status = this.statusFor(stats.avg);
    const periodLabel = { "24h": "24-hour average", "7d": "7-day average", "30d": "30-day average" }[this._horizon];
    const heroCopy = `${periodLabel} · Now ${this.formatNumber(currentValue, 1)} pCi/L`;

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; color:#e5e8ed; --radon-green:#80bd9c; --radon-yellow:#cfb786; --radon-red:#da8f88; --radon-muted:#9aa7b7; }
        * { box-sizing:border-box; }
        ha-card { border:1px solid #293544; border-radius:24px; overflow:hidden; padding:0; background:#101b29; box-shadow:none; }
        .hero { padding:14px 26px 22px; }
        .heading { margin:0 40px 5px -12px; font:italic 400 clamp(27px, 8.6vw, 34px)/1.08 Baskerville, Georgia, serif; letter-spacing:-.015em; font-synthesis:none; color:var(--primary-text-color, #e5e8ed); }
        .location { margin-left:-12px; color:var(--radon-muted); font-size:12px; }
        .reading { display:flex; align-items:center; gap:16px; margin-top:22px; }
        .metric { color:#edf0f3; font:400 68px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; letter-spacing:-2px; font-variant-numeric:tabular-nums; }
        .unit { margin-bottom:9px; color:var(--radon-muted); font-size:14px; font-weight:400; letter-spacing:0; }
        .status { display:flex; gap:6px; align-items:center; color:var(--radon-muted); font-size:12px; }
        .status::before { content:''; width:4px; height:4px; border-radius:50%; background:${status.color}; }
        .subcopy { color:var(--radon-muted); font-size:12px; line-height:1.6; margin-top:12px; max-width:36em; }
        .tabs { display:flex; gap:24px; margin:0 26px 10px; border-bottom:1px solid #293544; }
        button.tab { position:relative; min-height:44px; min-width:44px; padding:0 2px; border:0; background:transparent; color:#8f9baa; font-weight:400; font-family:inherit; font-size:13px; cursor:pointer; }
        button.tab.active { color:#e4ddcd; }
        button.tab.active::after { content:''; position:absolute; bottom:-1px; height:1px; left:0; right:0; background:#b8a689; }
        button:focus { outline:none; }
        button:focus-visible { text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px; }
        .chart-panel { padding:0 0 24px; }
        .chart-wrap { margin:0 10px; touch-action:pan-y; user-select:none; }
        svg { display:block; width:100%; height:auto; overflow:hidden; }
        .grid-line { stroke:#344151; stroke-width:1; opacity:.28; }
        .soft-line { stroke:#344151; stroke-width:1; opacity:.4; }
        .threshold-watch { stroke:#cfb786; stroke-width:1; opacity:.4; }
        .threshold-high { stroke:#da8f88; stroke-width:1; opacity:.4; }
        .threshold-label { font-size:20px; font-weight:400; dominant-baseline:middle; }
        .axis-pill,.date-pill { display:none; }
        .axis-text,.date-text { fill:#98a5b5; font-size:20px; font-weight:400; dominant-baseline:middle; text-anchor:middle; }
        .radon-line { fill:none; stroke-width:4; stroke-linecap:round; stroke-linejoin:round; }
        .marker-ring { fill:#101b29; }

        .summary { margin:8px 26px 0; border-top:1px solid #293544; padding-top:16px; }
        .summary-kicker { color:var(--radon-muted); font-size:11px; margin-bottom:12px; }
        .summary-values { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
        .summary-label { display:block; color:var(--radon-muted); font-size:11px; margin-bottom:5px; }
        .summary-value { font-size:23px; font-weight:400; font-variant-numeric:tabular-nums; color:#e5e8ed; }
        .summary-value small { color:var(--radon-muted); font-size:10px; }
        .loading,.error { margin:10px 26px; color:var(--radon-muted); font-size:12px; }
        @media(max-width:360px) { .hero { padding:22px 20px 18px; } .tabs { margin-inline:20px; } .summary { margin-inline:20px; } .metric { font-size:60px; } .summary-value { font-size:21px; } }
      </style>
      <ha-card>
        <section class="hero">
          <h2 class="heading">${this.escape(this._config.title || "Radon")}</h2>
          <div class="location">Basement · Airthings</div>
          <div class="reading">
            <div class="metric">${this.formatNumber(stats.avg, 1)}</div>
            <div><div class="unit">pCi/L</div><div class="status">${this.escape(status.label)}</div></div>
          </div>
          <div class="subcopy">${this.escape(heroCopy)}</div>
        </section>
        <div class="tabs" role="tablist" aria-label="Radon chart horizon">
          ${Object.entries(horizons).map(([key, item]) => `
            <button class="tab ${key === this._horizon ? "active" : ""}" data-horizon="${this.escapeAttr(key)}" role="tab" aria-selected="${key === this._horizon ? "true" : "false"}">${this.escape(item.label)}</button>
          `).join("")}
        </div>
        <section class="chart-panel">
          ${this._errors[this._horizon] ? `<div class="error">${this.escape(this._errors[this._horizon])}</div>` : ""}
          ${this._loadingKeys.has(`${this._config.entity}:${this._horizon}`) ? `<div class="loading">Loading ${this.escape(horizon.title.toLowerCase())}...</div>` : ""}
          ${this.renderChart(this._horizon)}
          <div class="summary">
            <div class="summary-kicker" aria-live="polite">${this.escape(horizon.title)} · pCi/L</div>
            <div class="summary-values">
              <div><span class="summary-label">Average</span><span class="summary-value">${this.formatNumber(stats.avg, 1)}</span></div>
              <div><span class="summary-label">Lowest</span><span class="summary-value">${this.formatNumber(stats.min, 1)}</span></div>
              <div><span class="summary-label">Highest</span><span class="summary-value">${this.formatNumber(stats.max, 1)}</span></div>
            </div>
          </div>
        </section>
      </ha-card>
    `;

    this.shadowRoot.querySelectorAll("[data-horizon]").forEach((button) => {
      button.addEventListener("click", () => {
        const horizonKey = button.getAttribute("data-horizon");
        this.selectHorizon(horizonKey);
      });
    });
  }

  renderChart(horizonKey) {
    const horizon = this.horizons()[horizonKey] || this.horizons()["30d"];
    const now = Date.now();
    const xMin = now - horizon.ms;
    const xMax = now;
    const raw = this._history[horizonKey]?.raw || [];
    let data = this._history[horizonKey]?.bucketed || [];
    const current = this.currentPoint();
    if (!data.length && current) data = [[xMin, current[1]], current];
    if (data.length === 1) data = [[xMin, data[0][1]], data[0]];

    const values = data.map(([, value]) => value).filter(Number.isFinite);
    const maxData = values.length ? Math.max(...values) : 4;
    const minData = values.length ? Math.min(...values) : 0.8;
    const yMin = Math.max(0, Math.floor((minData - 0.7) * 10) / 10);
    const yMax = Math.max(4.2, Math.ceil((maxData + 0.35) * 10) / 10);

    const width = 720;
    const height = 430;
    const pad = { top: 36, right: 72, bottom: 62, left: 44 };
    const innerWidth = width - pad.left - pad.right;
    const innerHeight = height - pad.top - pad.bottom;
    const xFor = (time) => pad.left + ((time - xMin) / (xMax - xMin || 1)) * innerWidth;
    const yFor = (value) => pad.top + (1 - ((value - yMin) / (yMax - yMin || 1))) * innerHeight;
    const points = data.map(([time, value]) => [xFor(time), yFor(value)]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    const path = this.smoothPath(points);
    const latest = points[points.length - 1];
    const latestValue = data[data.length - 1]?.[1] ?? null;
    const latestStatus = this.statusFor(latestValue);
    const clipIds = {
      high: `radon-clip-high-${horizonKey}`,
      watch: `radon-clip-watch-${horizonKey}`,
      good: `radon-clip-good-${horizonKey}`,
    };
    const gridTicks = this.xTicks(xMin, xMax, horizonKey);
    const yLabels = [0.9, 1.8, 2.7, 3.6].filter((value) => value >= yMin && value <= yMax);
    const bandClips = this.thresholdClipRects(clipIds, yFor(4), yFor(2.7), pad, innerWidth, innerHeight);

    return `
      <div class="chart-wrap">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${this.escapeAttr(horizon.title)} radon chart">
          <defs>
            ${bandClips.defs}
          </defs>
          ${gridTicks.map((tick) => `<line class="grid-line" x1="${xFor(tick)}" x2="${xFor(tick)}" y1="${pad.top}" y2="${pad.top + innerHeight}"></line>`).join("")}
          ${yLabels.map((value) => `<line class="soft-line" x1="${pad.left}" x2="${pad.left + innerWidth}" y1="${yFor(value)}" y2="${yFor(value)}"></line>`).join("")}
          <line class="threshold-high" x1="${pad.left}" x2="${pad.left + innerWidth}" y1="${yFor(4)}" y2="${yFor(4)}"></line>
          <line class="threshold-watch" x1="${pad.left}" x2="${pad.left + innerWidth}" y1="${yFor(2.7)}" y2="${yFor(2.7)}"></line>
          <text class="threshold-label" fill="var(--radon-red)" x="${pad.left}" y="${yFor(4) - 16}">4.0</text>
          <text class="threshold-label" fill="var(--radon-yellow)" x="${pad.left}" y="${yFor(2.7) - 16}">2.7</text>
          ${yLabels.map((value) => `
            <g>
              <rect class="axis-pill" x="${pad.left + innerWidth + 18}" y="${yFor(value) - 16}" width="54" height="32" rx="16"></rect>
              <text class="axis-text" x="${pad.left + innerWidth + 45}" y="${yFor(value)}">${this.formatNumber(value, 1)}</text>
            </g>
          `).join("")}
          ${path ? this.renderThresholdLine(path, clipIds) : ""}
          ${latest ? `
            <circle class="marker-ring" cx="${latest[0]}" cy="${latest[1]}" r="9"></circle>
            <circle class="marker-core" cx="${latest[0]}" cy="${latest[1]}" r="5" fill="${latestStatus.color}"></circle>
          ` : ""}
          ${gridTicks.map((tick) => `
            <g>
              <rect class="date-pill" x="${xFor(tick) - 39}" y="${pad.top + innerHeight + 30}" width="78" height="30" rx="15"></rect>
              <text class="date-text" x="${xFor(tick)}" y="${pad.top + innerHeight + 45}">${this.escape(this.formatTick(tick, horizonKey))}</text>
            </g>
          `).join("")}
        </svg>
      </div>
    `;
  }

  thresholdClipRects(ids, yHigh, yWatch, pad, innerWidth, innerHeight) {
    const top = pad.top;
    const bottom = pad.top + innerHeight;
    const x = pad.left - 24;
    const width = innerWidth + 48;
    const high = this.clamp(yHigh, top, bottom);
    const watch = this.clamp(yWatch, top, bottom);
    const highHeight = Math.max(0, high - top);
    const watchHeight = Math.max(0, watch - high);
    const goodHeight = Math.max(0, bottom - watch);

    const rect = (id, y, height) => `
      <clipPath id="${id}">
        <rect x="${x}" y="${y}" width="${width}" height="${height}"></rect>
      </clipPath>
    `;

    return {
      defs: `
        ${rect(ids.high, top, highHeight)}
        ${rect(ids.watch, high, watchHeight)}
        ${rect(ids.good, watch, goodHeight)}
      `,
    };
  }

  renderThresholdLine(path, ids) {
    return `
      <g clip-path="url(#${ids.good})"><path class="radon-line" d="${path}" stroke="var(--radon-green)"></path></g>
      <g clip-path="url(#${ids.watch})"><path class="radon-line" d="${path}" stroke="var(--radon-yellow)"></path></g>
      <g clip-path="url(#${ids.high})"><path class="radon-line" d="${path}" stroke="var(--radon-red)"></path></g>
    `;
  }

  xTicks(xMin, xMax, horizonKey) {
    const count = horizonKey === "24h" ? 5 : 6;
    const step = (xMax - xMin) / (count - 1);
    return Array.from({ length: count }, (_, index) => xMin + step * index);
  }

  formatTick(timestamp, horizonKey) {
    const date = new Date(timestamp);
    if (horizonKey === "24h") {
      let hour = date.getHours();
      const suffix = hour >= 12 ? "p" : "a";
      hour = hour % 12 || 12;
      return `${hour}${suffix}`;
    }
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }

  smoothPath(points) {
    if (!points.length) return "";
    if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
    let path = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
    }
    return path;
  }

  formatNumber(value, digits = 1) {
    return Number.isFinite(value) ? value.toFixed(digits) : "--";
  }

  clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  escape(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  escapeAttr(value) {
    return this.escape(value).replace(/`/g, "&#096;");
  }
}

if (!customElements.get("radon-air-quality-card")) {
  customElements.define("radon-air-quality-card", RadonAirQualityCard);
}

const openRadonAirQualityPopup = (options = {}) => {
  const prior = document.querySelector("[data-radon-air-overlay]");
  if (prior) prior.remove();

  const overlay = document.createElement("div");
  overlay.setAttribute("data-radon-air-overlay", "");
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgba(2, 6, 23, 0.52);
    backdrop-filter: blur(26px) saturate(170%);
    -webkit-backdrop-filter: blur(26px) saturate(170%);
  `;

  const panel = document.createElement("div");
  panel.style.cssText = `
    position: relative;
    width: min(460px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    overflow: auto;
    border-radius: 24px;
    box-shadow: 0 30px 90px rgba(0, 0, 0, 0.46);
    scrollbar-width: none;
  `;

  const close = document.createElement("button");
  close.setAttribute("aria-label", "Close");
  close.innerHTML = '<ha-icon icon="mdi:close"></ha-icon>';
  close.style.cssText = `
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 2;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 999px;
    color: rgba(248, 250, 252, 0.86);
    background: transparent;
    cursor: pointer;
  `;

  const card = document.createElement("radon-air-quality-card");
  card.setConfig({
    entity: options.entity || "sensor.basement_air_quality_radon",
    title: options.title || "Radon",
  });
  card.hass = options.hass || document.querySelector("home-assistant")?.hass;

  const dismiss = () => {
    document.removeEventListener("keydown", onKey);
    overlay.remove();
  };
  const onKey = (event) => {
    if (event.key === "Escape") dismiss();
  };
  close.addEventListener("click", dismiss);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) dismiss();
  });
  document.addEventListener("keydown", onKey);

  panel.append(close, card);
  overlay.append(panel);
  document.body.append(overlay);
};

window.openRadonAirQualityPopup = openRadonAirQualityPopup;

if (!window.__radonAirQualityPopupListener) {
  window.__radonAirQualityPopupListener = true;
  const handleRadonAirQualityPopupEvent = (event) => {
    if (!event.detail?.radon_air_quality_popup) return;
    if (event.__radonAirQualityPopupHandled) return;
    event.__radonAirQualityPopupHandled = true;
    openRadonAirQualityPopup();
  };
  document.addEventListener("ll-custom", handleRadonAirQualityPopupEvent);
  window.addEventListener("ll-custom", handleRadonAirQualityPopupEvent);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "radon-air-quality-card",
  name: "Radon Air Quality Card",
  preview: true,
  description: "A calm Airthings-inspired radon chart with horizon tabs.",
});
