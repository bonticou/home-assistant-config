class HouseNoticesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._expanded = null;
    this._detailItemId = null;
    this._confirmingAction = false;
    this._page = "home";
    this._calendarOpen = new Set();
    this._detailMoreOpen = new Set();
    this._collapsedSections = new Set(["upcoming"]);
    this._dismissedHistoryIds = new Set();
    this._closeOnEscape = event => {
      if (event.defaultPrevented || !this._detailItemId || this._confirmingAction) return;
      if (event.key === "Tab") {
        const controls = this.sheetControls();
        const index = controls.indexOf(this.shadowRoot.activeElement);
        if (index < 0 || (event.shiftKey ? index === 0 : index === controls.length - 1)) {
          event.preventDefault();
          event.stopPropagation();
          (event.shiftKey ? controls.at(-1) : controls[0])?.focus();
        }
        return;
      }
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      this.closeDetail();
    };
  }

  connectedCallback() {
    // A live rerender can move focus out of the sheet. Close the active sheet
    // before HA's global keyboard handler consumes Escape, regardless of focus.
    window.addEventListener("keydown", this._closeOnEscape, true);
  }

  disconnectedCallback() {
    window.removeEventListener("keydown", this._closeOnEscape, true);
  }

  setConfig(config) {
    this._config = config || {};
    this.render();
  }

  set hass(hass) {
    const previous = this._hass;
    const records = [
      ...(previous?.states?.["sensor.house_records"]?.attributes?.records || []),
      ...(hass?.states?.["sensor.house_records"]?.attributes?.records || []),
    ];
    const watched = new Set([this.timelineEntity, this.historyEntity, "sensor.house_records"]);
    for (const record of records) {
      if (record.helper_entity) watched.add(record.helper_entity);
      if (record.due_entity) watched.add(record.due_entity);
      if (record.completion_entity) watched.add(record.completion_entity);
    }
    const changed = !previous || [...watched].some(id => previous.states?.[id] !== hass.states?.[id]);
    this._hass = hass;
    // Unrelated telemetry must not rebuild open sheets or steal keyboard focus.
    if (changed) this.render();
  }

  getCardSize() {
    return 8;
  }

  get timelineEntity() {
    return this._config.timeline_entity || "sensor.house_notice_timeline";
  }

  get historyEntity() {
    return this._config.history_entity || "sensor.house_notice_history";
  }

  get cardTitle() {
    return this._config.title || "Notes from the desk";
  }

  get showTitle() {
    return this._config.show_title !== false;
  }

  parseJson(value, fallback = []) {
    if (!value || value === "unknown" || value === "unavailable") return fallback;
    if (Array.isArray(value)) return value;
    try {
      return JSON.parse(value);
    } catch (_err) {
      return fallback;
    }
  }

  parseDate(value) {
    if (!value || ["unknown", "unavailable", "none"].includes(String(value))) return null;
    const text = String(value).trim();
    const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T12:00:00` : text.replace(" ", "T");
    const parsed = new Date(isoDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  dayStart(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  isInUpcomingWindow(item) {
    // A live alert's observation timestamp is not a scheduled deadline.
    if (["active", "watch"].includes(item?.state) && item.show_in_upcoming !== true) return false;
    const date = this.parseDate(item?.date);
    if (!date) return false;
    const today = this.dayStart(new Date());
    const target = this.dayStart(date);
    const horizon = new Date(today);
    horizon.setDate(horizon.getDate() + 365);
    return target >= today && target <= horizon;
  }

  isAttentionItem(item) {
    if (!item) return false;
    if (item.state === "active") return true;
    return item.state === "due";
  }

  formatDate(value, opts = {}) {
    const date = this.parseDate(value);
    if (!date) return "";
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: opts.year === false ? undefined : "numeric",
    }).format(date);
  }

  formatPillDate(value) {
    const date = this.parseDate(value);
    if (!date) return "";
    const today = new Date();
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
    }).format(date);
  }

  dayDelta(value) {
    const date = this.parseDate(value);
    if (!date) return null;
    const today = this.dayStart(new Date());
    const target = this.dayStart(date);
    return Math.round((target - today) / 86400000);
  }

  formatRecentTime(value) {
    const date = this.parseDate(value);
    if (!date) return "";
    const today = this.dayStart(new Date());
    const day = this.dayStart(date);
    const diff = Math.round((day - today) / 86400000);
    const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
    if (diff === 0) return `Today ${time}`;
    if (diff === -1) return `Yesterday ${time}`;
    return `${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date)} ${time}`;
  }

  relativeDate(value) {
    const date = this.parseDate(value);
    if (!date) return "";
    const today = this.dayStart(new Date());
    const target = this.dayStart(date);
    const days = Math.round((target - today) / 86400000);
    if (days === 0) return "today";
    if (days === 1) return "tomorrow";
    if (days === -1) return "yesterday";
    if (days < 0) {
      const past = Math.abs(days);
      if (past < 45) return `${past} days ago`;
      if (past < 365) return `${Math.max(1, Math.round(past / 30.44))} months ago`;
      return `${Math.max(1, Math.round(past / 365.25))} years ago`;
    }
    if (days < 45) return `in ${days} days`;
    if (days < 365) return `in ${Math.max(1, Math.round(days / 30.44))} months`;
    return `in ${Math.max(1, Math.round(days / 365.25))} years`;
  }

  metaLine(item, opts = {}) {
    const parts = [];
    const date = this.formatDate(item.date);
    const rel = this.relativeDate(item.date);
    if (date) parts.push(`${item.due_prefix || "Due"} ${date}`);
    if (rel && !opts.upcoming) parts.push(rel);
    const basis = this.basisLine(item);
    if (basis) parts.push(basis);
    return parts.join(" · ");
  }

  basisLine(item) {
    if (item.basis) return item.basis;
    if (!item.basis_date || !item.basis_prefix) return "";
    const date = this.formatDate(item.basis_date);
    if (!date) return "";
    return `${item.basis_prefix} ${date}${item.basis_suffix ? ` ${item.basis_suffix}` : ""}`;
  }

  normalizeItems(items) {
    return (items || [])
      .map((item, index) => ({
        id: item.id || `${item.title || "notice"}-${index}`,
        title: item.title || "House notice",
        emoji: item.emoji || "",
        state: item.state || "upcoming",
        severity: item.severity || "info",
        badge: item.badge || "",
        badge_class: item.badge_class || "",
        group: item.group || "House",
        narrative: item.narrative || "",
        sortTime: this.parseDate(item.date)?.getTime() || Number.MAX_SAFE_INTEGER,
        ...item,
      }))
      .sort((a, b) => a.sortTime - b.sortTime || a.title.localeCompare(b.title));
  }

  recentHistory(events) {
    const cutoff = Date.now() - 14 * 86400000;
    const sorted = (events || [])
      .map((event, index) => ({
        id: `${event.at || "event"}-${event.tag || ""}-${event.kind || ""}-${index}`,
        kind: event.kind || "sent",
        title: event.title || event.tag || "House notice",
        message: event.message || "",
        severity: event.severity || "info",
        atTime: this.parseDate(event.at)?.getTime() || 0,
        ...event,
      }))
      .filter((event) => event.atTime >= cutoff)
      .sort((a, b) => b.atTime - a.atTime);
    const openSentTags = new Set();
    const filtered = [];
    [...sorted].reverse().forEach((event) => {
      const tag = event.tag || "";
      if (event.kind === "clear") {
        if (!tag || !openSentTags.has(tag)) return;
        openSentTags.delete(tag);
        return;
      }
      if (this.isRecentOptOut(event)) return;
      if (this.isHousekeepingHistoryEvent(event)) return;
      filtered.push(event);
      if (event.kind === "sent" && tag) openSentTags.add(tag);
    });
    return filtered.reverse().slice(0, 24);
  }

  isHousekeepingHistoryEvent(event) {
    const title = String(event.title || "").trim().toLowerCase();
    const message = String(event.message || "").trim().toLowerCase();
    const tag = String(event.tag || "").trim().toLowerCase();
    const action = String(event.action || event.message || event.title || "").toUpperCase();
    const combined = `${title} ${message} ${tag} ${action}`.toLowerCase();
    if (event.kind === "action" && !this.keepActionInRecent(event)) return true;
    return title === "house reminder sleeping"
      || title === "wine cave guardrail"
      || tag.endsWith("-snooze")
      || message.includes("reminders paused");
  }

  isRecentOptOut(event) {
    if (this.keepActionInRecent(event)) return false;
    const recent = String(event.recent ?? "").toLowerCase();
    const keepRecent = String(event.keep_recent ?? "").toLowerCase();
    const history = String(event.history ?? "").toLowerCase();
    return event.recent === false
      || event.keep_recent === false
      || ["false", "off", "0", "no"].includes(recent)
      || ["false", "off", "0", "no"].includes(keepRecent)
      || history === "audit";
  }

  keepActionInRecent(event) {
    const recent = String(event.recent ?? "").toLowerCase();
    const keepRecent = String(event.keep_recent ?? "").toLowerCase();
    const history = String(event.history ?? "").toLowerCase();
    return event.recent === true
      || event.keep_recent === true
      || ["true", "on", "1", "yes"].includes(recent)
      || ["true", "on", "1", "yes"].includes(keepRecent)
      || history === "recent";
  }

  render() {
    if (!this.shadowRoot) return;
    const detailScroll = this.captureDetailScroll();
    const focusIndex = this._detailItemId ? this.sheetControls().indexOf(this.shadowRoot.activeElement) : -1;
    const timelineState = this._hass?.states?.[this.timelineEntity];
    const historyState = this._hass?.states?.[this.historyEntity];
    const items = this.normalizeItems(this.parseJson(timelineState?.attributes?.items_json, []));
    const history = this.recentHistory(this.parseJson(historyState?.attributes?.events_json, []))
      .filter((event) => !this._dismissedHistoryIds.has(event.id));
    const attention = items.filter((item) => this.isAttentionItem(item));
    const upcoming = items.filter((item) => {
      if (!this.isInUpcomingWindow(item)) return false;
      return true;
    });
    const records = this.houseRecords();
    const recordItems = records.map((record) => this.recordNotice(record));
    const detailItem = this._detailItemId ? [...items, ...recordItems].find((item) => item.id === this._detailItemId) : null;
    const near = upcoming.filter((item) => !this.isAttentionItem(item) && this.dayDelta(item.date) <= 14).slice(0, 3);
    const waiting = records.filter((record) => this.recordNeedsAttention(record));
    if (this._detailItemId && !detailItem) this._detailItemId = null;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          color: var(--primary-text-color);
          --notice-surface: rgba(15, 23, 42, 0.58);
          --notice-surface-strong: rgba(15, 23, 42, 0.76);
          --notice-line: rgba(148, 163, 184, 0.18);
          --notice-muted: rgba(226, 232, 240, 0.68);
          --notice-soft: rgba(226, 232, 240, 0.1);
        }
        .wrap {
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 0 0 22px;
        }
        .page-head {
          padding: 4px 2px 0;
        }
        .page-title {
          color: #f8fafc;
          font-size: 30px;
          font-weight: 580;
          line-height: 1.1;
        }
        .section {
          border: 1px solid var(--notice-line);
          border-radius: 24px;
          background: var(--notice-surface);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          overflow: hidden;
        }
        .section-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 18px 8px;
        }
        .section-head.collapsible {
          cursor: pointer;
          user-select: none;
        }
        .section.collapsed .section-head {
          min-height: 64px;
          padding: 0 18px;
        }
        .section-title {
          color: #f8fafc;
          font-size: 15px;
          font-weight: 620;
          line-height: 1.2;
        }
        .section.collapsed .section-title {
          line-height: 1;
        }
        .section-head-right {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          min-width: 0;
        }
        .section-count {
          color: rgba(226, 232, 240, 0.56);
          font-size: 12px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          min-height: 24px;
          white-space: nowrap;
        }
        .section-toggle {
          width: 24px;
          height: 24px;
          flex: 0 0 24px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          color: rgba(226, 232, 240, 0.58);
          background: rgba(248, 250, 252, 0.05);
          border: 1px solid rgba(148, 163, 184, 0.12);
        }
        .section-toggle ha-icon {
          --mdc-icon-size: 17px;
        }
        .rows {
          padding: 0 16px 6px;
        }
        .row {
          min-width: 0;
          display: grid;
          grid-template-columns: 36px minmax(0, 1fr) auto;
          column-gap: 12px;
          align-items: start;
          padding: 14px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
          cursor: pointer;
        }
        .row.has-inline-action {
          grid-template-columns: 36px minmax(0, 1fr) auto auto;
        }
        .row:last-child {
          border-bottom: none;
        }
        .mark {
          width: 36px;
          height: 36px;
          border-radius: 999px;
          display: grid;
          place-items: center;
          background: rgba(148, 163, 184, 0.13);
          font-size: 17px;
          line-height: 1;
        }
        .emoji-mark {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 1px;
          overflow: hidden;
        }
        .emoji-mark span {
          display: block;
          line-height: 1;
        }
        .emoji-mark.emoji-pair span:first-child {
          position: absolute;
          left: 5px;
          top: 5px;
          font-size: 11px;
          opacity: 0.9;
        }
        .emoji-mark.emoji-pair span:last-child {
          font-size: 17px;
          transform: translate(5px, 5px);
        }
        .mark ha-icon {
          --mdc-icon-size: 18px;
          color: rgba(226, 232, 240, 0.72);
        }
        .copy {
          min-width: 0;
        }
        .title-line {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .title {
          color: #f8fafc;
          font-size: 15px;
          font-weight: 600;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }
        .pill {
          border-radius: 999px;
          padding: 3px 7px;
          color: rgba(248, 250, 252, 0.86);
          font-size: 10px;
          line-height: 1.1;
          white-space: nowrap;
          background: rgba(148, 163, 184, 0.16);
          border: 1px solid rgba(148, 163, 184, 0.12);
        }
        .pill.active {
          background: rgba(var(--calm-pale-yellow-rgb, 239, 205, 150), 0.16);
          border-color: rgba(var(--calm-pale-yellow-rgb, 239, 205, 150), 0.22);
          color: var(--calm-pale-yellow, #efcd96);
        }
        .pill.due {
          background: rgba(248, 113, 113, 0.16);
          border-color: rgba(248, 113, 113, 0.24);
          color: #fecaca;
        }
        .pill.upcoming {
          background: rgba(148, 163, 184, 0.13);
          border-color: rgba(148, 163, 184, 0.16);
          color: rgba(226, 232, 240, 0.78);
        }
        .meta {
          margin-top: 5px;
          color: rgba(226, 232, 240, 0.66);
          font-size: 12px;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }
        .narrative {
          margin-top: 4px;
          color: rgba(226, 232, 240, 0.48);
          font-size: 12px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .chev {
          color: rgba(226, 232, 240, 0.42);
          padding-top: 4px;
        }
        .chev ha-icon {
          --mdc-icon-size: 18px;
        }
        .inline-actions {
          display: flex;
          align-items: flex-start;
          justify-content: flex-end;
          padding-top: 1px;
        }
        button.inline-primary {
          min-height: 30px;
          padding: 0 11px;
          background: rgba(34, 197, 94, 0.18);
          border-color: rgba(74, 222, 128, 0.28);
          color: #dcfce7;
          font-weight: 650;
          white-space: nowrap;
        }
        @media (max-width: 430px) {
          .row.has-inline-action {
            grid-template-columns: 36px minmax(0, 1fr) auto;
          }
          .row.has-inline-action .inline-actions {
            grid-column: 2 / -1;
            grid-row: 2;
            justify-content: flex-start;
            padding-top: 8px;
          }
          .row.has-inline-action .chev {
            grid-column: 3;
            grid-row: 1;
          }
          .row.has-inline-action .detail {
            grid-column: 1 / -1;
          }
        }
        .detail {
          grid-column: 2 / -1;
          margin-top: 12px;
          border-radius: 18px;
          border: 1px solid rgba(148, 163, 184, 0.14);
          background: rgba(2, 6, 23, 0.22);
          padding: 12px;
          cursor: default;
        }
        .detail-text {
          color: rgba(248, 250, 252, 0.78);
          font-size: 13px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
        button {
          appearance: none;
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 999px;
          background: rgba(248, 250, 252, 0.1);
          color: #f8fafc;
          min-height: 32px;
          padding: 0 12px;
          font: inherit;
          font-size: 12px;
          line-height: 1;
          cursor: pointer;
        }
        button.primary {
          background: rgba(59, 130, 246, 0.26);
          border-color: rgba(96, 165, 250, 0.34);
        }
        .sheet-backdrop {
          position: fixed;
          inset: 0;
          z-index: 30;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: max(12px, env(safe-area-inset-top)) 14px max(12px, env(safe-area-inset-bottom));
          background: rgba(2, 6, 23, 0.58);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }
        .detail-sheet {
          position: relative;
          width: 100%;
          max-width: 560px;
          max-height: calc(100dvh - max(12px, env(safe-area-inset-top)) - max(12px, env(safe-area-inset-bottom)));
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 28px;
          background:
            linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.98));
          box-shadow: 0 22px 80px rgba(0, 0, 0, 0.42);
          outline: none;
        }
        .sheet-header {
          display: grid;
          grid-template-columns: 46px minmax(0, 1fr) auto;
          gap: 12px;
          align-items: start;
          padding: 14px 18px 13px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .sheet-mark .mark {
          width: 44px;
          height: 44px;
          font-size: 20px;
          background: rgba(148, 163, 184, 0.16);
        }
        .sheet-mark .emoji-mark.emoji-pair span:first-child {
          left: 7px;
          top: 7px;
          font-size: 13px;
        }
        .sheet-mark .emoji-mark.emoji-pair span:last-child {
          font-size: 21px;
          transform: translate(6px, 6px);
        }
        .sheet-copy {
          min-width: 0;
        }
        .sheet-title-line {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }
        .sheet-title {
          color: #f8fafc;
          font-size: 18px;
          font-weight: 680;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }
        .sheet-subtitle {
          margin-top: 5px;
          color: rgba(226, 232, 240, 0.6);
          font-size: 12px;
          line-height: 1.35;
        }
        button.sheet-close {
          width: 34px;
          height: 34px;
          min-height: 34px;
          padding: 0;
          display: grid;
          place-items: center;
          color: rgba(248, 250, 252, 0.88);
          background: rgba(248, 250, 252, 0.08);
        }
        button.sheet-close ha-icon {
          --mdc-icon-size: 18px;
        }
        .sheet-body {
          flex: 1 1 auto;
          min-height: 0;
          overflow: auto;
          -webkit-overflow-scrolling: touch;
          padding: 14px 18px max(18px, env(safe-area-inset-bottom));
        }
        .sheet-section + .sheet-section {
          margin-top: 16px;
        }
        .sheet-section-title {
          margin-bottom: 7px;
          color: rgba(248, 250, 252, 0.92);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0;
          text-transform: uppercase;
        }
        .sheet-summary,
        .sheet-copy-block {
          color: rgba(248, 250, 252, 0.78);
          font-size: 14px;
          line-height: 1.48;
          overflow-wrap: anywhere;
        }
        .fact-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        .fact {
          border: 1px solid rgba(148, 163, 184, 0.14);
          border-radius: 14px;
          background: rgba(248, 250, 252, 0.07);
          padding: 10px 11px;
          color: rgba(248, 250, 252, 0.8);
          font-size: 12px;
          line-height: 1.35;
          overflow-wrap: anywhere;
        }
        .fact.has-copy {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 8px;
          align-items: center;
        }
        .fact a {
          color: rgba(191, 219, 254, 0.92);
          text-decoration: none;
          border-bottom: 1px solid rgba(147, 197, 253, 0.32);
        }
        .fact a:hover {
          color: #dbeafe;
          border-bottom-color: rgba(219, 234, 254, 0.6);
        }
        .fact-copy {
          min-height: 26px;
          padding: 0 9px;
          border-radius: 999px;
          border-color: rgba(148, 163, 184, 0.18);
          background: rgba(248, 250, 252, 0.08);
          color: rgba(248, 250, 252, 0.82);
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
        }
        .fact-copy.copied {
          background: rgba(52, 211, 153, 0.18);
          border-color: rgba(52, 211, 153, 0.32);
          color: rgba(220, 252, 231, 0.95);
        }
        .sheet-timeline {
          display: grid;
          gap: 8px;
        }
        .timeline-step {
          display: grid;
          grid-template-columns: 10px minmax(0, 1fr);
          gap: 10px;
          align-items: start;
          color: rgba(248, 250, 252, 0.78);
          font-size: 13px;
          line-height: 1.42;
        }
        .timeline-dot {
          width: 8px;
          height: 8px;
          margin-top: 5px;
          border-radius: 999px;
          background: rgba(96, 165, 250, 0.9);
          box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.12);
        }
        .tracking-line {
          margin-top: 8px;
          color: rgba(226, 232, 240, 0.58);
          font-size: 12px;
          line-height: 1.42;
        }
        .sheet-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
        }
        .sheet-actions button {
          min-height: 36px;
          padding: 0 14px;
          font-weight: 650;
        }
        @media (min-width: 640px) {
          .sheet-backdrop {
            align-items: center;
            padding: 24px;
          }
          .detail-sheet {
            position: static;
            width: min(100%, 560px);
            margin: 0;
            height: auto;
            max-height: min(88vh, 760px);
            overflow: auto;
            border-bottom: 1px solid rgba(148, 163, 184, 0.22);
            border-radius: 28px;
            box-shadow: 0 24px 90px rgba(0, 0, 0, 0.5);
          }
          .sheet-body {
            overflow: visible;
          }
        }
        @media (max-width: 420px) {
          .fact-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .sheet-actions button {
            flex: 1 1 auto;
          }
        }
        .history-head-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          min-width: 0;
        }
        button.history-clear-all {
          min-height: 24px;
          padding: 0 10px;
          border-radius: 999px;
          background: rgba(248, 113, 113, 0.13);
          border-color: rgba(248, 113, 113, 0.22);
          color: rgba(254, 202, 202, 0.9);
          font-size: 11px;
          font-weight: 650;
          white-space: nowrap;
        }
        .history-row {
          grid-template-columns: 36px minmax(0, 1fr);
          cursor: default;
        }
        .history-swipe {
          --clear-reveal: 0px;
          --clear-opacity: 0;
          --clear-red-alpha: 0;
          --clear-label-opacity: 0;
          position: relative;
          overflow: hidden;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .history-swipe:last-child {
          border-bottom: none;
        }
        .history-clear-reveal {
          position: absolute;
          inset: 0 0 0 auto;
          width: 92px;
          display: grid;
          place-items: center;
          background: rgba(239, 68, 68, var(--clear-red-alpha));
          color: rgba(255, 255, 255, 0.96);
          font-size: 12px;
          font-weight: 680;
          transform: translate3d(calc(92px - var(--clear-reveal)), 0, 0);
          opacity: var(--clear-opacity);
          transition: transform 170ms cubic-bezier(0.2, 0, 0, 1), opacity 150ms ease, background-color 150ms ease;
          will-change: transform, opacity;
        }
        .history-swipe.dismissing .history-clear-reveal {
          transform: translate3d(0, 0, 0);
          opacity: 1;
        }
        .history-clear-reveal span {
          opacity: var(--clear-label-opacity);
          transition: opacity 120ms ease;
        }
        .history-swipe.swiping .history-clear-reveal,
        .history-swipe.swiping .history-clear-reveal span,
        .history-swipe.swiping .history-row {
          transition: none;
        }
        .history-swipe.dismissing {
          --clear-red-alpha: 0.92;
        }
        .history-swipe.dismissing .history-clear-reveal span {
          opacity: 1;
        }
        .history-swipe .history-row {
          position: relative;
          z-index: 1;
          border-bottom: none;
          background: transparent;
          transition: transform 190ms cubic-bezier(0.2, 0, 0, 1), opacity 180ms ease;
          touch-action: pan-y;
          will-change: transform;
          backface-visibility: hidden;
        }
        .history-swipe.revealing .history-row,
        .history-swipe.dismissing .history-row {
          background: var(--notice-surface);
        }
        .history-swipe.dismissing .history-row {
          transform: translate3d(-110%, 0, 0);
          opacity: 0;
        }
        .history-row.clear {
          opacity: 0.56;
        }
        .empty {
          padding: 4px 18px 18px;
          color: rgba(226, 232, 240, 0.58);
          font-size: 13px;
          line-height: 1.45;
        }
        @media (max-width: 560px) {
          .row {
            grid-template-columns: 34px minmax(0, 1fr) auto;
            column-gap: 10px;
          }
          .detail {
            grid-column: 1 / 4;
          }
        }
        .wrap { gap: 0; padding: 6px 8px 24px; }
        /* Home uses a 44px row inside an 8px top / 4px side inset.
           The wrap supplies the first 6px of that top inset. */
        .page-head {
          display: flex;
          align-items: center;
          min-height: 44px;
          padding: 2px 0;
          margin: 0 -4px 14px;
        }
        /* Match the Home greeting's home_somm_heading typography. */
        .page-title {
          font: italic 400 clamp(27px, 8.6vw, 34px)/1.08 Baskerville, Georgia, serif;
          font-synthesis: none;
          letter-spacing: -.015em;
          color: var(--primary-text-color, #f8fafc);
          margin: 0;
        }
        .eames-entry,.records-head { width:100%; display:grid; grid-template-columns:72px minmax(0,1fr) 14px; gap:14px; align-items:center; padding:0; margin:0 0 7px; background:none; border:0; text-align:left; color:var(--primary-text-color); }
        .eames-entry,.calendar-link,.plain-link { border-radius:0; }
        .eames-entry img,.records-head img { width:72px; height:88px; object-fit:contain; }
        .eames-entry strong { display:block; font-size:16px; font-weight:500; }
        .eames-entry small { display:block; font-size:13px; color:var(--notice-muted); margin-top:4px; line-height:1.5; }
        .eames-entry>span:last-child { font-size:22px; color:var(--notice-muted); }
        .section { background:none; box-shadow:none; border:0; border-radius:0; padding:0; margin:0 0 20px; overflow:visible; }
        .section-head { padding:0 0 8px; gap:12px; min-height:28px; }
        .section-title { font-size:12px; font-weight:400; color:var(--notice-muted); }
        .section-head:after { content:''; flex:1; height:1px; background:var(--notice-line); }
        .section-head-right { order:2; }
        .section-count { font-size:11px; }
        .rows { padding:0; }
        .row.compact { display:grid; grid-template-columns:minmax(0,1fr) 14px; gap:12px; padding:14px 0; width:100%; border:0; border-bottom:1px solid rgba(148,163,184,.1); border-radius:0; background:none; text-align:left; color:var(--primary-text-color); min-height:66px; }
        .row.compact.dated { grid-template-columns:42px minmax(0,1fr) 14px; gap:13px; }
        .row.compact .title { display:block; font-size:16px; font-weight:450; line-height:1.4; }
        .row.compact .meta { display:block; color:var(--notice-muted); font-size:13px; line-height:1.5; margin-top:4px; }
        .date-mark { align-self:start; display:flex; flex-direction:column; width:42px; height:46px; box-sizing:border-box; border:1px solid #3a4651; border-radius:2px; overflow:hidden; font-variant-numeric:tabular-nums; color:var(--primary-text-color); }
        .date-mark small { display:block; width:100%; font-size:9px; line-height:15px; font-weight:500; letter-spacing:.09em; text-align:center; background:#252a2d; color:#d7c29d; border-bottom:1px solid #3a4651; }
        .date-day { display:grid; place-items:center; flex:1; width:100%; font-size:21px; line-height:23px; font-weight:400; letter-spacing:-.035em; }
        .calendar-link { display:flex; justify-content:space-between; gap:12px; width:100%; min-height:48px; padding:14px 0; background:none; border:0; border-top:1px solid var(--notice-line); color:var(--primary-text-color); font-size:14px; text-align:left; margin:0 0 18px; }
        .calendar-link>span:last-child { color:var(--notice-muted); font-size:12px; }
        .plain-link { background:none; border:0; color:var(--secondary-text-color); min-height:44px; padding:8px 0; font-size:14px; text-align:left; }
        .record-intro,.quiet-state { font-size:14px; line-height:1.6; color:var(--notice-muted); margin:12px 0 22px; }
        .record-intro { margin:6px 0 22px; }
        .records-head h2 { font:italic 400 30px/1.2 Baskerville,Georgia,serif; font-synthesis:none; margin:0; }
        .sync-note { font-size:12px; line-height:1.6; color:var(--notice-muted); padding:12px 0; }
        .record-state { color:#a7c3b2; }
        .calendar-season { border-top:1px solid var(--notice-line); margin:0; }
        .calendar-season summary { cursor:pointer; padding:18px 0; font-size:15px; }
        .calendar-season summary span { float:right; font-size:12px; color:var(--notice-muted); }
        .detail-sheet:focus { outline:none; }

        .sheet-header { grid-template-columns:minmax(0,1fr) 44px; gap:12px; padding:22px 22px 0; border:0; }
        .sheet-title { font:400 27px/1.18 Baskerville,Georgia,serif; overflow-wrap:normal; }
        .sheet-context { margin:0 0 7px; color:var(--notice-muted); font-size:12px; line-height:1.4; }
        .sheet-date { margin-top:10px; color:#c4d8ca; font-size:15px; line-height:1.4; }
        .detail-sheet { background:#0b1c25; overflow:hidden; }
        .sheet-body { padding:16px 22px max(22px,env(safe-area-inset-bottom)); overflow:auto; }
        .sheet-summary { margin:0; color:rgba(248,250,252,.82); font-size:15px; line-height:1.55; }
        .sheet-note { margin:14px 0 0; color:var(--notice-muted); font-size:13px; line-height:1.5; }
        .sheet-essentials { margin-top:16px; display:grid; gap:8px; }
        .fact-grid { display:grid; gap:8px; grid-template-columns:minmax(0,1fr); }
        .fact { background:none; border:0; border-radius:0; padding:0; font-size:13px; line-height:1.5; }
        button.sheet-close { width:44px; height:44px; min-height:44px; border:0; background:none; font:300 26px/1 -apple-system,BlinkMacSystemFont,sans-serif; }
        .sheet-close:focus,.sheet-close:focus-visible { outline:none; box-shadow:none; border-color:transparent; background:rgba(148,163,184,.12); }
        .sheet-actions { border:0; margin-top:20px; padding:0; gap:8px; }
        .sheet-actions button { min-height:44px; font-size:14px; font-weight:500; }
        .sheet-more { margin-top:20px; border-top:1px solid var(--notice-line); }
        .sheet-more>summary { display:flex; justify-content:space-between; align-items:center; min-height:44px; padding:8px 0 0; color:var(--notice-muted); font-size:13px; cursor:pointer; list-style:none; }
        .sheet-more>summary::-webkit-details-marker { display:none; }
        .sheet-more>summary:after { content:'+'; font-size:18px; font-weight:300; }
        .sheet-more[open]>summary:after { content:'−'; }
        .sheet-more>summary:focus-visible { outline:none; text-decoration:underline; text-underline-offset:4px; }
        .sheet-supporting { padding-top:12px; color:var(--notice-muted); font-size:13px; line-height:1.55; }
        .sheet-supporting p { margin:0 0 14px; }
        .sheet-supporting .fact-grid { margin-bottom:14px; }
        .sheet-history { margin:0 0 14px; padding-left:18px; }
        .sheet-history li+li { margin-top:6px; }
        .sheet-source { font-size:12px; color:var(--notice-muted); }
        @media(max-width:420px) { .sheet-title{font-size:26px}.sheet-header{padding:20px 18px 0}.sheet-body{padding-inline:18px} }
        button:focus-visible { outline:none; background:rgba(148,163,184,.12); text-decoration:underline; text-underline-offset:4px; }
        @media(max-width:360px) { .wrap{padding-inline:3px}.page-head{margin-inline:1px}.row.compact .title{font-size:15px}.row.compact .meta{font-size:12px} }
      </style>
      <div class="wrap" ${detailItem ? "inert" : ""}>
        ${this.showTitle && this._page === "home" ? `
          <header class="page-head">
            <h1 class="page-title">${this.escape(this.cardTitle)}</h1>
          </header>
        ` : ""}
        ${this._page === "records" ? this.renderRecords(records) : this._page === "calendar" ? `
          <button class="plain-link" data-house-page="home">‹ Notes</button>
          ${this.renderCalendar(upcoming)}
        ` : this._page === "waiting" ? `<button class="plain-link" data-house-page="home">‹ Notes</button>${this.renderSection("Waiting on confirmation", waiting.map(r=>this.recordNotice(r)))}` : `
          <button class="eames-entry" data-house-page="records"><img src="${this.eamesImage()}" alt="Eames waving hello"><span><strong>With Eames</strong><small>Records &amp; follow-through</small></span><span aria-hidden="true">›</span></button>
          ${attention.length ? this.renderSection("Needs attention", attention, { attention: true }) : `<p class="quiet-state">Nothing needs attention.</p>`}
          ${near.length ? this.renderSection("Coming up", near, { upcoming: true }) : ""}
          ${waiting.length ? `<button class="calendar-link" data-house-page="waiting"><span>Waiting on confirmation</span><span>${waiting.length} items <span aria-hidden="true">›</span></span></button>` : ""}
          <button class="calendar-link" data-house-page="calendar"><span>All upcoming dates</span><span>${upcoming.length} dates <span aria-hidden="true">›</span></span></button>
          ${history.length ? this.renderHistory(history) : ""}
        `}

      </div>
      ${detailItem ? this.renderDetailSheet(detailItem) : ""}
    `;
    this.bindEvents();
    this.restoreDetailScroll(detailScroll);
    if (detailItem && focusIndex >= 0) this.sheetControls()[focusIndex]?.focus({preventScroll:true});
  }

  sheetControls() {
    return [...(this.shadowRoot.querySelector("[data-detail-sheet]")?.querySelectorAll("button, a[href], summary") || [])]
      .filter(el => !el.disabled && el.getClientRects().length);
  }

  closeDetail() {
    const id = this._detailItemId;
    this._detailItemId = null;
    this.render();
    [...this.shadowRoot.querySelectorAll("[data-detail-for]")].find(el => el.getAttribute("data-detail-for") === id)?.focus({preventScroll:true});
  }

  captureDetailScroll() {
    if (!this._detailItemId) return null;
    const body = this.shadowRoot.querySelector("[data-sheet-body]");
    if (!body) return null;
    return {
      itemId: this._detailItemId,
      top: body.scrollTop,
      left: body.scrollLeft,
    };
  }

  restoreDetailScroll(detailScroll) {
    if (!detailScroll || detailScroll.itemId !== this._detailItemId) return;
    window.requestAnimationFrame(() => {
      const body = this.shadowRoot.querySelector("[data-sheet-body]");
      if (!body) return;
      body.scrollTop = detailScroll.top;
      body.scrollLeft = detailScroll.left;
    });
  }

  itemPill(item, opts = {}) {
    if (opts.attention) {
      if (item.state === "active") return { label: "active", className: "active" };
      if (item.state === "due") {
        const days = this.dayDelta(item.date);
        if (days === 1) return { label: "tomorrow", className: "due" };
        if (days !== null && days > 1) {
          return { label: `due ${this.formatPillDate(item.date)}`, className: "due" };
        }
        return { label: "due", className: "due" };
      }
    }
    if (opts.upcoming) {
      const rel = this.relativeDate(item.date);
      return { label: rel || "scheduled", className: "upcoming" };
    }
    return {
      label: item.badge || (item.state === "quiet" ? "current" : item.state),
      className: item.badge_class || item.state,
    };
  }

  renderSection(title, items, opts = {}) {
    const sectionId = opts.sectionId || title.toLowerCase().replace(/\s+/g, "-");
    const collapsed = opts.collapsible && this._collapsedSections.has(sectionId);
    const toggle = opts.collapsible
      ? `<div class="section-toggle" aria-hidden="true"><ha-icon icon="${collapsed ? "mdi:chevron-right" : "mdi:chevron-down"}"></ha-icon></div>`
      : "";
    const rows = items.length
      ? items.map((item) => this.renderItem(item, opts)).join("")
      : `<div class="empty">${opts.attention ? "No active notices." : "Nothing upcoming."}</div>`;
    return `
      <section class="section ${collapsed ? "collapsed" : ""}">
        <div class="section-head ${opts.collapsible ? "collapsible" : ""}" ${opts.collapsible ? `data-section-toggle="${this.escapeAttr(sectionId)}" role="button" tabindex="0" aria-expanded="${collapsed ? "false" : "true"}"` : ""}>
          <div class="section-title">${this.escape(title)}</div>
          <div class="section-head-right">
            <div class="section-count">${items.length ? this.escape(String(items.length)) : ""}</div>
            ${toggle}
          </div>
        </div>
        ${collapsed ? "" : `<div class="rows">${rows}</div>`}
      </section>
    `;
  }

  renderMark(item) {
    const emoji = item.emoji || "";
    if (emoji) {
      const parts = this.emojiParts(emoji).slice(0, 2);
      const mark = parts.length ? parts : [emoji];
      const pairClass = mark.length > 1 ? " emoji-pair" : "";
      return `<div class="mark emoji-mark${pairClass}">${mark.map((part) => `<span>${this.escape(part)}</span>`).join("")}</div>`;
    }
    return `<div class="mark"><ha-icon icon="${this.escapeAttr(item.icon || "mdi:bell-outline")}"></ha-icon></div>`;
  }

  emojiParts(value) {
    const text = String(value || "").trim();
    if (!text) return [];
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return [...segmenter.segment(text)].map((part) => part.segment).filter(Boolean);
    }
    return Array.from(text);
  }

  isEmojiMark(value) {
    return /\p{Extended_Pictographic}/u.test(value) || /[\u{1F1E6}-\u{1F1FF}]/u.test(value);
  }

  splitLeadingEmoji(value) {
    const text = String(value || "").trim();
    const parts = this.emojiParts(text);
    const leading = [];
    while (parts.length && this.isEmojiMark(parts[0])) {
      leading.push(parts.shift());
      while (parts.length && !parts[0].trim()) parts.shift();
    }
    if (!leading.length) return { emoji: "", title: text };
    return {
      emoji: leading.slice(0, 2).join(""),
      title: parts.join("").trim() || text,
    };
  }

  renderItem(item, opts = {}) {
    const date = this.parseDate(item.date);
    const dated = opts.upcoming && date;
    const mark = dated ? `<span class="date-mark"><small>${this.escape(new Intl.DateTimeFormat(undefined, {month:"short"}).format(date).toUpperCase())}</small><span class="date-day">${date.getDate()}</span></span>` : "";
    const context = item.record_summary || (opts.attention && item.state === "active" ? item.narrative : this.metaLine(item, opts));
    return `<button class="row compact ${dated ? "dated" : ""}" data-detail-for="${this.escapeAttr(item.id)}">${mark}<span class="copy"><span class="title">${this.escape(item.title.replace(/Primary Bedroom|Bedroom/g,"Master"))}</span><span class="meta">${this.escape((context || "").replace(/Primary Bedroom|Bedroom/g,"Master"))}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
  }

  houseRecords() {
    const value = this._hass?.states?.["sensor.house_records"]?.attributes?.records;
    return Array.isArray(value) ? value.filter((r) => r && typeof r.id === "string").slice(0,40) : [];
  }

  recordNotice(record) {
    const helper = record.helper_entity && this._hass?.states?.[record.helper_entity]?.state;
    const due = record.due_entity && this._hass?.states?.[record.due_entity]?.state;
    const reported = record.sync_state === "waiting" && record.completion_basis === "owner_reported" && Boolean(record.verified_at);
    const drifted = (record.sync_state === "verified" || reported) && (
      (record.helper_entity && helper !== record.helper_value) ||
      (record.due_entity && due !== record.next_due) ||
      Boolean(record.completion_entity && this._hass?.states?.[record.completion_entity]?.state !== record.completion_value));
    let status = drifted ? "Reminder changed · needs checking" : reported ? "Completion reported" : ({verified:"Record saved · reminder checked",pending:"Record saved · reminder pending",needs_review:"Needs review",waiting:"Waiting on confirmation",recorded:"Record saved"}[record.sync_state] || "Status needs checking");
    const formatLine = line => line.replace(/\b\d{4}-\d{2}-\d{2}\b/g, date => this.formatDate(date));
    const sourceDate = (record.facts || []).map(line => /^(?:Cycle deadline|Next deadline|Actual deadline): (\d{4}-\d{2}-\d{2})$/.exec(line)).find(Boolean)?.[1];
    const paid = ["paid", "reported_paid"].includes(record.cycle_state);
    const date = record.next_due || (!paid && (record.due_on || sourceDate)) || "";
    if (!drifted && !this.recordNeedsAttention(record) && !reported) {
      if (paid) status = record.cycle_state === "reported_paid" ? "Payment reported" : "Paid";
      else if (record.kind === "annual_cycle") status = `Filed · next due ${this.formatDate(date)}`;
      else if (record.kind === "tax_cycle" && date) status = `Due ${this.formatDate(date)}`;
      else if (record.service_date) status = `${record.kind === "piano_tuning" ? "Tuned" : "Cleaned"} ${this.formatDate(record.service_date)}`;
      else if (date) status = `Due ${this.formatDate(date)}`;
    }
    let brief = record.summary || "";
    if (paid) brief = "This bill is paid.";
    else if (record.id === "alarm-permit") brief = "Paid. North Castle’s permit confirmation is still unverified.";
    else if (record.id === "water-heater-warranty") brief = "Registration is processed. We’re waiting for the manufacturer’s warranty letter and its terms.";
    if (record.kind === "annual_cycle") {
      brief = record.completion_basis === "owner_reported"
        ? record.id === "bonticou-de-franchise-tax" ? "You recall paying the prior cycle. The receipt is still unconfirmed." : "The prior cycle was reported complete. Its receipt is still unconfirmed."
        : "The previous cycle is complete.";
    } else if (["piano_tuning", "dryer_vent_cleaning"].includes(record.kind) && record.service_date) {
      brief = `${record.kind === "piano_tuning" ? "Last tuned" : "Last cleaned"} ${this.formatDate(record.service_date)}.`;
    } else if (record.id === "bonticou-real-assets-ny-biennial-2027" && record.kind === "record" && record.record_state === "recorded") {
      const opens = (record.facts || []).map(line => /^Filing window opens: (\d{4}-\d{2}-\d{2})$/.exec(line)).find(Boolean)?.[1];
      brief = opens ? `Filing opens ${this.formatDate(opens)}.` : "The next biennial statement is on file.";
    }
    const destinationFacts = record.id === "bonticou-real-assets-ny-biennial-2027"
      ? (this.parseJson(this._hass?.states?.[this.timelineEntity]?.attributes?.items_json, []).find(item => item.id === record.id)?.details?.facts || [])
        .filter(fact => this.factCopyValue(fact) || /^State fee:/.test(this.detailLine(fact))) : [];
    return {
      id:`record:${record.id}`, title:record.title || "House record", state:"quiet",
      badge:status, record_summary:status, group:"With Eames", record,
      source_label:record.source_label || "Owning record", narrative:record.summary || "",
      date, due_prefix:record.next_due ? "Next due" : "Due",
      details:{brief_summary:brief, summary:record.summary || "",
        facts:[...(record.facts || []).map(line => /^(?:Parcel|File number|DOS ID): /i.test(line)
          ? {label:line.split(": ")[0],value:line.split(": ").slice(1).join(": "),copy_value:line.split(": ").slice(1).join(": ")}
          : formatLine(line)), ...destinationFacts],
        note:drifted ? "The live reminder differs from this record and needs checking." : ["pending", "needs_review"].includes(record.sync_state) ? "The record is saved; its reminder still needs checking." : "",
        source:(record.source_label || "").split(" · ")[0], checked_at:record.verified_at || "",
        timeline:(record.timeline || []).map(formatLine)}
    };
  }

  recordNeedsAttention(record) {
    // The reminder is reconciled even when its documentary evidence is pending.
    // Owner-reported completion is retained with its uncertainty on file.
    const reported = record.sync_state === "waiting" && record.completion_basis === "owner_reported" && Boolean(record.verified_at);
    if (reported) return Boolean(
      (record.helper_entity && this._hass?.states?.[record.helper_entity]?.state !== record.helper_value) ||
      (record.due_entity && this._hass?.states?.[record.due_entity]?.state !== record.next_due) ||
      (record.completion_entity && this._hass?.states?.[record.completion_entity]?.state !== record.completion_value));
    if (["pending", "needs_review", "waiting"].includes(record.sync_state)) return true;
    return record.sync_state === "verified" && (
      (record.helper_entity && this._hass?.states?.[record.helper_entity]?.state !== record.helper_value) ||
      (record.due_entity && this._hass?.states?.[record.due_entity]?.state !== record.next_due) ||
      Boolean(record.completion_entity && this._hass?.states?.[record.completion_entity]?.state !== record.completion_value));
  }

  renderCalendar(items) {
    const soon = items.filter(item => this.dayDelta(item.date) <= 60);
    const later = new Map();
    for (const item of items.filter(item => this.dayDelta(item.date) > 60)) {
      const date = this.parseDate(item.date);
      const month = date.getMonth();
      const season = month === 11 || month < 2 ? "Winter" : month < 5 ? "Spring" : month < 8 ? "Summer" : "Autumn";
      const key = `${season} ${date.getFullYear()}`;
      if (!later.has(key)) later.set(key, []);
      later.get(key).push(item);
    }
    return `${this.renderSection("Next two months", soon, {upcoming:true})}${[...later].map(([key,rows]) => `<details class="calendar-season" data-calendar-group="${this.escapeAttr(key)}" ${this._calendarOpen.has(key) ? "open" : ""}><summary>${this.escape(key)} <span>${rows.length}</span></summary>${rows.map(item=>this.renderItem(item,{upcoming:true})).join("")}</details>`).join("")}`;
  }

  renderRecords(records) {
    const pending = records.filter((r)=>this.recordNeedsAttention(r));
    const saved = records.filter((r)=>!this.recordNeedsAttention(r));
    const state = this._hass?.states?.["sensor.house_records"];
    return `<div class="page-head"><button class="plain-link" data-house-page="home">‹ Notes</button></div><div class="records-head"><img src="${this.eamesImage()}" alt="Eames waving hello"><h2>With Eames</h2></div><p class="record-intro">A record of what’s settled and what’s next.</p>${!state || ["unknown","unavailable"].includes(state.state) ? `<p class="sync-note">Record connection unavailable. Reminders continue independently.</p>` : ""}${pending.length ? this.renderSection("Still open",pending.map(r=>this.recordNotice(r))) : ""}${saved.length ? this.renderSection("On file",saved.map(r=>this.recordNotice(r))) : ""}${!records.length ? `<p class="quiet-state">No linked records yet.</p>` : ""}`;
  }

  eamesImage() { return "data:image/png;base64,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"; }

  renderDetail(item) {
    const actions = this.isAttentionItem(item) && Array.isArray(item.actions) ? item.actions : [];
    const open = this.renderDestination(item);
    const more = `<button class="primary" data-detail-for="${this.escapeAttr(item.id)}">Details</button>`;
    const actionButtons = actions
      .map((action, index) => `<button data-action-for="${this.escapeAttr(item.id)}" data-action-index="${index}">${this.escape(action.label || "Done")}</button>`)
      .join("");
    return `
      <div class="detail">
        <div class="detail-text">${this.escape(item.narrative || this.metaLine(item))}</div>
        <div class="actions">${more}${actionButtons}${open}</div>
      </div>
    `;
  }

  renderDetailSheet(item) {
    const detail = this.noticeDetail(item);
    const annualRecord = item.record?.kind === "annual_cycle";
    const titleParts = annualRecord ? item.title.split(" · ") : [];
    const title = this.roomNames(titleParts.length > 1 ? titleParts.slice(1).join(" · ") : item.title);
    const context = titleParts.length > 1 ? titleParts[0] : item.id.startsWith("record:") ? (item.source_label || "").split(" · ")[0] : item.group || "";
    const dateLine = this.parseDate(item.date) && !["active", "watch"].includes(item.state)
      ? `${/^(?:trevor|casey)-(?:passport|license)$/.test(item.id) ? "Expires" : item.due_prefix || "Due"} ${this.formatDate(item.date)}` : "";
    const facts = detail.essentialFacts.map(fact => this.renderFact(fact)).join("");
    const actions = this.renderSheetActions(item);
    const supporting = [
      detail.supportingSummary ? `<p>${this.escape(detail.supportingSummary)}</p>` : "",
      detail.supportingFacts.length ? `<div class="fact-grid">${detail.supportingFacts.map(fact => this.renderFact(fact)).join("")}</div>` : "",
      detail.afterAction ? `<p>${this.escape(detail.afterAction)}</p>` : "",
      detail.tracking ? `<p>${this.escape(detail.tracking)}</p>` : "",
      detail.timeline.length ? `<ol class="sheet-history">${detail.timeline.map(step => `<li>${this.escape(this.detailLine(step))}</li>`).join("")}</ol>` : "",
      detail.source ? `<p class="sheet-source">${this.escape(detail.source)}${detail.checkedAt ? ` · ${item.record ? "Reminder checked" : "Checked"} ${this.escape(this.formatDate(detail.checkedAt))}` : ""}</p>` : ""
    ].join("");
    return `
      <div class="sheet-backdrop" data-detail-backdrop>
        <article class="detail-sheet" data-detail-sheet tabindex="-1" role="dialog" aria-modal="true" aria-label="${this.escapeAttr(item.title)} details">
          <header class="sheet-header">
            <div class="sheet-copy">
              ${context ? `<div class="sheet-context">${this.escape(context)}</div>` : ""}
              <div class="sheet-title">${this.escape(title)}</div>
              ${dateLine ? `<div class="sheet-date">${this.escape(dateLine)}</div>` : ""}
            </div>
            <button class="sheet-close" data-close-detail aria-label="Close details"><span aria-hidden="true">×</span></button>
          </header>
          <div class="sheet-body" data-sheet-body>
            ${detail.summary ? `<p class="sheet-summary">${this.escape(detail.summary)}</p>` : ""}
            ${facts ? `<div class="sheet-essentials">${facts}</div>` : ""}
            ${detail.note ? `<p class="sheet-note">${this.escape(detail.note)}</p>` : ""}
            ${actions ? `<div class="sheet-actions">${actions}</div>` : ""}
            ${supporting ? `<details class="sheet-more" data-extra-detail="${this.escapeAttr(item.id)}" ${this._detailMoreOpen.has(item.id) ? "open" : ""}>
              <summary>More details</summary><div class="sheet-supporting">${supporting}</div>
            </details>` : ""}
          </div>
        </article>
      </div>
    `;
  }

  noticeDetail(item) {
    const raw = item.details && typeof item.details === "object" ? item.details : {};
    const id = item.id.replace(/^record:/, "");
    // These are task instructions, not copied record facts. Dates, amounts,
    // completion and current conditions continue to come from the live item.
    const briefs = {
      "garden-planning-2027":"Choose what to grow and check seeds and supplies.",
      "wine-rating-plate":"Photograph the model and serial number on the rating plate.",
      "wine-warranty":"Review the wine cave’s parts and labor coverage.",
      "robison-oil-tune":"Schedule the annual boiler tune-up with Robison.",
      "robison-oil-price":"Compare the next heating oil plan with Robison.",
      "bonticou-real-assets-ny-biennial-2027":"File the biennial statement with the New York Department of State.",
      "piano-tuning":"Book the next piano tuning.",
      "dryer-vent-cleaning":"Arrange a dryer vent cleaning.",
      "dehumidifier-air-filter":"Clean the dehumidifier’s air filter.",
      "wine-cleaning":"Clean the wine cave cabinet.",
      "wine-charcoal":"Check and replace the wine cave’s charcoal filter as needed.",
      "espresso-maintenance":"The next Profitec GO cleaning is scheduled above."
    };
    let summary = raw.brief_summary || raw.summary || item.narrative || "";
    if (!item.record && !raw.brief_summary) {
      if (id.startsWith("nwp-parking-pass-")) summary = "Apply for the next parking pass before this one expires.";
      else if (id.startsWith("mta-pass-")) summary = "Buy your monthly train ticket.";
      else if (id.startsWith("bonticou-de-franchise-tax-")) summary = "Pay the annual LLC tax with the Delaware Division of Corporations.";
      else if (id.startsWith("casey-winston-wy-annual-report-")) summary = "File the annual report with the Wyoming Secretary of State.";
      else if (id.startsWith("garbage-recycling-")) summary = item.narrative || summary;
      else if (id === "northwest-roth-registered-agent-renewal-2027") summary = item.narrative || summary;
      else if (id.startsWith("dehumidifier-air-filter-")) summary = briefs["dehumidifier-air-filter"];
      else if (briefs[id]) summary = briefs[id];
      else if (["ting-watch", "away-security", "environment-guard"].includes(id)) summary = item.narrative || summary;
    }
    if (!item.record && /^(?:trevor|casey)-(?:passport|license)$/.test(id)) {
      const documentName = id.endsWith("passport") ? "passport" : "driver’s license";
      const state = String(item.narrative || "");
      summary = /snooz/i.test(state) ? "Renewal reminders are paused."
        : /applied|application/i.test(state) ? `The ${documentName} renewal application is recorded; the existing expiration is shown above.`
        : /renewed/i.test(state) ? `Renewal is recorded. Keep the new ${documentName}’s expiration current.`
        : `Plan the ${documentName} renewal before it expires.`;
    }
    if (id === "espresso-maintenance" && !raw.brief_summary) {
      const status = String(item.narrative || "");
      const basis = item.basis_date ? ` Last water backflush: ${this.formatDate(item.basis_date)}.` : "";
      summary = /cafiza/i.test(status) ? "The Profitec GO is due for a Cafiza clean."
        : /water|backflush/i.test(status) ? "The Profitec GO is due for a water backflush."
        : `Water backflushes run weekly and Cafiza cleaning every 60 days.${basis}`;
    }
    const annualNotice = !item.record && /^(?:bonticou-de-franchise-tax-|casey-winston-wy-annual-report-)/.test(id);
    const futureAnnual = item.state === "upcoming" && annualNotice;
    if (futureAnnual) summary = item.basis_date ? `Next annual ${id.startsWith("bonticou") ? "LLC tax" : "report"}. Reminders begin ${this.formatDate(item.basis_date)}.` : "The next annual cycle is coming up.";
    if (!item.record && id === "bonticou-real-assets-ny-biennial-2027" && item.state === "upcoming" && item.basis_date) summary = `Filing opens ${this.formatDate(item.basis_date)}.`;
    const facts = Array.isArray(raw.facts) ? raw.facts.filter(fact => this.detailLine(fact) && !(annualNotice && /^Current status:/i.test(this.detailLine(fact)))).map(fact => {
      if (typeof fact !== "string" || !/^(?:Parcel|File number|DOS ID): /i.test(fact)) return fact;
      const [label,...value] = fact.split(": ");
      return {label,value:value.join(": "),copy_value:value.join(": ")};
    }) : [];
    if (annualNotice && id.startsWith("bonticou-de-franchise-tax-")) {
      const source = this.houseRecords().find(record => record.id === "bonticou-de-franchise-tax" && record.next_due === item.date);
      const taxYear = source?.facts?.find(fact => /^Next tax year: \d{4}$/.test(fact));
      if (taxYear) facts.push(taxYear.replace("Next tax year:", "Tax year:"));
    }
    if (!facts.length && item.basis_date && this.parseDate(item.basis_date)) {
      const label = item.basis_prefix === "based on" ? `Last ${String(item.basis_suffix || "record").replace(/^last /, "")}` : item.basis_prefix || "Based on";
      facts.push(`${label.charAt(0).toUpperCase() + label.slice(1)}: ${this.formatDate(item.basis_date)}`);
    }
    // Keep identifiers needed by the destination and consequential fees or
    // safety conditions visible. Provenance and routine history are optional.
    const declared = Array.isArray(raw.essential_facts) ? raw.essential_facts.filter(fact => this.detailLine(fact)) : [];
    const required = facts.filter(fact => this.factCopyValue(fact) || /^(?:Next tax year|Tax year|State fee|License tax|Fee|Amount(?: paid)?|Warning|Hazard status|Your garage door path|Garage camera):/i.test(this.detailLine(fact)));
    const essentialLines = new Set();
    const essentialFacts = [...declared, ...required].filter(fact => {
      const line = this.detailLine(fact);
      if (essentialLines.has(line)) return false;
      essentialLines.add(line);
      return true;
    });
    const repeatedDate = value => {
      if (!this.parseDate(item.date)) return false;
      const line = this.friendlyDates(this.detailLine(value));
      const dateText = line.slice(line.indexOf(": ") + 2);
      const parsed = this.parseDate(dateText);
      return /^(?:Next deadline|Cycle deadline|Actual deadline|Next cycle due|Source-backed deadline|Next tuning|Next annual reminder|Current term ends|Planning date|Deadline|Due|Expiration|Current expiration|Expires): /i.test(line)
        && parsed && this.dayStart(parsed).getTime() === this.dayStart(this.parseDate(item.date)).getTime();
    };
    let note = raw.note || "";
    if (!note && !item.record && id === "ting-watch") note = "Open Ting for guidance. This alert cannot shut off power.";
    if (!note && !item.record && id === "away-security") note = "Garage closing checks the camera, nearby motion and the door path first.";
    if (!note && !item.record && id.startsWith("nwp-parking-pass-")) note = "Mark replaced only after the new pass is confirmed.";
    if (!note && !item.record && id.startsWith("mta-pass-")) note = "Mark Renewed after the ticket is purchased.";
    if (!note && id === "environment-guard") note = "Check the affected rooms and their heating or ventilation.";
    const basementAction = (item.actions || []).some(action => action.service === "script.basement_humidity_snooze_24h");
    const cleanSupport = text => this.roomNames(text).replace(/\bportal\b/gi, "website");
    const technicalRecord = item.record && id === "bonticou-real-assets-ny-biennial-2027";
    return {
      summary:cleanSupport(this.friendlyDates(summary)), essentialFacts, note,
      supportingSummary:technicalRecord ? "Preserve the registered-agent and service-of-process addresses unless you intend to change them."
        : raw.summary && raw.summary !== summary ? cleanSupport(this.friendlyDates(raw.summary)) : "",
      supportingFacts:facts.filter(fact => !essentialLines.has(this.detailLine(fact)) && !repeatedDate(fact)).map(fact => typeof fact === "string" ? cleanSupport(this.friendlyDates(fact)) : fact),
      afterAction:annualNotice ? "Recording completion closes this deadline’s cycle; future annual cycles stay active." : id === "environment-guard" && !basementAction ? "" : cleanSupport(raw.after_action || raw.afterAction || ""),
      tracking:id === "environment-guard" && !basementAction ? "Home Assistant continues watching the room conditions." : cleanSupport(raw.tracking || ""),
      timeline:Array.isArray(raw.timeline) ? raw.timeline.filter(step => this.detailLine(step) && !repeatedDate(step)) : [],
      source:raw.source || "", checkedAt:raw.checked_at || ""
    };
  }

  friendlyDates(text) {
    return String(text || "").replace(/\b\d{4}-\d{2}-\d{2}\b/g, date => this.formatDate(date));
  }

  roomNames(text) { return String(text || "").replace(/Primary Bedroom|Bedroom/g, "Master"); }

  destination(item) {
    const id = item.id.replace(/^record:/, "");
    if (/^(?:school-tax|town-tax)-/.test(id)) return {url:"https://northcastle.municipaltaxpayments.com/",label:"North Castle tax bills"};
    if (/^(?:trevor|casey)-passport$/.test(id)) return {url:"https://travel.state.gov/en/passports/renew-replace.html",label:"U.S. passport renewal"};
    if (/^(?:trevor|casey)-license$/.test(id)) return {url:"https://dmv.ny.gov/driver-license/renew-a-driver-license",label:"New York license renewal"};
    if (id === "bonticou-real-assets-ny-biennial-2027") return {url:"https://filing.dos.ny.gov/eBiennialWeb/home",label:"New York biennial filing"};
    // These former Home/Notes links did not lead to the named task.
    if (["piano-tuning","dryer-vent-cleaning","robison-oil-tune","robison-oil-price","espresso-maintenance","wine-warranty","wine-cleaning","wine-charcoal","wine-rating-plate"].includes(id)) return null;
    const url = item.url;
    if (!url || url === "/calm-mobile/notices" || !/^(?:https?:\/\/|\/[^/])/i.test(url)) return null;
    const labels = {"/calm-mobile/home":"Home dashboard","/calm-mobile/water":"Water dashboard","/calm-mobile/wine":"Cellar dashboard"};
    let label = item.url_label || labels[url];
    if (!label && /^https?:/i.test(url)) {
      const host = new URL(url).hostname;
      label = /delaware|corp\.delaware/.test(host) ? "Delaware LLC tax payment"
        : /wyoming|wyobiz/.test(host) ? "Wyoming annual report" : host.replace(/^www\./, "");
    }
    return label ? {url,label} : null;
  }

  renderDestination(item) {
    const destination = this.destination(item);
    return destination ? `<button data-open="${this.escapeAttr(destination.url)}">${this.escape(destination.label)}</button>` : "";
  }

  renderSheetActions(item) {
    const actions = this.isAttentionItem(item) && Array.isArray(item.actions) ? item.actions : [];
    const actionButtons = actions
      .map((action, index) => `<button class="${index === 0 ? "primary" : ""}" data-action-for="${this.escapeAttr(item.id)}" data-action-index="${index}">${this.escape(action.label || "Done")}</button>`)
      .join("");
    const open = this.renderDestination(item);
    return `${actionButtons}${open}`;
  }

  detailLine(value) {
    if (value && typeof value === "object") {
      const label = value.label || value.title || "";
      const body = value.value || value.text || value.fact || "";
      if (label && body) return `${label}: ${body}`;
      return String(label || body || "").trim();
    }
    return String(value || "").trim();
  }

  renderFact(fact) {
    const line = this.detailLine(fact);
    const copyValue = this.factCopyValue(fact);
    const url = this.factUrl(fact);
    const content = url
      ? this.renderLinkedFact(fact, line, url)
      : `<span>${this.escape(line)}</span>`;
    const copy = copyValue
      ? `<button class="fact-copy" data-copy-value="${this.escapeAttr(copyValue)}" aria-label="Copy ${this.escapeAttr(line)}">Copy</button>`
      : "";
    return `<div class="fact ${copy ? "has-copy" : ""}">${content}${copy}</div>`;
  }

  factCopyValue(value) {
    if (!value || typeof value !== "object") return "";
    const explicit = value.copy_value ?? value.copyValue ?? value.copy;
    if (explicit === true) {
      return String(value.value || value.text || value.fact || "").trim();
    }
    return explicit ? String(explicit).trim() : "";
  }

  factUrl(value) {
    if (!value || typeof value !== "object") return "";
    return String(value.url || value.href || value.link || "").trim();
  }

  renderLinkedFact(fact, line, url) {
    const label = String(fact.label || fact.title || "").trim();
    const body = String(fact.value || fact.text || fact.fact || line || "").trim();
    const text = label && body
      ? `${this.escape(label)}: <a href="${this.escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${this.escape(body)}</a>`
      : `<a href="${this.escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${this.escape(line || url)}</a>`;
    return `<span>${text}</span>`;
  }

  renderHistory(history) {
    const headerAction = history.length
      ? `<button class="history-clear-all" data-clear-history aria-label="Clear all recent notices">Clear</button>`
      : "";
    const rows = history.length
      ? history.map((event) => this.renderHistoryRow(event)).join("")
      : `<div class="empty">Hear that? Enjoy the peace and quiet.</div>`;
    return `
      <section class="section">
        <div class="section-head">
          <div class="section-title">Recent</div>
          <div class="history-head-actions">
            ${headerAction}
            <div class="section-count">14 days</div>
          </div>
        </div>
        <div class="rows">${rows}</div>
      </section>
    `;
  }

  renderHistoryRow(event) {
    const titleParts = this.splitLeadingEmoji(event.title);
    const icon = event.kind === "action" ? "mdi:gesture-tap-button" : "mdi:bell-outline";
    const mark = titleParts.emoji
      ? `<div class="mark emoji-mark"><span>${this.escape(titleParts.emoji)}</span></div>`
      : `<div class="mark"><ha-icon icon="${this.escapeAttr(icon)}"></ha-icon></div>`;
    const title = titleParts.title;
    const meta = this.formatRecentTime(event.at);
    const narrative = event.kind !== "action"
      && event.message
      && event.message !== "clear_notification"
      && event.message !== event.tag
      && event.message !== event.title
      ? event.message
      : "";
    return `
      <div class="history-swipe" data-history-swipe="${this.escapeAttr(event.id)}">
        <div class="history-clear-reveal" aria-hidden="true"><span>Clear</span></div>
        <div class="row history-row ${this.escapeAttr(event.kind)}" data-history-row="${this.escapeAttr(event.id)}">
          ${mark}
          <div class="copy">
            <div class="title">${this.escape(title)}</div>
            <div class="meta">${this.escape(meta)}</div>
            ${narrative ? `<div class="narrative">${this.escape(narrative)}</div>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    this.shadowRoot.querySelectorAll("[data-calendar-group]").forEach(group => group.addEventListener("toggle",()=>{const key=group.dataset.calendarGroup;group.open?this._calendarOpen.add(key):this._calendarOpen.delete(key);}));
    this.shadowRoot.querySelectorAll("[data-house-page]").forEach((button)=>button.addEventListener("click",()=>{this._page=button.getAttribute("data-house-page");this._detailItemId=null;this.render();}));
    this.shadowRoot.querySelectorAll("[data-section-toggle]").forEach((head) => {
      const toggle = () => {
        const id = head.getAttribute("data-section-toggle");
        if (!id) return;
        if (this._collapsedSections.has(id)) {
          this._collapsedSections.delete(id);
        } else {
          this._collapsedSections.add(id);
        }
        this.render();
      };
      head.addEventListener("click", toggle);
      head.addEventListener("keydown", (event) => {
        if (!["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        toggle();
      });
    });
    this.shadowRoot.querySelectorAll("[data-row-id]").forEach((row) => {
      row.addEventListener("click", () => {
        const id = row.getAttribute("data-row-id");
        this._expanded = this._expanded === id ? null : id;
        this.render();
      });
    });
    this.shadowRoot.querySelectorAll("[data-open]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this._detailItemId = null;
        this.render();
        this.navigate(button.getAttribute("data-open"));
      });
    });
    this.shadowRoot.querySelectorAll("[data-detail-for]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this._detailItemId = button.getAttribute("data-detail-for");
        this._detailMoreOpen.delete(this._detailItemId);
        this.render();
        window.requestAnimationFrame(() => this.shadowRoot.querySelector("[data-detail-sheet]")?.focus());
      });
    });
    this.shadowRoot.querySelectorAll("[data-close-detail]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.closeDetail();
      });
    });
    this.shadowRoot.querySelectorAll("[data-extra-detail]").forEach((details) => {
      details.addEventListener("toggle", () => {
        const id = details.getAttribute("data-extra-detail");
        if (details.open) this._detailMoreOpen.add(id);
        else this._detailMoreOpen.delete(id);
      });
    });
    this.shadowRoot.querySelectorAll("[data-copy-value]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.copyText(button.getAttribute("data-copy-value"), button);
      });
    });
    this.shadowRoot.querySelectorAll("[data-detail-backdrop]").forEach((backdrop) => {
      backdrop.addEventListener("click", (event) => {
        if (event.target !== backdrop) return;
        this.closeDetail();
      });
    });
    this.shadowRoot.querySelectorAll("[data-detail-sheet]").forEach((sheet) => {
      sheet.addEventListener("click", (event) => event.stopPropagation());
    });
    this.shadowRoot.querySelectorAll("[data-action-for]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.handleAction(button.getAttribute("data-action-for"), Number(button.getAttribute("data-action-index")));
      });
    });
    this.shadowRoot.querySelectorAll("[data-clear-history]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this.clearRecentHistory();
      });
    });
    this.bindHistorySwipe();
  }

  bindHistorySwipe() {
    this.shadowRoot.querySelectorAll("[data-history-swipe]").forEach((shell) => {
      const row = shell.querySelector("[data-history-row]");
      if (!row) return;

      let startX = 0;
      let startY = 0;
      let currentX = 0;
      let tracking = false;
      let swiping = false;
      let moved = false;
      let dismissing = false;
      const revealMax = 92;
      const dismissThreshold = 64;

      const setReveal = (distance) => {
        const reveal = Math.round(Math.max(0, Math.min(revealMax, distance)));
        const progress = reveal / revealMax;
        shell.style.setProperty("--clear-reveal", `${reveal}px`);
        shell.style.setProperty("--clear-opacity", reveal ? String(Math.min(1, 0.24 + progress * 0.76)) : "0");
        shell.style.setProperty("--clear-red-alpha", reveal ? String(Math.min(0.92, 0.2 + progress * 0.72)) : "0");
        shell.style.setProperty("--clear-label-opacity", progress > 0.58 ? String(Math.min(1, (progress - 0.58) / 0.24)) : "0");
        shell.classList.toggle("revealing", reveal > 1);
      };

      const finish = () => {
        if (!tracking) return;
        tracking = false;
        swiping = false;
        shell.classList.remove("swiping");
        row.style.transition = "";

        if (currentX < -dismissThreshold) {
          dismissing = true;
          setReveal(revealMax);
          row.style.transform = "translate3d(-110%, 0, 0)";
          row.style.opacity = "0";
          shell.classList.add("dismissing");
          window.setTimeout(() => this.dismissHistory(shell.getAttribute("data-history-swipe")), 140);
          return;
        }

        row.style.transform = "";
        setReveal(0);
      };

      row.addEventListener("pointerdown", (event) => {
        if (event.button && event.button !== 0) return;
        tracking = true;
        swiping = false;
        moved = false;
        dismissing = false;
        startX = event.clientX;
        startY = event.clientY;
        currentX = 0;
        row.style.transition = "none";
      });

      row.addEventListener("pointermove", (event) => {
        if (!tracking) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (!swiping) {
          if (absX < 8 && absY < 8) return;
          if (absY > absX + 3) {
            tracking = false;
            row.style.transition = "";
            return;
          }
          if (dx >= 0) return;
          swiping = true;
          moved = true;
          shell.classList.add("swiping");
          try {
            row.setPointerCapture(event.pointerId);
          } catch (_err) {
            // Pointer capture is best effort; swipe still works without it.
          }
        }

        moved = true;
        if (dx >= 0) {
          currentX = 0;
          setReveal(0);
          row.style.transform = "translate3d(0, 0, 0)";
          event.preventDefault();
          return;
        }

        const drag = -dx;
        const resisted = drag <= 92 ? drag * 0.68 : 62.5 + (drag - 92) * 0.28;
        currentX = -Math.round(Math.min(124, resisted));
        setReveal(-currentX);
        row.style.transform = `translate3d(${currentX}px, 0, 0)`;
        event.preventDefault();
      });

      row.addEventListener("pointerup", finish);
      row.addEventListener("pointercancel", finish);
      row.addEventListener("click", (event) => {
        if (!moved && !dismissing) return;
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      });
    });
  }

  async handleAction(itemId, index) {
    if (this._confirmingAction) return;
    const findItem = () => {
      const timelineState = this._hass?.states?.[this.timelineEntity];
      return this.normalizeItems(this.parseJson(timelineState?.attributes?.items_json, []))
        .find((candidate) => candidate.id === itemId);
    };
    const item = findItem();
    const action = item?.actions?.[index];
    if (!item || !action || !action.service) return;
    const [domain, service] = String(action.service).split(".");
    if (!domain || !service) return;
    this._confirmingAction = true;
    try {
      const { confirmCalmAction } = await import("./calm-confirmation.js?v=2");
      const label = action.label || "Run action";
      const accepted = await confirmCalmAction({ title: item.title || label, confirmLabel: label });
      if (!accepted) return;
      if (JSON.stringify(findItem()?.actions?.[index]) !== JSON.stringify(action)) {
        this.dispatchEvent(new CustomEvent("hass-notification", {
          bubbles: true, composed: true, detail: { message: "This note changed. Check its current action." },
        }));
        return;
      }
      await this.recordAction(item, action);
      await this._hass.callService(domain, service, action.data || {}, action.target || {});
      this._detailItemId = null;
      this._expanded = null;
      this.render();
    } catch (_error) {
      this.dispatchEvent(new CustomEvent("hass-notification", {
        bubbles: true, composed: true, detail: { message: "Couldn’t confirm the action. Check the note and try again." },
      }));
    } finally {
      this._confirmingAction = false;
    }
  }

  async recordAction(item, action) {
    if (!this._hass?.callApi) return;
    try {
      await this._hass.callApi("POST", "events/house_notice_event_recorded", {
        at: new Date().toISOString(),
        kind: "action",
        title: action.label || "Action",
        message: item.title,
        group: item.group || "notices",
        tag: item.id,
        url: item.url || "",
        severity: "info",
        action: action.service,
        source: "house-notices-card",
        recent: action.recent === true || action.keep_recent === true || action.history === "recent",
      });
    } catch (_err) {
      // The service call should still run if history recording is unavailable.
    }
  }

  async dismissHistory(historyId) {
    const historyState = this._hass?.states?.[this.historyEntity];
    const history = this.recentHistory(this.parseJson(historyState?.attributes?.events_json, []));
    const event = history.find((candidate) => candidate.id === historyId);
    if (!event || !this._hass?.callApi) return;

    this._dismissedHistoryIds.add(historyId);
    this.render();

    try {
      await this._hass.callApi("POST", "events/house_notice_event_recorded", {
        at: new Date().toISOString(),
        kind: "dismiss",
        title: "Dismissed",
        message: event.title || "",
        group: event.group || "notices",
        tag: event.tag || "",
        severity: "info",
        source: "house-notices-card",
        dismiss_at: event.at || "",
        dismiss_kind: event.kind || "",
        dismiss_tag: event.tag || "",
        dismiss_title: event.title || "",
        dismiss_message: event.message || "",
        dismiss_action: event.action || "",
        dismiss_source: event.source || "",
      });
    } catch (_err) {
      this._dismissedHistoryIds.delete(historyId);
      this.render();
    }
  }

  async clearRecentHistory() {
    const historyState = this._hass?.states?.[this.historyEntity];
    const recent = this.recentHistory(this.parseJson(historyState?.attributes?.events_json, []));
    if (!recent.length || !this._hass?.callApi) return;

    recent.forEach((event) => this._dismissedHistoryIds.add(event.id));
    this.render();

    try {
      await this._hass.callApi("POST", "events/house_notice_event_recorded", {
        at: new Date().toISOString(),
        kind: "dismiss",
        title: "Cleared recent notices",
        message: `${recent.length} recent notices`,
        group: "notices",
        tag: "recent-history",
        severity: "info",
        source: "house-notices-card",
        dismiss_all_recent: true,
      });
    } catch (_err) {
      recent.forEach((event) => this._dismissedHistoryIds.delete(event.id));
      this.render();
    }
  }

  async copyText(value, button) {
    if (!value) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        this.fallbackCopyText(value);
      }
      copied = true;
    } catch (_err) {
      this.fallbackCopyText(value);
      copied = true;
    }
    if (copied) {
      const original = button.textContent;
      button.textContent = "Copied";
      button.classList.add("copied");
      window.setTimeout(() => {
        button.textContent = original || "Copy";
        button.classList.remove("copied");
      }, 1200);
    }
  }

  fallbackCopyText(value) {
    const input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
  }

  navigate(path) {
    if (!path) return;
    if (/^https?:\/\//i.test(path)) {
      window.open(path, "_blank", "noopener");
      return;
    }
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { bubbles: true, composed: true }));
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

if (!customElements.get("house-notices-card")) {
  customElements.define("house-notices-card", HouseNoticesCard);
}

if (!customElements.get("house-notices-card-v2")) {
  customElements.define("house-notices-card-v2", class HouseNoticesCardV2 extends HouseNoticesCard {});
}

// Lovelace loads this shared resource on every page. Keep the global Eames
// entry independent of the Notes card and of cached navigation resources.
if (typeof window.addEventListener === "function") {
  import("./ask-eames-launcher.js?v=3")
    .then(module => module.startAskEames())
    .catch(() => {});
}
