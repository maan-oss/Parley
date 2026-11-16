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

const CHATS = /^\/chats(?:[/?#]|$)/;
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

function inChatsArea(path: string): boolean {
  return CHATS.test(path);
}

// ----- Back -----
//
// Every back arrow in Parley goes up to the screen it sits under (goBack, below). It never pushes that screen as a new
// entry: that left the screen just left ahead in history, so the next back (the arrow, or the phone's) went forward into it
// again. The tab keeps its own list of the addresses visited in it (every pushState, replaceState and popstate, Next's
// router's and moveInChats's alike), so an arrow can step back to the parent when it is behind in history.
const STACK_KEY = "parley.backStack";
let stack: string[] = [];
let tracking = false;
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
    if (stack.length >= 2 && stack[stack.length - 2] === at) stack.pop();
    else if (stack[stack.length - 1] !== at) stack.push(at);
    saveStack();
  });
}
trackBack();

// When Parley's own back arrow last stepped back (screen-push.tsx reads it: that move is Parley's to play, not the browser's).
export let appBackAt = -Infinity;

// Back to the screen this one sits under (`parent`), never just to whatever was open before it: a chat reached from a
// link in Settings goes back to Chats, not to Settings. When that screen is behind in this tab's history, the arrow steps
// back to it (through any screens opened on the way, so the phone's back doesn't walk them again); when it isn't (a link
// opened straight here, or a jump across the app), the address is replaced with it.
function isParent(entry: string, parent: string) {
  if (entry === parent) return true;
  const q = parent.indexOf("?");
  return q < 0 && entry.split("?")[0] === parent;
}
// A screen with more than one home (a community's group sits under its community and under Chats) names them all, the
// one to fall back on last.
export function goBack(router: { back: () => void; replace: (href: string) => void }, parents: string | string[]) {
  trackBack();
  const list = typeof parents === "string" ? [parents] : parents;
  const parent = list[list.length - 1];
  const tos = list.map((p) => pathOf(p) ?? p);
  for (let i = stack.length - 2; i >= 0; i--) {
    if (!tos.some((to) => isParent(stack[i], to))) continue;
    appBackAt = performance.now();
    const steps = stack.length - 1 - i;
    if (steps === 1) router.back();
    else window.history.go(-steps);
    return;
  }
  router.replace(parent);
}

// The same, as a hook with Next's own router.
export function useGoBack(): (parent: string | string[]) => void {
  const router = useRouter();
  return useMemo(() => (parent: string | string[]) => goBack(router, parent), [router]);
}

// Said when a move in place lands on a link to one message (#m-…): the open chat scrolls to it (thread.tsx).
export const JUMP_EVENT = "parley:jump";

// Moves within the chats area in place. Returns false when the move is to somewhere else.
export function moveInChats(href: string, replace = false): boolean {
  const path = pathOf(href);
  if (!path || !inChatsArea(path) || !inChatsArea(window.location.pathname)) return false;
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
      push: (href: string, options?: Parameters<typeof router.push>[1]) => {
        if (!moveInChats(href)) router.push(href, options);
      },
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) => {
        if (!moveInChats(href, true)) router.replace(href, options);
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
      if (inChatsArea(path) && inChatsArea(window.location.pathname)) {
        // The row's own handlers (marking a chat read) still run: only the browser's and the router's navigation are skipped.
        e.preventDefault();
        moveInChats(path);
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
