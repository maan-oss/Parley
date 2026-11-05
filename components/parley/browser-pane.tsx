"use client";

// The page a link opens in on the iPhone and iPad app: a browser pane beside the chat, or over it on a phone. Parley draws the
// pane's header; the page itself is a web view the app places in the pane's open space (ParleyBrowserPlugin.swift), so a site
// shows as it does in Safari. The pane slides in from its side and back out on the same curve as the chat beside it (ChatsFrame),
// and the web view slides on that curve too on the app's side.
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Lock } from "lucide-react";
import { closeNativePage, moveNativePage, openNativePage, type PaneRect } from "@/lib/native/browser";
import { useI18n } from "./i18n";
import { PanelGlyph } from "./panel-glyph";
import { useTooltip } from "./tooltip";
import { EASE_CSS, usePrefersReducedMotion } from "./ui";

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

// The pane over the chat screen. `frame` is that screen: when `split` (an iPad, or an iPhone Duo open wide enough for two panes)
// the pane takes the screen's right half and the chat keeps the left; on a phone the pane covers the whole screen. The page's
// place is worked out from the screen, not from the pane, so it is right while the pane is still sliding in.
export function BrowserPage({
  url,
  closing,
  split,
  frame,
  onClose,
  onGone,
  onFail,
}: {
  url: string;
  closing: boolean;
  split: boolean;
  frame: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onGone: () => void;
  onFail: (url: string) => void;
}) {
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  const reduce = usePrefersReducedMotion();
  const pane = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  const closeTip = useTooltip(t("common.close"), "end", ["Esc"]);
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

  // The pane slides: from its side when it comes in, back to it when it goes. Its start is drawn before it moves, so the slide
  // is seen, and it moves on the same curve and in the same frame as the chat beside it (ChatsFrame).
  useLayoutEffect(() => {
    const node = pane.current;
    if (!node) return;
    const away = `translateX(${rtl ? "-100%" : "100%"})`;
    if (!entered.current) {
      entered.current = true;
      node.style.transform = away;
      node.getBoundingClientRect();
    }
    node.style.transform = closing ? away : "translateX(0%)";
  }, [closing, rtl]);

  // Once it has slid away it is removed. The timer covers a slide that never runs (reduced motion turns the slide off).
  useEffect(() => {
    if (!closing) return;
    const id = window.setTimeout(onGone, reduce ? 0 : 480);
    return () => window.clearTimeout(id);
  }, [closing, onGone, reduce]);

  // However the pane goes (its screen changes under it, or it slides away), the app's page goes with it.
  useEffect(() => () => void closeNativePage(0), []);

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

  // Escape closes the page the way its closer does, unless a dialog is open over it (that dialog takes the key). It is read
  // from the event's own handler, so the listener is set once while the page is open and always sees the current close.
  const escape = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
    close();
  });
  useEffect(() => {
    if (closing) return;
    const key = (e: KeyboardEvent) => escape(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [closing]);

  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    // Shown as it was given.
  }
  return (
    <div
      ref={pane}
      // The same curve and length as the chat's own move (ChatsFrame), so the two edges meet at every frame.
      style={{ transition: reduce ? "none" : `transform 400ms ${EASE_CSS}` }}
      onTransitionEnd={(e) => {
        if (closing && e.target === e.currentTarget) onGone();
      }}
      className={
        split
          ? "absolute inset-y-0 z-40 flex min-h-0 w-1/2 flex-col border-s border-foreground/[0.07] bg-surface end-0"
          : "absolute inset-0 z-40 flex min-h-0 flex-col bg-surface"
      }
    >
      {/* The site's address sits in a quiet capsule, with a lock for what it is. The closer is a panel tile on the start edge, the
          side that faces the chat. Its panel is drawn on the end edge, where the pane sits, and its chevron shows on hover: it
          points left while the page is open (the way the page came in), and closing turns it to point right, the way the page
          goes, as the page slides out to the right. Mirrors in right-to-left. */}
      <div ref={head} className="flex items-center gap-2 border-b border-foreground/[0.07] px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2.5 md:px-3 md:pt-2.5">
        <button
          type="button"
          onClick={close}
          aria-label={t("common.close")}
          {...closeTip.props}
          className="group focus-inset grid size-10 shrink-0 place-items-center rounded-[10px] text-foreground transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.1]"
        >
          <PanelGlyph size={24} open={!closing} side="end" chevron="hover" className="rtl:-scale-x-100" />
        </button>
        {closeTip.node}
        <div className="flex min-w-0 flex-1 justify-center">
          <p dir="ltr" className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full bg-foreground/[0.06] ps-2.5 pe-3.5 py-1.5 text-[14px] leading-none font-semibold">
            <Lock size={12} strokeWidth={2.2} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="truncate">{host}</span>
          </p>
        </div>
        <span aria-hidden className="size-10 shrink-0" />
      </div>
      {/* The page is drawn over this space by the app, so the space is left open. */}
      <div aria-hidden className="min-h-0 flex-1" />
    </div>
  );
}
