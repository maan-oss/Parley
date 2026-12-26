// A tab's screen shown the moment it is tapped, before the router has caught up.
//
// Every tab's screen is kept on the page once visited, hidden (React's <Activity>, which Next uses for the screens it keeps:
// scripts/keep-screens.mjs), as the children of the app's <main>. Switching tabs through the router means waiting for it to
// draw the change and run every effect of the screen coming back before anything shows: a beat on a computer, a fifth of a
// second or more on a phone, and taps in quick succession landed one after another, late, the bar ahead of the screen. As on a
// phone's own tab bar, the tapped screen is now simply shown at the tap: the kept screen is uncovered and the open one covered,
// and the router follows. Once it has (or once it plainly isn't going to), every screen is handed back as React has it.
//
// Each screen's root carries data-screen (its area, below); React's word on which one is showing is always the area of the
// address it last drew, so handing back never has to guess. A screen is uncovered only if it was last showing the very address
// tapped (Chats left on a chat, or Settings on a section, would show that for a moment before the router brought the list).
// The open screen is covered by an attribute (globals.css, data-screen-covered), not by touching the style React keeps on it.

import { tabMoved } from "./tab-moves";
import { anyLayerOpen } from "./ui";

const HOLD_MS = 1600;

// The area an address is drawn in, as data-screen names it, or null for one not kept this way.
export function screenArea(pathname: string): string | null {
  if (/^\/(chats|imports|new|starred)(\/|$)/.test(pathname)) return "chats";
  if (/^\/settings(\/|$)/.test(pathname)) return "settings";
  if (/^\/channels(\/|$)/.test(pathname)) return "channels";
  if (/^\/communities(\/|$)/.test(pathname)) return "communities";
  if (pathname === "/calls" || pathname === "/people" || pathname === "/updates") return pathname.slice(1);
  return null;
}

// The address each area last showed, as the router drew it.
const lastIn = new Map<string, string>();
let drawn = "";
let pending: { href: string; at: number; el: HTMLElement } | null = null;
// The screens uncovered by hand (React has them hidden until it catches up), and the timer that hands back if it never does.
const uncovered = new Set<HTMLElement>();
let giveUp = 0;

// Each screen's lists, scrolled where they were when it was covered, and the address it showed then. A screen hidden is
// laid out no more, and the browser forgets how far its lists were scrolled; as on a phone's own tabs, coming back to one finds
// them where they were left.
// A chat left open on a computer (the rail goes back to it) comes back where it was read too, and one read to its newest
// message comes back at its newest, with anything that came in meanwhile.
const SCROLLERS = ".edge-top, [data-scroll-page], [data-thread-scroll]";
const AT_END = -1;
const scrolled = new WeakMap<HTMLElement, { path: string; tops: number[] }>();
function keepScroll(screen: HTMLElement, path: string) {
  // On a phone a tab is always opened from its start.
  if (window.innerWidth < 768) return void scrolled.delete(screen);
  const tops = Array.from(screen.querySelectorAll<HTMLElement>(SCROLLERS), (el) =>
    el.matches("[data-thread-scroll]") && el.scrollTop > 0 && el.scrollHeight - el.scrollTop - el.clientHeight < 24 ? AT_END : el.scrollTop,
  );
  if (tops.some((top) => top !== 0)) scrolled.set(screen, { path, tops });
  else scrolled.delete(screen);
}
function giveScroll(screen: HTMLElement, path: string) {
  const kept = scrolled.get(screen);
  if (!kept) return;
  scrolled.delete(screen);
  if (kept.path !== path) return;
  const els = screen.querySelectorAll<HTMLElement>(SCROLLERS);
  kept.tops.forEach((top, i) => {
    const el = els[i];
    if (!el) return;
    if (top === AT_END) el.scrollTop = el.scrollHeight;
    else if (top > 0 && Math.abs(el.scrollTop - top) > 1) el.scrollTop = top;
  });
}

const mainEl = () => document.querySelector<HTMLElement>("main[data-screens]");
const screensIn = (main: HTMLElement) => Array.from(main.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c.hasAttribute("data-screen"));

// A screen hidden and shown again is drawn afresh, and the browser starts every CSS animation in it over: a note rising in at
// the foot of the list, a row's first drop. It was all there already, as it was left, so those are put straight at their end.
// The first time a screen shows, they run as they should.
const shownBefore = new WeakSet<HTMLElement>();
let onScreen: HTMLElement | null = null;
function noReplay(screen: HTMLElement) {
  for (const a of screen.getAnimations({ subtree: true })) {
    if (typeof CSSAnimation === "undefined" || !(a instanceof CSSAnimation)) continue;
    const t = a.effect?.getComputedTiming();
    if (t && Number.isFinite(Number(t.endTime)) && Number(t.localTime ?? 0) < 80) a.finish();
  }
}
function arrived(screen: HTMLElement) {
  if (screen === onScreen) return;
  const before = onScreen;
  onScreen = screen;
  if (shownBefore.has(screen)) noReplay(screen);
  else shownBefore.add(screen);
  if (before) comeIn(screen, before);
}
// On a phone a tab comes in from its own side of the bar: a short way, as it fades in, so the change is one soft move.
const TAB_ORDER = ["chats", "updates", "people", "calls", "settings"];
function comeIn(screen: HTMLElement, before: HTMLElement) {
  if (window.innerWidth >= 768 || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true") return;
  const place = (el: HTMLElement) => TAB_ORDER.indexOf(el.getAttribute("data-screen") ?? "");
  const to = place(screen);
  const from = place(before);
  if (to < 0 || from < 0 || to === from) return;
  const side = (to > from ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1);
  screen.animate([{ translate: `${side * 26}px 0` }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  screen.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 170, easing: "ease-out" });
}

function cover(main: HTMLElement, target: HTMLElement, path: string) {
  for (const el of Array.from(main.children)) {
    if (!(el instanceof HTMLElement) || el.matches("[data-call-bar]")) continue;
    el.toggleAttribute("data-screen-covered", el !== target);
  }
  if (target.style.getPropertyValue("display") === "none") {
    target.style.removeProperty("display");
    uncovered.add(target);
  }
  arrived(target);
  giveScroll(target, path);
}

// React hides a hidden screen's top again whenever it draws something inside it (a clock ticking, a list refreshed), as it
// keeps what it adds there hidden too. While the screen tapped is up ahead of the router, that is undone as it happens (a
// mutation observer runs before the frame is drawn), so the screen never blinks out.
let guard: MutationObserver | null = null;
function guardShown(el: HTMLElement) {
  guard ??= new MutationObserver(() => {
    const p = pending;
    if (p && p.el.style.getPropertyValue("display") === "none" && performance.now() - p.at < HOLD_MS) {
      p.el.style.removeProperty("display");
      uncovered.add(p.el);
      noReplay(p.el);
    }
  });
  guard.disconnect();
  guard.observe(el, { attributes: true, attributeFilter: ["style"] });
}

// Every screen as React has it: the one for the address it last drew showing, every other hidden.
function release(main: HTMLElement | null) {
  window.clearTimeout(giveUp);
  guard?.disconnect();
  pending = null;
  if (!main) return;
  for (const el of Array.from(main.querySelectorAll<HTMLElement>(":scope > [data-screen-covered]"))) el.removeAttribute("data-screen-covered");
  const showing = screenArea(drawn);
  for (const el of uncovered) if (el.isConnected && el.getAttribute("data-screen") !== showing) el.style.setProperty("display", "none", "important");
  uncovered.clear();
}

// A tab that shows nothing. The owner's phone once had Chats as nothing but the tab bar, kept so across tab changes (10 Dec
// 2026, after Connect), and nothing here could make it happen again. So each tab is looked at a moment after it shows: if
// nothing in it can be seen, and nothing is laid over it on purpose (a sheet, a viewer, the update or lock screen), what this
// file can have left on it is taken off, the page's shape is sent to the server's log (screen-report.ts), and if it is still
// empty the page loads again (at most once in ten minutes), as a fresh start always draws it.
const TAB_ROOTS = new Set(["/chats", "/updates", "/people", "/calls", "/settings"]);
let watchTimer = 0;
function watchSoon(ms = 1400) {
  if (typeof window === "undefined") return;
  window.clearTimeout(watchTimer);
  watchTimer = window.setTimeout(() => watch(false), ms);
}
// Something of the screen's own is on screen: a heading, a field, a button, a link or a row, in the window, drawn, and not
// under something else. What is under its middle is it, the screen, or what holds the screen; a screen that only can't be
// tapped for a moment (pointer-events off mid-move) still counts as seen, so that is never taken for an empty one.
function seen(screen: HTMLElement): boolean {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  for (const el of Array.from(screen.querySelectorAll<HTMLElement>("h1, h2, input, button, a, li, [role=row]"))) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    if (typeof el.checkVisibility === "function" && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const hit = document.elementFromPoint(Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), Math.min(vh - 1, Math.max(0, r.top + r.height / 2)));
    if (!hit || screen.contains(hit) || hit.contains(screen)) return true;
  }
  return false;
}
// Nothing is meant to be over the screen: no sheet or menu, no dialog, no update, lock or start-up screen, and the page is in
// view. What is at the screen's middle is the screen, its frame, or the bare page.
function plainView(main: HTMLElement): boolean {
  if (document.visibilityState !== "visible" || anyLayerOpen()) return false;
  const updating = document.getElementById("parley-updating");
  if (updating && !updating.hidden) return false;
  if (document.querySelector("[role=dialog], [role=alertdialog], [data-boot], [data-film-stage], [data-launch]")) return false;
  const top = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.35);
  return !top || top === document.documentElement || top === document.body || main.contains(top) || top.contains(main);
}
function watch(again: boolean) {
  if (pending || !TAB_ROOTS.has(drawn)) return;
  const area = screenArea(drawn);
  const main = mainEl();
  if (!main || !area) return;
  // The tab's own screen, or, should it not be on the page at all, the whole of <main> is what has to show something.
  const screen = screensIn(main).find((el) => el.getAttribute("data-screen") === area);
  const box = screen ?? main;
  if (!plainView(main) || seen(box)) return;
  // Once more a beat later, so a screen still coming in is never taken for an empty one.
  if (!again) {
    watchTimer = window.setTimeout(() => watch(true), 1500);
    return;
  }
  const at = drawn;
  void import("./screen-report").then((report) => {
    if (drawn !== at || pending || !plainView(main) || seen(box)) return;
    const covered = !!screen?.hasAttribute("data-screen-covered");
    const hidden = screen?.style.getPropertyValue("display") === "none";
    const shape = report.describeBlank(box, area, { screen: !!screen, covered, hidden, uncovered: uncovered.size });
    if (covered) screen!.removeAttribute("data-screen-covered");
    if (hidden) screen!.style.removeProperty("display");
    // A screen pushed out of view by a margin or a move left on it (a tab's title once pulled Chats up by a screen's height).
    if (screen) screen.style.marginTop = screen.style.transform = "";
    requestAnimationFrame(() => {
      const fixed = seen(box);
      report.sendBlank(`${shape}\nfixed=${fixed}`);
      if (!fixed) report.loadAgainOnce();
    });
  });
}
if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") watchSoon(1800);
  });

// The tab at `href` shown now, if its screen is kept showing that very address. Returns whether it was.
export function revealTab(href: string): boolean {
  tabMoved();
  const main = mainEl();
  if (!main) return false;
  // The screen being left keeps how far its lists were scrolled, whether or not the next one can be shown at once.
  const leaving = screensIn(main).find((el) => el.style.getPropertyValue("display") !== "none" && !el.hasAttribute("data-screen-covered"));
  const leavingArea = leaving?.getAttribute("data-screen");
  if (leaving && leavingArea) keepScroll(leaving, pending?.el === leaving ? pending.href : (lastIn.get(leavingArea) ?? drawn));
  const area = screenArea(href);
  if (!area || lastIn.get(area) !== href) return false;
  const target = screensIn(main).find((el) => el.getAttribute("data-screen") === area);
  if (!target) return false;
  // Already what React shows, with nothing covered: nothing to do.
  if (screenArea(drawn) === area && !pending) return false;
  cover(main, target, href);
  pending = { href, at: performance.now(), el: target };
  guardShown(target);
  window.clearTimeout(giveUp);
  // Should the router never come (a tap it dropped), the page is handed back to it as it stands.
  giveUp = window.setTimeout(() => {
    release(mainEl());
    watchSoon();
  }, HOLD_MS);
  return true;
}

// The router has drawn `pathname` (AppShell, in the same commit, before it is painted).
export function screensDrawn(pathname: string) {
  if (pathname !== drawn) tabMoved();
  drawn = pathname;
  const area = screenArea(pathname);
  if (area) lastIn.set(area, pathname);
  const main = mainEl();
  if (pending && pending.href !== pathname && performance.now() - pending.at < HOLD_MS && pending.el.isConnected && main) {
    // An earlier tap landing while a later one is on its way: the later one's screen stays up, over whatever React just showed.
    cover(main, pending.el, pending.href);
    return;
  }
  release(main);
  // A screen the router itself brought back (one not shown at the tap) finds its lists where they were too.
  if (area && main) {
    const shown = screensIn(main).find((el) => el.getAttribute("data-screen") === area && el.style.getPropertyValue("display") !== "none");
    if (shown) {
      arrived(shown);
      giveScroll(shown, pathname);
    }
  } else onScreen = null;
  watchSoon();
}
