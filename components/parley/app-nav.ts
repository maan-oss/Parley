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

export function inChatsArea(path: string): boolean {
  return CHATS.test(path);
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
