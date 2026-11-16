"use client";

import { useCallback, useEffect, useState } from "react";

// The browser pane's bookkeeping, kept apart from the pane itself (browser-pane.tsx) so the chat screen can hold it from its
// first load and fetch the pane, and the native browser code under it, only when a link opens.

// Each chat screen that can hold the pane (ChatsFrame) says so here. A link asks for the pane through openPage.
type Show = (url: string) => void;
const hosts = new Set<Show>();

// Shows a link in the browser pane. False when no chat screen is up to hold it, so the caller follows the link itself.
export function openPage(url: string): boolean {
  if (hosts.size === 0) return false;
  for (const show of hosts) show(url);
  return true;
}

// The pane's state, as the chat screen keeps it: the address to show, and whether it is sliding away. A link that arrives while a
// page is open turns the same pane to the new address. One that arrives while it slides away starts a new pane: the app has already
// sent that page away, so the page is opened again rather than the old pane being brought back.
export type PagePane = { url: string; key: number; closing: boolean } | null;

export function usePagePane() {
  const [page, setPage] = useState<PagePane>(null);
  useEffect(() => {
    const show: Show = (url) => setPage((cur) => ({ url, key: cur && !cur.closing ? cur.key : Date.now(), closing: false }));
    hosts.add(show);
    return () => {
      hosts.delete(show);
    };
  }, []);
  // Close slides the page away first; the page reports back when it has gone (BrowserPage).
  const close = useCallback(() => setPage((cur) => (cur ? { ...cur, closing: true } : cur)), []);
  // Gone at once: a screen change underneath it, or the end of the slide away.
  const gone = useCallback(() => setPage(null), []);
  return { page, close, gone };
}
