// Links on the phone. In the Android app a web link opens in a browser sheet inside Parley (ParleyBrowserPlugin.java: Chrome's
// Custom Tabs, over the chat), and "Open in browser" hands it to the phone's own browser. A link is first offered to the link
// sheet (components/parley/link-sheet.tsx), which asks what to do with it; this file only knows how the phone opens a link.
// Anywhere else a link is followed as the browser follows it. One click handler on the page catches any web link that leads away
// from Parley, wherever it is drawn (a message's words, a calendar link). A link preview is left to its own click, which knows
// the page's title. Pressing a link warms its page up before the finger lifts.
import { isMapLink } from "../link-check";
import { hasNativePlugin, nativePlugin } from "./plugin";

type BrowserPlugin = {
  open(options: { url: string }): Promise<{ opened: "tab" | "browser" | "none" }>;
  external(options: { url: string }): Promise<{ opened: "browser" | "none" }>;
  prepare(options: { url: string }): Promise<void>;
};

const plugin = nativePlugin<BrowserPlugin>("ParleyBrowser");

// Whether the phone opens links in its own browser sheet (the Android app). Elsewhere a link is followed as the browser does.
export function inPhoneBrowser(): boolean {
  return hasNativePlugin("ParleyBrowser", "android");
}

// Opens a link in the browser sheet over Parley. False when the phone can't, so the caller follows the link itself.
export async function openInBrowserSheet(url: string): Promise<boolean> {
  try {
    const { plugin: p } = await plugin();
    return (await p.open({ url })).opened !== "none";
  } catch {
    return false;
  }
}

// Hands a link to the phone's own browser, out of Parley. False when the phone can't (or the app is too old to have it).
export async function openInPhoneBrowser(url: string): Promise<boolean> {
  try {
    const { plugin: p } = await plugin();
    return (await p.external({ url })).opened !== "none";
  } catch {
    return false;
  }
}

// Follows a link the way a plain link does: in a new tab, or the phone's browser. Called from a tap, so the browser allows it.
export function followLink(href: string): void {
  const a = document.createElement("a");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.append(a);
  a.click();
  a.remove();
}

function webLinkOf(target: EventTarget | null): string | null {
  const a = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!a || a.hasAttribute("download")) return null;
  // A link preview is handled by its own click, which knows the page's title and asks the sheet itself.
  if (a.closest("[data-link-preview]")) return null;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  // Parley's own pages and files stay in the app; a map goes to the phone's maps app, as the link would anyway.
  if (url.origin === location.origin || isMapLink(url)) return null;
  return url.href;
}

let installed = false;

// Called once by the app, with the link sheet's way in: `offer` returns true when the sheet takes the link. Does nothing outside
// the Android app, or in an app too old to have the plugin.
export function installLinkSheet(offer: (url: string) => boolean) {
  if (installed || typeof window === "undefined" || !inPhoneBrowser()) return;
  installed = true;
  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const url = webLinkOf(e.target);
      if (!url) return;
      e.preventDefault();
      if (offer(url)) return;
      void openInBrowserSheet(url).then((ok) => {
        if (!ok) followLink(url);
      });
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
