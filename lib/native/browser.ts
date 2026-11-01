// Links in the Android app open in a browser sheet inside Parley (ParleyBrowserPlugin.java), as on X: the phone's own
// browser, over the chat, with Share, Copy link and Open in browser. Anywhere else a link opens as the browser opens it.
// One click handler on the page catches any web link that leads away from Parley, wherever it is drawn (a message's
// words, a link preview, a map, a calendar link), so no part of the app has to know about it. Pressing a link warms its
// page up before the finger lifts.
import { hasNativePlugin, nativePlugin } from "./plugin";

type BrowserPlugin = {
  open(options: { url: string }): Promise<{ opened: "tab" | "browser" | "none" }>;
  prepare(options: { url: string }): Promise<void>;
};

const plugin = nativePlugin<BrowserPlugin>("ParleyBrowser");

function webLinkOf(target: EventTarget | null): string | null {
  const a = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!a || a.hasAttribute("download")) return null;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  // Parley's own pages and files stay in the app; a map goes to the phone's maps app, as the link would anyway.
  if (url.origin === location.origin) return null;
  if (/(^|\.)google\.[a-z.]+$/.test(url.hostname) && url.pathname.startsWith("/maps")) return null;
  if (url.hostname === "maps.app.goo.gl" || url.hostname === "maps.google.com") return null;
  return url.href;
}

let installed = false;

// Called once by the app. Does nothing outside the Android app, or in an app too old to have the plugin.
export function installLinkSheet() {
  if (installed || typeof window === "undefined" || !hasNativePlugin("ParleyBrowser", "android")) return;
  installed = true;
  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const url = webLinkOf(e.target);
      if (!url) return;
      e.preventDefault();
      void plugin().then(({ plugin: p }) => p.open({ url })).catch(() => window.open(url, "_blank", "noopener"));
    },
    true,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      const url = webLinkOf(e.target);
      if (url) void plugin().then(({ plugin: p }) => p.prepare({ url })).catch(() => {});
    },
    { capture: true, passive: true },
  );
}
