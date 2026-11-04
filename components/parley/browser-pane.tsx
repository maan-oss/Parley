"use client";

// The page a link opens in on the iPhone and iPad app: a browser pane beside the chat, or over it on a phone. Parley draws the
// pane's header; the page itself is a web view the app places in the pane's open space (ParleyBrowserPlugin.swift), so a site
// shows as it does in Safari. The pane slides in from its side and back out, as the app's own screens do.
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import * as motion from "motion/react-m";
import { ChevronRight } from "lucide-react";
import { closeNativePage, moveNativePage, openNativePage, type PaneRect } from "@/lib/native/browser";
import { useI18n } from "./i18n";

// Each chat screen that can hold the pane (ChatsFrame) says so here. A link asks for the pane through openPage.
type Show = (url: string) => void;
const hosts = new Set<Show>();

// Shows a link in the browser pane. False when no chat screen is up to hold it, so the caller follows the link itself.
export function openPage(url: string): boolean {
  if (hosts.size === 0) return false;
  for (const show of hosts) show(url);
  return true;
}

// The pane's state, as the chat screen keeps it: the address to show, or none. A link that arrives while a page is open turns
// the same pane to the new address.
export function usePagePane() {
  const [page, setPage] = useState<{ url: string; key: number } | null>(null);
  useEffect(() => {
    const show: Show = (url) => setPage((cur) => ({ url, key: cur ? cur.key : Date.now() }));
    hosts.add(show);
    return () => {
      hosts.delete(show);
    };
  }, []);
  const close = useCallback(() => setPage(null), []);
  return { page, close };
}

// The pane over the chat screen. `frame` is that screen: when `split` (an iPad, or an iPhone Duo open wide enough for two panes)
// the pane takes the screen's right half and the chat keeps the left; on a phone the pane covers the whole screen. The page's
// place is worked out from the screen, not from the pane, so it is right while the pane is still sliding in.
export function BrowserPage({
  url,
  split,
  frame,
  onClose,
  onFail,
}: {
  url: string;
  split: boolean;
  frame: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onFail: (url: string) => void;
}) {
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  const head = useRef<HTMLDivElement>(null);
  // Where the page goes, in the web page's points, and the distance it slides from its side (the pane's own width).
  const placed = (): { rect: PaneRect; dx: number } | null => {
    const el = frame.current;
    if (!el) return null;
    const box = el.getBoundingClientRect();
    const top = head.current?.offsetHeight ?? 0;
    const width = split ? box.width / 2 : box.width;
    // The pane sits at the screen's end: its right half in English. In Arabic the end is the left, which is where the screen starts.
    const x = split && !rtl ? box.left + box.width / 2 : box.left;
    const rect = { x: Math.round(x), y: Math.round(box.top + top), width: Math.round(width), height: Math.round(box.height - top) };
    return { rect, dx: rtl ? -rect.width : rect.width };
  };

  // The page opens once for each address: it slides in from its side, or, when the pane is already showing one, turns to the
  // new address in place.
  useEffect(() => {
    const at = placed();
    if (!at) return;
    void openNativePage(url, at.rect, at.dx).then((ok) => {
      if (!ok) onFail(url);
    });
    // The page is opened for the address alone; the screen and the handlers are read as they are at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // A turned phone or a resized window moves the page to its new place. Listened to again after each render, so the move
  // always works out the place from the current split and direction.
  useEffect(() => {
    const move = () => {
      const at = placed();
      if (at) void moveNativePage(at.rect);
    };
    window.addEventListener("resize", move);
    return () => window.removeEventListener("resize", move);
  });

  const close = () => {
    const at = placed();
    void closeNativePage(at ? at.dx : 0);
    onClose();
  };

  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    // Shown as it was given.
  }
  const off = rtl ? "-100%" : "100%";
  return (
    <motion.div
      initial={{ x: off }}
      animate={{ x: 0 }}
      exit={{ x: off }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className={split ? "absolute inset-y-0 z-40 flex min-h-0 w-1/2 flex-col border-s border-foreground/[0.07] bg-surface end-0" : "absolute inset-0 z-40 flex min-h-0 flex-col bg-surface"}
    >
      <div ref={head} className="flex items-center gap-2 border-b border-foreground/[0.07] px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-4 md:pt-2.5">
        <button
          type="button"
          onClick={close}
          aria-label={t("common.close")}
          className="focus-inset grid size-9 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/[0.07]"
        >
          <ChevronRight size={24} strokeWidth={2} aria-hidden className="rtl:-scale-x-100" />
        </button>
        <p dir="ltr" className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">
          {host}
        </p>
        <span aria-hidden className="size-9 shrink-0" />
      </div>
      {/* The page is drawn over this space by the app, so the space is left open. */}
      <div aria-hidden className="min-h-0 flex-1" />
    </motion.div>
  );
}
