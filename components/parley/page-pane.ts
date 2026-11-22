"use client";

import { useCallback, useEffect, useState } from "react";

// The Parley browser's bookkeeping (link-browser.tsx), kept apart from the browser itself so a screen can hold it from its first
// load and fetch the browser only when a link opens.

// Each screen that can hold the browser says so here: the chat screen (ChatsFrame), which puts it beside the chat, and the app's
// frame (LinkBrowserHost), which lays it over whatever screen is up. A link goes to the highest ranked one that is up.
type Show = (url: string) => void;
type Host = { show: Show; rank: number };
const hosts = new Set<Host>();

// Shows a link in the Parley browser. False when no screen is up to hold it, so the caller follows the link itself.
export function openPage(url: string): boolean {
  let best: Host | null = null;
  for (const h of hosts) if (!best || h.rank > best.rank) best = h;
  if (!best) return false;
  best.show(url);
  return true;
}

// The browser's state, as the screen keeps it: the address to show, and whether it is sliding away. A link that arrives while a
// page is open turns the same browser to the new address. One that arrives while it slides away starts a new one.
export type PagePane = { url: string; key: number; closing: boolean } | null;

export function usePagePane(rank = 1) {
  const [page, setPage] = useState<PagePane>(null);
  useEffect(() => {
    const host: Host = { rank, show: (url) => setPage((cur) => ({ url, key: cur && !cur.closing ? cur.key : Date.now(), closing: false })) };
    hosts.add(host);
    return () => {
      hosts.delete(host);
    };
  }, [rank]);
  // Close slides the browser away first; it reports back when it has gone.
  const close = useCallback(() => setPage((cur) => (cur ? { ...cur, closing: true } : cur)), []);
  // Gone at once: a screen change underneath it, or the end of the slide away.
  const gone = useCallback(() => setPage(null), []);
  return { page, close, gone };
}
