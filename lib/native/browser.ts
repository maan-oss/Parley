// Links on the phone. In the Android app a web link opens in a browser sheet inside Parley (ParleyBrowserPlugin.java: Chrome's
// Custom Tabs, over the chat). In the iPhone and iPad app it opens in a browser pane beside the chat (ParleyBrowserPlugin.swift,
// drawn by components/parley/browser-pane.tsx). A link first opens in the Parley browser (components/parley/link-browser.tsx),
// whose "Open in browser" comes here; this file only knows how the phone shows a page. Anywhere else a link is followed as the browser
// follows it. One click handler on the page catches any web link that leads away from Parley, wherever it is drawn (a message's
// words, a calendar link). A link preview is left to its own click. On Android, pressing a link warms its page up before the
// finger lifts.
import { isMapLink } from "../map-link";
import { hasNativePlugin, nativePlugin } from "./plugin";

// Where the page sits, in the web page's own points (CSS pixels), and how far off the screen it starts: `dx` is the signed
// distance the page slides from, and to, so it comes in from the side the pane is on.
export type PaneRect = { x: number; y: number; width: number; height: number };

// Both sides of the one native plugin "ParleyBrowser": the Android sheet (open with only a url, prepare) and the iPhone and iPad
// pane (open with a place and `dx`, setFrame, close). Each platform reads only the calls it knows.
type BrowserPlugin = {
  open(options: { url: string; x?: number; y?: number; width?: number; height?: number; dx?: number }): Promise<{ opened?: "tab" | "browser" | "none" }>;
  prepare(options: { url: string }): Promise<void>;
  setFrame(options: PaneRect): Promise<void>;
  close(options: { dx: number }): Promise<void>;
};

const plugin = nativePlugin<BrowserPlugin>("ParleyBrowser");

// Whether the phone opens links in its own browser sheet (the Android app). Elsewhere a link is followed as the browser does.
export function inPhoneBrowser(): boolean {
  return hasNativePlugin("ParleyBrowser", "android");
}

// Whether the phone shows links in a browser pane beside the chat (the iPhone and iPad app, in a build with the plugin).
export function inIosBrowser(): boolean {
  return hasNativePlugin("ParleyBrowser", "ios");
}

// Opens a link in the browser sheet over Parley. False when the phone can't, so the caller follows the link itself.
export async function openInBrowserSheet(url: string): Promise<boolean> {
  try {
    const { plugin: p } = await plugin();
    const result = await p.open({ url });
    return !!result && result.opened !== "none";
  } catch {
    return false;
  }
}

// Puts a page into the pane's place on the iPhone and iPad, sliding in from `dx`. False when the phone can't show it.
export async function openNativePage(url: string, rect: PaneRect, dx: number): Promise<boolean> {
  try {
    const { plugin: p } = await plugin();
    await p.open({ url, ...rect, dx });
    return true;
  } catch {
    return false;
  }
}

// Moves the page to where the pane is now (a turned phone, a window that changed size).
export async function moveNativePage(rect: PaneRect): Promise<void> {
  try {
    const { plugin: p } = await plugin();
    await p.setFrame(rect);
  } catch {
    // The page is only drawn where the pane is; if the phone can't move it, it stays where it was.
  }
}

// Slides the page off to the side it came from, and removes it.
export async function closeNativePage(dx: number): Promise<void> {
  try {
    const { plugin: p } = await plugin();
    await p.close({ dx });
  } catch {
    // Nothing to close.
  }
}

// Follows a link the way a plain link does: in a new tab, or the phone's browser. Called from a tap, so the browser allows it.
export function followLink(href: string): void {
  const a = document.createElement("a");
  // Marked so Parley's own link catchers (link-open.ts, installLinkSheet) let it go where it says.
  a.setAttribute("data-direct-link", "");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.append(a);
  a.click();
  a.remove();
}

function webLinkOf(target: EventTarget | null): string | null {
  const a = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!a || a.hasAttribute("download") || a.hasAttribute("data-direct-link")) return null;
  // A link preview is handled by its own click, which asks the sheet itself.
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
// the phone apps, or in an app too old to have the plugin.
export function installLinkSheet(offer: (url: string) => boolean) {
  if (installed || typeof window === "undefined" || (!inPhoneBrowser() && !inIosBrowser())) return;
  installed = true;
  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      const url = webLinkOf(e.target);
      if (!url) return;
      e.preventDefault();
      if (offer(url)) return;
      // No chat is on screen to show the sheet, so the link is followed as the phone follows one.
      if (inIosBrowser()) {
        followLink(url);
        return;
      }
      void openInBrowserSheet(url).then((ok) => {
        if (!ok) followLink(url);
      });
    },
    true,
  );
  if (!inPhoneBrowser()) return;
  document.addEventListener(
    "pointerdown",
    (e) => {
      const url = webLinkOf(e.target);
      if (url) void plugin().then(({ plugin: p }) => p.prepare({ url })).catch(() => {});
    },
    { capture: true, passive: true },
  );
}
