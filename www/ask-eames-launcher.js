import artwork from "./ask-eames-artwork.js?v=1";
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
          position: fixed;
          right: max(18px, env(safe-area-inset-right, 0px));
          bottom: max(20px, env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px));
          z-index: 3;
          font-family: var(--primary-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
          -webkit-tap-highlight-color: transparent;
        }
        :host([hidden]) { display: none; }
        a {
          display: flex;
          align-items: center;
          gap: 7px;
          box-sizing: border-box;
          min-height: 52px;
          padding: 4px 17px 4px 8px;
          border: 1px solid rgba(205, 218, 235, 0.17);
          border-radius: 28px;
          background: var(--card-background-color, #182435);
          color: var(--primary-text-color, #edf0f4);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.045), 0 5px 20px rgba(0, 0, 0, 0.18);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.2;
          white-space: nowrap;
        }
        @supports (backdrop-filter: blur(20px)) or (-webkit-backdrop-filter: blur(20px)) {
          a {
            background: linear-gradient(135deg, rgba(51, 65, 82, 0.97), rgba(29, 43, 59, 0.97));
            -webkit-backdrop-filter: blur(22px);
            backdrop-filter: blur(22px);
          }
        }
        a:focus-visible {
          outline: none;
          background: color-mix(in srgb, var(--card-background-color, #182435) 80%, var(--primary-text-color, #edf0f4));
        }
        a:focus-visible span { text-decoration: underline; text-underline-offset: 4px; }
        img { display: block; width: 32px; height: 40px; object-fit: contain; }
      `;
      const link = document.createElement("a");
      link.setAttribute("aria-label", "Ask Eames in Messages");
      const image = document.createElement("img");
      image.src = artwork;
      image.alt = "";
      image.width = 32;
      image.height = 40;
      image.draggable = false;
      const label = document.createElement("span");
      label.textContent = "Ask Eames";
      link.append(image, label);
      if (target) link.href = target;
      root.append(style, link);
    }
  });
}

export function mountAskEames(root) {
  if (!target) return;
  // ShadowRoot has no element for :scope to match; use the unique tag directly.
  let launcher = root.querySelector(tag);
  if (!launcher) {
    launcher = document.createElement(tag);
    root.append(launcher);
  }
  launcher.hidden = Boolean(root.querySelector(".edit-mode, .embedded"));
}
