// Original icons from the Soft line design. Paths are filled outlines of the
// preview strokes. The house mark uses the private reference plaque's numerals
// and frame without its street text or photo.
const icons = {
  "home": "M2.86 10.6Q2.86 9.65 3.61 8.91Q3.63 8.89 3.65 8.87L10.55 2.87Q12 1.65 13.44 2.86L20.35 8.87Q20.37 8.89 20.39 8.91Q21.14 9.65 21.14 10.6V18.3Q21.14 21.14 18.3 21.14H5.7Q2.86 21.14 2.86 18.3ZM4.54 10.6 4.54 18.3Q4.54 19.46 5.7 19.46H8.86V14.9Q8.86 11.76 12 11.76Q13.3 11.76 14.22 12.68Q15.14 13.6 15.14 14.9V19.46H18.3Q19.46 19.46 19.46 18.3V10.6Q19.46 10.36 19.22 10.11L12.36 4.14Q12 3.84 11.65 4.13L4.78 10.11Q4.54 10.36 4.54 10.6ZM10.54 19.46H13.46V14.9Q13.46 13.44 12 13.44Q11.4 13.44 10.97 13.87Q10.54 14.3 10.54 14.9V19.46Z",
  // Quill and inkwell from Trevor's reference; open contours for tab size.
  "notices": "M4 14.1H5.78Q5.95 13.07 6.3 12.09V8.5Q6.3 8.28 6.42 8.1Q11.26 1.1 18 1.1L22.1 1.1Q22.39 1.1 22.59 1.31Q22.8 1.51 22.8 1.8Q22.8 1.81 22.8 1.83Q22.67 4.92 18.78 5.98Q13.89 7.39 12.03 11.11Q11.87 11.42 11.54 11.49Q9.21 11.95 7.43 13.35Q7.4 13.38 7.36 13.4Q7.27 13.75 7.2 14.1H9.8Q10.46 14.1 10.93 14.57Q11.4 15.04 11.4 15.7Q11.4 16.36 10.93 16.83Q10.69 17.07 10.4 17.19V17.6Q10.4 18.77 11.74 19.86Q12.13 20.18 11.95 20.65L11.15 22.75Q10.98 23.2 10.5 23.2H3.3Q2.82 23.2 2.65 22.75L1.85 20.65Q1.67 20.18 2.06 19.86Q3.4 18.77 3.4 17.6V17.23Q2.4 16.96 2.4 15.7Q2.4 15.04 2.87 14.57Q3.34 14.1 4 14.1ZM9 17.3H4.8V17.6Q4.8 18.71 4.12 19.7H5.7Q5.99 19.7 6.19 19.91Q6.4 20.11 6.4 20.4Q6.4 20.69 6.19 20.89Q5.99 21.1 5.7 21.1H3.52L3.78 21.8H10.02L10.47 20.61Q9 19.23 9 17.6V17.3ZM11.01 6Q11.08 5.93 11.16 5.89Q14.13 3.69 18.15 2.82Q18.43 2.75 18.68 2.91Q18.92 3.07 18.98 3.35Q19.05 3.63 18.89 3.88Q18.73 4.12 18.45 4.18Q16.02 4.71 14.01 5.75Q14.58 5.82 15.15 5.97Q16.6 5.15 18.42 4.62Q20.77 3.98 21.27 2.5L18 2.5Q12.08 2.5 7.7 8.72V9.41Q8.44 8.33 9.46 7.34Q10.19 6.62 11.01 6ZM8.26 11.16Q9.5 10.51 10.93 10.18Q11.31 9.48 11.79 8.86Q10.75 8.77 9.76 9.05Q8.86 10.07 8.26 11.16ZM7.5 19.7H8.2Q8.49 19.7 8.69 19.91Q8.9 20.11 8.9 20.4Q8.9 20.69 8.69 20.89Q8.49 21.1 8.2 21.1H7.5Q7.21 21.1 7.01 20.89Q6.8 20.69 6.8 20.4Q6.8 20.11 7.01 19.91Q7.21 19.7 7.5 19.7ZM4 15.5Q3.8 15.5 3.8 15.7Q3.8 15.9 4 15.9H9.8Q10 15.9 10 15.7Q10 15.5 9.8 15.5H6.43Q6.41 15.5 6.38 15.5ZM11.44 7.44Q12.17 7.45 12.9 7.61Q13.18 7.35 13.48 7.1Q12.62 7.04 11.79 7.16Q11.62 7.3 11.44 7.44Z",
  "lights": "M7.76 15.4Q7.76 14.82 7.01 13.93Q5.46 12.09 5.46 10Q5.46 7.29 7.38 5.38Q9.29 3.46 12 3.46Q14.71 3.46 16.62 5.38Q18.54 7.29 18.54 10Q18.54 12.09 16.99 13.93Q16.24 14.82 16.24 15.4Q16.24 16.24 15.4 16.24H8.6Q7.76 16.24 7.76 15.4ZM9.3 14.56H14.7Q14.96 13.74 15.71 12.85Q16.86 11.48 16.86 10Q16.86 7.99 15.44 6.56Q14.01 5.14 12 5.14Q9.99 5.14 8.56 6.56Q7.14 7.99 7.14 10Q7.14 11.48 8.29 12.85Q9.04 13.74 9.3 14.56ZM9 17.36H15Q15.84 17.36 15.84 18.2Q15.84 19.04 15 19.04H9Q8.16 19.04 8.16 18.2Q8.16 17.36 9 17.36ZM10 19.76H14Q14.84 19.76 14.84 20.6Q14.84 21.44 14 21.44H10Q9.16 21.44 9.16 20.6Q9.16 19.76 10 19.76ZM8.96 10.2Q8.96 8.94 9.85 8.05Q10.74 7.16 12 7.16Q12.84 7.16 12.84 8Q12.84 8.84 12 8.84Q10.64 8.84 10.64 10.2Q10.64 11.04 9.8 11.04Q8.96 11.04 8.96 10.2Z",
  "water": "M12.74 2.8Q13.07 3.4 14.62 5.42Q19.44 11.66 19.44 14.4Q19.44 17.48 17.26 19.66Q15.08 21.84 12 21.84Q8.92 21.84 6.74 19.66Q4.56 17.48 4.56 14.4Q4.56 11.66 9.38 5.42Q10.93 3.4 11.26 2.8Q11.66 2.06 12.4 2.46Q12.62 2.58 12.74 2.8ZM12 4.72Q11.5 5.42 10.71 6.44Q6.24 12.24 6.24 14.4Q6.24 16.79 7.93 18.47Q9.61 20.16 12 20.16Q14.39 20.16 16.07 18.47Q17.76 16.79 17.76 14.4Q17.76 12.24 13.29 6.44Q12.5 5.42 12 4.72ZM8.13 14.5Q10.4 12.99 12.67 14.5Q14 15.39 15.33 14.5Q16.03 14.04 16.5 14.73Q16.96 15.43 16.27 15.9Q14 17.41 11.73 15.9Q10.4 15.01 9.07 15.9Q8.37 16.36 7.9 15.67Q7.44 14.97 8.13 14.5Z",
  "irrigation": "M4.4 19.16H9.26Q9.26 19.13 9.26 19.1V15.82Q9.24 15.69 9.26 15.54V13.58Q2.81 12.83 2.66 6.72Q2.66 6.7 2.66 6.68Q2.68 5.84 3.52 5.86Q7.35 5.93 9.47 8.62Q10.51 9.93 10.81 11.27Q10.9 11.41 10.93 11.62Q13.51 8.46 19.7 8.46Q20.54 8.46 20.54 9.3Q20.54 9.36 20.53 9.42Q19.44 17.05 12.61 16.34Q12.19 16.29 12.01 16.06Q11.82 15.83 11.86 15.41Q11.95 14.58 12.79 14.66Q17.56 15.17 18.69 10.16Q11.88 10.51 10.94 15.67V19.1Q10.94 19.13 10.94 19.16H19.6Q20.44 19.16 20.44 20Q20.44 20.84 19.6 20.84H4.4Q3.56 20.84 3.56 20Q3.56 19.16 4.4 19.16ZM9.18 11.67Q8.97 10.69 8.15 9.66Q6.78 7.92 4.42 7.61Q4.97 11.27 9.24 11.88Q9.2 11.78 9.18 11.67Z",
  "wine": "M7.6 3.16H16.4Q17.06 3.16 17.21 3.8L18.41 8.6Q18.42 8.62 18.43 8.64Q19.24 12.91 15.62 15.31Q14.23 16.23 12.84 16.45V19.36H15.7Q16.54 19.36 16.54 20.2Q16.54 21.04 15.7 21.04H8.3Q7.46 21.04 7.46 20.2Q7.46 19.36 8.3 19.36H11.16V16.45Q9.77 16.23 8.38 15.31Q4.76 12.91 5.57 8.64Q5.58 8.62 5.59 8.6L6.79 3.8Q6.94 3.16 7.6 3.16ZM12.84 14.72Q13.76 14.53 14.69 13.91Q17.08 12.32 16.87 9.64H7.13Q6.92 12.32 9.31 13.91Q10.24 14.53 11.16 14.72Q11.2 13.96 12 13.96Q12.8 13.96 12.84 14.72ZM7.48 7.96H16.52L15.74 4.84H8.26L7.48 7.96Z"
};

const plaqueNumerals = "M129 4H98C93 4 91 8 88 12L12 114C8 120 3 126 2 132L1 141C0 148 3 152 9 152H80C88 152 92 154 92 162V177C92 187 87 193 75 195L69 196L68 206L139 209C143 209 144 206 142 201L136 197C129 195 124 192 124 184L125 154L157 153C162 153 164 151 164 147L164 123C164 119 160 118 155 119L151 124C146 130 141 132 133 132H129C125 132 124 130 124 125L129 4ZM82 63C85 60 88 61 88 65L86 125C86 129 84 131 80 131L35 131C31 131 30 128 33 124L77 68L82 63ZM225 18H295C308 18 318 15 326 10L332 10L330 48C330 53 327 56 321 56H245C240 56 238 59 238 63L236 93C236 99 239 100 245 100C275 98 300 102 315 114C333 127 339 147 338 168C337 189 324 207 303 215C287 221 272 222 259 221C237 220 219 214 205 204C202 202 202 200 203 195L207 171C208 168 212 168 216 169L229 171C233 173 233 177 235 184C239 196 248 202 261 203C275 204 285 198 290 187C296 175 296 160 292 147C288 131 276 123 260 121C245 119 235 120 224 124L213 118L214 104L219 25C219 21 222 18 225 18Z";

const labels = {
  home: "Home",
  notices: "Notes",
  lights: "Lights",
  water: "Water",
  irrigation: "Irrigation",
  wine: "Cellar",
};

// Traced from the supplied speed-lines reference. Filled strokes are used
// because Home Assistant's custom icon registry takes one SVG path.
const motionIcon = {
  viewBox: "126 102 44 44",
  path: [
    "M167.7 123.7a11.3 11.3 0 1 1 -22.6 0a11.3 11.3 0 1 1 22.6 0ZM165.4 123.7a9 9 0 1 0 -18 0a9 9 0 1 0 18 0Z",
    "M136 112.4H156.4a1.15 1.15 0 0 1 0 2.3H136a1.15 1.15 0 0 1 0-2.3Z",
    "M133 119.2H142.5a1.15 1.15 0 0 1 0 2.3H133a1.15 1.15 0 0 1 0-2.3Z",
    "M129 126H135.4a1.15 1.15 0 0 1 0 2.3H129a1.15 1.15 0 0 1 0-2.3Z",
    "M140.1 126H146.9a1.15 1.15 0 0 1 0 2.3H140.1a1.15 1.15 0 0 1 0-2.3Z",
    "M139 132.7H156.4a1.15 1.15 0 0 1 0 2.3H139a1.15 1.15 0 0 1 0-2.3Z",
  ].join(" "),
};

// Traced from the supplied Generator badge. Use the tile's status color
// for both shapes, with slightly more open contours at dashboard scale.
const generatorIcon = {
  viewBox: "27 29 134 134",
  path: [
    "M79 35H114C134 35 141 43 143 65H122C121 58 117 55 109 55H79C69 55 65 59 65 69V96C65 106 69 111 79 111H109C117 111 122 107 122 98V94H94V76H143V98C143 122 133 131 112 131H79C54 131 45 121 45 96V70C45 46 54 35 79 35Z",
    "M46 147.5L142 140V157L46 150.5Z",
  ].join(" "),
};

const customIcons = {
  motion: motionIcon,
  generator: generatorIcon,
  wine: { path: icons.wine, viewBox: "0 0 24 24" },
  notes: { path: icons.notices, viewBox: "0 0 24 24" },
};

(window.customIcons ??= {}).calm = {
  async getIcon(name) {
    return Object.hasOwn(customIcons, name) ? customIcons[name] : { path: "" };
  },
};

const styles = `
  :host {
    --calm-nav-height: 58px;
    --calm-nav-accent: var(--calm-pale-yellow, #efcd96);
  }
  .toolbar > .action-items > ha-dropdown:has(> #dashboardmenu) {
    /* Keep a readable surface if backdrop filtering is unavailable. */
    --card-background-color: var(--secondary-background-color, #0f172a);
    --wa-color-surface-border: var(--divider-color, #334155);
    --ha-color-on-neutral-normal: var(--secondary-text-color, #cbd5e1);
    --wa-color-neutral-fill-normal: var(--divider-color, #293548);
  }
  @supports (backdrop-filter: blur(16px)) or (-webkit-backdrop-filter: blur(16px)) {
    .toolbar > .action-items > ha-dropdown:has(> #dashboardmenu)::part(menu) {
      background-color: color-mix(in srgb, var(--card-background-color) 78%, transparent);
      -webkit-backdrop-filter: blur(16px);
      backdrop-filter: blur(16px);
    }
  }
  .calm-plaque, .calm-nav-label { display: none; }
  ha-tab-group-tab:has(> .calm-nav-symbol) > ha-icon { display: none; }
  .calm-nav-symbol { display: inline-grid; place-items: center; vertical-align: middle; }
  .calm-nav-symbol ha-svg-icon { --mdc-icon-size: 24px; }
  .calm-nav-symbol + .calm-nav-label { font: inherit; }
  @media (max-width: 680px) {
    .narrow:not(.edit-mode):not(.embedded):has(> .header .calm-plaque) > #view {
      --view-container-padding-top: var(--calm-nav-height);
    }
    .narrow:not(.edit-mode):not(.embedded) .toolbar:has(> .calm-plaque) {
      height: calc(var(--header-height, 56px) + var(--calm-nav-height));
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      grid-template-rows: var(--header-height, 56px) var(--calm-nav-height);
      padding-inline: max(4px, var(--safe-area-inset-left, 0px)) max(4px, var(--safe-area-inset-right, 0px));
    }
    .narrow .toolbar:has(> .calm-plaque) > ha-menu-button { display: none; }
    .toolbar:has(> .calm-plaque) > .action-items { grid-area: 1 / 3; justify-self: end; }
    .toolbar > .calm-plaque {
      display: grid;
      place-items: center;
      grid-area: 1 / 2;
      width: 68px;
      height: 41px;
      color: #d0d8df;
    }
    .calm-plaque svg { width: 100%; height: 100%; display: block; }
    .toolbar:has(> .calm-plaque) > ha-tab-group {
      grid-area: 2 / 1 / 2 / 4;
      width: 100%;
      --ha-tab-active-text-color: var(--calm-nav-accent);
      --ha-tab-indicator-color: transparent;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group::part(nav) { padding: 0; }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:has(> .calm-nav-symbol) {
      flex: 1 1 0;
      min-width: 0;
      --ha-tab-group-tab-height: var(--calm-nav-height);
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:has(> .calm-nav-symbol)::part(base) {
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-width: 0;
      gap: 2px;
      padding: 2px 0 5px;
    }
    .toolbar:has(> .calm-plaque) .calm-nav-symbol {
      width: 40px;
      max-width: 100%;
      height: 32px;
      border-radius: 10px;
      border: 1px solid transparent;
      box-sizing: border-box;
    }
    .toolbar:has(> .calm-plaque) .calm-nav-label {
      display: block;
      font-size: 10px;
      font-weight: 550;
      line-height: 12px;
      white-space: nowrap;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:has(> .calm-nav-symbol):focus-visible {
      --wa-focus-ring: none;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:focus-visible > .calm-nav-label {
      text-decoration: underline;
      text-decoration-thickness: 2px;
      text-underline-offset: 3px;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:is([active], [aria-selected="true"]) .calm-nav-symbol {
      color: var(--calm-nav-accent);
      background: #251f1d;
      border-color: #6c573d;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:is([active], [aria-selected="true"]) .calm-nav-label {
      color: var(--calm-nav-accent);
      font-weight: 650;
    }
  }
`;

const isCalmMobile = () => /^\/calm-mobile(?:\/|$)/.test(location.pathname);
const svgNS = "http://www.w3.org/2000/svg";
let mountedRoot;
let observer;
let timer;

function findDashboard(scope, tag) {
  if (!scope) return null;
  const direct = scope.querySelector(tag);
  if (direct) return direct;
  for (const element of scope.querySelectorAll("*")) {
    const match = findDashboard(element.shadowRoot, tag);
    if (match) return match;
  }
  return null;
}

function plaque() {
  const badge = document.createElement("span");
  badge.className = "calm-plaque";
  badge.setAttribute("role", "img");
  badge.setAttribute("aria-label", "House plaque");
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 62 37");
  svg.setAttribute("aria-hidden", "true");
  const molding = document.createElementNS(svgNS, "g");
  molding.setAttribute("fill", "none");
  molding.setAttribute("stroke", "currentColor");
  molding.setAttribute("stroke-linejoin", "round");
  const outside = document.createElementNS(svgNS, "path");
  outside.setAttribute("d", "M7.6 2.7h46.8L56 4.3v28.4l-1.6 1.6H7.6L6 32.7V4.3z");
  outside.setAttribute("stroke-width", "1.12");
  const inset = document.createElementNS(svgNS, "path");
  inset.setAttribute("d", "M9.4 6.2h43.2v24.6H9.4z");
  inset.setAttribute("stroke-width", ".86");
  molding.append(outside, inset);
  const numerals = document.createElementNS(svgNS, "path");
  numerals.setAttribute("d", plaqueNumerals);
  numerals.setAttribute("transform", "translate(16.635 9.065) scale(.085)");
  numerals.setAttribute("fill", "currentColor");
  numerals.setAttribute("fill-rule", "evenodd");
  svg.append(molding, numerals);
  badge.append(svg);
  return badge;
}

function decorate(root) {
  const toolbar = root.querySelector(".toolbar");
  const tabs = Array.from(toolbar?.querySelectorAll(":scope > ha-tab-group > ha-tab-group-tab[data-path]") ?? []);
  if (tabs.length !== Object.keys(labels).length || !tabs.every(tab => Object.hasOwn(labels, tab.dataset.path))) return;
  if (!toolbar.querySelector(":scope > .calm-plaque")) toolbar.append(plaque());
  for (const tab of tabs) {
    if (tab.querySelector(":scope > .calm-nav-symbol")) continue;
    const view = tab.dataset.path;
    const symbol = document.createElement("span");
    symbol.className = "calm-nav-symbol";
    symbol.setAttribute("aria-hidden", "true");
    const glyph = document.createElement("ha-svg-icon");
    glyph.path = icons[view];
    symbol.append(glyph);
    const label = document.createElement("span");
    label.className = "calm-nav-label";
    label.setAttribute("aria-hidden", "true");
    label.textContent = labels[view];
    tab.append(symbol, label);
  }
}

function detach() {
  observer?.disconnect();
  mountedRoot?.querySelectorAll("[data-calm-soft-line], .calm-plaque, .calm-nav-symbol, .calm-nav-label")
    .forEach(node => node.remove());
  mountedRoot = undefined;
}

function attach(attempts = 12) {
  clearTimeout(timer);
  if (!isCalmMobile()) { detach(); return; }
  const app = document.querySelector("home-assistant")?.shadowRoot;
  const panel = findDashboard(app, "ha-panel-lovelace");
  const dashboard = panel?.shadowRoot?.querySelector("hui-root");
  const root = dashboard?.panel?.url_path === "calm-mobile" ? dashboard.shadowRoot : null;
  if (!root) {
    if (attempts > 0) timer = setTimeout(() => attach(attempts - 1), 250);
    return;
  }
  if (root === mountedRoot) { decorate(root); return; }
  detach();
  mountedRoot = root;
  const style = document.createElement("style");
  style.dataset.calmSoftLine = "";
  style.textContent = styles;
  root.append(style);
  decorate(root);
  observer = new MutationObserver(() => {
    if (isCalmMobile() && dashboard.panel?.url_path === "calm-mobile") decorate(root);
    else detach();
  });
  observer.observe(root, { childList: true, subtree: true });
}

window.addEventListener("location-changed", () => attach());
window.addEventListener("popstate", () => attach());
attach();
