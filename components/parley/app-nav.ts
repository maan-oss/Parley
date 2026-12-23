"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

// Moving around the app without asking the server for a page.
//
// The chats area (the list, a chat, a chat's info) is drawn from the address alone (ChatsFrame), so moving inside it only
// changes the address in place: history.pushState, which Next's router follows (usePathname and useSearchParams see it). A
// chat then opens at once, with or without a network, and no page is fetched for it. Anything else goes through Next's
// router as usual. Without a network, a tab's screen opens as a fresh page instead, which the service worker serves from
// this device (public/sw-core.js), since the router would wait for the network.

// New chat, New group and New broadcast list are drawn by the same frame from the address (ChatsFrame), so they open at the
// tap too, rather than after the server has sent a page for them.
const CHATS = /^\/(?:chats|new\/(?:chat|group|broadcast))(?:[/?#]|$)/;
// Settings is drawn the same way (SettingsFrame reads its section from the address), so a section opens in place too, at the
// tap, instead of after a round trip to the server for a page that is empty anyway.
const SETTINGS = /^\/settings(?:[/?#]|$)/;
// The screens the service worker keeps on this device (SHELLS in public/sw-core.js).
const KEPT = /^\/(?:chats|people|calls|settings|updates)(?:[?#]|$)/;

function pathOf(href: string): string | null {
  try {
    const url = new URL(href, window.location.href);
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}

// Channels and Communities too: each frame draws its list and the open one from the address.
const CHANNELS = /^\/channels(?:[/?#]|$)/;
const COMMUNITIES = /^\/communities(?:[/?#]|$)/;
function areaOf(path: string): "chats" | "settings" | "channels" | "communities" | null {
  return CHATS.test(path) ? "chats" : SETTINGS.test(path) ? "settings" : CHANNELS.test(path) ? "channels" : COMMUNITIES.test(path) ? "communities" : null;
}

// ----- Back -----
//
// Every back arrow in Parley goes back to where you came from (goBack, below), as the phone's back does. It never pushes a
// screen as a new entry: that left the screen just left ahead in history, so the next back went forward into it again. The
// tab keeps its own list of the addresses visited in it (every pushState, replaceState and popstate, Next's router's and
// moveInChats's alike), so an arrow knows whether there is anywhere to go back to.
const STACK_KEY = "parley.backStack";
let stack: string[] = [];
let tracking = false;
// How many entries the next popstate goes back by (leaveArea goes back over several at once).
let pendingSteps = 1;
// Whether the last move was a step back (an arrow, the phone's back) or a screen opened: a screen opened again later (Channels
// from its row in Chats, then from Updates' Discover) comes in from the end, however long ago it was last seen (shell.tsx).
let lastBack = false;
export const movedBack = () => lastBack;
const here = () => window.location.pathname + window.location.search;
function saveStack() {
  try {
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-60)));
  } catch {
    // Storage blocked: the list lives for this page only.
  }
}
function trackBack() {
  if (tracking || typeof window === "undefined") return;
  tracking = true;
  try {
    const kept = JSON.parse(sessionStorage.getItem(STACK_KEY) ?? "[]");
    if (Array.isArray(kept)) stack = kept.filter((x): x is string => typeof x === "string");
  } catch {
    stack = [];
  }
  // A reload keeps the list; a fresh tab, or a list that doesn't end here, starts again from this screen.
  if (stack[stack.length - 1] !== here()) stack = [here()];
  saveStack();
  const push = window.history.pushState.bind(window.history);
  const replace = window.history.replaceState.bind(window.history);
  window.history.pushState = (data, unused, url) => {
    push(data, unused, url);
    lastBack = false;
    if (here() !== stack[stack.length - 1]) {
      stack.push(here());
      saveStack();
    }
  };
  window.history.replaceState = (data, unused, url) => {
    replace(data, unused, url);
    if (here() !== stack[stack.length - 1]) {
      stack[Math.max(0, stack.length - 1)] = here();
      saveStack();
    }
  };
  window.addEventListener("popstate", () => {
    const at = here();
    holdLeaving(stack[stack.length - 1] ?? at, at);
    const steps = pendingSteps;
    pendingSteps = 1;
    if (steps > 1 && stack.length > steps && stack[stack.length - 1 - steps] === at) {
      stack.length -= steps;
      markBack();
    } else if (stack.length >= 2 && stack[stack.length - 2] === at) {
      stack.pop();
      markBack();
    } else {
      lastBack = false;
      if (stack[stack.length - 1] !== at) stack.push(at);
    }
    saveStack();
  });
}
trackBack();

// ----- Leaving an area -----
//
// Back from one area to another (Channels to Chats) goes through Next's router, and the screen being left stays up until the
// next one is drawn, a moment on a phone. It takes no taps meanwhile: Channels' + sits where Chats' + does, so a tap meant
// for Chats' + right after going back opened Create channel. Let go once the new screen is up (shell.tsx calls
// releaseLeaving when the address changes), or after a second whatever happens.
let leavingEl: HTMLElement | null = null;
let leavingTimer = 0;
export function releaseLeaving() {
  window.clearTimeout(leavingTimer);
  leavingEl?.style.removeProperty("pointer-events");
  leavingEl = null;
}
function holdLeaving(from: string, to: string) {
  const area = (p: string) => p.split(/[/?#]/)[1] ?? "";
  if (typeof document === "undefined" || area(from) === area(to)) return;
  releaseLeaving();
  const el = Array.from(document.querySelectorAll<HTMLElement>("[data-screen]")).find((e) => !e.hasAttribute("data-screen-covered") && e.getClientRects().length > 0);
  if (!el) return;
  el.style.setProperty("pointer-events", "none");
  leavingEl = el;
  leavingTimer = window.setTimeout(releaseLeaving, 1000);
}

// When Parley's own back arrow last stepped back (screen-push.tsx reads it: that move is Parley's to play, not the browser's).
export let appBackAt = -Infinity;
// When the last step back of any kind was taken (an arrow, the phone's back): a page drawn just after it is one come back to,
// and takes up the place it was scrolled to (shell.tsx, ScrollPage).
let backAt = -1e9;
const markBack = () => {
  backAt = performance.now();
  lastBack = true;
};
export const cameBack = () => performance.now() - backAt < 1500;

// Back to where you came from, as on an iPhone: the screen before this one in this tab. Only when there is none (a link
// opened straight here, a fresh tab, a reload of a deep page) does the arrow go up to the screen this one sits under
// (`parents`, the last one named), replacing this one, so the phone's back doesn't walk into it again.
// A screen with more than one home (a community's group sits under its community and under Chats) names them all.
export function goBack(router: { back: () => void; replace: (href: string) => void }, parents: string | string[]) {
  trackBack();
  const list = typeof parents === "string" ? [parents] : parents;
  const parent = list[list.length - 1];
  if (stack.length >= 2 && stack[stack.length - 2] !== here()) {
    appBackAt = performance.now();
    holdLeaving(here(), stack[stack.length - 2]);
    router.back();
    return;
  }
  holdLeaving(here(), parent);
  markBack();
  router.replace(parent);
}

// Out of a set of screens opened one from another (a new chat, then a new group, in their sheet): back past all of them at
// once, to the screen they were opened over, or up to `parent` when they were opened straight from a link.
// With `push`, on to `parent` from there (the chat just started in the sheet), as if it had been opened from the screen under
// the sheet: back from the new chat then goes to the chats, not into the sheet again, still open behind it.
// Opened straight from a link (nothing of the app under the sheet), back to the sheet's first screen and `parent` takes its
// place, so no screen of the sheet is left behind to come back to.
export function leaveArea(inside: RegExp, router: { replace: (href: string) => void }, parent: string, push?: (href: string) => void) {
  trackBack();
  let n = 0;
  for (let i = stack.length - 1; i >= 0 && inside.test(stack[i].split(/[?#]/)[0]); i--) n++;
  const under = n < stack.length;
  const steps = under ? n : n - 1;
  if (steps > 0) {
    appBackAt = performance.now();
    pendingSteps = steps;
    const then = under ? push : (href: string) => router.replace(href);
    if (then) window.addEventListener("popstate", () => window.setTimeout(() => then(parent), 0), { once: true });
    window.history.go(-steps);
    return;
  }
  router.replace(parent);
}

// A chat started from the sheet (a person picked, a group or a list made) opens in the sheet's place (leaveArea, above).
export function startedChat(router: { push: (href: string) => void; replace: (href: string) => void }, href: string) {
  leaveArea(/^\/new\/(?:chat|group|contact|broadcast)\/?$/, router, href, (to) => router.push(to));
}

// The same, as a hook with Next's own router.
export function useGoBack(): (parent: string | string[]) => void {
  const router = useRouter();
  return useMemo(() => (parent: string | string[]) => goBack(router, parent), [router]);
}

// Said when a move in place lands on a link to one message (#m-…): the open chat scrolls to it (thread.tsx).
export const JUMP_EVENT = "parley:jump";

// Moves within the chats area (or within Settings) in place. Returns false when the move is to somewhere else.
export function moveInChats(href: string, replace = false): boolean {
  const path = pathOf(href);
  const area = path ? areaOf(path) : null;
  if (!path || !area || area !== areaOf(window.location.pathname)) return false;
  if (path !== window.location.pathname + window.location.search + window.location.hash) {
    if (replace) window.history.replaceState(null, "", path);
    else window.history.pushState(null, "", path);
  }
  if (path.includes("#m-")) window.dispatchEvent(new Event(JUMP_EVENT));
  return true;
}

// Next's router, with moves inside the chats area made in place (above).
export function useAppRouter(): ReturnType<typeof useRouter> {
  const router = useRouter();
  return useMemo(
    () => ({
      ...router,
      // Every screen scrolls inside itself, so the router's own scrolling (which measures the page on each move) is left out.
      push: (href: string, options?: Parameters<typeof router.push>[1]) => {
        if (!moveInChats(href)) router.push(href, { scroll: false, ...options });
      },
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) => {
        if (!moveInChats(href, true)) router.replace(href, { scroll: false, ...options });
      },
    }),
    [router],
  );
}

// Links (Next's <Link> and plain anchors) to the chats area, followed in place while the chats area is open; and, without a
// network, links to a tab's screen followed as a fresh page from this device. Runs before React's own click handling, so
// Next's <Link> sees the click as handled. A click with a modifier key, or one meant for a new tab, is left alone.
export function useInPlaceLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      // A chat row picked in select mode (chat-list.tsx) takes the tap itself: it picks the row and does not open the chat.
      if (a.hasAttribute("data-select-id")) return;
      const path = pathOf(a.getAttribute("href") ?? "");
      if (!path) return;
      // Within the chats area, or within Settings (a section opens at the tap rather than after a round trip to the server).
      const area = areaOf(path);
      if (area && area === areaOf(window.location.pathname)) {
        // The row's own handlers (marking a chat read) still run: only the browser's and the router's navigation are skipped.
        e.preventDefault();
        moveInChats(path, a.hasAttribute("data-replace"));
        return;
      }
      // Offline, the router would wait for the network to bring the screen: a tab's screen opens as a fresh page instead.
      if (!navigator.onLine && KEPT.test(path) && path !== window.location.pathname) {
        e.preventDefault();
        window.location.assign(path);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}

// The New chat sheet on a phone goes down first and the address changes after (chats-frame.tsx): changing the address
// redraws the chats screen under it, and done at the tap that work landed in the sheet's first frames going down, which a
// phone felt as a stutter. The frame sets this while the sheet is up; true when it took the close.
export const newSheetCloser: { current: null | (() => boolean) } = { current: null };
