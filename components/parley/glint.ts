// A message just copied shows which words went: a band of light crosses its bubble once (app/globals.css, .copy-glint). It
// waits for the menu to close and the lifted message to settle back, so it plays on the bubble where it sits in the chat.
import { motionReduced } from "./spring-css";

export function glintMessage(id: string, wait = 260) {
  if (typeof document === "undefined" || motionReduced()) return;
  window.setTimeout(() => {
    for (const face of document.querySelectorAll<HTMLElement>(`[data-message="${CSS.escape(id)}"] [data-bubble-face]`)) {
      if (face.getClientRects().length === 0) continue;
      face.querySelector(":scope > .copy-glint")?.remove();
      const band = document.createElement("span");
      band.className = "copy-glint";
      band.setAttribute("aria-hidden", "true");
      face.append(band);
      window.setTimeout(() => band.remove(), 900);
    }
  }, wait);
}
