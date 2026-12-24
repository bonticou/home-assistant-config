import { recipient } from "./ask-eames-target.js?v=1";

// Keep the owner-supplied contact in the ignored, separately deployed target
// module. A recipient-only URL opens Messages; it never supplies or sends text.
const target = /^\+[1-9]\d{7,14}$/.test(recipient) ? `sms:${recipient}` : null;
const tag = "calm-ask-eames";

if (!customElements.get(tag)) {
  customElements.define(tag, class extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = `
        :host {
          display: inline-flex;
          align-items: center;
          margin-inline: 4px;
          font-family: var(--primary-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
          -webkit-tap-highlight-color: transparent;
        }
        a {
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          min-height: 44px;
          border-radius: 10px;
          color: var(--primary-text-color, #dbe2eb);
          text-decoration: none;
          font-size: 12.5px;
          font-weight: 500;
          line-height: 1;
          white-space: nowrap;
        }
        .surface {
          display: flex;
          align-items: center;
          gap: 5px;
          box-sizing: border-box;
          height: 32px;
          padding: 0 10px;
          border: 1px solid color-mix(in srgb, var(--primary-text-color, #c4d3e5) 20%, transparent);
          border-radius: 10px;
          background: color-mix(in srgb, var(--primary-background-color, #061321) 96%, var(--primary-text-color, #edf0f4));
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, .25), inset 0 -1px 0 rgba(196, 211, 229, .03);
        }
        a:focus-visible {
          outline: none;
        }
        a:focus-visible .surface { background: color-mix(in srgb, var(--primary-background-color, #061321) 85%, var(--primary-text-color, #edf0f4)); }
        a:focus-visible .label { text-decoration: underline; text-underline-offset: 4px; }
        svg { display: block; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; }
      `;
      const link = document.createElement("a");
      link.setAttribute("aria-label", "Ask Eames in Messages");
      link.setAttribute("aria-description", "Hold or right-click for dashboard options.");
      // Companion iOS sends new-window links to its system URL opener.
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const surface = document.createElement("span");
      surface.className = "surface";
      const svgNS = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(svgNS, "svg");
      icon.setAttribute("viewBox", "0 0 28 28");
      icon.setAttribute("aria-hidden", "true");
      for (const d of ["M24 13c0 5.3-4.3 9-10 9-1.4 0-2.9-.2-4.2-.8L4 23l1.7-5.1C4.6 16.5 4 14.7 4 13 4 7.8 8.3 4 14 4s10 3.8 10 9Z", "M10.5 13.5q3.5 3.4 7 0"]) {
        const path = document.createElementNS(svgNS, "path");
        path.setAttribute("d", d);
        icon.append(path);
      }
      const label = document.createElement("span");
      label.className = "label";
      label.textContent = "Eames";
      surface.append(icon, label);
      link.append(surface);
      if (target) link.href = target;
      // Retain the original dashboard menu as the control's secondary action.
      link.addEventListener("contextmenu", event => {
        const menu = this.dashboardMenu;
        if (!menu) return;
        event.preventDefault();
        const dropdown = menu.closest("ha-dropdown");
        if (dropdown && "anchorElement" in dropdown) dropdown.anchorElement = this;
        menu.click();
      });
      root.append(style, link);
    }

    disconnectedCallback() {
      const dropdown = this.dashboardMenu?.closest("ha-dropdown");
      if (dropdown?.anchorElement === this) dropdown.anchorElement = undefined;
    }
  });
}

export function mountAskEames(root) {
  if (!target) return;
  root.querySelectorAll("[data-calm-eames-spacing]").forEach(element => element.remove());
  const actions = root.querySelector(".toolbar > .action-items");
  const editing = root.querySelector(".edit-mode, .embedded");
  let launcher = root.querySelector(tag);
  if (!actions || editing) { launcher?.remove(); return; }
  if (!launcher) {
    launcher = document.createElement(tag);
  }
  launcher.dashboardMenu = actions.querySelector("#dashboardmenu");
  if (launcher.parentNode !== actions) actions.append(launcher);
  if (!root.querySelector("[data-calm-eames-header]")) {
    const style = document.createElement("style");
    style.dataset.calmEamesHeader = "";
    style.textContent = `
      .toolbar > .action-items:has(> calm-ask-eames) > ha-dropdown:has(> #dashboardmenu) {
        position: absolute;
        width: 0;
        height: 0;
      }
      .toolbar > .action-items:has(> calm-ask-eames) #dashboardmenu { display: none; }
    `;
    root.append(style);
  }
}

let started = false;
let mountedRoot;
let observer;
let timer;
let frame;
const isHouseDashboard = () => /^\/calm-mobile(?:\/|$)/.test(location.pathname);

function findPanel(scope) {
  if (!scope) return null;
  const panel = scope.querySelector("ha-panel-lovelace");
  if (panel) return panel;
  for (const element of scope.querySelectorAll("*")) {
    const found = findPanel(element.shadowRoot);
    if (found) return found;
  }
  return null;
}

function detach() {
  observer?.disconnect();
  if (frame) cancelAnimationFrame(frame);
  frame = undefined;
  mountedRoot?.querySelectorAll("calm-ask-eames, [data-calm-eames-spacing], [data-calm-eames-header]")
    .forEach(element => element.remove());
  mountedRoot = undefined;
}

function attach(attempts = 12) {
  clearTimeout(timer);
  if (!isHouseDashboard()) { detach(); return; }
  const panel = findPanel(document.querySelector("home-assistant")?.shadowRoot);
  const dashboard = panel?.shadowRoot?.querySelector("hui-root");
  const root = dashboard?.panel?.url_path === "calm-mobile" ? dashboard.shadowRoot : null;
  if (!root) {
    detach();
    if (attempts > 0) timer = setTimeout(() => attach(attempts - 1), 250);
    return;
  }
  if (root === mountedRoot) { mountAskEames(root); return; }
  detach();
  mountedRoot = root;
  mountAskEames(root);
  observer = new MutationObserver(() => {
    if (!isHouseDashboard()) { detach(); return; }
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      if (mountedRoot === root && root.isConnected) mountAskEames(root);
    });
  });
  observer.observe(root, {childList:true, subtree:true, attributes:true, attributeFilter:["class"]});
}

export function startAskEames() {
  if (started || !target) return;
  started = true;
  window.addEventListener("location-changed", () => attach());
  window.addEventListener("popstate", () => attach());
  attach();
}
