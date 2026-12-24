// Original icons from the Soft line design. Paths are filled outlines of the
// preview strokes. The house mark uses the private reference plaque's numerals
// and frame without its street text or photo.
const icons = {
  "home": "M2.86 10.6Q2.86 9.65 3.61 8.91Q3.63 8.89 3.65 8.87L10.55 2.87Q12 1.65 13.44 2.86L20.35 8.87Q20.37 8.89 20.39 8.91Q21.14 9.65 21.14 10.6V18.3Q21.14 21.14 18.3 21.14H5.7Q2.86 21.14 2.86 18.3ZM4.54 10.6 4.54 18.3Q4.54 19.46 5.7 19.46H8.86V14.9Q8.86 11.76 12 11.76Q13.3 11.76 14.22 12.68Q15.14 13.6 15.14 14.9V19.46H18.3Q19.46 19.46 19.46 18.3V10.6Q19.46 10.36 19.22 10.11L12.36 4.14Q12 3.84 11.65 4.13L4.78 10.11Q4.54 10.36 4.54 10.6ZM10.54 19.46H13.46V14.9Q13.46 13.44 12 13.44Q11.4 13.44 10.97 13.87Q10.54 14.3 10.54 14.9V19.46Z",
  // Selected Loose note: folded corner, two scribbles and a subtle -7 degree tilt.
  "notices": "M3.97 4.08 17.87 2.37Q19.7 2.15 19.92 3.97L21.14 13.9Q21.18 14.2 21.02 14.45Q20.99 14.49 20.97 14.52L16.61 20.09Q16.4 20.37 16.05 20.41L6.13 21.63Q4.3 21.85 4.08 20.03L2.37 6.13Q2.27 5.29 2.7 4.74Q3.13 4.18 3.97 4.08ZM4.18 5.75Q4.03 5.76 4.03 5.77Q4.02 5.77 4.04 5.92L5.75 19.82Q5.77 19.98 5.92 19.96L15.02 18.84L14.51 14.71Q14.47 14.37 14.68 14.09Q14.9 13.82 15.24 13.78L19.37 13.27L18.25 4.18Q18.24 4.03 18.23 4.03Q18.23 4.02 18.08 4.04ZM6.41 8.84Q7.24 7.47 8.88 8.13Q9.33 8.31 9.51 8.08Q10.36 6.99 11.99 7.25Q13.24 7.44 14.23 6.83Q14.53 6.64 14.87 6.72Q15.21 6.8 15.39 7.1Q15.57 7.39 15.49 7.73Q15.41 8.07 15.12 8.25Q13.59 9.2 11.73 8.91Q11.07 8.81 10.83 9.11Q9.88 10.34 8.26 9.69Q7.94 9.56 7.85 9.71Q7.67 10.01 7.33 10.09Q6.99 10.17 6.7 9.99Q6.4 9.81 6.32 9.47Q6.23 9.14 6.41 8.84ZM7.07 12.28Q8.07 11.5 9.61 11.81Q10.43 11.98 10.88 11.68Q11.17 11.49 11.51 11.56Q11.85 11.63 12.04 11.92Q12.23 12.21 12.17 12.55Q12.1 12.89 11.81 13.08Q10.78 13.76 9.27 13.46Q8.49 13.3 8.1 13.61Q7.82 13.82 7.48 13.78Q7.13 13.74 6.92 13.46Q6.71 13.19 6.75 12.84Q6.79 12.5 7.07 12.28ZM16.54 17.46 18.4 15.08 16.28 15.34 16.54 17.46Z",
  // Filled from icons/lights-loose-coil.svg: 1.7 outline and 1.35 filament.
  "lights": "M7.65 16V14.95Q7.65 14.92 6.969 14.196Q4.4 11.463 4.4 8.75Q4.4 5.602 6.626 3.376Q8.852 1.15 12 1.15Q15.148 1.15 17.374 3.376Q19.6 5.602 19.6 8.75Q19.6 11.463 17.031 14.196Q16.35 14.92 16.35 14.95V16Q16.35 16.084 16.334 16.166Q16.317 16.248 16.285 16.325Q16.253 16.403 16.207 16.472Q16.16 16.542 16.101 16.601Q16.042 16.66 15.972 16.707Q15.903 16.753 15.825 16.785Q15.748 16.817 15.666 16.834Q15.584 16.85 15.5 16.85H8.5Q8.416 16.85 8.334 16.834Q8.252 16.817 8.175 16.785Q8.097 16.753 8.028 16.707Q7.958 16.66 7.899 16.601Q7.84 16.542 7.793 16.472Q7.747 16.403 7.715 16.325Q7.683 16.248 7.666 16.166Q7.65 16.084 7.65 16ZM9.075 14.137V11.5Q9.075 10.931 8.457 10.263Q7.575 9.311 7.575 8.4Q7.575 6.3 9.5 6.3Q10.29 6.3 10.84 6.857Q11.425 7.45 11.425 8.4Q11.425 9.375 12 9.375Q12.575 9.375 12.575 8.4Q12.575 6.3 14.5 6.3Q16.425 6.3 16.425 8.4Q16.425 9.311 15.543 10.263Q14.925 10.931 14.925 11.5V14.137Q15.21 13.65 15.792 13.031Q17.9 10.789 17.9 8.75Q17.9 6.306 16.172 4.578Q14.444 2.85 12 2.85Q9.556 2.85 7.828 4.578Q6.1 6.306 6.1 8.75Q6.1 10.789 8.208 13.031Q8.79 13.65 9.075 14.137ZM10.408 15.15H13.592Q13.59 15.141 13.588 15.132Q13.575 15.066 13.575 15V11.5Q13.575 10.401 14.552 9.346Q15.075 8.782 15.075 8.4Q15.075 7.65 14.5 7.65Q14.274 7.65 14.121 7.805Q13.925 8.004 13.925 8.4Q13.925 10.725 12 10.725Q11.181 10.725 10.627 10.075Q10.075 9.428 10.075 8.4Q10.075 7.65 9.5 7.65Q9.274 7.65 9.121 7.805Q8.925 8.004 8.925 8.4Q8.925 8.782 9.448 9.346Q10.425 10.401 10.425 11.5V15Q10.425 15.066 10.412 15.132Q10.41 15.141 10.408 15.15ZM8.75 17.9H15.25Q15.334 17.9 15.416 17.916Q15.498 17.933 15.575 17.965Q15.653 17.997 15.722 18.043Q15.792 18.09 15.851 18.149Q15.91 18.208 15.957 18.278Q16.003 18.347 16.035 18.425Q16.067 18.502 16.084 18.584Q16.1 18.666 16.1 18.75Q16.1 18.834 16.084 18.916Q16.067 18.998 16.035 19.075Q16.003 19.153 15.957 19.222Q15.91 19.292 15.851 19.351Q15.792 19.41 15.722 19.457Q15.653 19.503 15.575 19.535Q15.498 19.567 15.416 19.584Q15.334 19.6 15.25 19.6H8.75Q8.666 19.6 8.584 19.584Q8.502 19.567 8.425 19.535Q8.347 19.503 8.278 19.457Q8.208 19.41 8.149 19.351Q8.09 19.292 8.043 19.222Q7.997 19.153 7.965 19.075Q7.933 18.998 7.916 18.916Q7.9 18.834 7.9 18.75Q7.9 18.666 7.916 18.584Q7.933 18.502 7.965 18.425Q7.997 18.347 8.043 18.278Q8.09 18.208 8.149 18.149Q8.208 18.09 8.278 18.043Q8.347 17.997 8.425 17.965Q8.502 17.933 8.584 17.916Q8.666 17.9 8.75 17.9ZM10 20.4H14Q14.084 20.4 14.166 20.416Q14.248 20.433 14.325 20.465Q14.403 20.497 14.472 20.543Q14.542 20.59 14.601 20.649Q14.66 20.708 14.707 20.778Q14.753 20.847 14.785 20.925Q14.817 21.002 14.834 21.084Q14.85 21.166 14.85 21.25Q14.85 21.334 14.834 21.416Q14.817 21.498 14.785 21.575Q14.753 21.653 14.707 21.722Q14.66 21.792 14.601 21.851Q14.542 21.91 14.472 21.957Q14.403 22.003 14.325 22.035Q14.248 22.067 14.166 22.084Q14.084 22.1 14 22.1H10Q9.916 22.1 9.834 22.084Q9.752 22.067 9.675 22.035Q9.597 22.003 9.528 21.957Q9.458 21.91 9.399 21.851Q9.34 21.792 9.293 21.722Q9.247 21.653 9.215 21.575Q9.183 21.498 9.166 21.416Q9.15 21.334 9.15 21.25Q9.15 21.166 9.166 21.084Q9.183 21.002 9.215 20.925Q9.247 20.847 9.293 20.778Q9.34 20.708 9.399 20.649Q9.458 20.59 9.528 20.543Q9.597 20.497 9.675 20.465Q9.752 20.433 9.834 20.416Q9.916 20.4 10 20.4Z",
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
  lights: { path: icons.lights, viewBox: "0 0 24 24" },
  notes: { path: icons.notices, viewBox: "0 0 24 24" },
};

(window.customIcons ??= {}).calm = {
  async getIcon(name) {
    return Object.hasOwn(customIcons, name) ? customIcons[name] : { path: "" };
  },
};

// Keep the same provider available to HA icon consumers using the legacy API.
(window.customIconsets ??= {}).calm = (window.customIcons ??= {}).calm.getIcon;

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
  /* The final controls must scroll clear of the shared floating Messages link. */
  #view { padding-bottom: calc(90px + env(safe-area-inset-bottom, 0px)); }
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
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:is([active], [aria-selected="true"]) .calm-nav-symbol {
      color: var(--calm-nav-accent);
      background: #251f1d;
      border-color: #6c573d;
    }
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:is([active], [aria-selected="true"]) .calm-nav-label {
      color: var(--calm-nav-accent);
      font-weight: 650;
    }
    /* Keep keyboard focus inside the icon; a retained focus state must not underline the label. */
    .toolbar:has(> .calm-plaque) ha-tab-group-tab:focus-visible > .calm-nav-symbol {
      background: rgba(203, 213, 225, 0.16);
    }
  }
`;

const isCalmMobile = () => /^\/calm-mobile(?:\/|$)/.test(location.pathname);
const svgNS = "http://www.w3.org/2000/svg";
let mountedRoot;
let observer;
let timer;
let eamesLauncherModule;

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

const refreshedLightsIcons = new WeakSet();
let lightsIconFrame = 0;

// Icons first rendered before a custom provider loads can retain HA's legacy
// fallback. Re-enter the public icon property through MDI to clear that mode.
function refreshLightsIcons(root) {
  const pending = [root];
  while (pending.length) {
    const element = pending.pop();
    if (element.localName === "ha-icon" && element.icon === "calm:lights"
        && element.shadowRoot?.querySelector("iron-icon")
        && !refreshedLightsIcons.has(element)) {
      refreshedLightsIcons.add(element);
      element.icon = "mdi:lightbulb-outline";
      Promise.resolve(element.updateComplete).then(() => {
        if (element.isConnected && element.icon === "mdi:lightbulb-outline") {
          element.icon = "calm:lights";
        }
      });
    }
    pending.push(...(element.children ?? []));
    if (element.shadowRoot) pending.push(element.shadowRoot);
  }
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
  if (!lightsIconFrame) {
    lightsIconFrame = requestAnimationFrame(() => {
      lightsIconFrame = 0;
      if (root.isConnected) refreshLightsIcons(root);
    });
  }
  // Loading this optional link must never prevent the normal home navigation.
  eamesLauncherModule ??= import("./ask-eames-launcher.js?v=1").catch(() => null);
  eamesLauncherModule.then(module => {
    if (root === mountedRoot && isCalmMobile()) module?.mountAskEames(root);
  });
}

function detach() {
  observer?.disconnect();
  mountedRoot?.querySelectorAll("[data-calm-soft-line], .calm-plaque, .calm-nav-symbol, .calm-nav-label, calm-ask-eames")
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
