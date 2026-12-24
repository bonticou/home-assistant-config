let openConfirmation;

export function confirmCalmAction({ title, message, confirmLabel }) {
  if (openConfirmation?.open) return Promise.resolve(false);

  let previousFocus = document.activeElement;
  while (previousFocus?.shadowRoot?.activeElement) previousFocus = previousFocus.shadowRoot.activeElement;

  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      dialog {
        box-sizing: border-box;
        width: min(344px, calc(100vw - 32px));
        max-height: calc(100dvh - 32px);
        margin: auto;
        padding: 18px;
        overflow: auto;
        overscroll-behavior: contain;
        color: #f1f4f8;
        background: #111d2c;
        border: 1px solid #2a394b;
        border-radius: 24px;
        box-shadow: 0 20px 48px #02061266;
        font: 14px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      dialog::backdrop {
        background: #02061270;
        -webkit-backdrop-filter: blur(6px);
        backdrop-filter: blur(6px);
      }
      h2, p, form { margin: 0; }
      h2 {
        font: italic 400 clamp(24px, 8vw, 29px)/1.13 Baskerville, Georgia, serif;
        overflow-wrap: anywhere;
      }
      p { margin-top: 6px; color: #b6c2d0; overflow-wrap: anywhere; }
      form { display: flex; flex-wrap: wrap; gap: 8px; justify-content: end; margin-top: 16px; }
      button {
        min-height: 44px;
        min-width: 76px;
        max-width: 100%;
        box-sizing: border-box;
        padding: 6px 14px;
        border: 0;
        border-radius: 12px;
        background: #202d3c;
        color: #f1f4f8;
        font: inherit;
        font-weight: 550;
        overflow-wrap: anywhere;
        cursor: pointer;
      }
      button[value="confirm"] { background: #efcd96; color: #201b13; }
      dialog:focus, button:focus { outline: none; }
      button:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
      button[value="cancel"]:focus-visible { background: #2b394a; }
    </style>
    <dialog aria-labelledby="title" aria-describedby="message">
      <h2 id="title"></h2>
      <p id="message"></p>
      <form method="dialog">
        <button value="cancel" autofocus>Cancel</button>
        <button value="confirm"></button>
      </form>
    </dialog>
  `;
  const dialog = root.querySelector("dialog");
  root.querySelector("h2").textContent = title;
  root.querySelector("p").textContent = message;
  root.querySelector('[value="confirm"]').textContent = confirmLabel;
  document.body.append(host);

  return new Promise((resolve, reject) => {
    dialog.addEventListener("close", () => {
      host.remove();
      if (openConfirmation === dialog) openConfirmation = undefined;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      resolve(dialog.returnValue === "confirm");
    }, { once: true });
    dialog.addEventListener("keydown", (event) => {
      // Keep Escape inside this sheet even when it sits on a dashboard popup.
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      dialog.close("cancel");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close("cancel");
    });
    try {
      dialog.showModal();
      openConfirmation = dialog;
    } catch (error) {
      host.remove();
      reject(error);
    }
  });
}
