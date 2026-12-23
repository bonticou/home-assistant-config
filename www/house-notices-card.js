class HouseNoticesCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._expanded = null;
    this._detailItemId = null;
    this._page = "home";
    this._calendarOpen = new Set();
    this._collapsedSections = new Set(["upcoming"]);
    this._dismissedHistoryIds = new Set();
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
    return this._config.title || "House notes";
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
          align-items: flex-end;
          justify-content: center;
          padding: 18px 14px 0;
          background: rgba(2, 6, 23, 0.58);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }
        .detail-sheet {
          position: absolute;
          top: max(12px, env(safe-area-inset-top));
          right: 14px;
          bottom: auto;
          left: 14px;
          width: auto;
          max-width: 560px;
          max-height: calc(100dvh - max(12px, env(safe-area-inset-top)) - max(10px, env(safe-area-inset-bottom)));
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
        .page-head { margin: 10px 0 14px; }
        /* Match the Home greeting's home_somm_heading typography. */
        .page-title {
          font: italic 400 clamp(27px, 8.6vw, 34px)/1.08 Baskerville, Georgia, serif;
          font-synthesis: none;
          letter-spacing: -.015em;
          color: var(--primary-text-color, #f8fafc);
          margin: 0;
        }
        .eames-entry { width:100%; display:grid; grid-template-columns:48px minmax(0,1fr) 14px; gap:14px; align-items:center; padding:0; margin:8px 0 23px; background:none; border:0; text-align:left; color:var(--primary-text-color); }
        .eames-entry,.calendar-link,.plain-link { border-radius:0; }
        .eames-entry img { width:48px; height:64px; object-fit:contain; }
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
        .row.compact.dated { grid-template-columns:37px minmax(0,1fr) 14px; gap:13px; }
        .row.compact .title { display:block; font-size:16px; font-weight:450; line-height:1.4; }
        .row.compact .meta { display:block; color:var(--notice-muted); font-size:13px; line-height:1.5; margin-top:4px; }
        .date-mark { align-self:start; font-size:20px; line-height:1.15; font-variant-numeric:tabular-nums; color:var(--secondary-text-color); }
        .date-mark small { display:block; font-size:9px; letter-spacing:.07em; margin-top:4px; }
        .calendar-link { display:flex; justify-content:space-between; gap:12px; width:100%; min-height:48px; padding:14px 0; background:none; border:0; border-top:1px solid var(--notice-line); color:var(--primary-text-color); font-size:14px; text-align:left; margin:0 0 18px; }
        .calendar-link>span:last-child { color:var(--notice-muted); font-size:12px; }
        .plain-link { background:none; border:0; color:var(--secondary-text-color); min-height:44px; padding:8px 0; font-size:14px; text-align:left; }
        .record-intro,.quiet-state { font-size:14px; line-height:1.6; color:var(--notice-muted); margin:12px 0 22px; }
        .records-head { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:8px 0 18px; }
        .records-head h2 { font:400 30px/1.2 Baskerville,Georgia,serif; margin:0; }
        .records-head img { height:72px; width:66px; object-fit:contain; }
        .sync-note { font-size:12px; line-height:1.6; color:var(--notice-muted); padding:12px 0; }
        .record-state { color:#a7c3b2; }
        .calendar-season { border-top:1px solid var(--notice-line); margin:0; }
        .calendar-season summary { cursor:pointer; padding:18px 0; font-size:15px; }
        .calendar-season summary span { float:right; font-size:12px; color:var(--notice-muted); }
        .detail-sheet:focus { outline:none; }

        .sheet-mark { display:none; }
        .sheet-header { grid-template-columns:minmax(0,1fr) auto; }
        .sheet-title-line { display:block; }
        .sheet-title-line .pill { display:block; border:0; background:none; padding:0; font-size:12px; margin-top:8px; color:var(--notice-muted); }
        .sheet-title { font:400 30px/1.2 Baskerville,Georgia,serif; }
        .detail-sheet { background:#0b1c25; }
        .sheet-section-title { text-transform:none; font-size:12px; font-weight:400; color:var(--notice-muted); letter-spacing:0; }
        .fact-grid { display:block; }
        .fact { background:none; border:0; border-bottom:1px solid var(--notice-line); border-radius:0; padding:11px 0; font-size:14px; }
        .timeline-dot { width:4px; height:4px; background:#8eae9b; box-shadow:none; }
        .sheet-close { width:44px; height:44px; border:0; background:none; }

        .sheet-close:focus,.sheet-close:focus-visible { outline:none; box-shadow:none; border-color:transparent; background:rgba(148,163,184,.12); }
        button:focus-visible { outline:none; background:rgba(148,163,184,.12); text-decoration:underline; text-underline-offset:4px; }
        @media(max-width:360px) { .wrap{padding-inline:3px}.row.compact .title{font-size:15px}.row.compact .meta{font-size:12px} }
      </style>
      <div class="wrap">
        ${this.showTitle && this._page === "home" ? `
          <header class="page-head">
            <h1 class="page-title">${this.escape(this.cardTitle)}</h1>
          </header>
        ` : ""}
        ${this._page === "records" ? this.renderRecords(records) : this._page === "calendar" ? `
          <button class="plain-link" data-house-page="home">‹ House notes</button>
          ${this.renderCalendar(upcoming)}
        ` : this._page === "waiting" ? `<button class="plain-link" data-house-page="home">‹ House notes</button>${this.renderSection("Waiting on confirmation", waiting.map(r=>this.recordNotice(r)))}` : `
          <button class="eames-entry" data-house-page="records"><img src="${this.eamesImage()}" alt="Eames juggling little fireballs"><span><strong>With Eames</strong><small>Records &amp; follow-through</small></span><span aria-hidden="true">›</span></button>
          ${attention.length ? this.renderSection("Needs attention", attention, { attention: true }) : `<p class="quiet-state">Nothing needs attention.</p>`}
          ${near.length ? this.renderSection("Coming up", near, { upcoming: true }) : ""}
          ${waiting.length ? `<button class="calendar-link" data-house-page="waiting"><span>Waiting on confirmation</span><span>${waiting.length} items <span aria-hidden="true">›</span></span></button>` : ""}
          <button class="calendar-link" data-house-page="calendar"><span>Further ahead</span><span>${upcoming.length} dates <span aria-hidden="true">›</span></span></button>
          ${history.length ? this.renderHistory(history) : ""}
        `}

      </div>
      ${detailItem ? this.renderDetailSheet(detailItem) : ""}
    `;
    this.bindEvents();
    this.restoreDetailScroll(detailScroll);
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
    const mark = dated ? `<span class="date-mark">${date.getDate()}<small>${this.escape(new Intl.DateTimeFormat(undefined, {month:"short"}).format(date).toUpperCase())}</small></span>` : "";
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
    const drifted = record.sync_state === "verified" && ((record.helper_entity && helper !== record.helper_value) || (record.due_entity && due !== record.next_due));
    const status = drifted ? "Reminder changed · needs checking" : ({verified:"Record saved · reminder checked",pending:"Record saved · reminder pending",needs_review:"Needs review",waiting:"Waiting on confirmation",recorded:"Record saved"}[record.sync_state] || "Status needs checking");
    return {id:`record:${record.id}`,title:record.title || "House record",state:"quiet",badge:status,record_summary:status,group:"With Eames",narrative:record.summary || "",details:{summary:record.summary || "",summary_title:"On record",facts:(record.facts || []).map(line=>line.replace(/\b\d{4}-\d{2}-\d{2}\b/g,date=>this.formatDate(date))),facts_title:"Details",after_action:drifted || ["pending","needs_review"].includes(record.sync_state) ? "This record needs a reminder check. Ask Eames to reconcile it in your usual conversation." : record.sync_state === "waiting" ? "Send the confirmation to Eames when it arrives so he can file it with this record." : record.kind === "record" ? "This information is on file with House Manager." : `Next annual check: ${this.formatDate(record.next_due)}.`,tracking:record.verified_at ? `Last reminder check: ${this.formatDate(record.verified_at)}. ${drifted ? "The live reminder differs from this saved record." : "Send Eames a new receipt or correction in your usual conversation."}` : "",timeline:(record.timeline || []).map(line=>line.replace(/\b\d{4}-\d{2}-\d{2}\b/g,date=>this.formatDate(date)))}};
  }

  recordNeedsAttention(record) {
    if (["pending", "needs_review", "waiting"].includes(record.sync_state)) return true;
    return record.sync_state === "verified" && (
      (record.helper_entity && this._hass?.states?.[record.helper_entity]?.state !== record.helper_value) ||
      (record.due_entity && this._hass?.states?.[record.due_entity]?.state !== record.next_due));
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
    return `<button class="plain-link" data-house-page="home">‹ House notes</button><div class="records-head"><h2>With Eames</h2><img src="${this.eamesImage()}" alt="Eames juggling fireballs"></div><p class="record-intro">Send Eames a photo, a receipt, or a quick update in your usual conversation. Its record and reminder stay together here.</p>${!state || ["unknown","unavailable"].includes(state.state) ? `<p class="sync-note">Record connection unavailable. Reminders continue independently.</p>` : ""}${pending.length ? this.renderSection("Still open",pending.map(r=>this.recordNotice(r))) : ""}${saved.length ? this.renderSection("On file",saved.map(r=>this.recordNotice(r))) : ""}${!records.length ? `<p class="quiet-state">No linked records yet.</p>` : ""}`;
  }

  eamesImage() { return "data:image/png;base64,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"; }

  renderDetail(item) {
    const actions = this.isAttentionItem(item) && Array.isArray(item.actions) ? item.actions : [];
    const open = item.url ? `<button data-open="${this.escapeAttr(item.url)}">Open page</button>` : "";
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
    const stateLabel = item.badge || (
      item.state === "upcoming"
        ? this.relativeDate(item.date) || "scheduled"
        : item.state === "quiet" ? "current" : item.state
    );
    const stateClass = item.badge_class || item.state;
    const facts = detail.facts.length
      ? `<div class="sheet-section">
          <div class="sheet-section-title">${this.escape(detail.factsTitle)}</div>
          <div class="fact-grid">
            ${detail.facts.map((fact) => this.renderFact(fact)).join("")}
          </div>
        </div>`
      : "";
    const after = detail.afterAction
      ? `<div class="sheet-section">
          <div class="sheet-section-title">${this.escape(detail.afterActionTitle)}</div>
          <div class="sheet-copy-block">${this.escape(detail.afterAction)}</div>
          ${detail.tracking ? `<div class="tracking-line">${this.escape(detail.tracking)}</div>` : ""}
        </div>`
      : "";
    const timeline = detail.timeline.length
      ? `<div class="sheet-section">
          <div class="sheet-section-title">${this.escape(detail.timelineTitle)}</div>
          <div class="sheet-timeline">
            ${detail.timeline.map((step) => `
              <div class="timeline-step">
                <div class="timeline-dot" aria-hidden="true"></div>
                <div>${this.escape(this.detailLine(step))}</div>
              </div>
            `).join("")}
          </div>
        </div>`
      : "";
    return `
      <div class="sheet-backdrop" data-detail-backdrop>
        <article class="detail-sheet" data-detail-sheet tabindex="-1" role="dialog" aria-modal="true" aria-label="${this.escapeAttr(item.title)} details">
          <div class="sheet-header">
            <div class="sheet-mark">${this.renderMark(item)}</div>
            <div class="sheet-copy">
              <div class="sheet-title-line">
                <div class="sheet-title">${this.escape(item.title)}</div>
                <div class="pill ${this.escapeAttr(stateClass)}">${this.escape(stateLabel)}</div>
              </div>
              <div class="sheet-subtitle">${this.escape(item.id.startsWith("record:") ? "House Manager" : `${item.group || "House"} · ${this.metaLine(item) || "Current notice"}`)}</div>
            </div>
            <button class="sheet-close" data-close-detail aria-label="Close details"><ha-icon icon="mdi:close"></ha-icon></button>
          </div>
          <div class="sheet-body" data-sheet-body>
            <div class="sheet-section">
              <div class="sheet-section-title">${this.escape(detail.summaryTitle)}</div>
              <div class="sheet-summary">${this.escape(detail.summary)}</div>
            </div>
            ${facts}
            ${after}
            ${timeline}
            <div class="sheet-actions">
              ${this.renderSheetActions(item)}
            </div>
          </div>
        </article>
      </div>
    `;
  }

  noticeDetail(item) {
    const raw = item.details && typeof item.details === "object" ? item.details : {};
    const summary = raw.summary || item.narrative || this.metaLine(item) || "This notice needs a quick look.";
    const fallbackFacts = [
      this.metaLine(item),
      item.group ? `Group: ${item.group}` : "",
    ].filter(Boolean);
    const facts = Array.isArray(raw.facts) ? raw.facts.filter((fact) => this.detailLine(fact)) : fallbackFacts;
    return {
      summary,
      summaryTitle: raw.summary_title || raw.summaryTitle || "What this means",
      facts,
      factsTitle: raw.facts_title || raw.factsTitle || raw.why_title || raw.whyTitle || "Why now",
      afterAction: raw.after_action || raw.afterAction || "",
      afterActionTitle: raw.after_action_title || raw.afterActionTitle || "What happens next",
      tracking: raw.tracking || "",
      timeline: Array.isArray(raw.timeline) ? raw.timeline.filter((step) => this.detailLine(step)) : [],
      timelineTitle: raw.timeline_title || raw.timelineTitle || "Timeline",
    };
  }

  renderSheetActions(item) {
    const actions = this.isAttentionItem(item) && Array.isArray(item.actions) ? item.actions : [];
    const actionButtons = actions
      .map((action, index) => `<button class="${index === 0 ? "primary" : ""}" data-action-for="${this.escapeAttr(item.id)}" data-action-index="${index}">${this.escape(action.label || "Done")}</button>`)
      .join("");
    const open = item.url ? `<button data-open="${this.escapeAttr(item.url)}">Open page</button>` : "";
    return actionButtons || open ? `${actionButtons}${open}` : `<button data-close-detail>Close</button>`;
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
        this.navigate(button.getAttribute("data-open"));
      });
    });
    this.shadowRoot.querySelectorAll("[data-detail-for]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this._detailItemId = button.getAttribute("data-detail-for");
        this.render();
        window.requestAnimationFrame(() => this.shadowRoot.querySelector("[data-detail-sheet]")?.focus());
      });
    });
    this.shadowRoot.querySelectorAll("[data-close-detail]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        this._detailItemId = null;
        this.render();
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
        this._detailItemId = null;
        this.render();
      });
    });
    this.shadowRoot.querySelectorAll("[data-detail-sheet]").forEach((sheet) => {
      sheet.addEventListener("click", (event) => event.stopPropagation());
      sheet.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        this._detailItemId = null;
        this.render();
      });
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
    const timelineState = this._hass?.states?.[this.timelineEntity];
    const items = this.normalizeItems(this.parseJson(timelineState?.attributes?.items_json, []));
    const item = items.find((candidate) => candidate.id === itemId);
    const action = item?.actions?.[index];
    if (!item || !action || !action.service) return;
    if (!window.confirm(`${action.label || "Run action"}?`)) return;
    const [domain, service] = String(action.service).split(".");
    if (!domain || !service) return;
    await this.recordAction(item, action);
    await this._hass.callService(domain, service, action.data || {}, action.target || {});
    this._detailItemId = null;
    this._expanded = null;
    this.render();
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
