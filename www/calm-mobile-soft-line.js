// Original icons from the Soft line design. Paths are filled outlines of the
// preview strokes. The house mark uses the private reference plaque's numerals
// and frame without its street text or photo.
const icons = {
  "home": "M2.86 10.6Q2.86 9.65 3.61 8.91Q3.63 8.89 3.65 8.87L10.55 2.87Q12 1.65 13.44 2.86L20.35 8.87Q20.37 8.89 20.39 8.91Q21.14 9.65 21.14 10.6V18.3Q21.14 21.14 18.3 21.14H5.7Q2.86 21.14 2.86 18.3ZM4.54 10.6 4.54 18.3Q4.54 19.46 5.7 19.46H8.86V14.9Q8.86 11.76 12 11.76Q13.3 11.76 14.22 12.68Q15.14 13.6 15.14 14.9V19.46H18.3Q19.46 19.46 19.46 18.3V10.6Q19.46 10.36 19.22 10.11L12.36 4.14Q12 3.84 11.65 4.13L4.78 10.11Q4.54 10.36 4.54 10.6ZM10.54 19.46H13.46V14.9Q13.46 13.44 12 13.44Q11.4 13.44 10.97 13.87Q10.54 14.3 10.54 14.9V19.46Z",
  "notices": "M4.18 16.24Q6.26 13.92 6.26 9.8Q6.26 7.42 7.94 5.74Q9.32 4.37 11.16 4.12V3Q11.16 2.16 12 2.16Q12.84 2.16 12.84 3V4.12Q14.68 4.37 16.06 5.74Q17.74 7.42 17.74 9.8Q17.74 13.92 19.82 16.24Q20.39 16.86 19.76 17.42Q19.52 17.64 19.2 17.64H4.8Q3.96 17.64 3.96 16.8Q3.96 16.48 4.18 16.24ZM6.46 15.96H17.54Q16.06 13.46 16.06 9.8Q16.06 8.12 14.87 6.93Q13.68 5.74 12 5.74Q10.32 5.74 9.13 6.93Q7.94 8.12 7.94 9.8Q7.94 13.46 6.46 15.96ZM10.63 18.99Q11.08 19.8 12 19.8Q12.92 19.8 13.37 18.99Q13.57 18.63 13.85 18.54Q14.14 18.46 14.51 18.66Q15.24 19.07 14.84 19.81Q13.91 21.48 12 21.48Q10.09 21.48 9.16 19.81Q8.76 19.07 9.49 18.66Q9.86 18.46 10.15 18.54Q10.43 18.63 10.63 18.99Z",
  "lights": "M7.76 15.4Q7.76 14.82 7.01 13.93Q5.46 12.09 5.46 10Q5.46 7.29 7.38 5.38Q9.29 3.46 12 3.46Q14.71 3.46 16.62 5.38Q18.54 7.29 18.54 10Q18.54 12.09 16.99 13.93Q16.24 14.82 16.24 15.4Q16.24 16.24 15.4 16.24H8.6Q7.76 16.24 7.76 15.4ZM9.3 14.56H14.7Q14.96 13.74 15.71 12.85Q16.86 11.48 16.86 10Q16.86 7.99 15.44 6.56Q14.01 5.14 12 5.14Q9.99 5.14 8.56 6.56Q7.14 7.99 7.14 10Q7.14 11.48 8.29 12.85Q9.04 13.74 9.3 14.56ZM9 17.36H15Q15.84 17.36 15.84 18.2Q15.84 19.04 15 19.04H9Q8.16 19.04 8.16 18.2Q8.16 17.36 9 17.36ZM10 19.76H14Q14.84 19.76 14.84 20.6Q14.84 21.44 14 21.44H10Q9.16 21.44 9.16 20.6Q9.16 19.76 10 19.76ZM8.96 10.2Q8.96 8.94 9.85 8.05Q10.74 7.16 12 7.16Q12.84 7.16 12.84 8Q12.84 8.84 12 8.84Q10.64 8.84 10.64 10.2Q10.64 11.04 9.8 11.04Q8.96 11.04 8.96 10.2Z",
  "water": "M12.74 2.8Q13.07 3.4 14.62 5.42Q19.44 11.66 19.44 14.4Q19.44 17.48 17.26 19.66Q15.08 21.84 12 21.84Q8.92 21.84 6.74 19.66Q4.56 17.48 4.56 14.4Q4.56 11.66 9.38 5.42Q10.93 3.4 11.26 2.8Q11.66 2.06 12.4 2.46Q12.62 2.58 12.74 2.8ZM12 4.72Q11.5 5.42 10.71 6.44Q6.24 12.24 6.24 14.4Q6.24 16.79 7.93 18.47Q9.61 20.16 12 20.16Q14.39 20.16 16.07 18.47Q17.76 16.79 17.76 14.4Q17.76 12.24 13.29 6.44Q12.5 5.42 12 4.72ZM8.13 14.5Q10.4 12.99 12.67 14.5Q14 15.39 15.33 14.5Q16.03 14.04 16.5 14.73Q16.96 15.43 16.27 15.9Q14 17.41 11.73 15.9Q10.4 15.01 9.07 15.9Q8.37 16.36 7.9 15.67Q7.44 14.97 8.13 14.5Z",
  "irrigation": "M4.4 19.16H9.26Q9.26 19.13 9.26 19.1V15.82Q9.24 15.69 9.26 15.54V13.58Q2.81 12.83 2.66 6.72Q2.66 6.7 2.66 6.68Q2.68 5.84 3.52 5.86Q7.35 5.93 9.47 8.62Q10.51 9.93 10.81 11.27Q10.9 11.41 10.93 11.62Q13.51 8.46 19.7 8.46Q20.54 8.46 20.54 9.3Q20.54 9.36 20.53 9.42Q19.44 17.05 12.61 16.34Q12.19 16.29 12.01 16.06Q11.82 15.83 11.86 15.41Q11.95 14.58 12.79 14.66Q17.56 15.17 18.69 10.16Q11.88 10.51 10.94 15.67V19.1Q10.94 19.13 10.94 19.16H19.6Q20.44 19.16 20.44 20Q20.44 20.84 19.6 20.84H4.4Q3.56 20.84 3.56 20Q3.56 19.16 4.4 19.16ZM9.18 11.67Q8.97 10.69 8.15 9.66Q6.78 7.92 4.42 7.61Q4.97 11.27 9.24 11.88Q9.2 11.78 9.18 11.67Z",
  "wine": "M7.6 3.16H16.4Q17.06 3.16 17.21 3.8L18.41 8.6Q18.42 8.62 18.43 8.64Q19.24 12.91 15.62 15.31Q14.23 16.23 12.84 16.45V19.36H15.7Q16.54 19.36 16.54 20.2Q16.54 21.04 15.7 21.04H8.3Q7.46 21.04 7.46 20.2Q7.46 19.36 8.3 19.36H11.16V16.45Q9.77 16.23 8.38 15.31Q4.76 12.91 5.57 8.64Q5.58 8.62 5.59 8.6L6.79 3.8Q6.94 3.16 7.6 3.16ZM12.84 14.72Q13.76 14.53 14.69 13.91Q17.08 12.32 16.87 9.64H7.13Q6.92 12.32 9.31 13.91Q10.24 14.53 11.16 14.72Q11.2 13.96 12 13.96Q12.8 13.96 12.84 14.72ZM7.48 7.96H16.52L15.74 4.84H8.26L7.48 7.96Z",
  "plaque": "M3.1 4.46H20.9Q21.14 4.46 21.32 4.63L22.42 5.73Q22.59 5.91 22.59 6.15V17.85Q22.59 18.09 22.42 18.27L21.32 19.37Q21.14 19.54 20.9 19.54H3.1Q2.86 19.54 2.68 19.37L1.58 18.27Q1.41 18.09 1.41 17.85L1.41 6.15Q1.41 5.91 1.58 5.73L2.68 4.63Q2.86 4.46 3.1 4.46ZM3.34 5.64 2.59 6.39V17.61L3.34 18.36H20.66L21.41 17.61V6.39L20.66 5.64ZM9.62 7.5H10.82V12.65H11.83V13.63H10.82V15.58L11.42 15.81V16.24H8.6V15.81L9.26 15.58V13.63H5.6V12.8ZM13.58 7.75H18.54L18.28 9.06H14.44L14.24 10.87C15.21 10.49 16.18 10.53 16.95 10.89C18.03 11.38 18.65 12.31 18.65 13.44C18.65 15.22 17.39 16.41 15.57 16.41C14.59 16.41 13.7 16.11 13.07 15.58L13.35 14.42L13.85 14.46C14.13 15.16 14.63 15.51 15.39 15.51C16.42 15.51 17.04 14.78 17.04 13.62C17.04 12.37 16.25 11.62 15.15 11.62C14.65 11.62 14.18 11.73 13.74 11.96L13.28 11.58ZM9.26 9.29 6.78 12.65H9.26Z"
};

const labels = {
  home: "Home",
  notices: "Alerts",
  lights: "Lights",
  water: "Water",
  irrigation: "Irrigation",
  wine: "Wine",
};

const styles = `
  :host {
    --calm-nav-height: 58px;
    --calm-nav-accent: #efcd96;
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
    .toolbar:has(> .calm-plaque) > ha-menu-button { grid-area: 1 / 1; justify-self: start; }
    .toolbar:has(> .calm-plaque) > .action-items { grid-area: 1 / 3; justify-self: end; }
    .toolbar > .calm-plaque {
      display: grid;
      place-items: center;
      grid-area: 1 / 2;
      width: 62px;
      height: 39px;
      background: #102821;
      border: 1px solid #304b3d;
      border-radius: 7px;
      color: #edcd91;
    }
    .calm-plaque svg { width: 53px; height: 34px; display: block; fill: currentColor; }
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
  svg.setAttribute("viewBox", "0 4 24 16");
  svg.setAttribute("aria-hidden", "true");
  const shape = document.createElementNS(svgNS, "path");
  shape.setAttribute("d", icons.plaque);
  svg.append(shape);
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
