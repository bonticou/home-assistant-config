const CONDITIONS = {
  sunny: ["Clear", "sunny", "gold"],
  "clear-night": ["Clear", "night", "gold"],
  partlycloudy: ["Partly cloudy", "partly-cloudy", "gold"],
  cloudy: ["Cloudy", "cloudy"],
  fog: ["Fog", "fog"],
  hail: ["Hail", "hail", "wet"],
  rainy: ["Rain", "rainy", "wet"],
  pouring: ["Heavy rain", "pouring", "wet"],
  lightning: ["Thunderstorms", "lightning", "wet"],
  "lightning-rainy": ["Thunderstorms", "lightning-rainy", "wet"],
  snowy: ["Snow", "snowy", "wet"],
  "snowy-rainy": ["Wintry mix", "snowy-rainy", "wet"],
  windy: ["Windy", "windy"],
  "windy-variant": ["Windy", "windy-variant"],
};
const RAIN = new Set(["rainy", "pouring", "lightning-rainy"]);
const OTHER_PRECIP = new Set(["snowy", "snowy-rainy", "hail"]);

function reading(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function degrees(value) {
  const number = reading(value);
  return number === null ? "—" : `${Math.round(number)}°`;
}

function conditionMarkup(condition) {
  const [name, icon, tone] = Object.hasOwn(CONDITIONS, condition)
    ? CONDITIONS[condition] : ["Conditions unavailable", "cloudy-alert"];
  return `<ha-icon icon="mdi:weather-${icon}" class="${tone || ""}" role="img" aria-label="${name}"></ha-icon>`;
}

function conditionName(condition) {
  return Object.hasOwn(CONDITIONS, condition) ? CONDITIONS[condition][0] : "Conditions unavailable";
}

class ChestnutRidgeWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.forecasts = {};
    this.subscriptions = [];
  }

  setConfig(config) {
    if (!config.forecast || !config.temperature || !config.feels_like || !config.humidity) {
      throw new Error("Configure a forecast entity and the three Tempest sensors.");
    }
    this.config = config;
    this.stopForecasts();
    this.subscribe();
    this.renderCurrent();
  }

  set hass(hass) {
    this._hass = hass;
    this.subscribe();
    this.renderCurrent();
  }

  connectedCallback() {
    if (!this.shadowRoot.firstChild) this.build();
    this.subscribe();
    this.renderCurrent();
  }

  disconnectedCallback() {
    this.stopForecasts();
  }

  stopForecasts() {
    this.connection = null;
    this.forecasts = {};
    for (const stop of this.subscriptions) stop.then(unsubscribe => unsubscribe()).catch(() => {});
    this.subscriptions = [];
  }

  subscribe() {
    const connection = this._hass?.connection;
    if (!connection || !this.isConnected || !this.config || this.connection === connection) return;
    this.stopForecasts();
    this.connection = connection;
    const subscriptions = this.subscriptions;
    this.renderForecasts();
    for (const type of ["hourly", "daily"]) {
      const request = connection.subscribeMessage(event => {
        if (this.subscriptions !== subscriptions) return;
        this.forecasts[type] = Array.isArray(event.forecast) ? event.forecast : [];
        this.renderForecasts();
      }, { type: "weather/subscribe_forecast", forecast_type: type, entity_id: this.config.forecast });
      subscriptions.push(request);
      request.catch(() => {
        if (this.subscriptions !== subscriptions) return;
        this.forecasts[type] = [];
        this.renderForecasts();
      });
    }
  }

  build() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block; color: var(--primary-text-color, #f4f7fc);
          --quiet: #aebacc; --line: #283242; --wet: #91c4e8;
          --gold: var(--calm-pale-yellow, #efcd96);
        }
        [hidden] { display: none !important; }
        h2, h3, p, ul { margin: 0; }
        h2 {
          font: italic 400 30px/1.05 Baskerville, Georgia, serif;
          letter-spacing: -.02em; padding: 3px 38px 10px 2px;
        }
        h3 { font-size: 13px; font-weight: 650; }
        ha-icon { --mdc-icon-size: 17px; width: 17px; height: 17px; }
        .gold { color: var(--gold); }
        .wet { color: var(--wet); }
        .hero {
          display: flex; align-items: center; gap: 9px; padding: 11px 12px;
          border: 1px solid var(--line); border-radius: 16px;
          background: radial-gradient(ellipse at 83% 0, #202c3b, #14202e 70%);
        }
        .temp { font-size: 38px; font-weight: 610; letter-spacing: -.06em; line-height: 1; }
        .hero-info { min-width: 0; font-size: 13px; }
        .meta { display: flex; gap: 2px 8px; flex-wrap: wrap; color: var(--quiet); margin-top: 3px; }
        .meta span { white-space: nowrap; }
        .current-icon { margin-inline-start: auto; }
        .current-icon ha-icon { --mdc-icon-size: 30px; width: 30px; height: 30px; }
        details { margin-top: 4px; }
        summary {
          display: flex; gap: 8px; align-items: center; min-height: 44px;
          padding-inline: 3px; list-style: none; cursor: pointer; border-radius: 8px;
          font-weight: 650; font-size: 13px;
        }
        summary::-webkit-details-marker { display: none; }
        summary svg {
          width: 17px; height: 17px; flex: none;
          margin-inline-start: auto; color: var(--quiet);
        }
        details[open] summary svg { transform: rotate(180deg); }
        .rain-chart { padding: 10px; border-radius: 14px; background: #152437; }
        .chart-note { margin-top: 7px; min-height: 18px; font-size: 12px; }
        .strip, .bars {
          display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 3px;
          font-variant-numeric: tabular-nums;
        }
        .strip { margin-top: 7px; }
        .bars { margin-top: 8px; }
        .hour, .hour-bar { display: grid; justify-items: center; align-content: start; gap: 4px; }
        .hour strong { font-size: 14px; }
        .hour-bar {
          border: 0; border-radius: 8px; padding: 4px 0; background: transparent;
          color: inherit; font: inherit; font-size: 11px; cursor: pointer;
        }
        .hour-bar[aria-pressed="true"] { background: #294158; }
        .track { display: flex; align-items: end; width: min(65%, 20px); height: 49px; }
        .mark { width: 100%; height: calc(var(--level) * 1%); background: #5f8aab; border-radius: 3px 3px 0 0; }
        .hour-bar[aria-pressed="true"] .mark { background: var(--wet); }
        .time { color: var(--quiet); font-size: 11px; white-space: nowrap; }
        .outlook { margin-top: 14px; }
        .days { list-style: none; padding: 0; margin-top: 6px; }
        .days li {
          display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center;
          gap: 7px; min-height: 34px; border-top: 1px solid var(--line);
          font-size: 13px;
        }
        .condition { min-width: 0; color: var(--quiet); display: flex; align-items: center; gap: 5px; }
        .range { display: flex; gap: 6px; font-variant-numeric: tabular-nums; }
        .range span { color: var(--quiet); }
        .day-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
        .quiet, .source { color: var(--quiet); font-size: 11px; }
        .source { margin-top: 10px; }
      </style>
      <h2>Weather at Chestnut Ridge</h2>
      <div class="hero">
        <strong class="temp"></strong>
        <div class="hero-info"><b class="sky-text"></b><div class="meta"></div></div>
        <div class="current-icon"></div>
      </div>
      <details>
        <summary>
          <ha-icon icon="mdi:weather-rainy" class="wet" aria-hidden="true"></ha-icon>
          <span class="rain-headline">Precipitation forecast</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        <div class="rain-chart">
          <h3></h3><div class="bars"></div><p class="chart-note" aria-live="polite"></p>
        </div>
      </details>
      <section class="outlook" aria-label="Hourly forecast">
        <h3>Next six hours</h3><div class="strip"></div>
      </section>
      <section class="outlook" aria-label="Daily forecast">
        <div class="day-heading"><h3>Next three days</h3><span class="quiet">High / Low</span></div>
        <ul class="days"></ul>
      </section>
      <p class="source"></p>
    `;
    this.shadowRoot.querySelector(".bars").addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      this.selectedHour = Number(button.dataset.time);
      this.selectRainHour();
    });
  }

  renderCurrent() {
    if (!this.config || !this._hass || !this.isConnected) return;
    const states = this._hass.states;
    const condition = states[this.config.forecast]?.state;
    const temperature = states[this.config.temperature]?.state;
    const feelsLike = reading(states[this.config.feels_like]?.state);
    const humidity = reading(states[this.config.humidity]?.state);
    const key = JSON.stringify([condition, temperature, feelsLike, humidity, this.config.forecast_source]);
    if (key === this.currentKey) return;
    this.currentKey = key;
    this.shadowRoot.querySelector(".temp").textContent = degrees(temperature);
    this.shadowRoot.querySelector(".sky-text").textContent = conditionName(condition);
    this.shadowRoot.querySelector(".current-icon").innerHTML = conditionMarkup(condition);
    const notes = [];
    if (feelsLike !== null) notes.push(`Feels like ${degrees(feelsLike)}`);
    if (humidity !== null) notes.push(`${Math.round(humidity)}% humidity`);
    if (reading(temperature) === null) notes.push("Station temperature unavailable");
    this.shadowRoot.querySelector(".meta").innerHTML = notes.map(note => `<span>${note}</span>`).join("");
    this.shadowRoot.querySelector(".source").textContent =
      `Tempest station · ${this.config.forecast_source || "Weather forecast"}`;
  }

  clockOptions(extra) {
    const zone = this._hass.config?.time_zone;
    return zone ? { ...extra, timeZone: zone } : extra;
  }

  hourLabel(time) {
    return new Intl.DateTimeFormat("en-US", this.clockOptions({ hour: "numeric" })).format(time);
  }

  dayLabel(time, today) {
    const options = this.clockOptions({ weekday: "short" });
    const date = new Intl.DateTimeFormat("en-US", this.clockOptions({ dateStyle: "short" }));
    return date.format(time) === date.format(today)
      ? "Today" : new Intl.DateTimeFormat("en-US", options).format(time);
  }

  renderForecasts() {
    const now = Date.now();
    const hourly = (this.forecasts.hourly || [])
      .map(row => ({ ...row, time: Date.parse(row.datetime) }))
      .filter(row => row.time + 3600000 > now)
      .slice(0, 6);
    const daily = (this.forecasts.daily || [])
      .map(row => ({ ...row, time: Date.parse(row.datetime) }))
      .filter(row => row.time + 86400000 > now)
      .slice(0, 3);
    const loading = type => this.forecasts[type] === undefined ? "Loading forecast…" : "Forecast unavailable";
    this.shadowRoot.querySelector(".strip").innerHTML = hourly.length ? hourly.map(row => `
      <div class="hour"><span class="time">${this.hourLabel(row.time)}</span>
        ${conditionMarkup(row.condition)}<strong>${degrees(row.temperature)}</strong>
      </div>`).join("") : `<p class="quiet" style="grid-column:1/-1">${loading("hourly")}</p>`;
    this.shadowRoot.querySelector(".days").innerHTML = daily.length ? daily.map(row => `
      <li><strong>${this.dayLabel(row.time, now)}</strong>
        <span class="condition">${conditionMarkup(row.condition)}${conditionName(row.condition)}</span>
        <span class="range"><b>${degrees(row.temperature)}</b><span>${degrees(row.templow)}</span></span>
      </li>`).join("") : `<li class="quiet" style="display:block;padding-top:7px">${loading("daily")}</li>`;
    this.renderRain(hourly);
  }

  renderRain(hourly) {
    const hasChance = hourly.some(row => reading(row.precipitation_probability) !== null);
    const field = hasChance ? "precipitation_probability" : "precipitation";
    const useRain = hourly.some(row => RAIN.has(row.condition)) &&
      !hourly.some(row => OTHER_PRECIP.has(row.condition));
    const unit = this._hass.states[this.config.forecast]?.attributes?.precipitation_unit === "in" ? "in" : "mm";
    this.rainHours = hourly.map(row => ({ ...row, amount: reading(row[field]) }));
    const valid = this.rainHours.filter(row => row.amount !== null);
    const highest = valid.reduce((best, row) => !best || row.amount > best.amount ? row : best, null);
    const firstWet = valid.find(row => row.amount >= (hasChance ? 60 : 0.0001));
    const term = useRain ? "Rain" : "Precipitation";
    const max = hasChance ? 100 : Math.max(highest?.amount || 0, 0.01);
    this.rainText = row => row.amount === null ? "—" : hasChance
      ? `${Math.round(row.amount)}%` : row.amount.toLocaleString("en-US", { maximumFractionDigits: unit === "in" ? 2 : 1 });
    this.shadowRoot.querySelector(".rain-headline").textContent = firstWet
      ? `${term} ${hasChance ? "likely" : "forecast"} from ${this.hourLabel(firstWet.time)}`
      : highest?.amount === 0 && valid.length === 6
        ? "Dry over the next six hours" : `${term} forecast`;
    this.shadowRoot.querySelector(".rain-chart h3").textContent = hasChance
      ? `Hourly chance of ${term.toLowerCase()}`
      : `Hourly ${term.toLowerCase()}, ${unit === "in" ? "inches" : "millimeters"}`;
    if (!valid.some(row => row.time === this.selectedHour)) this.selectedHour = highest?.time;
    this.shadowRoot.querySelector(".bars").innerHTML = valid.length ? this.rainHours.map(row => {
      const time = this.hourLabel(row.time);
      const value = this.rainText(row);
      const label = row.amount === null ? "no forecast" : hasChance ? `${value} chance` : `${value} ${unit}`;
      const level = Math.min(100, Math.max(0, 100 * (row.amount ?? 0) / max));
      return `<button type="button" class="hour-bar" data-time="${row.time}" aria-label="${time}, ${label}" ${row.amount === null ? "disabled" : ""}>
        <span>${value}</span><span class="track" aria-hidden="true"><span class="mark" style="--level:${level}"></span></span>
        <span class="time">${time}</span>
      </button>`;
    }).join("") : "";
    this.selectRainHour(hasChance ? "%" : unit);
  }

  selectRainHour(unit = this.rainUnit) {
    this.rainUnit = unit;
    const selected = this.rainHours.find(row => row.time === this.selectedHour);
    for (const button of this.shadowRoot.querySelectorAll(".hour-bar")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.time) === this.selectedHour));
    }
    const suffix = unit === "%" ? " chance" : ` ${unit} forecast`;
    this.shadowRoot.querySelector(".chart-note").textContent = selected
      ? `${this.hourLabel(selected.time)} · ${this.rainText(selected)}${suffix} · ${degrees(selected.temperature)}`
      : this.forecasts.hourly === undefined ? "Loading forecast…" : "Hourly precipitation unavailable";
  }

  getCardSize() {
    return 5;
  }
}

if (!customElements.get("chestnut-ridge-weather-card")) {
  customElements.define("chestnut-ridge-weather-card", ChestnutRidgeWeatherCard);
}
