"use client";

import { MorphText, SwapMark } from "./morph-text";
import type { PresenceMode } from "@/lib/types";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, PresenceContext, useDragControls, useIsPresent, useMotionValue, usePresence, useReducedMotionConfig, type Variants } from "motion/react";
import { glideTo, springTo } from "./motion-lazy";
import * as motion from "motion/react-m";
import { createPortal } from "react-dom";
import { createContext, useContext, Component, forwardRef, memo, useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ComponentProps, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type MouseEvent as ReactMouseEvent, type Ref, type RefObject, type HTMLAttributes } from "react";
import { Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, Clock, Copy, Ellipsis, Lock, MoreHorizontal, Plus, X, type LucideIcon, type LucideProps } from "lucide-react";
import type { Melt } from "@/lib/menu-melt";
import { cn } from "@/lib/cn";
import { holdStill, loadGlass, menuMelt, useGlassSwitch } from "./glass-late";
import { pageVar, setPageVar } from "@/lib/page-vars";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import { copyToClipboard } from "@/lib/clipboard";
import { isMotionPath } from "@/lib/photo-path";
import { useApp, useToastList } from "./provider";
import { useI18n } from "./i18n";
import { useTooltip, withTip, type TipSide } from "./tooltip";
import { EmptyArt, EmptyIcon, artSeen, type EmptyArtVariant } from "./empty-art";
import type { Ticks } from "@/lib/types";

// Current time, refreshed on an interval. Null until mounted, so server and client
// render the same markup and countdowns never cause a hydration mismatch.
// `atOnce`: the time is there from the first render, for a screen only ever drawn on the device (a call's clock coming back
// to the call reads its real time from the first frame, not 0:00 for a moment). Elsewhere it comes a moment after, so a
// page drawn on the server and then on the device agree.
export function useNow(every = 30_000, atOnce = false): number | null {
  const [now, setNow] = useState<number | null>(() => (atOnce && typeof window !== "undefined" ? Date.now() : null));
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = setInterval(tick, every);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [every]);
  return now;
}

// ----- Motion: the one set of springs, durations and curve the whole app moves with (./motion.ts) -----
export { DUR, EASE, EASE_CSS, spring, popSpring, paneSpring, settleSpring, sheetSpring, progressSpring, statusRingFade, fade, fadeFast, fadeSlow, stagger } from "./motion";
import { DUR, EASE, EASE_CSS, settleSpring, fade, fadeFast } from "./motion";
import { haptic } from "@/lib/haptics";
import { motionReduced, springCss } from "./spring-css";
import { tabMoves } from "./tab-moves";
import { posterFor } from "./motion-poster";
import { useSlidingPill } from "./sliding-pill";
import { SPLIT_QUERY, matchesAtWidth } from "@/lib/viewport";
import { useServerHint } from "./viewport";
import { useWorkerServes } from "@/lib/sw-client";
import { drawingFromDevice } from "./first-draw";

// Lists rise in row by row the first time they show in a visit, not every time a screen is opened again: the
// second visit to Calls should feel instant, as it does in WhatsApp. `key` names the list. A list that comes with the page
// itself (the server drew it) shows at once instead: rising in would hide rows the page already has until the app's code
// has loaded and started, which on a slow phone is seconds. The page is marked hydrated once it has (root-motion.tsx).
const shownLists = new Set<string>();
// The same goes for a screen drawn from this device's copy as the app starts (first-draw.ts): it stands in for the server's.
// A screen kept on the page while another is open (a tab, a step in) and shown again isn't a first show either: its entrance is
// over once it has played, so coming back to it shows it still, as it was, rather than rising in a second time.
export function useFirstShow(key: string) {
  const [first, setFirst] = useState(() => !drawingFromDevice() && !shownLists.has(key) && typeof document !== "undefined" && document.documentElement.dataset.hydrated === "true");
  useEffect(() => {
    shownLists.add(key);
    if (!first) return;
    const id = window.setTimeout(() => setFirst(false), 1600);
    return () => window.clearTimeout(id);
  }, [key, first]);
  return first;
}

// A tab's list coming down into place the first time it shows in a visit, the page's own first screen included: drawn by the
// server, or from this device's copy, it comes down too. It is done in CSS (list-drop and rows-drop, globals.css), which plays
// as the page is painted and needs none of the app's code, so it holds nothing back on a slow phone, and the server's page
// and the app's first draw of it agree. Shown again later in the visit (a tab kept, or opened again), it is simply there.
const droppedLists = new Set<string>();
export function useFirstDrop(key: string): boolean {
  const [first, setFirst] = useState(() => !!key && !droppedLists.has(key));
  useEffect(() => {
    if (key) droppedLists.add(key);
    if (!first) return;
    const id = window.setTimeout(() => setFirst(false), 1600);
    return () => {
      window.clearTimeout(id);
      // Its screen put away before the drop was over (a tab tapped straight after): it is over all the same, so the drop
      // doesn't play again when the screen is shown again (a CSS animation starts over each time its element is shown).
      setFirst(false);
    };
  }, [key, first]);
  return first;
}

// Reduced motion as the app sees it: the device's setting or Parley's own switch (both feed MotionConfig in
// AppShell). Loops (typing dots, pulses, rings) check this and stand still.
export function useReduceMotion() {
  return useReducedMotionConfig() ?? false;
}

// ----- Layers: sheets, menus and viewers stacked over the page -----

// Every open sheet, menu and viewer, the newest last. Escape closes only the newest one, and Tab keeps the
// focus inside it, so a sheet opened over another (or a photo opened over a sheet) comes off one at a time.
interface Layer {
  close: () => void;
  // The element focus stays inside while this layer is on top, if it keeps the focus at all.
  el: (() => HTMLElement | null) | null;
}
const layers: Layer[] = [];

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapTab(e: KeyboardEvent, root: HTMLElement) {
  const list = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0 && !el.closest("[inert]"));
  const at = document.activeElement as HTMLElement | null;
  if (!list.length) {
    e.preventDefault();
    root.focus({ preventScroll: true });
    return;
  }
  const first = list[0];
  const last = list[list.length - 1];
  const inside = !!at && root.contains(at);
  if (e.shiftKey && (!inside || at === first || at === root)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (!inside || at === last)) {
    e.preventDefault();
    first.focus();
  }
}

function onLayerKey(e: KeyboardEvent) {
  const top = layers[layers.length - 1];
  if (!top) return;
  if (e.key === "Escape") {
    if (e.defaultPrevented) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    top.close();
  } else if (e.key === "Tab") {
    const root = top.el?.();
    if (root) trapTab(e, root);
  }
}

// Back (Android's back button in the app, or a browser's back on a phone, back-button.tsx) closes what is on top first: a
// sheet, a menu, a card, the emoji panel or the + menu, as the keys go down before a screen is left. True when it closed one.
export function closeTopLayer(): boolean {
  const top = layers[layers.length - 1];
  if (!top) return false;
  top.close();
  return true;
}
export function anyLayerOpen(): boolean {
  return layers.length > 0;
}

// Puts an overlay on the stack while `open`. With `ref`, focus moves into it when it opens (unless something
// inside already took it), stays inside it, and goes back where it was when it closes.
export function useLayer(open: boolean, onClose: () => void, ref?: RefObject<HTMLElement | null>) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    const layer: Layer = { close: () => closeRef.current(), el: ref ? () => ref.current : null };
    layers.push(layer);
    if (layers.length === 1) window.addEventListener("keydown", onLayerKey, true);
    const root = ref?.current ?? null;
    const before = ref ? (document.activeElement as HTMLElement | null) : null;
    const frame = root
      ? requestAnimationFrame(() => {
          if (!root.contains(document.activeElement)) root.focus({ preventScroll: true });
        })
      : 0;
    return () => {
      cancelAnimationFrame(frame);
      const at = layers.indexOf(layer);
      if (at >= 0) layers.splice(at, 1);
      if (layers.length === 0) window.removeEventListener("keydown", onLayerKey, true);
      if (!root) return;
      // Focus goes back to what opened it, unless what was chosen moved it somewhere on purpose.
      const now = document.activeElement;
      const unclaimed = !now || now === document.body || root.contains(now);
      if (unclaimed) giveFocusBack(before);
    };
  }, [open, ref]);
}

// Gives focus back to what had it before something opened over it (a menu, a card, a sheet). On a touch screen a text field
// is left alone: focus there brings the keyboard up over what was just done, as closing a calendar on an iPad did.
function giveFocusBack(el: HTMLElement | null) {
  if (!el || el === document.body || !document.contains(el)) return;
  const typing = el instanceof HTMLTextAreaElement || el.isContentEditable || (el instanceof HTMLInputElement && !/^(button|checkbox|radio|range|color|file|submit|reset|image)$/i.test(el.type));
  if (typing && matchMedia("(pointer: coarse)").matches) return;
  el.focus({ preventScroll: true });
}

// Matches Tailwind's md breakpoint. Server render assumes mobile; the client corrects after hydration.
export function useIsDesktop() {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(min-width: 768px)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => matchesAtWidth("(min-width: 768px)", width),
  );
}

// `guess`: what the server goes by, which knows only the window's width.
function useMedia(query: string, guess = query) {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => matchesAtWidth(guess, width),
  );
}

// Wide enough for the chat list beside the open chat (and the settings list beside a section): the `split` variant in
// globals.css, which is SPLIT_QUERY. Narrower windows show one of them at a time, as a phone does.
// The address, as it last was inside `area`. A screen kept mounted (hidden) under the other tabs reads this rather than the
// live address, so moving about elsewhere doesn't draw it again each time: on a phone those redraws, of screens nobody can
// see, were felt as stutter on every move.
export function useAreaPathname(area: RegExp): string {
  const address = usePathname();
  const [kept, setKept] = useState(address);
  const here = area.test(address);
  if (here && kept !== address) setKept(address);
  return here ? address : kept;
}

// Whether the window is at least this wide.
export function useMinWidth(px: number) {
  return useMedia(`(min-width: ${px}px)`);
}

export function useIsSplit() {
  return useMedia(SPLIT_QUERY);
}

// A mouse or a trackpad: something that hovers and points finely, not a finger. Before the page runs it can't be asked,
// so a window wide enough to split is taken for a computer's.
export function useFinePointer() {
  return useMedia("(hover: hover) and (pointer: fine)", SPLIT_QUERY);
}

// A screen worked with a finger: a phone, or a tablet such as an iPad. The server, which knows only the width, takes a narrow
// window for a phone's and a wide one for a computer's; the client corrects after hydration. The `touch` variant in
// globals.css is the same query.
export const TOUCH_QUERY = "(pointer: coarse)";
export function useTouchScreen() {
  const { width } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(TOUCH_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(TOUCH_QUERY).matches,
    () => !matchesAtWidth("(min-width: 768px)", width),
  );
}

// A computer: wide, and worked with a mouse or a trackpad. A tablet is as wide as a computer, so it gets a computer's panes
// side by side (useIsDesktop), but everything a finger does there is done as on a phone: a message is touched and held for
// its menu, a chat is swiped for its actions, a PIN has its keypad, a bump shares your card, and nothing speaks of a mouse,
// a desktop or a computer. The `pc` variant in globals.css is the same.
export function useIsComputer() {
  const wide = useIsDesktop();
  const touch = useTouchScreen();
  return wide && !touch;
}

// One screen sliding over another, as on a phone: the new screen comes in from the end of the line (from the
// start when going back), quick, on the app's curve. Skipped when motion is reduced. Started before paint, so
// the first frame drawn is already the start of the slide.
export function slideIn(el: HTMLElement | null, direction: "forward" | "back" | "fade", rtl: boolean) {
  if (!el) return;
  const s = rtl ? -1 : 1;
  const from =
    direction === "forward"
      ? { transform: `translateX(${s * 40}px)`, opacity: 0.35 }
      : direction === "back"
        ? { transform: `translateX(${s * -36}px)`, opacity: 0.5 }
        : { transform: "translateY(6px)", opacity: 0.4 };
  el.animate([from, { transform: "none", opacity: 1 }], { duration: direction === "fade" ? DUR.base * 1000 : DUR.slow * 1000, easing: EASE_CSS });
}

// The operating system's reduced-motion setting, live. False on the server.
export function usePrefersReducedMotion() {
  const { reduceMotion } = useServerHint();
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => reduceMotion,
  );
}

// The key that goes with K, N and the other shortcuts: ⌘ on a Mac, iPhone or iPad, Ctrl everywhere else.
export function useModKey() {
  const { t } = useI18n();
  const { apple: appleOnServer } = useServerHint();
  const apple = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => appleOnServer,
  );
  return apple ? "⌘" : t("chats.keys.ctrl");
}

// False on the server and during hydration, true once mounted in the browser. For portals.
export function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}


// A person's or group's picture. With a photo it shows the photo; without one, or while it can't be
// loaded, the initials on the person's colour.
// A moving profile photo: its short clip loops, silent, while it is on screen, and rests on its first frame for people who
// asked for less motion. Off screen it pauses, so a long list of them costs little.
const noSubscribe = () => () => {};
function MotionPhoto({ src, onError, size }: { src: string; onError: () => void; size: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  // Its still from an earlier visit (motion-poster.ts), drawn under the clip before the first paint (read after hydration,
  // which the server's page has no still for), and the clip fades in over it.
  const poster = useSyncExternalStore(
    noSubscribe,
    () => posterFor(src),
    () => null,
  );
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    // A still is taken once, the first time the clip plays here; the code that takes it loads then.
    const keep = () => {
      if (!posterFor(src)) void import("./motion-poster-keep").then((m) => m.keepPoster(src, video, size));
    };
    if (video.readyState >= 2) keep();
    else video.addEventListener("loadeddata", keep, { once: true });
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return () => video.removeEventListener("loadeddata", keep);
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "48px" },
    );
    watch.observe(video);
    return () => {
      watch.disconnect();
      video.removeEventListener("loadeddata", keep);
    };
  }, [src, size]);
  return (
    <>
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" aria-hidden draggable={false} className="absolute inset-0 z-[19] size-full object-cover" />
      )}
      <video
        ref={(v) => {
          ref.current = v;
          return revealWhenLoaded(v);
        }}
        src={src}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
        tabIndex={-1}
        draggable={false}
        onError={onError}
        className="absolute inset-0 z-20 size-full object-cover"
      />
    </>
  );
}

// A photo still on its way fades in when it arrives, rather than popping in; one the browser already has (a list drawn
// again, a reopen) is simply there, with nothing to wait for. For a ref callback; returns the cleanup.
export function revealWhenLoaded(el: HTMLImageElement | HTMLVideoElement | null): (() => void) | undefined {
  if (!el) return;
  const ready = el instanceof HTMLImageElement ? el.complete && el.naturalWidth > 0 : el.readyState >= 2;
  if (ready) return;
  el.style.opacity = "0";
  const show = () => {
    el.style.opacity = "";
    if (!motionReduced()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: EASE_CSS });
  };
  const type = el instanceof HTMLImageElement ? "load" : "loadeddata";
  el.addEventListener(type, show, { once: true });
  return () => el.removeEventListener(type, show);
}

export function Avatar({
  name,
  hue,
  size = 44,
  glyph,
  photo,
  className,
  lead = false,
  online,
  mode,
  away = false,
}: {
  name: string;
  hue: number;
  size?: number;
  // Their status, as a dot at the picture's corner: green while they are here, yellow for Focus, orange for Do Not Disturb.
  // `away`: someone who isn't here gets a grey one (a chat's own header), where a list leaves them without.
  online?: boolean;
  mode?: PresenceMode;
  away?: boolean;
  glyph?: string;
  photo?: string;
  className?: string;
  // The picture that leads a row in a card of rows: the rule between two such rows starts where their names start (globals.css).
  lead?: boolean;
}) {
  // A photo that fails before the service worker serves the page (the first visit, while it installs; it opens sealed
  // photos) is tried again once it does, and until then holds its quiet circle rather than show the initials.
  const served = useWorkerServes();
  const attempt = photo ? (served ? `${photo}#served` : photo) : null;
  const [failed, setFailed] = useState<string | null>(null);
  const shown = !glyph && !!photo && failed !== attempt ? photo : null;
  const waiting = !glyph && !!photo && !shown && !served;
  return (
    // Round itself, so a ring or shadow given to the picture (a stack of faces, a border) follows the circle, not a square.
    <div className={cn("relative shrink-0 rounded-full", className)} style={{ width: size, height: size }} data-avatar={shown ? "photo" : waiting ? "waiting" : "initials"} data-row-avatar={lead ? "" : undefined}>
      <div
        className="relative isolate flex h-full w-full items-center justify-center overflow-hidden rounded-full font-semibold text-white select-none"
        // With a photo, a quiet circle holds its place until it arrives (it fades in over it), not the initials on a colour
        // that the photo would then replace. Only a photo that can't be shown falls back to them.
        style={{ background: shown || waiting ? "var(--avatar-wait)" : hueGradient(hue), fontSize: Math.round(size * 0.36) }}
      >
        {/* The initials are a picture of the name, which the control around it already says. */}
        {!shown && !waiting && <span aria-hidden className="relative z-10 drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]">{glyph ?? initials(name)}</span>}
        {/* Asked for at an address of its own until the service worker serves the page: a player keeps what a first try was
            given (the sealed bytes, before the worker could open them) for its address, and would show it again, and so would
            the viewer opened later on the photo's own address. */}
        {shown && isMotionPath(shown) && <MotionPhoto src={served ? shown : `${shown}&first=1`} size={size} onError={() => setFailed(attempt)} />}
        {shown && !isMotionPath(shown) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded} src={shown} alt="" draggable={false} decoding="async" onError={() => setFailed(attempt)} className="absolute inset-0 z-20 size-full object-cover" />
        )}
        {/* The initials' circle catches a little light. A photo stands as it is: no light over it and no line round it. */}
        {!shown && <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2 bg-gradient-to-b from-white/35 to-transparent" />}
      </div>
      {(online || mode || away) && (
        <span key={mode ?? (online ? "on" : "off")} aria-hidden data-presence={mode ?? (online ? "online" : "offline")} className="presence-dot" style={{ width: Math.max(11, Math.round(size * 0.29)), height: Math.max(11, Math.round(size * 0.29)) }}>
          {mode && size >= 36 && <ModeGlyph mode={mode} size={Math.max(9, Math.round(size * 0.18))} />}
        </span>
      )}
    </div>
  );
}

// A status's mark: a speech bubble for available, a target for Focus, a crossed-out bell for Do Not Disturb.
export function ModeGlyph({ mode, size }: { mode: "" | PresenceMode; size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {mode === "focus" ? (
        <>
          <circle cx="12" cy="12" r="9.2" />
          <circle cx="12" cy="12" r="4.9" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      ) : mode === "dnd" ? (
        <>
          <path fill="currentColor" stroke="none" d="M12 2.6a6.4 6.4 0 0 0-6.4 6.4c0 4.6-1.5 6.3-2.6 7.6-.6.7-.1 1.8.8 1.8h16.4c.9 0 1.4-1.1.8-1.8-1.1-1.3-2.6-3-2.6-7.6A6.4 6.4 0 0 0 12 2.6ZM9.6 20.2a2.5 2.5 0 0 0 4.8 0Z" />
          <path d="M3.4 3.2 20.6 20.8" stroke="var(--mode-ground, #f0700f)" strokeWidth="5" />
          <path d="M3.4 3.2 20.6 20.8" />
        </>
      ) : (
        <path fill="currentColor" stroke="none" d="M12 3.4c-5.2 0-9.3 3.4-9.3 7.7 0 2.5 1.4 4.7 3.6 6.1l-.7 2.9c-.1.5.4.9.8.7l3.6-1.8c.6.1 1.3.2 2 .2 5.2 0 9.3-3.5 9.3-7.9S17.2 3.4 12 3.4Z" />
      )}
    </svg>
  );
}

// The Parley mark lives in logo.tsx, so the marketing pages can use it without this module's app code.
export { Logo } from "./logo";

// A small spinner for buttons that are waiting on the server.
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className={cn("animate-spin", className)}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Waiting on something to load: a quiet spinner, with its words for screen readers. It fades in after a beat,
// so a quick load shows nothing at all instead of a flash. `label` replaces "Loading…" when there's a better word.
export function Loading({ label, className, size = 22 }: { label?: string; className?: string; size?: number }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-live="polite" className={cn("flex items-center justify-center gap-2.5 py-8 text-[13.5px] text-muted-foreground", className)}>
      <motion.span className="flex items-center gap-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ...fade, delay: 0.3 }}>
        <Spinner size={size} />
        {label && <span>{label}</span>}
      </motion.span>
      {!label && <span className="sr-only">{t("common.loading")}</span>}
    </div>
  );
}

// What is still loading, drawn as the shape it will take (Parley's one loading look: no spinners for content). Rows of a
// list, people's cards, a chat's bubbles, a page of words, a picture or code, figures, or a whole screen. It shows after a
// beat (a quick load shows nothing), breathes gently as one (a single layer's opacity, so it costs the page nothing), and
// what loads takes its place in one go. `label`: said to screen readers, and shown under a code or picture being made.
type SkeletonKind = "rows" | "cards" | "bubbles" | "lines" | "block" | "qr" | "stats" | "page";
const SK = "skeleton-bar rounded-full bg-foreground/[0.075]";
// Widths that read as real words, not a ruler: each row a little different.
const SK_W = [62, 44, 71, 53, 66, 38, 58, 47];
export function Skeleton({ kind = "rows", count, label, className }: { kind?: SkeletonKind; count?: number; label?: string; className?: string }) {
  const { t } = useI18n();
  const n = count ?? { rows: 6, cards: 3, bubbles: 7, lines: 9, block: 1, qr: 1, stats: 4, page: 5 }[kind];
  const list = Array.from({ length: n }, (_, i) => i);
  let body: ReactNode;
  if (kind === "rows")
    body = (
      <div className="flex flex-col">
        {list.map((i) => (
          <div key={i} className="flex items-center gap-3.5 px-4 py-2.5">
            <span className="skeleton-bar size-11 shrink-0 rounded-full glass-tile" />
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <span className={cn(SK, "h-3")} style={{ width: `${SK_W[i % 8]}%` }} />
              <span className={cn(SK, "h-2.5 opacity-70")} style={{ width: `${SK_W[(i + 3) % 8] + 14}%` }} />
            </span>
          </div>
        ))}
      </div>
    );
  else if (kind === "cards")
    body = (
      <div className="flex flex-col gap-3 px-4">
        {list.map((i) => (
          <div key={i} className="rounded-[24px] glass-tile p-4">
            <div className="flex items-center gap-3">
              <span className="skeleton-bar size-12 shrink-0 rounded-full glass-tile" />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className={cn(SK, "h-3")} style={{ width: `${SK_W[i % 8]}%` }} />
                <span className={cn(SK, "h-2.5 opacity-70")} style={{ width: `${SK_W[(i + 2) % 8]}%` }} />
              </span>
            </div>
            <span className="mt-4 block h-24 rounded-[16px] glass-tile" />
          </div>
        ))}
      </div>
    );
  else if (kind === "bubbles")
    body = (
      <div className="flex flex-col gap-2.5 px-3 py-4">
        {list.map((i) => (
          <span key={i} className={cn("block h-9 rounded-[18px] glass-tile", i % 3 === 1 ? "self-end" : "self-start")} style={{ width: `${SK_W[(i * 3) % 8] + 6}%` }} />
        ))}
      </div>
    );
  else if (kind === "lines")
    body = (
      <div className="flex flex-col gap-3 px-5 py-6">
        {list.map((i) => (
          <span key={i} className={cn(SK, "h-3")} style={{ width: i % 4 === 3 ? `${SK_W[i % 8]}%` : `${92 - (i % 3) * 4}%` }} />
        ))}
      </div>
    );
  else if (kind === "stats")
    body = (
      <div className="grid grid-cols-2 gap-3 px-4">
        {list.map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-[20px] glass-tile p-4">
            <span className={cn(SK, "h-2.5")} style={{ width: `${SK_W[i % 8]}%` }} />
            <span className={cn(SK, "h-6 w-1/2")} />
          </div>
        ))}
      </div>
    );
  else if (kind === "page")
    body = (
      <div className="flex w-full max-w-[560px] flex-col gap-6 px-5 pt-6">
        <span className={cn(SK, "h-7 w-2/5")} />
        <div className="flex flex-col gap-1 rounded-[24px] glass-tile py-2">
          {list.map((i) => (
            <div key={i} className="flex items-center gap-3.5 px-4 py-2.5">
              <span className="skeleton-bar size-9 shrink-0 rounded-full glass-tile" />
              <span className={cn(SK, "h-3")} style={{ width: `${SK_W[i % 8]}%` }} />
            </div>
          ))}
        </div>
      </div>
    );
  else
    body = (
      <div className="flex size-full flex-col items-center justify-center gap-4">
        <span className={cn("block rounded-[24px] glass-tile", kind === "qr" ? "aspect-square w-[min(240px,70%)]" : "size-full min-h-24")} />
        {label && kind === "qr" && <span className="text-[13.5px] text-muted-foreground">{label}</span>}
      </div>
    );
  return (
    <div role="status" aria-live="polite" aria-busy="true" data-skeleton={kind} className={cn("skeleton w-full", kind === "page" && "grid h-full justify-items-center", className)}>
      {body}
      <span className="sr-only">{label ?? t("common.loading")}</span>
    </div>
  );
}

// The view once mark: a "1" in a circle. Once opened, its ring is dashed and the "1" is a tick.
export function ViewOnceIcon({ size = 20, opened = false, className, strokeWidth = 1.8 }: { size?: number; opened?: boolean; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="12" cy="12" r="9" strokeDasharray={opened ? "2.6 3.05" : undefined} />
      <path d={opened ? "m8.6 12.3 2.4 2.4 4.5-5" : "M10.2 9.4 12.7 7.6v8.8"} />
    </svg>
  );
}

// The HD mark of the photo editor, the photo tray and the video send screen: the letters in a rounded frame, as the toggle
// for sending photos and videos in HD quality.
export function HdIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
      <path d="M7 9.25v5.5M7 12h3.6M10.6 9.25v5.5M13.6 9.25v5.5h1.3a2.75 2.75 0 0 0 0-5.5Z" />
    </svg>
  );
}

// "Forwarded many times": the forward arrow with a second head in front of it, drawn in the same line as lucide's own
// Forward, so the two labels read as one family (lib/forwarding.ts).
export function ForwardedManyIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="m10.5 17 5-5-5-5" />
      <path d="m16 17 5-5-5-5" />
      <path d="M3 18v-2a4 4 0 0 1 4-4h8.5" />
    </svg>
  );
}

// The video message mark: a small solid camera inside a ring, as the round clip it stands for. It takes the same props as
// a lucide icon, so it can sit wherever one does (the chat list, quotes, the composer).
export function VideoNoteIcon({ size = 20, className, strokeWidth = 1.8 }: { size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <circle cx="12" cy="12" r="9.25" />
      <rect x="7" y="9.1" width="6.9" height="5.8" rx="1.5" fill="currentColor" stroke="none" />
      <path d="M14.6 11.15 17 9.75v4.5l-2.4-1.4Z" fill="currentColor" strokeWidth={1} />
    </svg>
  );
}

// A text field drawn as an outline, its name inside it until it is used, then up on the outline itself, which opens round
// the name (globals.css, .notched); emptied and left, the name glides back in. Every labelled field in Parley is one of
// these. `size="lg"` is the create-account questions. `multiline` makes it a box of several lines. `trailing` sits at the
// end inside the outline (a password's eye). Nothing takes the cursor until the field is pressed.
type FloatFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  inputClassName?: string;
  size?: "md" | "lg";
  invalid?: boolean;
  trailing?: ReactNode;
  // Keeps the name up even while it's empty (a field that shows something of its own, a date's blank parts).
  lifted?: boolean;
  multiline?: boolean;
  rows?: number;
  inputRef?: Ref<HTMLInputElement & HTMLTextAreaElement>;
} & Omit<ComponentProps<"input">, "id" | "value" | "onChange" | "className" | "size" | "ref">;

export function FloatField({ id, label, value, onChange, className, inputClassName, size = "md", invalid, trailing, lifted, multiline, rows = 3, inputRef, disabled, ...rest }: FloatFieldProps) {
  const field = cn(
    "w-full min-w-0 bg-transparent text-foreground outline-none disabled:cursor-not-allowed",
    size === "lg" ? "px-4 text-[20px] font-medium tracking-[-0.01em]" : "px-4 text-[16px]",
    inputClassName,
  );
  return (
    <div
      className={cn("notched flex items-center", multiline ? "items-stretch" : size === "lg" ? "h-16" : "h-14", className)}
      data-size={size === "lg" ? "lg" : undefined}
      // Up on the line while it's refused too, empty or not: a press elsewhere (Sign in) doesn't drop the name back into the
      // field only for it to rise again as the field is given the cursor back.
      data-filled={value || lifted || invalid ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-multiline={multiline ? "" : undefined}
    >
      {multiline ? (
        <textarea
          id={id}
          ref={inputRef}
          value={value}
          rows={rows}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(field, "resize-none py-3.5 leading-relaxed")}
          {...(rest as ComponentProps<"textarea">)}
        />
      ) : (
        <input
          id={id}
          ref={inputRef}
          value={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(field, "h-full")}
          {...rest}
          onAnimationStart={(e) => {
            // Filled in by the browser (a saved username, a name): what it put in is taken as if typed, so the form has it.
            // A password filled as the page opens isn't shown to the page until the page is pressed; its name still goes up
            // (globals.css), and sending reads the field itself.
            const el = e.currentTarget;
            if (e.animationName === "notched-autofill" && el.value && el.value !== value) onChange(el.value);
            rest.onAnimationStart?.(e);
          }}
        />
      )}
      {trailing}
      <fieldset aria-hidden>
        <legend>
          <span>{label}</span>
        </legend>
      </fieldset>
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

// The older name for the same field.
export function NotchedField(props: FloatFieldProps) {
  return <FloatField {...props} />;
}

// A short label in a fixed slot (a tab, a rail item, a round action's name) that shrinks to fit rather than losing its end,
// as a phone's own tab bar does with a long word ("Einstellungen"). It never goes below `min` of its size; past that it
// ends in an ellipsis. Measured again when its slot changes size and once the fonts have loaded.
// Runs `then` once the page's fonts have loaded, if they haven't yet. Asked for once per page, not by every label: reading
// document.fonts.ready brings the page's styles up to date, a cost each label paid again on every return to a list.
let fontsLoaded = false;
let fontWaiters: Set<() => void> | null = null;
function afterFonts(then: () => void): () => void {
  if (fontsLoaded || typeof document === "undefined" || !document.fonts) return () => {};
  if (!fontWaiters) {
    fontWaiters = new Set();
    void document.fonts.ready.then(() => {
      fontsLoaded = true;
      const all = fontWaiters;
      fontWaiters = null;
      all?.forEach((f) => f());
    });
  }
  fontWaiters.add(then);
  return () => fontWaiters?.delete(then);
}

export function FitText({ children, className, min = 0.78, dir }: { children: ReactNode; className?: string; min?: number; dir?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Measured only where the page has just been laid out anyway (a ResizeObserver's first call comes before the first
    // paint), never by clearing the size and reading it back: with a label in every tab, that forced the whole page to be
    // laid out again for each one, on every return to the list. The width the label needs at its own size is worked out
    // from the width it takes at the current one.
    el.style.fontSize = "";
    let base = 0;
    const fit = () => {
      const box = el.clientWidth;
      if (!box) return;
      if (!base) base = parseFloat(getComputedStyle(el).fontSize);
      const now = el.style.fontSize ? parseFloat(el.style.fontSize) : base;
      const need = (el.scrollWidth * base) / now;
      const size = need <= box + 0.5 ? "" : `${Math.max(base * min, (base * box) / need - 0.05).toFixed(2)}px`;
      if (el.style.fontSize !== size) el.style.fontSize = size;
    };
    const ro = new ResizeObserver(fit);
    if (el.parentElement) ro.observe(el.parentElement);
    const unfont = afterFonts(fit);
    return () => {
      ro.disconnect();
      unfont();
    };
  }, [children, min]);
  return (
    <span ref={ref} dir={dir} className={cn("truncate block max-w-full", className)}>
      {children}
    </span>
  );
}

// A count on a badge (unread messages): it pops in when it first shows, with a little overshoot, rolls up to the new
// number when it changes, and shrinks away once there is nothing to count. Drawn as it is when its screen first shows.
const BADGE_POP = { type: "spring", stiffness: 620, damping: 22, mass: 0.7 } as const;
export function PopBadge({ show, value, label, quiet, className, children, ...data }: { show: boolean; value: number; label?: string; quiet?: boolean; className?: string; children: ReactNode } & Record<`data-${string}`, string | undefined>) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.span
          key="badge"
          {...data}
          aria-label={label}
          aria-hidden={quiet || undefined}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0, transition: fadeFast }}
          transition={BADGE_POP}
          className={cn("relative overflow-hidden", className)}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={value} initial={{ transform: "translateY(80%)", opacity: 0 }} animate={{ transform: "translateY(0px)", opacity: 1, transitionEnd: { transform: "none" } }} exit={{ transform: "translateY(-80%)", opacity: 0 }} transition={{ duration: 0.24, ease: EASE }} className="block">
              {children}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function Ticks({ ticks, className }: { ticks: Ticks; className?: string }) {
  const { t } = useI18n();
  if (ticks === "sending") return <Clock className={cn("size-3.5", className)} aria-label={t("thread.info.sending")} />;
  if (ticks === "sent") return <Check className={cn("size-3.5", className)} aria-label={t("thread.info.sent")} />;
  return (
    <CheckCheck
      className={cn("size-3.5", ticks === "read" && "text-(--read)", className)}
      aria-label={ticks === "read" ? t("thread.info.read") : t("thread.info.delivered")}
    />
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  icon: LucideIcon;
  // bar: the round button of a title bar (…, +, a call key): a soft filled circle with no outline, the same on every page.
  tone?: "glass" | "ghost" | "metal" | "bar";
  size?: "sm" | "md" | "lg";
  iconSize?: number;
  // Flip the icon in right-to-left languages: back arrows, chevrons, send. Not for icons that mean the same
  // either way round (close, search, a phone).
  mirror?: boolean;
  // A label that shows beside the button after a moment's hover or on keyboard focus (tooltip.tsx), in place of the
  // browser's own title. Without it the button has no tooltip.
  tip?: TipSide;
};

// One weight and one optical size for a key's symbol: a chevron, a cross, a plus and three dots fill less of their box than a
// camera does, so they are drawn larger in it.
const KEY_WIDE = new Set<unknown>([X, Plus, MoreHorizontal, Ellipsis]);
export const BackChevron = forwardRef<SVGSVGElement, LucideProps>(function BackChevron(props, ref) {
  return <ChevronLeft ref={ref} {...props} size={Number(props.size ?? 21) + 6} strokeWidth={2} />;
}) as LucideIcon;

/** The size of every round key, in px: back, more, new, camera, close, on every page, sheet and chat. */
export const KEY = 44;

// The one round key. `tone` picks its face: glass wherever it stands (glass and bar are the same key), metal for the ink one,
// ghost for a symbol inside something that is glass already. `sm` is a small key inside a card or a row; every other size is
// the one size. `iconSize` is kept for its callers and no longer changes a full key.
export function IconButton({ label, icon: Icon, tone = "glass", size = "md", iconSize, mirror = false, tip, className, ...rest }: IconButtonProps) {
  const small = size === "sm";
  const ghost = tone === "ghost";
  const px = small || ghost ? (iconSize ?? (small ? 17 : 20)) : KEY_WIDE.has(Icon) ? 23 : 21;
  const bubble = useTooltip(tip ? label : undefined, tip);
  return (
    <>
    <button
      type="button"
      aria-label={label}
      title={tip ? undefined : label}
      className={cn(
        "hit-area relative inline-flex shrink-0 items-center justify-center rounded-full transition-[background-color,color] duration-base disabled:pointer-events-none disabled:opacity-40",
        small ? "size-8" : ghost ? "size-10" : "size-11",
        (tone === "glass" || tone === "bar") && "bar-button",
        ghost && "text-foreground hover:bg-foreground/[0.07] active:scale-[0.92]",
        tone === "metal" && "metal metal-hover",
        className,
      )}
      {...withTip(rest, bubble.props)}
    >
      <Icon size={px} strokeWidth={small || ghost ? 1.8 : 2} className={mirror ? "rtl:-scale-x-100" : undefined} />
    </button>
    {bubble.node}
    </>
  );
}

// The close of a sheet, a dialog or a panel. `round`: the one key, on its own glass; otherwise the X alone, 32 high so it
// centres on a title's first line.
export function CloseX({ label, onClick, className, icon: Icon = X, round = false }: { label: string; onClick: () => void; className?: string; icon?: LucideIcon; round?: boolean }) {
  if (round) return <IconButton label={label} icon={Icon} onClick={onClick} className={className} />;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn("hit-area relative inline-flex size-8 shrink-0 items-center justify-center text-foreground/55 transition-[color,scale] duration-base hover:text-foreground active:scale-[0.92]", className)}
    >
      <Icon size={22} strokeWidth={1.9} />
    </button>
  );
}

// A sheet's title as its header shows it: in the middle, on a pill of its own, the way a button has its own background, with
// nothing drawn across the top of the sheet behind it.
// The room a titled sheet's floating title and close take at its top: 12 above, 44 for the keys, 10 under them. Content that
// stays put as the sheet scrolls (a search field) sits below it: top-[var(--sheet-head)].
export const SHEET_HEAD = 66;
/** The name a scrolled page or drawer keeps at the middle of its top: words alone. */
export const SMALL_TITLE = "max-w-full truncate px-2 py-1.5 text-center text-[17px] leading-[24px] font-semibold tracking-[-0.018em]";
export const SHEET_TITLE_PILL = "max-w-full truncate px-4 py-1.5 text-center text-[15.5px] leading-[24px] font-semibold tracking-[-0.01em]";

// A title that turns from big into small and back (a tab's name, a step-in page's, a sheet's), as one piece of type: the big
// name glides and shrinks onto where the small one sits while the small one grows out of where the big one was, the two
// crossing over midway, so the eye sees one name travel and settle rather than one vanish and another appear. Which of the
// two shows at rest is set here too: data-morph="big" fades out with data-morph-off, data-morph="small" shows with
// data-morph-on (globals.css). `big` and `small` must both be laid out (hidden only by opacity).
// The words' own box, whatever the box they are set in.
function nameBox(el: HTMLElement): DOMRect | null {
  const range = document.createRange();
  range.selectNodeContents(el);
  const words = range.getBoundingClientRect();
  const own = el.getBoundingClientRect();
  if (!words.width || !own.width) return null;
  const left = Math.max(words.left, own.left);
  return new DOMRect(left, words.top, Math.min(words.right, own.right) - left, words.height);
}
// It goes over a strip of clear frosted glass across the page's top
// (globals.css, [data-veiled]), so what scrolls by under it never mixes with the name.
export function morphTitle(big: HTMLElement, small: HTMLElement, toSmall: boolean, animate = true) {
  const was = small.hasAttribute("data-morph-on");
  big.toggleAttribute("data-morph-off", toSmall);
  small.toggleAttribute("data-morph-on", toSmall);
  const head = small.closest("header, .sub-header, [data-title-head]");
  if (head && !head.hasAttribute("data-veil")) {
    head.setAttribute("data-veil", "");
    // Its strip is there, unseen, a frame before it first comes in, so it fades in the first time too.
    if (toSmall && animate) void getComputedStyle(head, "::before").opacity;
  }
  head?.toggleAttribute("data-veiled", toSmall);
  if (!animate || was === toSmall || motionReduced()) return;
  for (const el of [big, small]) for (const a of el.getAnimations()) if (a.id === "morph") a.cancel();
  // One name the whole way: the one that ends up showing sets out from where the other stands, at its size, and goes to its own
  // place. Turned back half way, it goes from where it is.
  const b = nameBox(big);
  const a = nameBox(small);
  if (!b || !a) return;
  const ratio = Math.min(1, a.width / b.width) || 1;
  const near = { x: (a.x + a.width / 2 - (b.x + b.width / 2)) * 1, y: a.y + a.height / 2 - (b.y + b.height / 2) };
  const spot = (el: HTMLElement, box: DOMRect) => {
    const own = el.getBoundingClientRect();
    return `${(box.x + box.width / 2 - own.x).toFixed(1)}px ${(box.y + box.height / 2 - own.y).toFixed(1)}px`;
  };
  const ease = springCss(0.42, 0);
  const opts: KeyframeAnimationOptions = { duration: ease.duration, easing: ease.easing, id: "morph" };
  const [stay, go] = toSmall ? [small, big] : [big, small];
  go.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, id: "morph" });
  stay.style.transformOrigin = spot(stay, toSmall ? a : b);
  stay.animate(
    toSmall ? [{ opacity: 1, transform: `translate(${-near.x}px, ${-near.y}px) scale(${1 / ratio})` }, { opacity: 1, transform: "none" }] : [{ opacity: 1, transform: `translate(${near.x}px, ${near.y}px) scale(${ratio})` }, { opacity: 1, transform: "none" }],
    opts,
  );
}

export function Button({
  variant = "metal",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  // "danger" is red words on the surface; "destructive" is the red-on-tint button that confirms a deletion (flat, as Apple draws it).
  variant?: "metal" | "glass" | "ghost" | "danger" | "destructive";
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      // A red button confirms something that can't be taken back, and is felt as such (lib/haptics.ts). A caller can name
      // another kind with its own data-haptic.
      data-haptic={variant === "danger" || variant === "destructive" ? "warning" : undefined}
      className={cn(
        "hit-area relative inline-flex items-center justify-center gap-2 rounded-full font-medium select-none transition-[transform,filter,background-color,opacity] duration-base active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40",
        size === "md" ? "h-11 px-5 text-[15px]" : "h-9 px-4 text-sm",
        variant === "metal" && "metal-sheen metal-hover",
        variant === "glass" && "glass hover:bg-foreground/[0.065]",
        variant === "ghost" && "text-foreground hover:bg-foreground/[0.06]",
        variant === "danger" && "text-(--danger) hover:bg-(--danger)/10",
        variant === "destructive" && "danger-metal",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// A press that does something with a result to show (copy a code, download a key). Its icon turns to a tick and its label
// changes for a moment (1.6 s), with a short pop on the icon, so the press is seen. `onRun` says whether it worked; a failed
// press shows nothing, and the caller says why.
export function ActionButton({
  icon: Icon,
  label,
  doneLabel,
  onRun,
  variant = "glass",
  size = "md",
  disabled,
  className,
}: {
  icon: LucideIcon;
  label: string;
  doneLabel: string;
  onRun: () => boolean | Promise<boolean>;
  variant?: "metal" | "glass" | "ghost";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 1600);
    return () => window.clearTimeout(id);
  }, [done]);
  return (
    <Button variant={variant} size={size} disabled={disabled} onClick={() => void Promise.resolve(onRun()).then((ok) => ok && setDone(true))} className={cn("done-fill min-w-[10.5rem]", className)} data-done={done ? "" : undefined}>
      {/* The mark blurs into its tick, the words turn letter by letter and the face fills green, all in one move. */}
      <span className="relative inline-flex items-center gap-2">
        <SwapMark on={done} from={<Icon size={16} strokeWidth={1.9} />} to={<Check size={16} strokeWidth={2.6} />} />
        <span aria-live="polite">
          <MorphText text={done ? doneLabel : label} />
        </span>
      </span>
    </Button>
  );
}

// Copies a text (a code, a recovery key) and says so on the button: see ActionButton. `onCopied` hears whether it worked.
export function CopyButton({ text, label, doneLabel, onCopied, ...rest }: Omit<ComponentProps<typeof ActionButton>, "icon" | "onRun" | "label" | "doneLabel"> & { text: string; label?: string; doneLabel?: string; onCopied?: (ok: boolean) => void }) {
  const { t } = useI18n();
  return (
    <ActionButton
      {...rest}
      icon={Copy}
      label={label ?? t("common.copy")}
      doneLabel={doneLabel ?? t("common.copied")}
      onRun={async () => {
        const ok = await copyToClipboard(text);
        onCopied?.(ok);
        return ok;
      }}
    />
  );
}

const THUMB = springCss(0.32, 0);
// A held thumb's swell: no bounce, so it never overshoots past the track's edge.
const SWELL = springCss(0.26, 0);
// Let go, everything lands together on one spring, as an iPhone settles what a finger lets go: the slide to the choice, the
// shrink back to the thumb and the glass clearing to black, from the same moment, with no overshoot past the end of the track.
const SETTLE = springCss(0.4, 0);

// The app's one switch (glass-controls.tsx); until its code is here, the same switch drawn still, which a tap works (glass-late.ts).
export function Switch({ checked, onChange, label, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { dir } = useI18n();
  // Kept live through a change of theme (Pure black, light and dark): the page's crossfade leaves the switch out of its
  // pictures and the one-frame hold on transitions passes it by, so its knob slides every time, whichever way the page goes.
  const vt = `switch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rtl = dir === "rtl";
  const style = { viewTransitionName: vt, viewTransitionClass: "seg-thumb" } as CSSProperties;
  const Glass = useGlassSwitch();
  const [focused, setFocused] = useState(false);
  useEffect(() => void loadGlass(), []);
  if (Glass) return <Glass checked={checked} onChange={onChange} label={label} disabled={disabled} rtl={rtl} autoFocus={focused} style={style} />;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-keep-motion
      style={style}
      onClick={() => !disabled && onChange(!checked)}
      onPointerDown={() => holdStill(true)}
      onPointerUp={() => holdStill(false)}
      onPointerCancel={() => holdStill(false)}
      onPointerLeave={() => holdStill(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={cn("press-quiet hit-area relative isolate h-7 w-[63px] shrink-0 touch-pan-y rounded-full select-none", disabled && "opacity-50")}
    >
      <span aria-hidden className={cn("absolute inset-0 rounded-full", checked ? "bg-(--metal-mid)" : "bg-(--glass-track)")} />
      <span aria-hidden className="glass-lens pointer-events-none absolute top-0 left-0 overflow-hidden rounded-full" style={{ width: 37, height: 24, transform: `translate(${checked !== rtl ? 24 : 2}px, 2px)` }}>
        <span className={cn("absolute inset-0 rounded-full bg-white", checked && "dark:bg-(--metal-text)")} />
      </span>
    </button>
  );
}

// The check on a picked choice. It pops in as the choice is picked and shrinks away when it is dropped, so the
// change is seen rather than snapping. Rendered inside the choice's own marker, so the marker keeps its size.
export function Tick({ on, size = 13, strokeWidth = 2.6, className }: { on: boolean; size?: number; strokeWidth?: number; className?: string }) {
  // Drawn in stroke by stroke and taken back the same way (globals.css `pick-tick`), as the tick in a round mark is.
  return (
    <span aria-hidden data-pick={on ? "on" : "off"} className={cn("pick-tick-only grid shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className="pick-tick block">
        <path d="M5.5 12.6l4.3 4.2L18.5 7.6" pathLength={1} />
      </svg>
    </span>
  );
}

// The tick in every round mark: drawn for the circle, so it sits in its true middle (lucide's check rides a little high and
// to one side of its box) at a size that reads in a 22px ring.
export function CheckGlyph({ size = 13, strokeWidth = 2.6 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="block">
      <path d="M5.5 12.6l4.3 4.2L18.5 7.6" />
    </svg>
  );
}

// The round mark of every pick in Parley (a choice, a chat or person picked from a list, a photo picked): an empty ring;
// picked, a disc fills it from its middle and the tick is drawn into it, stroke by stroke, a beat behind; dropped, the tick
// goes back the way it came and the disc shrinks away. All of it eases (CSS, globals.css `pick-mark`), so it never snaps
// on and off as a switch does. The disc is plain metal without the metal's edge lines, which at this size read as a stray
// line under the circle. `fill`: "metal", "ink" (the text's colour), "green" (a right answer), "close" (close friends), or
// any classes. `photo`: over a picture (a white ring on a little shade).
const PICK_FILLS: Record<string, string> = {
  metal: "pick-metal",
  ink: "bg-foreground text-background",
  green: "bg-[#22A06B] text-white",
  close: "bg-(--close) text-(--close-ink)",
};
export function PickMark({ on, size = 22, fill = "metal", photo = false, className }: { on: boolean; size?: number; fill?: string; photo?: boolean; className?: string }) {
  const tick = Math.round(size * 0.66);
  return (
    <span aria-hidden data-pick={on ? "on" : "off"} className={cn("pick-mark relative grid shrink-0 place-items-center rounded-full", photo && "pick-photo", className)} style={{ width: size, height: size }}>
      <span className="pick-ring absolute inset-0 rounded-full" />
      <span className={cn("pick-disc absolute inset-0 grid place-items-center rounded-full", PICK_FILLS[fill] ?? fill)}>
        <svg viewBox="0 0 24 24" width={tick} height={tick} fill="none" stroke="currentColor" strokeWidth={size >= 22 ? 2.7 : 2.9} strokeLinecap="round" strokeLinejoin="round" className="pick-tick block">
          <path d="M5.5 12.6l4.3 4.2L18.5 7.6" pathLength={1} />
        </svg>
      </span>
    </span>
  );
}

// A radio's round mark: an empty ring, filled with a tick for the one picked. A new pick fills in where it is, the old one
// clearing as it does, rather than the fill sliding across from one to the other. `fill` colours the disc (close friends has
// its own green). `group` is kept for the callers.
export function RadioMark({ on, group, fill = "metal", className }: { on: boolean; group: string; fill?: string; className?: string }) {
  void group;
  return <PickMark on={on} fill={fill} className={className} />;
}

// A list of choices inside a sheet: a flat card on the sheet's glass, so no shadow is cut by the sheet's edge.
export const SHEET_CARD = "overflow-hidden rounded-[20px] glass-tile";

// One choice of a few, each with a line saying what it does, and at its end the round mark every single choice in Parley
// has: an empty ring, filled with a tick for the one picked. Settings and Chat info both
// use it inside their sheets.
export function Choices<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; sub?: string }[]; onChange: (v: T) => void }) {
  const group = useId();
  return (
    <div role="radiogroup" aria-label={label} className="divide-y divide-foreground/[0.07]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.1] md:min-h-[56px] md:py-2.5"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] leading-snug font-medium">{o.label}</span>
              {o.sub && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{o.sub}</span>}
            </span>
            <RadioMark on={on} group={group} />
          </button>
        );
      })}
    </div>
  );
}

// The thumb of a row of choices (Segmented, the location sheet's modes): held, it lifts (Parley's lens: a touch bigger, a
// deeper shadow) and can be slid along to another choice, taken where it is let go, with a little give past the ends; a
// tap on another choice glides it there. It runs on the compositor (CSS transitions on springs), so it never stutters
// while the page redraws for the choice. Give the row `ref`, the handlers, and `select-none touch-pan-y`; the thumb gets
// `thumbStyle`; a choice is lit with `lit(i)`. `inset` is the row's padding (the thumb's distance from its edges).
// A mark on the page's root while a part of the screen is there (the tab bar, a call's bar), for the rules that change the page
// around it (globals.css). The root is asked directly, rather than the whole page being searched for the part with :has() on
// every change anywhere in it, which a phone paid for on each message, each keystroke and each frame of a list moving.
const rootMarks = new Map<string, number>();
export function useRootMark(name: string, on = true) {
  useLayoutEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    rootMarks.set(name, (rootMarks.get(name) ?? 0) + 1);
    root.setAttribute(name, "");
    return () => {
      const left = (rootMarks.get(name) ?? 1) - 1;
      rootMarks.set(name, left);
      if (left <= 0) root.removeAttribute(name);
    };
  }, [name, on]);
}

// A control's own glide (a thumb, a knob) starts once it has been on screen a moment: as its page opens (slid in over the last
// one, or shown again), whatever it shows is simply there in its place, never seen sliding or growing into it.
export function useSettledMotion(ms = 450): boolean {
  const [live, setLive] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLive(true), ms);
    return () => {
      window.clearTimeout(id);
      setLive(false);
    };
  }, [ms]);
  return live;
}

export function useThumbSlide({ count, at, onPick, inset = 4 }: { count: number; at: number; onPick: (i: number) => void; inset?: number }) {
  const { dir } = useI18n();
  const settled = useSettledMotion();
  const reduce = useReduceMotion() || !settled;
  const ref = useRef<HTMLDivElement>(null);
  const [grab, setGrab] = useState<{ x: number; dx: number; moved: boolean; seg: number; h: number } | null>(null);
  const sign = dir === "rtl" ? -1 : 1;
  // Held, it follows the finger along the track and stops dead at either end: it never runs past the first or the last
  // choice, however far the finger goes.
  const raw = grab?.moved ? grab.dx * sign : 0;
  const lo = grab ? -at * grab.seg : 0;
  const hi = grab ? (count - 1 - at) * grab.seg : 0;
  const slid = !grab?.moved ? 0 : Math.max(lo, Math.min(hi, raw));
  const over = grab?.moved ? Math.max(0, Math.min(count - 1, Math.round(at + slid / grab.seg))) : at;
  const lifted = grab !== null && !reduce;
  const handlers = {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (e.button !== 0 || !el) return;
      const r = el.getBoundingClientRect();
      const seg = (r.width - inset * 2) / count;
      const fromStart = dir === "rtl" ? r.right - inset - e.clientX : e.clientX - r.left - inset;
      if (Math.floor(fromStart / seg) !== at) return;
      el.setPointerCapture(e.pointerId);
      setGrab({ x: e.clientX, dx: 0, moved: false, seg, h: r.height - inset * 2 });
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!grab) return;
      const dx = e.clientX - grab.x;
      setGrab({ ...grab, dx, moved: grab.moved || Math.abs(dx) > 4 });
    },
    onPointerUp: () => {
      if (!grab) return;
      if (grab.moved && over !== at) onPick(over);
      setGrab(null);
    },
    onPointerCancel: () => setGrab(null),
  };
  // Held, the pill lifts into a lens 24 wider and 16 taller, so it reaches past the bar (motion/lens.ts of @moerat/liquid-glass,
  // MIT). Let go, it shrinks back to the pill's size as it lands, on a spring with no bounce.
  const grow = grab && lifted ? { x: (grab.seg + 24) / Math.max(1, grab.seg), y: (grab.h + 16) / Math.max(1, grab.h) } : null;
  const originX = "50%";
  const thumbStyle: CSSProperties = {
    width: `calc((100% - ${inset * 2}px) / ${count})`,
    insetInlineStart: inset,
    // The move is the `translate` property, which applies after the swell: as part of `transform` it was swollen too, and the
    // held thumb ran past the end of the track by as much as it had grown.
    translate: `calc(${sign * at * 100}% + ${sign * slid}px) 0`,
    transformOrigin: `${originX} 50%`,
    scale: grow ? `${grow.x} ${grow.y}` : "1",
    transition: reduce
      ? "none"
      : grab?.moved
        ? `scale ${SWELL.duration}ms ${SWELL.easing}`
        : grab
          ? `translate ${THUMB.duration}ms ${THUMB.easing}, scale ${SWELL.duration}ms ${SWELL.easing}`
          : `translate ${SETTLE.duration}ms ${SETTLE.easing}, scale ${SETTLE.duration}ms ${SETTLE.easing}`,
  };
  return { ref, handlers, thumbStyle, held: lifted, lit: (i: number) => (grab?.moved ? i === over : i === at) };
}

// The chosen one's pill in a row of choices (useThumbSlide): a soft breath of ink in the bar's glass, its words dark on it. Held,
// it lifts into a lens a little past the bar's edges, clear over what it passes; let go, it sinks back into the pill.
export function SlideThumb({ style, held, className }: { style: CSSProperties; held: boolean; className?: string }) {
  return (
    <span aria-hidden data-keep-motion className={cn("absolute top-[3px] bottom-[3px] -z-10 rounded-full", className)} style={style}>
      <span className="absolute inset-0 rounded-full bg-(--glass-pill) transition-opacity" style={{ opacity: held ? 0 : 1, transitionDuration: held ? "120ms" : "300ms" }} />
      <span className="glass-lens absolute inset-0 rounded-full transition-opacity" style={{ opacity: held ? 1 : 0, transitionDuration: held ? "120ms" : "300ms", "--lift": 1 } as CSSProperties} />
    </span>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
  keepFocus = false,
}: {
  // Its own height or width, where the bar isn't a page's.
  className?: string;
  // A press leaves the typing where it is (the emoji panel under the composer).
  keepFocus?: boolean;
  // Kept for callers; the thumb no longer needs a shared name (it used to fly in from where the last one was).
  id: string;
  options: { value: T; label: string; lead?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const { dir } = useI18n();
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  const { ref: slideRef, handlers: slideHandlers, thumbStyle, held, lit } = useThumbSlide({ count: options.length, at, inset: 3, onPick: (i) => onChange(options[i].value) });
  // A pick that changes the theme (Light, Dark, Automatic) crossfades the page as a whole (lib/theme.ts). The control is
  // lifted out of that crossfade, so its thumb is seen gliding to the new option as it does for every other choice, rather
  // than the old and new pictures of it fading over each other.
  const vt = `seg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  // Arrow keys move between the options, as in any tab list, following the reading direction.
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const to = (at + (dir === "rtl" ? -step : step) + options.length) % options.length;
    onChange(options[to].value);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
  };
  return (
    <div ref={slideRef} role="tablist" aria-label={label} className={cn("glass relative isolate flex h-10 w-full touch-pan-y rounded-full p-[3px] select-none", className)} onMouseDown={keepFocus ? (e) => e.preventDefault() : undefined} style={{ viewTransitionName: vt, viewTransitionClass: "seg-thumb" } as CSSProperties} onKeyDown={onKeyDown} {...slideHandlers}>
      {/* One thumb that slides between the options (useThumbSlide): held, it lifts and follows the finger. */}
      <SlideThumb style={thumbStyle} held={held} />
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              // Every option is the same width (the thumb is a share of the track), however long its words: with four or more
              // their sides are narrower, and a word still too long is set a little smaller (FitText) before it is ever cut.
              "hit-area relative min-w-0 flex-1 basis-0 rounded-full text-[14px] font-semibold transition-[color] duration-base",
              options.length >= 4 ? "px-1.5" : "px-3",
              lit(i) ? "text-foreground" : "text-foreground/60 hover:text-foreground",
              // The picked one is where the thumb is grabbed: the browser leaves touches on it alone, so a slide that wobbles up
              // or down a little isn't taken as a scroll and dropped half way.
              active && "touch-none",
            )}
          >
            {o.lead ? <span className="flex items-center justify-center gap-1.5">{o.lead}{o.label}</span> : <FitText>{o.label}</FitText>}
          </button>
        );
      })}
    </div>
  );
}

// ----- Input feedback: a count near the limit, a shake when a field is refused, a hold to confirm -----

// A field is near its limit three quarters of the way there, which is when a count starts to help.
export function nearLimit(length: number, max: number) {
  return length >= Math.floor(max * 0.75);
}

// How much of a field's limit is used. Nothing shows until the field is near it; at the limit the count gives
// way to the words saying so. Only the limit is announced, not every digit typed.
export function CharCount({ value, max }: { value: string; max: number }) {
  const { t } = useI18n();
  const n = value.length;
  if (!nearLimit(n, max)) return null;
  const full = n >= max;
  return (
    <motion.span
      key={full ? "full" : n}
      initial={{ opacity: 0.35, transform: "translateY(-2px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      transition={fadeFast}
      aria-live={full ? "polite" : undefined}
      className={cn("shrink-0 text-[12px] tabular-nums", full ? "font-medium text-foreground" : "text-muted-foreground")}
    >
      {full ? t("common.limitReached") : `${n}/${max}`}
    </motion.span>
  );
}

// Shakes an element once each time `trigger` goes up: a field that was sent with a problem in it. Not under
// reduced motion, where the message under it says the same thing.
// How each kind of thing shakes when it's refused, as an iPhone's passcode does: a few swings that die away, never a buzz. A
// field swings wide enough to read from across the room; a button or a row in a card, less. Each is a damped swing worked out
// once, a keyframe a frame, its offsets kept to whole pixels on the screen, so the field's fine outline stays sharp as it moves.
export type ShakeKind = "field" | "small";
const SHAKES: Record<ShakeKind, { px: number; swings: number; ms: number }> = {
  field: { px: 10, swings: 3, ms: 560 },
  small: { px: 6, swings: 2.5, ms: 460 },
};
const shakeFrames = new Map<string, Keyframe[]>();
function framesOf(kind: ShakeKind, dpr: number): Keyframe[] {
  const id = `${kind}-${dpr}`;
  const known = shakeFrames.get(id);
  if (known) return known;
  const { px, swings, ms } = SHAKES[kind];
  const count = Math.round(ms / (1000 / 60));
  const frames: Keyframe[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    // A sine that dies away: it starts from rest and is back at rest at the end.
    const x = px * Math.exp(-3.2 * t) * Math.sin(2 * Math.PI * swings * t) * (1 - t * t * t);
    frames.push({ transform: `translateX(${Math.round(x * dpr) / dpr}px)` });
  }
  shakeFrames.set(id, frames);
  return frames;
}

// `wrong` is whether the field shows a problem now. A field that comes back on screen (a step gone back to, then forward
// again) with nothing wrong doesn't replay its last refusal; one that comes back because it was refused shakes.
export function useShake<T extends HTMLElement>(trigger: number | undefined, kind: ShakeKind = "field", wrong = true) {
  const ref = useRef<T>(null);
  const reduce = useReduceMotion();
  const [shown] = useState(() => ({ trigger, wrong }));
  useEffect(() => {
    const el = ref.current;
    if (!trigger || reduce || !el) return;
    if (trigger === shown.trigger && !shown.wrong) return;
    // The browser's own animation (on the compositor), so the first screen doesn't carry the animation engine for one shake.
    const run = el.animate(framesOf(kind, window.devicePixelRatio || 1), { duration: SHAKES[kind].ms, easing: "linear" });
    return () => run.cancel();
  }, [trigger, reduce, kind, shown]);
  return ref;
}

// For a form's Send (Sign in, Next, Save): pressing it leaves the cursor in the field it was in, as a phone's keyboard does,
// so a refused field doesn't lose the cursor, drop its name back into it, and take both back a moment later. The keyboard
// still reaches the button, and the press still sends.
export function keepFieldFocus(e: { target: EventTarget; currentTarget: Element; preventDefault: () => void }) {
  const at = document.activeElement;
  if (!(e.target instanceof Element) || !e.target.closest('button[type="submit"]')) return;
  if (at instanceof HTMLElement && at.matches("input, textarea") && e.currentTarget.contains(at)) e.preventDefault();
}

// A button that does its job when it's held for about a second, so a step that can't be undone isn't passed by a
// stray click. A quick click only drains the fill back. The keyboard and screen readers press it at once.
// `hint` stands under it, saying it is held. A tap that lets go too soon shows the same: the fill sets off and falls back, the
// button gives, and the hint steps forward.
export function HoldButton({ onConfirm, holdMs = 1000, className, hint, children }: { onConfirm: () => void; holdMs?: number; className?: string; hint?: string; children: ReactNode }) {
  const [holding, setHolding] = useState(false);
  const live = useRef(false);
  const reduce = useReduceMotion();
  const line = useRef<HTMLParagraphElement>(null);
  const start = useRef<HTMLSpanElement>(null);
  const nudge = (button: HTMLElement) => {
    haptic("light");
    line.current?.animate({ color: ["var(--foreground)", "var(--foreground)", ""], ...(reduce ? {} : { transform: ["none", "scale(1.07)", "none"] }), offset: [0, 0.3, 1] }, { duration: 1500, easing: "ease-out" });
    if (reduce) return;
    start.current?.animate({ width: ["0%", "38%", "0%"], opacity: [1, 1, 1], offset: [0, 0.45, 1] }, { duration: 640, easing: "ease-in-out" });
    button.animate({ transform: ["none", "scale(0.975)", "none"], offset: [0, 0.4, 1] }, { duration: 640, easing: "ease-in-out" });
  };
  const release = () => {
    live.current = false;
    setHolding(false);
  };
  return (
    <>
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        live.current = true;
        setHolding(true);
      }}
      onPointerUp={(e) => {
        if (live.current) nudge(e.currentTarget);
        release();
      }}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.detail === 0) onConfirm();
      }}
      className={cn("relative isolate touch-manipulation overflow-hidden select-none [-webkit-touch-callout:none]", className)}
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 start-0 -z-10 bg-(--metal-text)/20"
        initial={{ width: "0%" }}
        animate={{ width: holding ? "100%" : "0%" }}
        transition={holding ? { duration: holdMs / 1000, ease: "linear" } : { duration: DUR.base, ease: EASE }}
        onAnimationComplete={() => {
          if (!live.current) return;
          release();
          haptic("success");
          onConfirm();
        }}
      />
      <span ref={start} aria-hidden className="absolute inset-y-0 start-0 -z-10 w-0 bg-(--metal-text)/20" />
      <span className="relative">{children}</span>
    </button>
    {hint && (
      <p ref={line} className="text-center text-[13px] text-muted-foreground">
        {hint}
      </p>
    )}
    </>
  );
}

// Rows and blocks that come and go fold in and out where they are: the height eases on the keyboard's curve while what is in
// them fades, so everything under them moves up or down with them rather than jumping, and the card they are in grows or
// shrinks with them. A change of many at once (a search that takes away a long list) is made at once instead: a long list
// folding row by row would be slower than the change.
const FOLD_EASE = [0.32, 0.72, 0, 1] as const;
// What is in a fold fades over most of the time its room takes to open or close, so the two read as one movement: never
// the buttons gone and an empty band closing after them, or the room open and the buttons arriving late.
// Folding and Reveal split the fold in two: the box's height on the outside (clipped, which costs nothing to change), and the
// fade on what is inside it, which keeps its own size the whole time. Fading the box whose height was moving made a phone
// draw it all again on every frame, and on a slow one parts of a sheet showed blank for a moment as a fold ran.
const FOLD_BOX: Variants = {
  hidden: { height: 0 },
  shown: { height: "auto", transition: { height: { duration: 0.34, ease: [0.32, 0.72, 0, 1] } } },
  gone: (bulk: boolean) => (bulk ? { height: 0, transition: { duration: 0 } } : { height: 0, transition: { height: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } } }),
};
const FOLD_FACE: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.28, delay: 0.03, ease: "easeOut" } },
  gone: (bulk: boolean) => (bulk ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }),
};

export const FOLD = {
  hidden: { height: 0, opacity: 0 },
  shown: { height: "auto", opacity: 1, transition: { height: { duration: 0.34, ease: FOLD_EASE }, opacity: { duration: 0.28, delay: 0.03, ease: "easeOut" } } },
  gone: (bulk: boolean) =>
    bulk ? { height: 0, opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0, transition: { height: { duration: 0.32, ease: FOLD_EASE }, opacity: { duration: 0.24, ease: [0.4, 0, 1, 1] } } },
} as const;
// A fold starting says, ahead of time, how much it will change the height of what holds it (bubbling "parley:fold"): a sheet
// at its full height then eases its own height to where it will end on the fold's own curve, from the first frame, rather
// than sitting still while the fold runs and then dropping at the end (SheetPanel).
function announceFold(el: HTMLElement | null, variant: unknown) {
  if (!el || (variant !== "shown" && variant !== "gone")) return;
  const delta = variant === "gone" ? -el.getBoundingClientRect().height : el.scrollHeight - el.getBoundingClientRect().height;
  if (Math.abs(delta) < 1) return;
  el.dispatchEvent(new CustomEvent("parley:fold", { bubbles: true, detail: { delta, duration: variant === "gone" ? 320 : 340 } }));
}
// A row of choices in a form (how long a link lasts, how often an event repeats): one metal face glides from the picked chip to
// the next, as the chat list's filters do, rather than one chip going dark as another goes light. Each chip is a button with
// choiceChip(on) and data-pill-on when it is the picked one; `chosen` changes as the pick does.
export function ChoiceRow({ chosen, labelledBy, className, children }: { chosen: string; labelledBy?: string; className?: string; children: ReactNode }) {
  const still = useReduceMotion();
  const { row, pill } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(chosen, still);
  return (
    <div ref={row} role="radiogroup" aria-labelledby={labelledBy} className={cn("relative flex flex-wrap gap-2", className)}>
      <span ref={pill} aria-hidden className="metal pointer-events-none absolute top-0 left-0 rounded-full opacity-0" />
      {children}
    </div>
  );
}
export function choiceChip(on: boolean) {
  return cn(
    "relative h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-[background-color,color,scale] duration-200 active:scale-[0.96]",
    on ? "bg-transparent text-(--metal-text)" : "bg-foreground/[0.06] text-foreground/80 hover:bg-foreground/[0.09]",
  );
}

// A fold is not eased by its height, which lays the page out again at every frame (on a fast screen or a slow device that
// is a stutter, and the row half drawn at the fold's edge is what reads as clipping). The block takes its whole height at once
// and three things then only move pictures already drawn, together, on one curve: what is under it starts where it was and
// slides down to make room (each piece, up to the list or sheet that holds them); the block shows from its top edge down,
// behind what is under it; and a sheet round it slides up by what it gained (SheetPanel, "parley:flip"). Closing is the
// same backwards, and the block is taken out only when it is out of sight.
const FLIP_SPRING = springCss(0.3, 0);
// What stands under a block, in two kinds: what moves with the page (`flow`), and what is pinned to the foot of what
// scrolls it (`pinned`: a sheet's buttons), which stays where it is on the screen whatever opens above it.
function belowOf(box: HTMLElement): { flow: HTMLElement[]; pinned: HTMLElement[]; cards: HTMLElement[] } {
  const flow: HTMLElement[] = [];
  const pinned: HTMLElement[] = [];
  // The boxes the block stands in that are drawn (a card's ground, its edge, its shadow): each grew with it, so each is
  // shown only as far as its foot has travelled.
  const cards: HTMLElement[] = [];
  let node: HTMLElement = box;
  for (let depth = 0; depth < 12 && node.parentElement; depth++) {
    // A box laid over the page (a chat's header with its search bar) grows without moving or growing anything round it, so
    // nothing past it goes with the fold: cutting the chat it floats over took the foot of the chat, its message bar and
    // all, away and brought it back up.
    const pos = getComputedStyle(node).position;
    if (pos === "absolute" || pos === "fixed") break;
    const parent: HTMLElement = node.parentElement;
    const edge = node.getBoundingClientRect().bottom;
    // Under it where they are laid out, not where they are drawn: one already moved by another fold under way (drawn higher,
    // as the room above it opens) is still under it, and left out it stayed behind while what was under it moved on.
    const foot = node.offsetTop + node.offsetHeight;
    for (let s = node.nextElementSibling; s; s = s.nextElementSibling) {
      if (!(s instanceof HTMLElement)) continue;
      const cs = getComputedStyle(s);
      if (cs.position === "absolute" || cs.position === "fixed" || cs.display === "none") continue;
      if (cs.position === "sticky") pinned.push(s);
      else if (s.offsetParent === node.offsetParent ? s.offsetTop >= foot - 2 : s.getBoundingClientRect().top >= edge - 2) flow.push(s);
    }
    // No further than what scrolls them, or the sheet or screen they are in.
    const ps = getComputedStyle(parent);
    if (/(auto|scroll)/.test(ps.overflowY) || parent.matches("[data-sheet-panel], [data-sheet-body], [data-shell-ready], body")) break;
    const ground = ps.backgroundColor;
    const drawn = (ground !== "transparent" && !/rgba?\([^)]*,\s*0\)$/.test(ground)) || ps.boxShadow !== "none" || parseFloat(ps.borderBottomWidth) > 0 || ps.backgroundImage !== "none";
    // A card has an edge to it (round corners, a shadow, a line): a page's own ground, as tall as the screen whatever is in
    // it, has none, and cut at its foot it took the bottom of the page away with it while a fold ran.
    const edged = parseFloat(ps.borderBottomLeftRadius) > 0 || ps.boxShadow !== "none" || parseFloat(ps.borderBottomWidth) > 0;
    if (drawn && edged) cards.push(parent);
    node = parent;
  }
  return { flow, pinned, cards };
}
// What is pinned to the foot of what scrolls it is held there only while the page runs on under it. Where the page is shorter
// than its room (a form in a pane on a computer), it stands where the page ends and goes with the page. `held`: how far above
// its own place in the page it is held now (0: not held). `room`: how far under where it stands it could go before it was.
function scrollerOf(el: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = el.parentElement;
  while (node && !/(auto|scroll)/.test(getComputedStyle(node).overflowY)) node = node.parentElement;
  return node;
}
function pinOf(el: HTMLElement): { held: number; room: number } {
  const r = el.getBoundingClientRect();
  const kept = el.style.position;
  el.style.position = "static";
  const free = el.getBoundingClientRect().top;
  el.style.position = kept;
  const held = Math.max(0, free - r.top);
  if (held >= 0.5) return { held, room: 0 };
  const scroller = scrollerOf(el);
  const foot = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
  return { held: 0, room: Math.max(0, foot - (parseFloat(getComputedStyle(el).bottom) || 0) - r.bottom) };
}
// Such a block's move while the page's foot above it travels from `from` px to `to` px off where the page now ends (a fold
// above it opening or shutting, a block above it growing or shrinking). It follows the foot only past `free`: the first `free`
// px of the foot's way leave it where it is (it is held, or is about to be). Run on the same curve as the fold's.
function pinFrames(from: number, to: number, free: number, sign: 1 | -1): { y: number; offset: number }[] {
  const at = (d: number) => sign * Math.max(0, d - free);
  const frames = [{ y: at(from), offset: 0 }];
  if (free > Math.min(from, to) && free < Math.max(from, to)) frames.push({ y: 0, offset: (free - from) / (to - from) });
  frames.push({ y: at(to), offset: 1 });
  return frames;
}
// The same for a fold, in full: the block above it goes from `h0` px hidden to `h1`, and the page, scrolled, gives `give` px
// of its scroll back meanwhile (it will have that much less to scroll once the block is out: flipFold). `d`: how far its own
// place in the page is under where it is held (over it, when it isn't held: minus its room). It is drawn where it would
// stand were the block already as tall as it is shown, which is its own place until that reaches the line it is held at.
function pinPath(d: number, h0: number, h1: number, give: number): { y: number; offset: number }[] {
  const at = (q: number) => Math.min(d + give * q - (h0 + (h1 - h0) * q), 0) - Math.min(d + give * q, 0);
  const knees = [(h0 - d) / (give - (h1 - h0)), give > 0 ? -d / give : -1].filter((q) => Number.isFinite(q) && q > 0.001 && q < 0.999).sort((a, b) => a - b);
  return [0, ...knees, 1].map((q) => ({ y: at(q), offset: q }));
}
// A box shown down to `cut` px above its foot, its lower corners still round and its top and sides (shadow and all) whole.
function footClip(el: HTMLElement, cut: number): string {
  const w = el.offsetWidth;
  const y = Math.max(0, el.offsetHeight - cut);
  const r = Math.min(parseFloat(getComputedStyle(el).borderBottomLeftRadius) || 0, y, w / 2);
  const m = 48;
  return `path("M ${-m} ${-m} H ${w + m} V ${y - r} H ${w} A ${r} ${r} 0 0 1 ${w - r} ${y} H ${r} A ${r} ${r} 0 0 1 0 ${y - r} H ${-m} Z")`;
}
// A card cut short has no edge or shadow where it is cut (they are drawn at its real foot, out of sight), so its foot would
// look torn while it travels. This stands in for them: the card's own edge line and shadow on an empty box of its size,
// shown only round its foot, laid over the card and moved with the cut. Left out if putting it in the page moves anything.
function footRing(card: HTMLElement): { el: HTMLElement; show: string } | null {
  const cs = getComputedStyle(card);
  const shadow = cs.boxShadow === "none" ? "" : cs.boxShadow.split(/,(?![^(]*\))/).filter((part) => !/inset/.test(part)).join(",").trim();
  const edge = parseFloat(cs.borderBottomWidth) || 0;
  const parent = card.parentElement;
  if (!parent || (!shadow && edge === 0)) return null;
  const was = card.getBoundingClientRect();
  const room = parent.getBoundingClientRect().height;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-fold-foot", "");
  Object.assign(el.style, {
    position: "absolute",
    left: "0px",
    top: "0px",
    width: `${card.offsetWidth}px`,
    height: `${card.offsetHeight}px`,
    margin: "0",
    boxSizing: "border-box",
    pointerEvents: "none",
    background: "none",
    borderRadius: cs.borderRadius,
    border: edge > 0 ? `${cs.borderBottomWidth} ${cs.borderBottomStyle} ${cs.borderBottomColor}` : "none",
    boxShadow: shadow || "none",
  });
  card.after(el);
  const now = card.getBoundingClientRect();
  if (Math.abs(now.top - was.top) > 0.5 || Math.abs(now.height - was.height) > 0.5 || Math.abs(parent.getBoundingClientRect().height - room) > 0.5) {
    el.remove();
    return null;
  }
  const at = el.getBoundingClientRect();
  el.style.left = `${was.left - at.left}px`;
  el.style.top = `${was.top - at.top}px`;
  const r = Math.min(parseFloat(cs.borderBottomLeftRadius) || 0, card.offsetHeight / 2);
  // From where the card's corners begin to round, down through its shadow.
  return { el, show: `inset(${Math.max(0, card.offsetHeight - r)}px -48px -64px -48px)` };
}
// In a phone's sheet a card that grew isn't cut at all (a cut is drawn again at every frame): a strip of the sheet's own
// flat colour lies over the part of it that isn't due yet and slides away, and the card's foot (its ground, round corners,
// edge and shadow, on a box of its own) travels along the strip's top. Nothing is drawn while they move. `hide`: how much of
// the card's foot is ever out of sight. Left out, as the ring is, if putting them in the page moves anything.
function footCover(card: HTMLElement, hide: number): { cover: HTMLElement; foot: HTMLElement } | null {
  const cs = getComputedStyle(card);
  const parent = card.parentElement;
  if (!parent) return null;
  const was = card.getBoundingClientRect();
  const room = parent.getBoundingClientRect().height;
  const w = card.offsetWidth;
  const h = card.offsetHeight;
  const r = Math.min(parseFloat(cs.borderBottomLeftRadius) || 0, h / 2);
  const shadow = cs.boxShadow === "none" ? "" : cs.boxShadow.split(/,(?![^(]*\))/).filter((part) => !/inset/.test(part)).join(",").trim();
  const edge = parseFloat(cs.borderBottomWidth) || 0;
  const make = (style: Partial<CSSStyleDeclaration>) => {
    const el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("data-fold-foot", "");
    Object.assign(el.style, { position: "absolute", left: "0px", top: "0px", margin: "0", boxSizing: "border-box", pointerEvents: "none", willChange: "transform" }, style);
    return el;
  };
  // The strip is the sheet's colour from the card's foot as it stood, down; in the band of its rounded corners above that,
  // only what lies outside the corners' curves (and either side of the card) is the sheet's, so what is in the card
  // there (its last row) still shows. (A strip and a copy of the card's ground laid over that band hid the bottom of the
  // last row until the move was over: a switch's row in Schedule a call looked cut in half for a moment.)
  const sheet = "var(--sheet-solid)";
  const flat = `linear-gradient(${sheet}, ${sheet})`;
  const cover = make({
    width: `${w + 96}px`,
    height: `${hide + r + 64}px`,
    backgroundImage: [
      flat,
      flat,
      flat,
      `radial-gradient(circle at 100% 0, transparent ${Math.max(0, r - 0.5)}px, ${sheet} ${r + 0.5}px)`,
      `radial-gradient(circle at 0 0, transparent ${Math.max(0, r - 0.5)}px, ${sheet} ${r + 0.5}px)`,
    ].join(", "),
    backgroundRepeat: "no-repeat",
    backgroundPosition: `0 ${r}px, 0 0, 100% 0, 48px 0, ${48 + w - r}px 0`,
    backgroundSize: `100% calc(100% - ${r}px), 48px ${r}px, 48px ${r}px, ${r}px ${r}px, ${r}px ${r}px`,
  });
  // The card's foot is only its edge and shadow (no ground of its own), so nothing in the card is covered by it.
  const foot = make({
    width: `${w}px`,
    height: `${h}px`,
    background: "none",
    borderRadius: cs.borderRadius,
    border: edge > 0 ? `${cs.borderBottomWidth} ${cs.borderBottomStyle} ${cs.borderBottomColor}` : "none",
    boxShadow: shadow || "none",
    // Only from where its corners begin to round, down through its shadow.
    clipPath: `inset(${Math.max(0, h - r)}px -48px -64px -48px)`,
  });
  card.after(cover, foot);
  const now = card.getBoundingClientRect();
  if (Math.abs(now.top - was.top) > 0.5 || Math.abs(now.height - was.height) > 0.5 || Math.abs(parent.getBoundingClientRect().height - room) > 0.5) {
    cover.remove();
    foot.remove();
    return null;
  }
  const c = cover.getBoundingClientRect();
  cover.style.left = `${was.left - 48 - c.left}px`;
  cover.style.top = `${was.bottom - hide - r - c.top}px`;
  const f = foot.getBoundingClientRect();
  foot.style.left = `${was.left - f.left}px`;
  foot.style.top = `${was.top - f.top}px`;
  return { cover, foot };
}
type FoldRun = { stop: () => void; shut: () => number };
// `from`: how far shut it is as this starts (1 shut, 0 open), so one turned round mid-way goes on from where it is.
// How far below a folding block its cards' shadows reach (the deepest, a raised card's, is about 40 px).
const SHADOW_ROOM = 44;
function flipFold(box: HTMLElement, face: HTMLElement | null, opening: boolean, from: number, done?: () => void): FoldRun {
  const H = box.offsetHeight;
  const to = opening ? 0 : 1;
  if (H < 1 || Math.abs(from - to) < 0.01) {
    done?.();
    return { stop: () => {}, shut: () => to };
  }
  const below = belowOf(box);
  // A sheet round it answers with how far it slides for this (`travel`: all of the height when it has the room to grow,
  // nothing when it is already as tall as it gets). What is pinned to its foot is held against that slide and nothing more.
  const detail = { opening, height: H * Math.abs(from - to), travel: 0 };
  box.dispatchEvent(new CustomEvent("parley:flip", { bubbles: true, detail }));
  const timing = { duration: FLIP_SPRING.duration, easing: FLIP_SPRING.easing, fill: (opening ? "none" : "forwards") as FillMode };
  // (Open at the sides: a shadow or a row's halo reaching past the block's edge isn't cut while it moves.)
  // In a phone's sheet, what a fold moves is made a picture of its own once and kept one for as long as the sheet is up:
  // made for each fold and folded back into the sheet after it, every card under the fold was drawn twice over each time.
  // (Only there: a sheet is short-lived and holds a handful of blocks; a long page would gather pictures without end.)
  const inSheet = !!box.closest("[data-sheet-panel]") && window.matchMedia("(width < 48rem)").matches;
  if (inSheet) for (const el of [...below.flow, ...below.pinned, ...below.cards]) el.style.willChange = "transform";
  // The block is uncovered from its top edge down. A plain block (nothing drawn of its own: no ground, edge or shadow) is
  // moved up by what is still hidden, cut at its own foot, while what is in it is moved down by as much and so stands
  // still: two moves of pictures already drawn, and nothing drawn again. (Moved already by another fold above it, it is
  // moved by this one as well, added to that one: before, it was cut where it stood instead, and that cut, which runs a
  // shadow's depth ahead of what comes up under it, showed its words through the field coming up below.) A block with
  // something of its own drawn, which must not travel, is cut where it stands instead (drawn at each frame).
  // A row that is a card of its own (data-fold-slide: a time in a plan) comes in whole instead: it slides down from under
  // the row above it as the room opens, what is under it coming down with it, and fades in on the way; going, the same
  // back. Its edge and shadow are there the whole way, rather than its foot cut flat until the end, and what is pinned to
  // its corner stays on it.
  const bs = getComputedStyle(box);
  const still = (el: HTMLElement) => {
    const cs = getComputedStyle(el);
    return cs.transform === "none" && cs.translate === "none";
  };
  const slide = box.hasAttribute("data-fold-slide");
  const drawn =
    bs.boxShadow !== "none" ||
    bs.backgroundImage !== "none" ||
    !(bs.backgroundColor === "transparent" || /rgba?\([^)]*,\s*0\)$/.test(bs.backgroundColor)) ||
    ![bs.borderTopWidth, bs.borderBottomWidth, bs.borderLeftWidth, bs.borderRightWidth].every((v) => parseFloat(v) === 0);
  const plain = !!face && !slide && !drawn && getComputedStyle(face).transform === "none";
  // The block's own move: as a transform where it has none, otherwise added to the one it has.
  const move = (el: HTMLElement, a: number, b: number) =>
    still(el)
      ? el.animate([{ transform: `translateY(${a}px)` }, { transform: `translateY(${b}px)` }], timing)
      : el.animate([{ translate: `0 ${a}px` }, { translate: `0 ${b}px` }], { ...timing, composite: "add" });
  let unset = () => {};
  let lead: Animation;
  const all: Animation[] = [];
  if (slide) {
    const kept = { z: box.style.zIndex, hit: box.style.pointerEvents };
    box.style.zIndex = "-1";
    box.style.pointerEvents = "none";
    unset = () => {
      box.style.zIndex = kept.z;
      box.style.pointerEvents = kept.hit;
    };
    // In over the first half of the way, out over the first half going (so nothing of it, its corner's button included,
    // lingers at the edge of the row it slides under).
    lead = move(box, -H * from, -H * to);
    all.push(
      lead,
      box.animate(
        [
          { opacity: Math.max(0, Math.min(1, 1 - from)), offset: 0 },
          { opacity: opening ? 1 : 0, offset: 0.5 },
          { opacity: opening ? 1 : 0, offset: 1 },
        ],
        { duration: timing.duration, easing: "linear", fill: timing.fill },
      ),
    );
  } else if (plain && face) {
    const kept = { clip: box.style.overflowY, margin: box.style.overflowClipMargin, hit: box.style.pointerEvents, faceHit: face.style.pointerEvents };
    box.style.overflowY = "clip";
    // Cut right at its foot while it moves, whatever room it leaves its shadows at rest: what is under it comes up to that
    // edge, never over what is still showing of it.
    box.style.overflowClipMargin = "0px";
    // (Moved up, the empty block lies over what is above it: it takes no touches itself, what is in it still does.)
    box.style.pointerEvents = "none";
    face.style.pointerEvents = "auto";
    unset = () => {
      box.style.overflowY = kept.clip;
      box.style.overflowClipMargin = kept.margin;
      box.style.pointerEvents = kept.hit;
      face.style.pointerEvents = kept.faceHit;
    };
    lead = move(box, -H * from, -H * to);
    all.push(lead, face.animate([{ transform: `translateY(${H * from}px)` }, { transform: `translateY(${H * to}px)` }], timing));
  } else {
    // Open, the curtain stands below the block's foot by a shadow's depth, so a card's shadow is there through the whole move
    // rather than appearing once the clip comes off at the end.
    lead = box.animate([{ clipPath: `inset(0 -48px ${H * from || -SHADOW_ROOM}px -48px)` }, { clipPath: `inset(0 -48px ${H * to || -SHADOW_ROOM}px -48px)` }], timing);
    all.push(lead);
  }
  // What is under it moves as plain pictures where it can (the phone itself runs such a move, in step with the block's),
  // and added to a move of its own where it has one (another fold above it still running).
  all.push(
    ...below.flow.map((s) =>
      still(s)
        ? s.animate([{ transform: `translateY(${-H * from}px)` }, { transform: `translateY(${-H * to}px)` }], timing)
        : s.animate([{ translate: `0 ${-H * from}px` }, { translate: `0 ${-H * to}px` }], { ...timing, composite: "add" }),
    ),
  );
  const rings: HTMLElement[] = [];
  const cardsOff: (() => void)[] = [];
  for (const card of below.cards) {
    const strip = inSheet ? footCover(card, H) : null;
    if (strip) {
      rings.push(strip.cover, strip.foot);
      all.push(strip.cover.animate([{ transform: `translateY(${H * (1 - from)}px)` }, { transform: `translateY(${H * (1 - to)}px)` }], timing));
      all.push(strip.foot.animate([{ transform: `translateY(${-H * from}px)` }, { transform: `translateY(${-H * to}px)` }], timing));
      continue;
    }
    cardsOff.push(foldCard(card, { H, from, to, lead }));
  }
  const clear = () => {
    for (const ring of rings.splice(0)) ring.remove();
    for (const off of cardsOff.splice(0)) off();
  };
  const loose = !box.closest("[data-sheet-panel]");
  const scroller = loose ? scrollerOf(box) : null;
  // Folding away at the foot of a scrolled page: once the block is out of the page there is less to scroll, and the page
  // is no longer scrolled as far as it was. Left to the end, that was a jump (everything slid up for the fold, then
  // dropped back down the moment the block went). The page gives that scroll back in step with the fold instead (below),
  // so what is above comes down as the block goes and nothing moves when it is taken out.
  const scrolled = scroller && !opening ? scroller.scrollTop : 0;
  const give = scroller && !opening ? Math.min(scrolled, Math.max(0, scrolled - (scroller.scrollHeight - scroller.clientHeight - H * (to - from)))) : 0;
  // No sheet round it (a pane, a page): what is pinned under it goes with the page as far as the page would carry it, and
  // stays where it is held while the page runs on under it.
  if (loose) {
    for (const s of below.pinned) {
      const pin = pinOf(s);
      const frames = pinPath(pin.held > 0 ? pin.held : -pin.room, H * from, H * to, give > 0.5 ? give : 0);
      if (frames.every((f) => Math.abs(f.y) < 0.5)) continue;
      all.push(
        still(s)
          ? s.animate(frames.map((f) => ({ transform: `translateY(${f.y}px)`, offset: f.offset })), timing)
          : s.animate(frames.map((f) => ({ translate: `0 ${f.y}px`, offset: f.offset })), { ...timing, composite: "add" }),
      );
    }
  } else if (detail.travel > 0.5)
    for (const s of below.pinned)
      all.push(
        still(s)
          ? s.animate(opening ? [{ transform: `translateY(${-detail.travel}px)` }, { transform: "translateY(0px)" }] : [{ transform: "translateY(0px)" }, { transform: `translateY(${-detail.travel}px)` }], timing)
          : s.animate(opening ? [{ translate: `0 ${-detail.travel}px` }, { translate: "0 0" }] : [{ translate: "0 0" }, { translate: `0 ${-detail.travel}px` }], { ...timing, composite: "add" }),
      );
  // (What is in the block doesn't fade as well: it is uncovered and covered by the block's own edge. A fade made it one
  // more picture for the phone to make and throw away at each fold, and opening, an empty box with its rows arriving late.)
  void face;
  // The scroll the page gives back as the block folds away (see `give`), frame by frame with the fold.
  let giving = 0;
  if (scroller && give > 0.5) {
    const step = () => {
      const p = lead.effect?.getComputedTiming().progress;
      scroller.scrollTop = scrolled - give * (p ?? 1);
      giving = p == null || p >= 1 ? 0 : requestAnimationFrame(step);
    };
    giving = requestAnimationFrame(step);
  }
  lead.onfinish = () => {
    // Open: the card's own foot is where the stand-in was. (Folded away, it stays until the block is out of the page.)
    if (opening) {
      clear();
      unset();
    }
    done?.();
  };
  return {
    stop: () => {
      lead.onfinish = null;
      cancelAnimationFrame(giving);
      for (const a of all) a.cancel();
      clear();
      unset();
    },
    shut: () => from + (to - from) * eased(lead),
  };
}
// How far along its curve an animation is (its timing's own easing applied; a fold's is FLIP_SPRING's linear() curve).
function eased(a: Animation): number {
  const t = a.effect?.getComputedTiming();
  const p = t?.progress;
  if (p == null) return a.playState === "finished" ? 1 : 0;
  return easeAt(typeof t?.easing === "string" ? t.easing : "linear", p);
}
const curves = new Map<string, number[]>();
function easeAt(easing: string, p: number): number {
  const m = /^linear\(([^)]*)\)$/.exec(easing.trim());
  if (!m) return p;
  let pts = curves.get(easing);
  if (!pts) {
    pts = m[1].split(",").map((x) => parseFloat(x));
    curves.set(easing, pts);
  }
  if (pts.length < 2 || pts.some((x) => !Number.isFinite(x))) return p;
  const at = Math.max(0, Math.min(1, p)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(at));
  return pts[i] + (pts[i + 1] - pts[i]) * (at - i);
}
// The cards a block folds inside (a card it stands in, its ground, edge and shadow): one cut per card, however many blocks
// in it fold at once. Each fold cut it on its own before, each with its own stand-in foot, and with three at once (an update
// posted: it comes into the list, the box it was written in closes, the way to write another opens) the card took the last
// one's cut and showed three feet. Now the card is cut by what all of them still hide, frame by frame, with one stand-in foot.
type CardFold = { H: number; from: number; to: number; lead: Animation };
const cardFolds = new Map<HTMLElement, { runs: Set<CardFold>; ring: { el: HTMLElement; show: string } | null; frame: number; clip: string; h: number }>();
function foldCard(card: HTMLElement, run: CardFold): () => void {
  let c = cardFolds.get(card);
  if (!c) {
    const ring = footRing(card);
    if (ring) ring.el.style.clipPath = ring.show;
    c = { runs: new Set(), ring, frame: 0, clip: card.style.clipPath, h: card.offsetHeight };
    cardFolds.set(card, c);
  }
  const me = c;
  me.runs.add(run);
  const draw = () => {
    let hide = 0;
    for (const r of me.runs) hide += r.H * (r.from + (r.to - r.from) * eased(r.lead));
    // The card's height changes as a block that folded away is taken out: the stand-in foot follows it.
    const h = card.offsetHeight;
    if (me.ring && Math.abs(h - me.h) > 0.5) {
      const r = Math.min(parseFloat(getComputedStyle(card).borderBottomLeftRadius) || 0, h / 2);
      me.ring.el.style.height = `${h}px`;
      me.ring.el.style.clipPath = `inset(${Math.max(0, h - r)}px -48px -64px -48px)`;
    }
    me.h = h;
    card.style.clipPath = footClip(card, hide);
    if (me.ring) me.ring.el.style.translate = `0 ${-hide}px`;
  };
  const tick = () => {
    draw();
    me.frame = me.runs.size ? requestAnimationFrame(tick) : 0;
  };
  draw();
  if (!me.frame) me.frame = requestAnimationFrame(tick);
  return () => {
    if (!me.runs.delete(run)) return;
    if (me.runs.size) return draw();
    cancelAnimationFrame(me.frame);
    me.frame = 0;
    card.style.clipPath = me.clip;
    me.ring?.el.remove();
    cardFolds.delete(card);
  };
}
// A block that comes and goes under AnimatePresence (a note, a few rows, a picker's extra fields), folding as above.
// `className` is the block's own (its clip and its margins); `as` when it is a list or a paragraph, which then stands
// inside the fold.
export function Unfold({ as, className, children, ...rest }: { as?: "ul" | "p" | "li"; className?: string; children: ReactNode } & Omit<HTMLAttributes<HTMLElement>, "className" | "children">) {
  // A row of a list is the block itself (a list holds nothing but its rows).
  if (!as || as === "li")
    return (
      <FlipFold tag={as} boxClassName={className} boxProps={rest}>
        {children}
      </FlipFold>
    );
  const Tag = as;
  return (
    <FlipFold>
      <Tag {...(rest as HTMLAttributes<HTMLElement>)} className={className}>
        {children}
      </Tag>
    </FlipFold>
  );
}
// A block whose height has just changed by `delta` (it is laid out at its new size already): the same moves as a fold's,
// for the part gained or lost.
function flipResize(box: HTMLElement, face: HTMLElement, delta: number): { stop: () => void } {
  const grow = delta > 0;
  const D = Math.abs(delta);
  const below = belowOf(box);
  const detail = { opening: grow, resize: true, height: D, travel: 0 };
  box.dispatchEvent(new CustomEvent("parley:flip", { bubbles: true, detail }));
  const timing = { duration: FLIP_SPRING.duration, easing: FLIP_SPRING.easing };
  const inSheet = !!box.closest("[data-sheet-panel]") && window.matchMedia("(width < 48rem)").matches;
  if (inSheet) for (const el of [...below.flow, ...below.pinned, ...below.cards]) el.style.willChange = "transform";
  const still = (el: HTMLElement) => {
    const cs = getComputedStyle(el);
    return cs.transform === "none" && cs.translate === "none";
  };
  const all: Animation[] = [];
  let unset = () => {};
  const extras: HTMLElement[] = [];
  if (grow) {
    const bs = getComputedStyle(box);
    const plain =
      still(box) &&
      still(face) &&
      bs.boxShadow === "none" &&
      bs.backgroundImage === "none" &&
      (bs.backgroundColor === "transparent" || /rgba?\([^)]*,\s*0\)$/.test(bs.backgroundColor)) &&
      [bs.borderTopWidth, bs.borderBottomWidth, bs.borderLeftWidth, bs.borderRightWidth].every((v) => parseFloat(v) === 0);
    if (plain) {
      const kept = { clip: box.style.overflowY, hit: box.style.pointerEvents, faceHit: face.style.pointerEvents };
      box.style.overflowY = "clip";
      box.style.pointerEvents = "none";
      face.style.pointerEvents = "auto";
      unset = () => {
        box.style.overflowY = kept.clip;
        box.style.pointerEvents = kept.hit;
        face.style.pointerEvents = kept.faceHit;
      };
      all.push(box.animate([{ transform: `translateY(${-D}px)` }, { transform: "translateY(0px)" }], timing), face.animate([{ transform: `translateY(${D}px)` }, { transform: "translateY(0px)" }], timing));
    } else all.push(box.animate([{ clipPath: `inset(0 -48px ${D}px -48px)` }, { clipPath: `inset(0 -48px ${-SHADOW_ROOM}px -48px)` }], timing));
    for (const card of below.cards) {
      const strip = inSheet ? footCover(card, D) : null;
      if (strip) {
        extras.push(strip.cover, strip.foot);
        all.push(strip.cover.animate([{ transform: "translateY(0px)" }, { transform: `translateY(${D}px)` }], timing), strip.foot.animate([{ transform: `translateY(${-D}px)` }, { transform: "translateY(0px)" }], timing));
      } else all.push(card.animate([{ clipPath: footClip(card, D) }, { clipPath: footClip(card, 0) }], timing));
    }
  } else {
    // What it lost (something leaving it may still be fading there) is covered from the old foot up to the new one.
    all.push(box.animate([{ clipPath: `inset(0 -48px ${-D}px -48px)` }, { clipPath: `inset(0 -48px ${-SHADOW_ROOM}px -48px)` }], timing));
  }
  const start = grow ? -D : D;
  for (const el of below.flow)
    all.push(still(el) ? el.animate([{ transform: `translateY(${start}px)` }, { transform: "translateY(0px)" }], timing) : el.animate([{ translate: `0 ${start}px` }, { translate: "0 0" }], { ...timing, composite: "add" }));
  const page = box.closest("[data-sheet-panel]") ? null : scrollerOf(box);
  if (!box.closest("[data-sheet-panel]") && (!page || page.scrollTop < 0.5)) {
    // No sheet round it, the page not scrolled: what is pinned under it comes from where the page stood before, as far as it
    // stood there itself. (Grown, the page's foot was `D` higher; shrunk, `D` lower, and the block went down with it only until
    // it was held.)
    for (const el of below.pinned) {
      const pin = pinOf(el);
      const down = Math.min(D, pin.room);
      const frames = grow
        ? pinFrames(D, 0, pin.held, -1)
        : down < D
          ? [{ y: down, offset: 0 }, { y: down, offset: (D - down) / D }, { y: 0, offset: 1 }]
          : [{ y: D, offset: 0 }, { y: 0, offset: 1 }];
      if (frames.every((f) => f.y === 0)) continue;
      all.push(
        still(el)
          ? el.animate(frames.map((f) => ({ transform: `translateY(${f.y}px)`, offset: f.offset })), timing)
          : el.animate(frames.map((f) => ({ translate: `0 ${f.y}px`, offset: f.offset })), { ...timing, composite: "add" }),
      );
    }
  } else if (detail.travel > 0.5)
    for (const el of below.pinned) {
      const frames = grow ? [`translateY(${-detail.travel}px)`, "translateY(0px)"] : ["translateY(0px)", `translateY(${-detail.travel}px)`];
      all.push(still(el) ? el.animate([{ transform: frames[0] }, { transform: frames[1] }], timing) : el.animate([{ translate: `0 ${grow ? -detail.travel : 0}px` }, { translate: `0 ${grow ? 0 : -detail.travel}px` }], { ...timing, composite: "add" }));
    }
  const end = () => {
    for (const el of extras.splice(0)) el.remove();
    unset();
  };
  const lead = all[0];
  if (lead) lead.onfinish = end;
  else end();
  return {
    stop: () => {
      if (lead) lead.onfinish = null;
      for (const a of all) a.cancel();
      end();
    },
  };
}
// A block folding away near the foot of a list or sheet scrolled to its end: once it is out, the list can't stay scrolled as
// far, and everything over it dropped by that much in one frame after the fold had finished (the colour mixer closed at the
// foot of App colour: it folded, then the colours jumped down). The list eases back by that much as the block folds instead,
// on the fold's own curve, so there is nothing left to jump when it is taken out.
function settleScroll(el: HTMLElement) {
  let scroller: HTMLElement | null = el.parentElement;
  while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
  if (!scroller) return;
  const sc = scroller;
  const from = sc.scrollTop;
  const to = Math.max(0, Math.min(from, sc.scrollHeight - el.offsetHeight - sc.clientHeight));
  if (from - to < 1) return;
  const ms = FLIP_SPRING.duration;
  const t0 = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms);
    // Close to the fold's own spring: quick to start, long and soft to land.
    const e = 1 - Math.pow(1 - p, 3);
    sc.scrollTop = from + (to - from) * e;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function FlipFold({ bulk = false, className, boxClassName, boxProps, tag, children }: { bulk?: boolean; className?: string; boxClassName?: string; boxProps?: HTMLAttributes<HTMLElement>; tag?: "li"; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const [present, safeToRemove] = usePresence();
  // Not as its list first appears with it already in place (AnimatePresence initial={false}), nor in a change of many.
  const quiet = useContext(PresenceContext)?.initial === false || bulk;
  const run = useRef<FoldRun | null>(null);
  const skip = useRef(quiet);
  // The tab changes counted as this was drawn: if more have happened by the time its effect runs, the effect was held back
  // while its screen was away (tab-moves.ts), and the fold is left out, the block simply in place (or gone).
  const movesAtDraw = tabMoves();
  const held = useEffectEvent(() => tabMoves() !== movesAtDraw);
  useLayoutEffect(() => {
    const el = box.current;
    if (el && !skip.current && !motionReduced() && !held()) run.current = flipFold(el, face.current, true, 1);
    // Only as it first comes: React runs this again each time a kept screen is shown again, and a block that had come in
    // earlier then opened again from nothing, the screen under it sliding down after it (Chats' shortcuts, on every return).
    skip.current = true;
    // Taken out: what was moved for it is let go in the same frame the page closes up.
    return () => {
      run.current?.stop();
      run.current = null;
    };
  }, []);
  const leaving = useRef(false);
  // What holds it hands it a new "safe to remove" at each of its renders while it folds away: read when the fold ends, not
  // a reason to start the fold again (a list re-drawn as someone typed began its folding block again at every key). Said
  // once this commit is through, never inside it: the list only takes note of what is leaving in its own layout effect, after
  // this one, and a block gone at once (nothing to fold) told it before that was never taken out.
  const removed = useEffectEvent(() => {
    const go = safeToRemove;
    queueMicrotask(() => go?.());
  });
  useLayoutEffect(() => {
    const el = box.current;
    if (present) {
      // Brought back while it was folding away (or after: what holds it kept it): it opens again from where it had got to,
      // and nothing of the folding is left on it (a clip held at its end would hide it, and what is in it couldn't be pressed).
      if (!leaving.current) return;
      leaving.current = false;
      const from = run.current ? run.current.shut() : 1;
      run.current?.stop();
      run.current = el && !bulk && !motionReduced() && !held() ? flipFold(el, face.current, true, from) : null;
      return;
    }
    leaving.current = true;
    if (!el || bulk || motionReduced() || held()) {
      run.current?.stop();
      run.current = null;
      removed();
      return;
    }
    const from = run.current ? run.current.shut() : 0;
    run.current?.stop();
    settleScroll(el);
    run.current = flipFold(el, face.current, false, from, () => removed());
  }, [present, bulk]);
  const Box = (tag ?? "div") as "div";
  return (
    <Box {...boxProps} ref={box as RefObject<HTMLDivElement | null>} data-fold className={boxClassName}>
      <div ref={face} className={className}>
        {children}
      </div>
    </Box>
  );
}

export function Folding({ show, id, bulk = false, className, children }: { show: boolean; id: string; bulk?: boolean; className?: string; children: ReactNode }) {
  return (
    <AnimatePresence initial={false} custom={bulk}>
      {show && (
        <FlipFold key={id} bulk={bulk} className={className}>
          {children}
        </FlipFold>
      )}
    </AnimatePresence>
  );
}
// The raised card under a row of a list on a computer: shown under the open one. The row is `group relative`; what is in it
// sits over the card (relative). The card under the row the pointer is on is the list's own, one for all its rows
// (useHoverGlide); `lone`: a row that stands by itself, outside any such list, lights its own.
// Each row's card stands a little inside its row, top and bottom, so a lit row and the picked one beside it are two cards
// with a gap between them, never one card's edge pressed against the other's.
export function RowCard({ on = false, lone = false, className }: { on?: boolean; lone?: boolean; className?: string }) {
  return <span aria-hidden className={cn("glass pointer-events-none absolute inset-x-0 inset-y-[3px] hidden rounded-2xl transition-opacity duration-200 md:block", on ? "opacity-100" : lone ? "opacity-0 group-hover:opacity-70" : "opacity-0", className)} />;
}

// One card under the pointer for a whole list on a computer. Each row fading a card of its own in and out made a move from
// one row to the next two cards blinking past each other; this is a single card that glides from the row left to the row
// reached, comes up where the pointer enters the list and fades where it leaves. It is the list's own ::before (globals.css,
// [data-hover-glide]), put in place by four numbers on the list and moved by the browser, off the page's own thread.
// The list is `relative` and carries data-hover-glide ("card": the raised card of a list; "rail": the rail's soft pill); its
// rows carry data-glide-row ("off" for a row that has its own card, the open one: no card comes under it).
// `inset`: how far inside its row the card stands, across and down.
const GLIDE = springCss(0.26, 0);
// The list may come later than the component that asks for it (a section folded open, a list shown once there is
// something in it) or be put back by a new one: the ref says when it is given an element, and the card is set up on that.
export function useHoverGlide<T extends HTMLElement>(insetX = 0, insetY = 0): RefObject<T | null> {
  const [el, setEl] = useState<T | null>(null);
  const [ref] = useState(() => {
    let current: T | null = null;
    return {
      get current() {
        return current;
      },
      set current(next: T | null) {
        current = next;
        setEl(next);
      },
    } as RefObject<T | null>;
  });
  useEffect(() => {
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    el.style.setProperty("--glide-ease", GLIDE.easing);
    el.style.setProperty("--glide-ms", `${GLIDE.duration}ms`);
    let on: HTMLElement | null = null;
    let leaving = 0;
    const hide = () => {
      window.clearTimeout(leaving);
      on = null;
      el.removeAttribute("data-glide");
    };
    const place = (row: HTMLElement, glide: boolean) => {
      const a = el.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      // Shown afresh, it is simply there (it fades in where it is): only a move from one row to another is a glide.
      if (!glide || motionReduced()) el.setAttribute("data-glide-jump", "");
      el.style.setProperty("--glide-x", `${r.left - a.left - el.clientLeft + el.scrollLeft + insetX}px`);
      el.style.setProperty("--glide-y", `${r.top - a.top - el.clientTop + el.scrollTop + insetY}px`);
      el.style.setProperty("--glide-w", `${Math.max(0, r.width - 2 * insetX)}px`);
      el.style.setProperty("--glide-h", `${Math.max(0, r.height - 2 * insetY)}px`);
      if (el.hasAttribute("data-glide-jump")) {
        void el.offsetWidth;
        el.removeAttribute("data-glide-jump");
      }
      el.setAttribute("data-glide", "on");
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const row = (e.target as Element | null)?.closest?.<HTMLElement>("[data-glide-row]") ?? null;
      if (row && el.contains(row) && row.dataset.glideRow !== "off") {
        window.clearTimeout(leaving);
        if (row === on) return;
        const glide = on !== null;
        on = row;
        place(row, glide);
        return;
      }
      // Off the rows: over the open row (which has its own card) it goes at once; over a gap between two rows it waits a
      // moment, since the pointer is most likely on its way to the next row, and then it glides there.
      if (row) return hide();
      window.clearTimeout(leaving);
      leaving = window.setTimeout(hide, 90);
    };
    // A click on the row under it: the row is about to be the open one, lit by its own card or the rail's halo, so the hover
    // card goes at once rather than sitting under the halo as it arrives.
    const press = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !on) return;
      const row = (e.target as Element | null)?.closest?.<HTMLElement>("[data-glide-row]") ?? null;
      if (row === on) hide();
    };
    el.addEventListener("pointerover", over);
    el.addEventListener("pointerleave", hide);
    el.addEventListener("pointerdown", press);
    // The list changing under a pointer that isn't moving (a row arriving above it): the card goes with its row, or goes.
    const ro = new ResizeObserver(() => {
      if (!on) return;
      if (on.isConnected && on.dataset.glideRow !== "off") place(on, false);
      else hide();
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(leaving);
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerleave", hide);
      el.removeEventListener("pointerdown", press);
      ro.disconnect();
      el.removeAttribute("data-glide");
    };
  }, [el, insetX, insetY]);
  return ref;
}

// A block whose contents change (one form for another, a row added): it eases to its new height rather than jumping. It
// clips only while it moves, so a focused field's halo shows in full at rest.
export function AutoHeight({ children, className, eased = false }: { children: ReactNode; className?: string; eased?: boolean }) {
  // `eased`: the height itself eased, for a block that stands at the foot of what holds it, where a change of its height
  // moves what is above it (a call's keys).
  if (eased) return <AutoHeightEased className={className}>{children}</AutoHeightEased>;
  return <AutoHeightFlip className={className}>{children}</AutoHeightFlip>;
}
// What is in it changing size: the block has its new height at once, what is under it slides from where it stood, a gain is
// uncovered from the old foot down and a loss is covered up to the new one, and a sheet round it slides with them (flipResize).
function AutoHeightFlip({ children, className }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    const box = outer.current;
    if (!el || !box) return;
    let last: number | null = null;
    let run: { stop: () => void } | null = null;
    const ro = new ResizeObserver((entries) => {
      const next = entries[0]?.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight;
      const was = last;
      last = next;
      if (was === null || Math.abs(next - was) < 0.5 || motionReduced()) return;
      run?.stop();
      run = flipResize(box, el, next - was);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      run?.stop();
    };
  }, []);
  return (
    <div ref={outer} className={className}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
function AutoHeightEased({ children, className }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    let last: number | null = null;
    const ro = new ResizeObserver(() => {
      const next = el.offsetHeight;
      if (next === last) return;
      // Clipped from the very frame the contents change, before the glide has started, so what was added never shows below
      // the block for a frame (over what is under it) before the block has grown to hold it; marked while it moves, so a sheet
      // around it follows it exactly (data-growing).
      if (last !== null && outer.current) {
        outer.current.style.overflow = "hidden";
        outer.current.setAttribute("data-growing", "");
      }
      last = next;
      setH(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <motion.div
      ref={outer}
      initial={false}
      animate={{ height: h }}
      transition={{ type: "spring", visualDuration: 0.32, bounce: 0 }}
      onAnimationComplete={() => {
        if (!outer.current) return;
        outer.current.style.overflow = "";
        outer.current.removeAttribute("data-growing");
      }}
      className={className}
    >
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}

// A field, panel or note that comes and goes: it opens to its height and fades in, and folds away. It clips only
// while it's moving: at rest a field's focus halo and a card's shadow show in full instead of being cut at its edge.
// `eased`: the height eased everywhere, for a screen that centres what is in it (the sign-in and lock screens), where
// what stands above the block moves as well as what stands under it.
export function Reveal({ eased = false, children }: { eased?: boolean; children: ReactNode }) {
  if (!eased) return <FlipFold>{children}</FlipFold>;
  return <RevealEased>{children}</RevealEased>;
}
function RevealEased({ children }: { children: ReactNode }) {
  // On the same curve and length as a row folding in a list (FOLD), ending exactly where it stops (a spring's last fraction of
  // a pixel landed at once, and what was under it moved by it). Clipped only while its height isn't its own (reveal-clip): a
  // clip, not a scroll box, so nothing inside it is drawn again as it settles. Marked while it moves (data-growing): the sheet
  // around it then follows its height exactly, frame by frame, rather than gliding after it.
  const ref = useRef<HTMLDivElement>(null);
  return (
    <motion.div
      ref={ref}
      custom={false}
      variants={FOLD_BOX}
      initial="hidden"
      animate="shown"
      exit="gone"
      onAnimationStart={(v) => {
        ref.current?.setAttribute("data-growing", "");
        announceFold(ref.current, v);
      }}
      onAnimationComplete={() => ref.current?.removeAttribute("data-growing")}
      className="reveal-clip"
    >
      <motion.div custom={false} variants={FOLD_FACE}>
        {children}
      </motion.div>
    </motion.div>
  );
}

// A closed sheet draws nothing, so while it stays closed it isn't drawn again with the screen around it. Opening and
// closing change `open`, so those still draw, and AnimatePresence plays the way out on its own.
// The lock at a card's top corner (the parent is `relative`). Its words open in the same pop-up a chat's encryption opens, so
// the note is one control everywhere: a sealed profile, a sealed family, a sealed anything.
// The encryption note as a lock key. Over a card it sits in the card's top corner (`inline` off). In a page's title row it
// sits in the row, top right, level with the title (`inline`).
export function LockChip({ label, title, text, inline = false }: { label: string; title: string; text: string; inline?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-lock-chip
        aria-label={label}
        title={label}
        onClick={() => setOpen(true)}
        // In a title bar it is one of the bar's round buttons; over a card or a photo it keeps its glass, to stand off it.
        className={cn("grid shrink-0 place-items-center rounded-full text-foreground transition-[transform,background-color] duration-150 active:scale-[0.92]", inline ? "bar-button size-10" : "glass-strong absolute end-3 top-3 z-10 size-9")}
      >
        <Lock size={15} strokeWidth={2.1} aria-hidden />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <div className="flex flex-col items-center gap-2.5 px-5 pt-1 pb-6 text-center">
          <span aria-hidden className="grid size-14 place-items-center rounded-full glass-tile text-foreground/85">
            <Lock size={24} strokeWidth={1.8} />
          </span>
          <p className="max-w-[340px] text-[15px] leading-relaxed text-muted-foreground">{text}</p>
        </div>
      </Sheet>
    </>
  );
}

export const Sheet = memo(SheetView, (a, b) => !a.open && !b.open);

// Coming back to Parley on a phone after a while away (shell.tsx, useFreshAfterAway): whatever was left open, a sheet, a
// menu, a held message, is put away, and Chats opens. What was being done then is not waiting half-finished.
export const FRESH_EVENT = "parley:fresh";
export function useOnFresh(open: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const onFresh = () => latest.current();
    window.addEventListener(FRESH_EVENT, onFresh);
    return () => window.removeEventListener(FRESH_EVENT, onFresh);
  }, [open]);
}

// Whether the sheet something sits in is staying (false from the moment it starts to go): a picker's card opened from it,
// which floats over everything (date-picker.tsx, Popover), closes with it rather than standing on after it.
export const SheetLive = createContext(true);

function SheetView({
  open,
  onClose,
  title,
  description,
  children,
  className,
  bodyClassName,
  layer = "z-50",
  bare = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  // A line under the title, in the header rather than the scrolling body, so it sits close under the title.
  description?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  // Stacking layer for sheets opened over other full-screen layers.
  layer?: string;
  // No title row and no close button: the sheet is pulled up by its handle, and goes away by dragging it or tapping outside.
  bare?: boolean;
}) {
  const mounted = useMounted();
  useOnFresh(open, onClose);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <SheetPanel key="sheet" onClose={onClose} title={title} description={description} className={className} bodyClassName={bodyClassName} layer={layer} bare={bare}>
          {children}
        </SheetPanel>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// One drawer at a time. A sheet opened from inside another takes its place: the one under it slides away while the new one
// is up, and comes back as it closes, so two drawers are never seen stacked.
const sheetStack: string[] = [];
const sheetListeners = new Set<() => void>();
// Each sheet's panel while it is on the page, and the sheet that last left the stack: on a phone a drawer opened from
// another takes over its place in one movement (the drawer's top glides to the new height as what is in it changes), and
// gives it back the same way, so each needs to know where the other stands.
const sheetPanels = new Map<string, HTMLElement>();
let sheetLeft: string | null = null;
const SHEET_ROUND = "round 28px 28px 0 0";
const SHEET_MORPH = { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)" } as const;
const sheetClip = (top: number) => `inset(${Math.max(0, Math.round(top))}px 0 0 0 ${SHEET_ROUND})`;
// A drawer of another colour (a plan's, dark) can't take over another's place by changing only what is in it: its ground was
// there, bare, before its contents. It comes up over the other whole, and goes back down off it.
const sameGround = (a: HTMLElement, b: HTMLElement) => a.classList.contains("invite-sheet") === b.classList.contains("invite-sheet");
// What is in a panel (not the panel's own ground) fading out or in.
function fadeSheetKids(el: HTMLElement, show: boolean): Animation[] {
  return Array.from(el.children).map((kid) =>
    show
      ? kid.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 190, delay: 40, easing: "ease-out", fill: "backwards" })
      : // From where it is: a sheet closed while it is still coming in fades from there, not from whole.
        kid.animate([{ opacity: getComputedStyle(kid).opacity }, { opacity: 0 }], { duration: 110, easing: "ease-out", fill: "both" }),
  );
}
function stackChanged() {
  for (const l of sheetListeners) l();
}
function onSheetStack(cb: () => void) {
  sheetListeners.add(cb);
  return () => {
    sheetListeners.delete(cb);
  };
}

// Every sheet and dialog in Parley. On a phone it rises from the bottom on a spring, with a handle; dragging the
// handle or the title down (or flicking) closes it. On a computer it is a dialog in the middle of the window.
// Either way the page behind dims (no blur: blurring the whole page each frame of the slide made it stutter), focus moves into it and stays there, and Escape closes it.
// How many sheets are up on a phone (SheetPanel), so the app behind them can hold still while the keyboard moves.
let sheetsUp = 0;

// The field being typed in, inside a sheet's panel, scrolled clear of the keys and of the sheet's pinned foot (the
// scroller's scroll-padding) and of its floating title, over `ms` on the keys' curve. Laid out for the keys being up already
// when it is called, so the distance is the final one. Search fields place themselves (search-fold.tsx), and so do the
// editors that keep their own fields above the keys (data-no-scroll-into).
// The keys' curve, cubic-bezier(0.2, 0, 0, 1), near enough for a scroll that runs beside it.
const keysCurve = (p: number) => 1 - (1 - p) ** 4;
function fieldAboveKeys(panel: HTMLElement, ms: number) {
  const f = document.activeElement as HTMLElement | null;
  if (!f || !panel.contains(f)) return;
  const typed = f.tagName === "TEXTAREA" || f.isContentEditable || (f.tagName === "INPUT" && !/^(button|checkbox|radio|range|color|file|submit|reset|image)$/i.test((f as HTMLInputElement).type));
  if (!typed || f.closest("[data-search-field],[data-no-scroll-into],[data-composer-root]")) return;
  let scroller: HTMLElement | null = f.parentElement;
  while (scroller && scroller !== panel && !(scroller.scrollHeight > scroller.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement;
  if (!scroller || scroller === panel) return;
  const box = scroller.getBoundingClientRect();
  const at = f.getBoundingClientRect();
  const cs = getComputedStyle(scroller);
  const head = scroller.hasAttribute("data-over") ? 58 : parseFloat(cs.scrollPaddingTop) || 0;
  const top = box.top + head + 8;
  const bottom = box.bottom - (parseFloat(cs.scrollPaddingBottom) || 0);
  const need = at.bottom > bottom ? Math.min(at.bottom - bottom, at.top - top) : at.top < top ? at.top - top : 0;
  if (Math.abs(need) < 1) return;
  const start = scroller.scrollTop;
  // Not held to how far the box can scroll now: while the sheet's height travels, it can scroll further each frame.
  const end = Math.max(0, start + need);
  if (ms <= 0) {
    scroller.scrollTop = end;
    return;
  }
  // By frames, not a smooth scrollTo: the sheet's own height travels on this curve too (and while it is still tall the box
  // can't scroll as far, so each frame is held short until it can), and the browser's smooth scroll has its own speed. A
  // touch or a wheel on the sheet meanwhile simply wins.
  const t0 = performance.now();
  let stopped = false;
  const stop = () => {
    stopped = true;
  };
  const opts = { passive: true, once: true } as const;
  scroller.addEventListener("touchstart", stop, opts);
  scroller.addEventListener("wheel", stop, opts);
  const step = (now: number) => {
    if (stopped) return;
    const p = Math.min(1, (now - t0) / ms);
    scroller.scrollTop = start + (end - start) * keysCurve(p);
    if (p < 1) requestAnimationFrame(step);
    else {
      scroller.removeEventListener("touchstart", stop);
      scroller.removeEventListener("wheel", stop);
    }
  };
  requestAnimationFrame(step);
}


function SheetPanel({
  onClose,
  title,
  description,
  children,
  className,
  bodyClassName,
  layer = "z-50",
  bare = false,
}: {
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  layer?: string;
  bare?: boolean;
}) {
  const desktop = useIsDesktop();
  const { t } = useI18n();
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const titleId = useId();
  useLayer(true, onClose, panel);
  // The sheet's place, which the handle's drag, a pull on its body and its own coming and going all move.
  const y = useMotionValue(0);
  const still = usePrefersReducedMotion();
  // A sheet sized by what is in it follows its content's height as it changes, by one rule so nothing fights. A small step (a
  // frame of something inside easing its own height: a row opening, a picker unfolding) is followed exactly, in the frame it
  // happens, so the sheet's edge moves with the content and never trails it. A big step (a tab or a mode switched, a list
  // filled) glides there on a spring with no bounce, and any change while it glides only turns the glide towards the newest
  // height, keeping its speed: the sheet is never sent one way by a glide and snapped back the other by a step, which is what
  // made it shake. A sheet given its own height (className h-…) keeps it.
  const fits = !/(^|\s)(md:)?h-\[/.test(className ?? "");
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const bodyH = useMotionValue(0);
  const [sized, setSized] = useState(false);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!fits || !el) return;
    let first = true;
    let target = 0;
    let lastAt = 0;
    let glideAt = 0;
    let glide: { stop: () => void } | null = null;
    let run = 0;
    // The height is set here, in the same frame the content changed, as well as through the motion value (which writes it a
    // frame later): a body a frame behind its content would be a frame short of it. The body is never switched between
    // clipping and scrolling while it moves: each switch made the phone draw the whole sheet again (a blink as a list finished
    // opening) and showed its scroll bar for a moment; no scroll bar is drawn anywhere now, so there is nothing to hide.
    const follow = (h: number) => {
      endSlide();
      bodyH.jump(h);
      if (body.current) body.current.style.height = `${h}px`;
    };
    // A phone's sheet stands on the foot of the screen, so a change of height is its top moving. Growing: the body takes
    // its new height at once and the panel starts lower by what it gained, the gain hanging below the screen, and slides up.
    // Shrinking: the body keeps its height while the panel slides down by what it is to lose, and gives it up once that is
    // out of sight. A change while it slides only turns the slide, from where the panel is.
    let sliding: Animation | null = null;
    let slideTo: number | null = null;
    let slideEnd = 0;
    let held = false;
    const endSlide = () => {
      if (!sliding) return;
      const a = sliding;
      sliding = null;
      slideTo = null;
      a.onfinish = null;
      a.cancel();
    };
    // `hold`: the slide is all that happens for now (a block inside is folding away and is still in the page): the body's
    // height is given up when the page itself closes up, a moment later.
    const slide = (h: number, hold = false): boolean => {
      const p = panel.current;
      const b = body.current;
      if (!p || !b || y.get() !== 0) return false;
      // How far down the panel stands now (read from the panel itself, so a sheet still rising as it opens is taken from
      // where its rise has brought it), and how tall its body really is (a sheet at its tallest is shorter than what is
      // in it).
      const tf = getComputedStyle(p).transform;
      const at = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0;
      const was = b.getBoundingClientRect().height;
      const laid = parseFloat(b.style.height) || was;
      const drop = (a: Animation | null) => {
        if (!a) return;
        a.onfinish = null;
        a.cancel();
      };
      let from = at;
      let to = 0;
      let settle: number | null = null;
      if (h > laid) {
        drop(sliding);
        sliding = null;
        bodyH.jump(h);
        b.style.height = `${h}px`;
        from = at + (b.getBoundingClientRect().height - was);
      } else {
        to = Math.max(0, was - Math.min(h, was));
        settle = hold ? null : h;
        // Already on its way to exactly there: left to run (started again from where it is, it would fall out of step
        // with what moves inside the sheet on the same curve).
        if (sliding && Math.abs(to - slideEnd) < 0.5) {
          if (hold) return true;
          held = false;
          if (sliding.playState === "finished") {
            // Held there since it arrived (a block folded away, and now gone from the page): the body gives up the height.
            drop(sliding);
            sliding = null;
            slideTo = null;
            bodyH.jump(h);
            b.style.height = `${h}px`;
          } else slideTo = settle;
          return true;
        }
      }
      if (Math.abs(from - to) < 0.5) {
        // Already there. Held, it stays as it stands; otherwise the body gives up its height now.
        if (hold) return true;
        drop(sliding);
        sliding = null;
        slideTo = null;
        if (settle !== null) {
          bodyH.jump(settle);
          b.style.height = `${settle}px`;
        }
        return true;
      }
      drop(sliding);
      const a = p.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }], { duration: FLIP_SPRING.duration, easing: FLIP_SPRING.easing, fill: "forwards" });
      sliding = a;
      slideTo = settle;
      slideEnd = to;
      held = hold;
      a.onfinish = () => {
        if (sliding !== a || held) return;
        sliding = null;
        const h2 = slideTo;
        slideTo = null;
        if (h2 !== null) {
          bodyH.jump(h2);
          b.style.height = `${h2}px`;
        }
        a.cancel();
      };
      return true;
    };
    // The exact height, fractions and all: a whole-pixel height (offsetHeight) rounds a different way from one frame to the
    // next while a row inside eases open, and everything under that row shook by a pixel.
    const measure = (exact?: number) => {
      const h = exact ?? el.offsetHeight;
      if (first || still) {
        first = false;
        target = h;
        follow(h);
        setSized(true);
        return;
      }
      // Any change at all is followed, fractions included: a change under half a pixel left alone (as a fold came to rest and
      // its last fraction of a pixel arrived) left the body that much off its content, and everything under the fold moved by
      // it once, at the very end.
      if (Math.abs(h - target) < 0.01) return;
      // How far the content moved since the last frame it was measured: a small step is something inside easing its height.
      const step = Math.abs(h - target);
      target = h;
      // Something inside easing its own height (it says so with data-growing: Folding, Reveal, AutoHeight, a row's question
      // opening) is followed exactly, in the frame it moves, whatever the step: the sheet's edge and what opens are one
      // movement, opening and closing alike, never the content first and the sheet catching up after it (that left an empty
      // band in the card as a question folded away, and a flash of scroll bar as one opened). A glide still under way gives
      // way to it. Any other small step is followed exactly too, unless a glide is under way, which turns towards it instead.
      // A change on its own, after a quiet moment (search results arriving, a list filling, a mode switched), glides however
      // small, so the sheet never jumps to a new size one time and eases there the next: only something already moving frame
      // after frame (a change within a frame or two of the last) is followed step for step.
      // A phone's sheet already sliding to a new size only has its slide turned: followed step for step here, the slide
      // would be dropped and the sheet would jump the rest of the way.
      if (!desktop && sliding && slide(h)) {
        lastAt = performance.now();
        return;
      }
      const now = performance.now();
      const continuing = now - lastAt < 40;
      lastAt = now;
      const growing = !!el.querySelector("[data-growing]");
      // A glide begun a frame or two ago by what turns out to be something easing open frame after frame hands over to it.
      const handOver = !!glide && continuing && step <= 48 && now - glideAt < 90;
      if (growing || handOver || (!glide && continuing && step <= 48)) {
        if (glide) {
          run++;
          glide.stop();
          glide = null;
        }
        follow(h);
        return;
      }
      // On a phone the sheet is not laid out again at every frame of a glide: it slides, as one piece, between the two
      // sizes (see `slide` below). What is seen is the same, the sheet's top travelling and its foot at the foot of the
      // screen, but the phone only moves a picture it has already drawn.
      if (!desktop && slide(h)) return;
      // A glide, or one under way turned towards the new height (animate carries the speed it has on).
      const id = ++run;
      if (!glide) glideAt = now;
      // The motion engine loads once the page is up (motion-lazy.ts); a sheet resized before then goes straight to its height.
      const controls = glideTo(bodyH, h, { type: "spring", visualDuration: 0.28, bounce: 0, restDelta: 0.01, restSpeed: 0.05 });
      if (!controls) {
        follow(h);
        return;
      }
      glide = controls;
      void controls.then(() => {
        if (id !== run) return;
        glide = null;
      });
    };
    // A block folding open or away inside the sheet on a phone (FlipFold): it has taken, or still holds, its whole height,
    // and asks the sheet to slide with it, starting in the same frame and on the same curve. `folding`: the height still held
    // for blocks folding away, each kept by its block (`away`) until that block is out of the page. Two folding away at once
    // (two rows deleted one after the other): the first one gone gives back its own height only, and the sheet carries on to
    // where both leave it, rather than standing up again for the one still going.
    let folding = 0;
    const away = new Map<EventTarget, number>();
    const owed = () => {
      let n = 0;
      for (const [box, h] of away) {
        if ((box as Node).isConnected) n += h;
        else away.delete(box);
      }
      return n;
    };
    // A computer's or tablet's dialog holds its top and grows from its foot, so there the body's own height travels (one
    // box changing size, with nothing inside it laid out again), on the fold's curve; `tall` is that travel while it runs.
    let tall: Animation | null = null;
    const endTall = () => {
      if (!tall) return;
      tall.onfinish = null;
      tall.cancel();
      tall = null;
    };
    const onFlip = (e: Event) => {
      if (first) return;
      const detail = (e as CustomEvent<{ opening: boolean; height: number; travel: number; resize?: boolean }>).detail;
      const b = body.current;
      const p = panel.current;
      if (!b || !p) return;
      if (e.target) {
        if (detail.opening || detail.resize) away.delete(e.target);
        else away.set(e.target, detail.height);
      }
      if (glide) {
        run++;
        glide.stop();
        glide = null;
      }
      if (desktop) {
        const was = b.getBoundingClientRect().height;
        const timing = { duration: FLIP_SPRING.duration, easing: FLIP_SPRING.easing };
        if (detail.opening || detail.resize) {
          const h = el.getBoundingClientRect().height;
          endTall();
          target = h;
          lastAt = performance.now();
          follow(h);
          const now = b.getBoundingClientRect().height;
          if (Math.abs(now - was) < 0.5) return;
          const a = b.animate([{ height: `${was}px` }, { height: `${now}px` }], timing);
          tall = a;
          a.onfinish = () => {
            if (tall === a) tall = null;
          };
        } else {
          // Folding away: the block is still in the page, so the body is drawn shorter by it until the page closes up.
          folding = owed();
          const to = Math.min(was, Math.max(0, el.getBoundingClientRect().height - folding));
          endTall();
          if (Math.abs(to - was) < 0.5) return;
          tall = b.animate([{ height: `${was}px` }, { height: `${to}px` }], { ...timing, fill: "forwards" });
        }
        return;
      }
      const offset = () => {
        const tf = getComputedStyle(p).transform;
        return tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0;
      };
      if (detail.opening) {
        const was = b.getBoundingClientRect().height;
        const h = el.getBoundingClientRect().height;
        target = h;
        lastAt = performance.now();
        if (!slide(h)) follow(h);
        detail.travel = Math.max(0, b.getBoundingClientRect().height - was);
      } else if (detail.resize) {
        // A block that has already given up some height (it is out of the page): the sheet slides down by what it loses.
        const before = offset();
        const was = b.getBoundingClientRect().height;
        const h = el.getBoundingClientRect().height;
        target = h;
        lastAt = performance.now();
        if (slide(h)) detail.travel = Math.max(0, was - Math.min(h, was) - before);
        else follow(h);
      } else {
        const before = offset();
        folding = owed();
        if (slide(el.getBoundingClientRect().height - folding, true)) {
          const was = b.getBoundingClientRect().height;
          detail.travel = Math.max(0, Math.max(0, was - Math.min(el.getBoundingClientRect().height - folding, was)) - before);
        }
      }
    };
    const host = panel.current;
    host?.addEventListener("parley:flip", onFlip);
    // The observer's first call, straight after layout and before the first paint, gives the first height, fractions and all.
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.borderBoxSize?.[0]?.blockSize;
      // One block gone while another is still folding away: the sheet is already on its way to where both leave it.
      const left = folding > 0 ? owed() : 0;
      if (left > 0.5 && typeof h === "number") {
        folding = left;
        target = h;
        lastAt = performance.now();
        if (!desktop) slide(h - left, true);
        return;
      }
      if (desktop && folding > 0 && tall && typeof h === "number") {
        // The block that folded away is out of the page: the body takes the height it was already drawn at.
        folding = 0;
        endTall();
        target = h;
        lastAt = performance.now();
        follow(h);
        return;
      }
      folding = 0;
      away.clear();
      measure(h);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      host?.removeEventListener("parley:flip", onFlip);
      run++;
      glide?.stop();
      endSlide();
      endTall();
    };
  }, [fits, still, bodyH, desktop, y]);
  // On a computer the dialog is placed once, in the middle, and then holds its top edge: a change inside it grows or shrinks
  // it from the bottom, so what is above the change (a map, a row of tabs) doesn't move. Only when it would run off the foot
  // of the window does it rise to keep clear of it. The window resizing places it again.
  const top = useMotionValue(0);
  const [placed, setPlaced] = useState(false);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!desktop || !el) return;
    let home = 0;
    const place = () => {
      // A little above the middle, as a dialog sits on a Mac: it reads as centred, and leaves more room below to grow into.
      home = Math.max(24, Math.round((window.innerHeight - el.offsetHeight) * 0.42));
      top.jump(home);
    };
    // Set at once as well, in the frame the dialog grew, so its foot never dips past the window's for a frame.
    const keepClear = () => {
      const v = Math.max(24, Math.min(home, window.innerHeight - 24 - el.offsetHeight));
      top.jump(v);
      el.style.marginTop = `${v}px`;
    };
    place();
    setPlaced(true);
    const ro = new ResizeObserver(keepClear);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [desktop, top]);
  // A fold inside the sheet (a calendar opening, a list of people closing) when the sheet is, or will be, held at its full
  // height: the sheet's own height travels to where it will end on the fold's curve, from the fold's first frame. Left to
  // follow its content alone, a full-height sheet sat still while the fold ran under its foot, then dropped late and fast.
  useEffect(() => {
    const el = panel.current;
    if (!fits || !el) return;
    let run: Animation | null = null;
    const onFold = (e: Event) => {
      const { delta, duration } = (e as CustomEvent<{ delta: number; duration: number }>).detail;
      const box = body.current;
      const content = inner.current;
      if (!box || !content || motionReduced()) return;
      const now = el.getBoundingClientRect().height;
      const cap = parseFloat(getComputedStyle(el).maxHeight);
      if (!Number.isFinite(cap)) return;
      const chrome = now - box.getBoundingClientRect().height;
      const natural = (h: number) => Math.min(cap, chrome + h);
      const from = natural(content.getBoundingClientRect().height);
      const to = natural(content.getBoundingClientRect().height + delta);
      // Only when the cap is in play at one end or the other: below it the sheet already follows its content exactly.
      if (from < cap - 0.5 && to < cap - 0.5) return;
      if (Math.abs(to - from) < 1) return;
      run?.cancel();
      run = el.animate([{ maxHeight: `${from}px` }, { maxHeight: `${to}px` }], { duration, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    };
    el.addEventListener("parley:fold", onFold);
    return () => {
      el.removeEventListener("parley:fold", onFold);
      run?.cancel();
    };
  }, [fits]);
  // The keys coming up or going down (Android, where they slide over the page: lib/keyboard-viewport.ts): the sheet's foot
  // rides on the keys and its height gives way to them, and the two travel together, on the keys' own curve, from where the
  // sheet was to where it now goes. Before, its foot and its height each eased on their own, so a sheet shorter than the
  // screen held its top still while the keys went, then dropped it all at once at the end, splitting from the screen behind.
  // While a sheet is up on a phone the app behind it holds still (globals.css, data-sheet-up).
  useEffect(() => {
    const el = panel.current;
    if (desktop || !el) return;
    const root = document.documentElement;
    sheetsUp++;
    root.setAttribute("data-sheet-up", "");
    let from: DOMRect | null = null;
    let ride: Animation | null = null;
    const onKeys = (e: Event) => {
      if (!root.hasAttribute("data-kb-overlay")) return;
      if ((e as CustomEvent<string>).detail === "before") {
        from = el.getBoundingClientRect();
        return;
      }
      const was = from;
      from = null;
      ride?.cancel();
      ride = null;
      if (!was) return;
      // The field tapped is brought clear of the keys as they rise, on their curve, from where it is laid out now (the
      // sheet's place once they are up). The page's own nudge (lib/keyboard-viewport.ts `into`) comes once the keys are up,
      // so a field low in a sheet was covered for the whole rise and then jumped into view.
      fieldAboveKeys(el, motionReduced() ? 0 : 285);
      if (motionReduced()) return;
      const to = el.getBoundingClientRect();
      const dy = was.bottom - to.bottom;
      const less = was.height - to.height;
      if (Math.abs(dy) < 1 && Math.abs(less) < 1) return;
      const timing = { duration: 285, easing: "cubic-bezier(0.2, 0, 0, 1)" };
      // Buttons pinned along the sheet's foot ride up on the keys, so the sheet's height has to follow them, frame by frame.
      if (Math.abs(less) >= 1 && el.querySelector(".sheet-foot, .sheet-bar, [data-sheet-pinned]")) {
        ride = el.animate(
          [
            { translate: `0 ${dy}px`, maxHeight: `${was.height}px` },
            { translate: "0 0", maxHeight: `${to.height}px` },
          ],
          timing,
        );
        return;
      }
      // Otherwise nothing in the sheet is laid out again while the keys move: they slide over its foot, as a phone's own
      // keyboard slides over a list. Coming up, the sheet keeps the height it had until the keys have covered what they
      // take (its top gliding up if it stood lower than the room now left), and is cut to fit only then, out of sight.
      // Going down, it has its full height back at once, under the keys, and they uncover it. Laid out again at every
      // frame of the keys' move, a long list in a sheet (New chat, with its search) dropped frames all the way.
      ride =
        less >= 1
          ? el.animate(
              [
                { translate: `0 ${dy}px`, maxHeight: `${was.height}px` },
                { translate: `0 ${less}px`, maxHeight: `${was.height}px` },
              ],
              timing,
            )
          : Math.abs(was.top - to.top) >= 1
            ? el.animate([{ translate: `0 ${was.top - to.top}px` }, { translate: "0 0" }], timing)
            : null;
    };
    document.addEventListener("parley:kb", onKeys);
    return () => {
      document.removeEventListener("parley:kb", onKeys);
      ride?.cancel();
      sheetsUp--;
      if (sheetsUp <= 0) {
        sheetsUp = 0;
        root.removeAttribute("data-sheet-up");
      }
    };
  }, [desktop]);
  // On a phone the whole sheet can be pulled down, not just its handle: from anywhere in it, once its content is scrolled to
  // the top (a pull lower down scrolls the content, as it should). Pulled far enough, or flicked, it goes; otherwise it springs
  // back. Fields and sliders keep their own touches.
  useEffect(() => {
    const el = body.current;
    if (desktop || !el) return;
    let start: { x: number; y: number; on: boolean; scroller: HTMLElement } | null = null;
    let lastY = 0;
    let lastT = 0;
    let speed = 0;
    // The box that scrolls under the finger: a list with its own scroll inside the sheet (a language list under its search
    // field), or else the sheet's body. A pull down only moves the sheet once that box is at its top, so scrolling a list
    // back up scrolls it, rather than taking the whole sheet down and closing it.
    const scrollerOf = (from: HTMLElement): HTMLElement => {
      for (let node: HTMLElement | null = from; node && node !== el; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight + 1) {
          const oy = getComputedStyle(node).overflowY;
          if (oy === "auto" || oy === "scroll") return node;
        }
      }
      return el;
    };
    // Anything that takes its own touches (touch-action: none: a crop frame, a trimmer's handles, a drawing surface) keeps
    // them: a drag on it pulling the sheet too moved the thing under the finger, which shook back and forth.
    const ownsTouches = (from: HTMLElement): boolean => {
      for (let node: HTMLElement | null = from; node && node !== el; node = node.parentElement) {
        if (getComputedStyle(node).touchAction === "none") return true;
      }
      return false;
    };
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable=true], [role=slider], [data-no-sheet-drag]") || ownsTouches(target)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, scroller: scrollerOf(target) };
      lastY = start.y;
      lastT = performance.now();
      speed = 0;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const cy = e.touches[0].clientY;
      const dy = cy - start.y;
      const now = performance.now();
      speed = ((cy - lastY) / Math.max(1, now - lastT)) * 1000;
      lastY = cy;
      lastT = now;
      // It takes the finger after a few pixels down (fewer than the browser needs before it starts a scroll of its own, so the
      // pull is never lost to one), from where the finger is then, so the sheet doesn't jump to catch up. Only a pull that is
      // plainly down: a sideways swipe (a row of chips scrolled left or right, Connect's interests) that drifts a little
      // down or up leaves the sheet where it is, instead of the sheet bobbing with the finger.
      if (!start.on) {
        const dx = Math.abs(e.touches[0].clientX - start.x);
        if (Math.max(dx, Math.abs(dy)) <= 6) return;
        if (dy > 6 && dy > dx * 1.5 && start.scroller.scrollTop <= 0 && el.scrollTop <= 0) start.on = true;
        else {
          start = null;
          return;
        }
      }
      e.preventDefault();
      const pull = dy - 6;
      // Up past where it sits, it gives a little and no more.
      y.set(pull >= 0 ? pull : pull * 0.2);
    };
    const onEnd = () => {
      const was = start;
      start = null;
      if (!was?.on) return;
      // A flick closes it only once it has really moved: a tap whose finger slips a few pixels as it lifts is quick, and
      // read as a flick, it closed the sheet when a row was meant.
      if (y.get() > 110 || (speed > 650 && y.get() > 36)) onClose();
      else springTo(y, 0, still ? { duration: 0.15 } : settleSpring);
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [desktop, onClose, y, still]);

  // Coming and going run on the compositor (element.animate), not frame by frame in script, so a sheet whose contents take a
  // moment to draw still rises without a stutter, as on an iPhone. A phone's sheet slides up from the foot on Apple's smooth
  // spring (no bounce, so it never lifts off the edge); a computer's dialog settles in from a touch smaller and lower. Going,
  // it leaves quickly on iOS's own curve, from wherever a finger left it.
  const shade = useRef<HTMLDivElement>(null);
  const shadeArmed = useRef(false);
  const [present, safeToRemove] = usePresence();
  useLayoutEffect(() => {
    if (!present) return;
    sheetStack.push(titleId);
    stackChanged();
    return () => {
      const i = sheetStack.indexOf(titleId);
      if (i >= 0) sheetStack.splice(i, 1);
      sheetLeft = titleId;
      stackChanged();
    };
  }, [present, titleId]);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    sheetPanels.set(titleId, el);
    return () => {
      sheetPanels.delete(titleId);
    };
  }, [titleId]);
  const covered = useSyncExternalStore(
    onSheetStack,
    () => sheetStack.includes(titleId) && sheetStack[sheetStack.length - 1] !== titleId,
    () => false,
  );
  const away = useRef<Animation[]>([]);
  useEffect(() => {
    const el = panel.current;
    const bg = shade.current;
    if (!el || !bg || !present) return;
    if (covered) {
      el.style.pointerEvents = "none";
      bg.style.pointerEvents = "none";
      const quiet = motionReduced();
      const iosOut = "cubic-bezier(0.32, 0.72, 0, 1)";
      const shadeOut = bg.animate([{ opacity: getComputedStyle(bg).opacity }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "both" });
      if (quiet || desktop) {
        away.current = [el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: quiet ? "none" : "scale(0.97)" }], { duration: 160, easing: iosOut, fill: "both" }), shadeOut];
        return;
      }
      const over = sheetPanels.get(sheetStack[sheetStack.length - 1]);
      if (over && !sameGround(over, el)) {
        // Whole until the new one has come up over it.
        away.current = [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 380, easing: "ease-out", fill: "both" }), shadeOut];
        return;
      }
      // A phone: the new drawer stands where this one does (SheetPanel's opening, below), so this one doesn't slide off to
      // let it slide on. What is in it fades first, then the drawer itself: under the new one that is out of sight, and
      // any of it that stands above a shorter new one simply fades away.
      away.current = [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "both" }), ...fadeSheetKids(el, false), shadeOut];
    } else if (away.current.length) {
      el.style.pointerEvents = "";
      bg.style.pointerEvents = "";
      const runs = away.current;
      away.current = [];
      if (desktop || motionReduced()) {
        for (const a of runs) {
          a.onfinish = () => a.cancel();
          a.reverse();
        }
        return;
      }
      // Back from under a drawer that is closing: here again behind it, where it stood, as what is in it comes back. (The old way ran its going-away backwards, so it crept out from the foot of the screen
      // and arrived at full speed.) If the other drawer was pulled away by a finger, this one rises as a sheet opens.
      for (const a of runs) a.cancel();
      const gone = sheetLeft ? sheetPanels.get(sheetLeft) : undefined;
      const pulled = gone ? new DOMMatrixReadOnly(getComputedStyle(gone).transform === "none" ? undefined : getComputedStyle(gone).transform).m42 > 8 : true;
      bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
      if (!gone || pulled) {
        const rise = springCss(0.36, 0);
        el.animate([{ transform: "translateY(calc(100% + 8px))" }, { transform: "none" }], { duration: rise.duration, easing: rise.easing });
        return;
      }
      if (gone && !sameGround(gone, el)) return;
      // Whole again behind the drawer that is leaving before that one starts to fade (its exit, below).
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: "ease-out" });
      fadeSheetKids(el, true);
    }
  }, [covered, present, desktop, y]);
  useLayoutEffect(() => {
    const el = panel.current;
    const bg = shade.current;
    if (!el || !bg) return;
    const quiet = motionReduced();
    // The shade comes down gently, at an even pace, over the sheet's own rise. On a curve that did most of its darkening at
    // the start, a phone that took a frame or two to draw the sheet showed the screen already dark in its first frame: a
    // flash, not a dimming.
    bg.animate([{ opacity: 0 }, { opacity: 1 }], quiet ? { duration: 120, easing: "ease-out" } : desktop ? { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" } : { duration: 320, easing: "cubic-bezier(0.4, 0, 0.6, 1)" });
    if (quiet) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out" });
      return;
    }
    if (desktop) {
      const settle = springCss(0.3, 0.06);
      el.animate([{ transform: "translateY(12px) scale(0.96)" }, { transform: "none" }], { duration: settle.duration, easing: settle.easing });
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    } else {
      // Opened from another drawer, it takes that one's place where it stands: its ground is there at once, its top grows
      // from the other's top if it is the taller, and what is in it fades in.
      const under = sheetStack[sheetStack.length - 1] === titleId && sheetStack.length > 1 ? sheetPanels.get(sheetStack[sheetStack.length - 2]) : undefined;
      if (under && sameGround(under, el)) {
        const lift = under.getBoundingClientRect().top - el.getBoundingClientRect().top;
        if (lift > 1) el.animate([{ clipPath: sheetClip(lift) }, { clipPath: sheetClip(0) }], SHEET_MORPH);
        fadeSheetKids(el, true);
        return;
      }
      const rise = springCss(0.36, 0);
      el.animate([{ transform: "translateY(calc(100% + 8px))" }, { transform: "none" }], { duration: rise.duration, easing: rise.easing });
    }
    // Only as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A new "safe to remove" comes with each render while it closes: read at the end, not a reason to close again.
  const removed = useEffectEvent(() => safeToRemove?.());
  useEffect(() => {
    if (present) return;
    const el = panel.current;
    const bg = shade.current;
    if (!el || !bg) return void removed();
    el.style.pointerEvents = "none";
    bg.style.pointerEvents = "none";
    const quiet = motionReduced();
    const iosOut = "cubic-bezier(0.32, 0.72, 0, 1)";
    // From however far a pull down has already lifted the shade, and from wherever the panel is: a sheet put away under
    // another one closes from where it is, out of sight, rather than jumping back up to leave.
    const now = getComputedStyle(el);
    const atY = new DOMMatrixReadOnly(now.transform === "none" ? undefined : now.transform).m42;
    bg.animate([{ opacity: getComputedStyle(bg).opacity }, { opacity: 0 }], { duration: quiet ? 120 : 220, easing: "ease-out", fill: "forwards" });
    // A phone's drawer that was opened from another gives the place back where it stands (unless a finger has pulled it
      // away): what is in it fades, its top comes down to the other's if it was the taller, and it fades off the other,
      // which is already there behind it.
    const under = !quiet && !desktop && atY < 8 && sheetStack.length > 0 ? sheetPanels.get(sheetStack[sheetStack.length - 1]) : undefined;
    let run: Animation;
    if (under && under !== el && sameGround(under, el)) {
      const lift = under.getBoundingClientRect().top - el.getBoundingClientRect().top;
      fadeSheetKids(el, false);
      // Closed while its top was still growing, it shrinks back from where the top has got to.
      const clipNow = now.clipPath && now.clipPath !== "none" ? now.clipPath : sheetClip(0);
      if (lift > 1) el.animate([{ clipPath: clipNow }, { clipPath: sheetClip(lift) }], { ...SHEET_MORPH, fill: "forwards" });
      run = el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], { duration: SHEET_MORPH.duration, fill: "forwards" });
    } else
      run = quiet
        ? el.animate([{ opacity: now.opacity }, { opacity: 0 }], { duration: 120, easing: "ease-out", fill: "forwards" })
        : desktop
          ? el.animate([{ transform: now.transform, opacity: now.opacity }, { transform: "translateY(6px) scale(0.975)", opacity: 0 }], { duration: 150, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" })
          : el.animate([{ transform: `translateY(${atY}px)` }, { transform: "translateY(calc(100% + 8px))" }], { duration: 280, easing: iosOut, fill: "forwards" });
    void run.finished.catch(() => {}).then(() => removed());
  }, [present, desktop, y]);

  // Pulled down, the screen behind brightens as the sheet goes, as on an iPhone: the shade follows the sheet's place.
  useEffect(() => {
    if (desktop) return;
    return y.on("change", (v) => {
      const bg = shade.current;
      const h = panel.current?.offsetHeight ?? 0;
      if (bg && h) bg.style.opacity = String(1 - Math.min(1, Math.max(0, v / h)) * 0.85);
    });
  }, [desktop, y]);

  // Only the handle and the title start a drag, so the sheet's own lists still scroll with a finger.
  const grab = (e: ReactPointerEvent<HTMLElement>) => {
    if (desktop || (e.target as HTMLElement).closest("button, a, input")) return;
    drag.start(e);
  };
  // A titled sheet's title and close float over its content (below); the content starts under them and scrolls up beneath.
  const over = !!title && !bare;
  // The big name in the content and the small one on the pill, which one turns into the other (below).
  const pill = useRef<HTMLSpanElement>(null);
  const bigName = useRef<HTMLSpanElement>(null);
  // Words under the title scroll with the content: over it, with nothing behind them, they couldn't be read.
  const lede = over ? (
    <>
      <h2 id={titleId} data-sheet-lede className={cn("ps-5 pe-18 pt-4.5 text-[26px] leading-8 font-bold tracking-[-0.02em] [overflow-wrap:anywhere]", description ? "pb-2" : "pb-4")}>
        <span ref={bigName} data-morph="big" className="inline-block max-w-full">
          {title}
        </span>
      </h2>
      {description && (
        <p id={`${titleId}-d`} data-sheet-lede className="max-w-[40ch] ps-5 pe-8 pb-4 text-[14px] leading-snug text-muted-foreground">
          {description}
        </p>
      )}
    </>
  ) : null;
  // A body that no longer scrolls (what is in it changed, as New plan's form gives way to the plan made) says so, and its
  // scroll edge's fade goes: the fade is driven by the scroll position, and Chrome keeps the last value it had when there is
  // nothing left to scroll, so the top of the new content stayed faded as if scrolled under the title.
  useEffect(() => {
    const el = body.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () => el.toggleAttribute("data-fits", el.scrollHeight <= el.clientHeight + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    check();
    return () => ro.disconnect();
  }, []);

  // Once the big name has gone up under the top, it travels into the pill in the middle and back (morphTitle), set straight
  // on the two as the body scrolls (nothing is drawn again for it).
  useEffect(() => {
    const el = body.current;
    if (!over || !el) return;
    let was = false;
    const look = () => {
      const now = was ? el.scrollTop > 14 : el.scrollTop > 30;
      if (now === was || !pill.current || !bigName.current) return;
      was = now;
      morphTitle(bigName.current, pill.current, now);
    };
    el.addEventListener("scroll", look, { passive: true });
    return () => el.removeEventListener("scroll", look);
  }, [over]);

  // Searching in a drawer on a phone: tapping the field under the title sends the title away and brings the field up
  // beside the close, with the list under it, in one glide (laid out once, then moved on the compositor); leaving the
  // field empty puts the title back. Only for a field that is the first thing under the title.
  useEffect(() => {
    const el = panel.current;
    if (!el || desktop || !over) return;
    const glide = { duration: 380, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
    const lift = (on: boolean) => {
      if (el.hasAttribute("data-sheet-searching") === on) return;
      const content = el.querySelector<HTMLElement>("[data-sheet-body]");
      const field = content?.querySelector<HTMLElement>("[data-search-field]");
      const ledes = content ? Array.from(content.querySelectorAll<HTMLElement>(":scope > [data-sheet-lede]")) : [];
      // A field with a lift of its own (Connect's set-up) places itself.
      if (!content || !field || !ledes.length || field.closest("[data-own-lift]")) return;
      const was = field.getBoundingClientRect();
      if (on && was.top - ledes[ledes.length - 1].getBoundingClientRect().bottom > 28) return;
      el.toggleAttribute("data-sheet-searching", on);
      const dy = was.top - field.getBoundingClientRect().top;
      if (Math.abs(dy) < 1 || motionReduced()) return;
      content.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], glide);
      // The title goes up with what rises, fading; coming back, it fades in where it stands.
      for (const l of ledes)
        if (on) l.animate([{ opacity: 1, transform: `translateY(${-dy}px)` }, { opacity: 0, transform: `translateY(${-dy}px)` }], { duration: 150, easing: "ease-out" });
        else l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 90, easing: "ease-out", fill: "backwards" });
    };
    const inField = (e: Event) => (e.target as HTMLElement | null)?.closest?.("[data-sheet-body] [data-search-field]");
    const onIn = (e: FocusEvent) => {
      if (inField(e)) lift(true);
    };
    const onOut = (e: FocusEvent) => {
      if (inField(e) && !(e.target as HTMLInputElement).value) lift(false);
    };
    el.addEventListener("focusin", onIn);
    el.addEventListener("focusout", onOut);
    return () => {
      el.removeEventListener("focusin", onIn);
      el.removeEventListener("focusout", onOut);
    };
  }, [desktop, over]);

  // iOS 26's drawer: a card clear of the screen's sides and foot, that meets them once it is as tall as it can be (globals.css,
  // [data-sheet-whole]). It lets go of them only once it is a good deal shorter, so a line wrapping differently at the other
  // width can't send it back and forth.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el || desktop) return;
    const fit = () => {
      const most = parseFloat(getComputedStyle(el).maxHeight);
      if (!most) return;
      const tall = el.offsetHeight;
      if (tall >= most - 1) el.setAttribute("data-sheet-whole", "");
      else if (tall < most * 0.94) el.removeAttribute("data-sheet-whole");
    };
    fit();
    const sizes = new ResizeObserver(fit);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [desktop]);

  const live = useIsPresent();
  return (
    <SheetLive.Provider value={live}>
    <div data-sheet-layer className={cn("fixed inset-0 flex items-end justify-center md:px-6", desktop && placed ? "md:items-start" : "md:items-center md:py-6", layer)}>
      <div
        ref={shade}
        aria-hidden
        className="absolute inset-0 bg-black/35 dark:bg-black/55"
        // Only a press that starts on the shade closes the sheet, not the lift of a finger that opened it by holding.
        onPointerDown={() => {
          shadeArmed.current = true;
        }}
        onClick={() => {
          if (shadeArmed.current) onClose();
        }}
      />
      <motion.div
        ref={panel}
        data-sheet-panel
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-labelledby={title && !bare ? titleId : undefined}
        aria-describedby={title && description && !bare ? `${titleId}-d` : undefined}
        tabIndex={-1}
        className={cn(
          // A titled drawer stops well short of the top of a phone, the page it came from still showing above it; one that
          // draws its own header (New chat) may take the whole height.
          "glass-strong relative flex w-full flex-col",
          over ? "max-h-[calc(100dvh-max(76px,env(safe-area-inset-top)_+_56px))]" : "max-h-[calc(100dvh-max(10px,env(safe-area-inset-top)))]",
          " overflow-hidden rounded-t-[34px] border-transparent! outline-none! md:max-h-[min(86vh,calc(100dvh-48px))] md:max-w-[520px] md:rounded-[28px] md:shadow-[inset_0_1px_0_var(--glass-edge),0_40px_80px_-32px_rgb(0_0_0/0.45)]",
          className,
        )}
        style={{ ...(desktop && placed ? { y, marginTop: top } : { y }), ["--sheet-head" as string]: over ? `${SHEET_HEAD}px` : "0px" }}
        drag={desktop ? false : "y"}
        dragControls={drag}
        dragListener={false}
        // As an iPhone's sheet: it follows the finger down one for one, gives only a little upwards, and if let go short of
        // closing, settles back without a bounce.
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.06, bottom: 1 }}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 40 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 100 || (info.velocity.y > 600 && info.offset.y > 36)) onClose();
        }}
      >
        {/* No handle across the top: the title and its X say what this is and how to put it away, and the whole sheet
            still comes down with a finger. A sheet without a title row keeps a little room at the top and draws its own
            header, if it has one (the new chat sheet's has its X; a person's card goes with a pull or a tap outside). */}
        {over ? (
          // At the top of the sheet its name is big and plain, at the start, beside the close (the first thing in its content,
          // below). Scrolled until that name has gone up under the top, the name comes in small at the top in the middle on
          // its own pill, rising and growing into place; back at the top, the pill goes and the big name is there again. The
          // pill and the close float over the content with no band behind them, and the pill is where a finger takes the
          // sheet down.
          <div data-title-head className="pointer-events-none absolute inset-x-0 top-0 z-20 px-3 pt-3 pb-2.5">
            <div className="relative flex min-h-9 items-center justify-center px-12">
              <span ref={pill} aria-hidden data-sheet-pill data-morph="small" onPointerDown={grab} className={cn(SMALL_TITLE, !desktop && "cursor-grab touch-none active:cursor-grabbing")}>
                {title}
              </span>
              {/* A few quiet words beside the close, put here by what is in the sheet (SheetNote). */}
              <span data-sheet-note className="absolute end-12 top-0 flex h-9 items-center text-[13.5px] font-medium text-muted-foreground tabular-nums" />
              <span data-sheet-x className="pointer-events-auto absolute end-0 top-0 size-9"><CloseX round label={t("common.close")} onClick={onClose} className="absolute end-0 top-0" /></span>
            </div>
          </div>
        ) : (
          <div onPointerDown={grab} className={cn("h-4 shrink-0 md:h-3", !desktop && "cursor-grab touch-none active:cursor-grabbing")} />
        )}
        {/* Its own layout group for each opening: a sliding highlight inside (a chosen tab, a picked colour) starts where
            it is, rather than flying in from where it was when this sheet last closed. */}
        <LayoutGroup id={titleId}>
          {fits ? (
            <motion.div
              ref={body}
              // The room for a scroll bar is kept whether or not one shows (a computer's takes width), so the content never
              // narrows and widens as the sheet grows past its height and back: that shook it side to side.
              data-over={over || undefined}
              className="scroll-edge sheet-scroll min-h-0 shrink overflow-y-auto overscroll-contain [overflow-anchor:none] md:[scrollbar-gutter:stable_both-edges]"
              style={sized ? { height: bodyH } : undefined}
            >
              <div ref={inner} data-sheet-body className={bodyClassName}>
                {lede}
                {children}
              </div>
            </motion.div>
          ) : (
            <div ref={body} data-sheet-body data-over={over || undefined} className={cn("scroll-edge sheet-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain md:[scrollbar-gutter:stable_both-edges]", bodyClassName)}>
              {lede}
              {children}
            </div>
          )}
        </LayoutGroup>
      </motion.div>
    </div>
    </SheetLive.Provider>
  );
}

// The buttons at the foot of a sheet: the way out first, the action at the end. A destructive action is the
// red-on-tint button.
// How tall the phone's own bar at the foot of the screen is (Android's buttons or gesture line, an iPhone's home bar): the
// page runs under it, so anything placed by script near the foot keeps clear of it by this much. env(safe-area-inset-bottom),
// read from a probe, again whenever the window changes size.
let safeFoot: number | null = null;
export function safeBottom(): number {
  if (typeof document === "undefined") return 0;
  if (safeFoot === null) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    safeFoot = probe.offsetHeight;
    probe.remove();
    window.addEventListener("resize", () => (safeFoot = null), { once: true });
  }
  return safeFoot;
}

// A few quiet words beside the sheet's close (how many are picked), from anywhere in the sheet; in place where there is no sheet.
export function SheetNote({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<Element | null>(null);
  const at = useCallback((el: HTMLSpanElement | null) => {
    if (el) setSlot(el.closest("[data-sheet-panel]")?.querySelector("[data-sheet-note]") ?? null);
  }, []);
  return <span ref={at} hidden>{slot && createPortal(<span className="meet-fold-note">{children}</span>, slot)}</span>;
}

export function SheetActions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-2.5 pt-1", className)}>{children}</div>;
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  danger?: boolean;
  hint?: string;
  // A short state under the label on a phone's card ("7 days"), so a long label keeps its one line; at the far end on a
  // computer's menu, as a hint is.
  detail?: string;
  divider?: boolean;
  // One of the quick actions in the row of small tiles across the top of the menu (Search, Mute, Favourite).
  strip?: boolean;
  // A quick action that is an emoji (a reaction), or a picture with its name only read out.
  emoji?: boolean;
  bare?: boolean;
  // A row with more under it, for the choices used less often (More: export, clear, report, delete): on a phone the card opens out into
  // a drawer with all of the menu, on a computer they open in place.
  children?: MenuItem[];
  // It opens the call screen, which grows out of the tap (call-motion.ts).
  opensCall?: boolean;
}

// Like a sheet, a closed menu isn't drawn again while it stays closed.
export const ActionMenu = memo(ActionMenuView, (a, b) => !a.open && !b.open);

// What a menu was opened from: the last press (a click, a tap, Enter or Space on a control) and the box of the control it
// was on, read as a menu opens. The menu grows out of that point, so a "…" at the far end of a bar opens from there and not
// from the menu's other corner, and a menu with no room under its button opens above the button rather than over it.
type Opener = { x: number; y: number; rect: DOMRect | null; el: HTMLElement | null; t: number };
let lastOpener: Opener | null = null;
if (typeof window !== "undefined") {
  const controlOf = (el: EventTarget | null) => (el instanceof Element ? el.closest<HTMLElement>("button, [role=button], a, [role=menuitem]") : null);
  window.addEventListener(
    "pointerdown",
    (e) => {
      const el = controlOf(e.target);
      lastOpener = { x: e.clientX, y: e.clientY, rect: el?.getBoundingClientRect() ?? null, el, t: performance.now() };
    },
    true,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const el = controlOf(document.activeElement);
      const rect = el?.getBoundingClientRect() ?? null;
      if (rect) lastOpener = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, rect, el, t: performance.now() };
    },
    true,
  );
}
function freshOpener(): Opener | null {
  return lastOpener && performance.now() - lastOpener.t < 1500 ? lastOpener : null;
}

// Under the focused control (where a menu opened from the keyboard belongs), or the middle of the window.
function focusedPoint(): { x: number; y: number } {
  const el = document.activeElement;
  if (el instanceof HTMLElement && el !== document.body) {
    const r = el.getBoundingClientRect();
    if (r.width || r.height) return { x: r.right - 264 < 12 ? r.left : r.right - 264, y: r.bottom + 6 };
  }
  return { x: (window.innerWidth - 264) / 2, y: window.innerHeight / 3 };
}

function ActionMenuView({
  open,
  onClose,
  items,
  title,
  anchor: given,
  layer = "z-50",
  preview,
  onPreview,
  note,
  onGrow,
  travel = 0,
  under = false,
  className,
}: {
  open: boolean;
  onClose: () => void;
  items: MenuItem[];
  title?: string;
  // The menu's own look, for one opened over a page that isn't the app's colours (a plan's page: globals.css .invite-sheet).
  className?: string;
  // The thing a card hangs from is gliding this far (px, down positive) as the card opens (a held message lifted clear of the
  // card): the card starts where that thing starts and rides along with it on the same spring, rather than waiting at its
  // place for it to arrive.
  travel?: number;
  // What the card hangs from has made room for it underneath (a held message, lifted clear): it opens downwards, always.
  under?: boolean;
  // A row opening in place (More) makes the card this much taller, or 0 as it shuts: what the card hangs from can move up
  // to make room for it, rather than the card scrolling.
  onGrow?: (extra: number) => void;
  // A line that says why the menu is there (why a message didn't go), at its top in every form of the menu.
  note?: string;
  anchor?: { x: number; y: number } | null;
  // On a phone, what was held, lifted over the blurred screen above the menu (a chat's last messages, a person's
  // update). A tap on it runs `onPreview` (opening it); without one, the tap closes the menu.
  preview?: ReactNode;
  onPreview?: () => void;
  // Stacking layer for menus opened over full-screen layers (the status viewer).
  layer?: string;
}) {
  const mounted = useMounted();
  useOnFresh(open, onClose);
  const desktop = useIsDesktop();
  const { t } = useI18n();
  const listRef = useRef<HTMLDivElement>(null);
  // Escape closes the menu (and only the menu, when it sits over a sheet). Tab closes it too, below.
  useLayer(open, onClose);
  // Where a menu opened with no point goes, read once as it opens (focus moves into the menu after).
  const [wasOpen, setWasOpen] = useState(open);
  const [fallback, setFallback] = useState<{ x: number; y: number } | null>(() => (open && !given && typeof document !== "undefined" ? focusedPoint() : null));
  // Which row that opens in place is open (one at a time); every menu opens with them shut.
  const [expanded, setExpanded] = useState<string | null>(null);
  // The press that opened it, read once as it opens.
  const [from, setFrom] = useState<Opener | null>(() => (open && typeof window !== "undefined" ? freshOpener() : null));
  if (open !== wasOpen) {
    setWasOpen(open);
    setExpanded(null);
    if (open && !given && typeof document !== "undefined") setFallback(focusedPoint());
    if (open && typeof window !== "undefined") setFrom(freshOpener());
  }
  // With no place given it comes out of the control just pressed: a menu is a card that pops up, not a drawer.
  const anchor = given ?? (!preview && from?.rect ? { x: Math.max(from.rect.right, Math.min(from.x + 132, window.innerWidth - 8)) - 264, y: from.rect.height > 120 ? from.y + 8 : from.rect.bottom + 6 } : null);

  // On a computer a menu (from a right-click or the keyboard) takes focus, so the arrow keys work in it, and
  // gives it back when it closes. On a phone it's a sheet for a finger, and nothing is shown as focused.
  useEffect(() => {
    if (!open || !desktop || under) return;
    const before = document.activeElement as HTMLElement | null;
    const menu = listRef.current;
    const id = requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(id);
      // Unless what was chosen moved focus somewhere itself (Reply puts it in the message box).
      const now = document.activeElement;
      const unclaimed = !now || now === document.body || !!menu?.contains(now);
      if (unclaimed) giveFocusBack(before);
    };
  }, [open, desktop, under]);

  const onMenuKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    let to = -1;
    if (e.key === "ArrowDown") to = (at + 1) % items.length;
    else if (e.key === "ArrowUp") to = (at - 1 + items.length) % items.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    else if (e.key === "Tab") return onClose();
    if (to < 0) return;
    e.preventDefault();
    items[to].focus();
  };

  // The menu's real height, read as it opens and before it is painted: where it fits, and whether it opens up or down, are
  // worked out from the menu as it is (a name on two lines, a note, a larger text size), not from a count of its rows.
  const shapeKey = open && mounted ? `${desktop && !under ? "d" : preview ? "c" : anchor ? "p" : "s"}|${items.map((i) => i.key).join(",")}|${note ?? ""}` : "";
  const [real, setReal] = useState<{ key: string; h: number } | null>(null);
  useLayoutEffect(() => {
    if (!shapeKey) return;
    const listEl = listRef.current;
    const box = listEl?.closest<HTMLElement>("[role=menu]");
    if (!listEl || !box) return;
    const h = box.offsetHeight - listEl.clientHeight + listEl.scrollHeight;
    setReal((r) => (r && r.key === shapeKey && Math.abs(r.h - h) < 1 ? r : { key: shapeKey, h }));
  }, [shapeKey]);

  if (!mounted) return null;
  // How it shows. A computer: a small menu at the point. A phone, as an iPhone does: from a button (a point to open at), a
  // pull-down card under it; from a held thing (a preview), the thing lifted with the card beneath it; with neither, a sheet.
  // A held message lifted over the frost (under) always has the card hung under it, as on an iPhone: on an iPad too, where
  // the window is a computer's width but the message was held by a finger (it showed a computer's menu over the frost).
  const mode: MenuMode = desktop && !under ? "desktop" : preview ? "context" : anchor ? "pull" : "sheet";
  const card = mode === "pull" || mode === "context";
  // Opened with no point to open at (from the keyboard, say), a computer's menu opens under whatever has focus, the control
  // that asked for it, rather than in the window's corner; with nothing focused, in the middle of the window.
  const at = anchor ?? (desktop ? fallback : null);
  const width = mode === "pull" ? CARD_W : 264;
  // A button's menu lines up with the button's far edge (the callers place a computer's 264 px menu so).
  const ax = at ? (mode === "pull" ? at.x + 264 - CARD_W : at.x) : 0;
  // A long menu near the bottom of the window opens upwards from the point instead of running off the screen.
  const row = mode === "pull" ? 44 : 36;
  const strip = items.filter((i) => i.strip);
  const every = items.filter((i) => !i.strip);
  // A menu too long for a phone's card keeps its first rows there, and the rest behind More.
  const list: MenuItem[] = mode === "pull" && every.length > 7 && !every.some((i) => i.children?.length) ? [...every.slice(0, 5), { key: "more", label: t("common.more"), icon: Ellipsis, divider: true, onSelect: () => {}, children: every.slice(5) }] : every;
  // On a phone a row with more under it opens the card out into a drawer: the same panel, grown to the foot of the screen, with all
  // of the menu in it.
  const grown = mode === "pull" && expanded !== null;
  // The note at the top takes about as many lines as its words fill at that width.
  const noteH = note ? Math.ceil(note.length / Math.max(16, (width - 32) / 6.6)) * 17 + 24 : 0;
  const guess = 12 + noteH + (strip.length ? (mode === "pull" ? 70 : 60) : 0) + list.length * row + list.filter((i) => i.divider).length * (mode === "pull" ? 1 : 13);
  const tall = real?.key === shapeKey ? real.h : guess;
  // A card hung under something that has already made room for it (a held message, lifted clear of it) never flips above it.
  // The foot of the room it has: above the phone's own bar (safeBottom), which the page runs under.
  const floor = window.innerHeight - safeBottom() - 12;
  const up = !under && !!at && at.y + tall > floor;
  // A menu hung under a control (its point just below the control's foot) that has to open upwards opens above the control,
  // so the control stays in view, rather than from the same point and over it. A right-click's menu opens up from the pointer.
  const hang = from?.rect && at && at.y >= from.rect.bottom - 2 && at.y <= from.rect.bottom + 20 ? from.rect : null;
  const foot = up && hang ? hang.top - 6 : at ? Math.min(at.y, floor) : 0;
  // Opened by a small key (⋯, +, or a wider one marked data-menu-key), the card swells out of the key and hangs under it, its edge on the key's, as an iPhone's does:
  // the key stays where it is. Anything larger (a row, a chip) keeps the card beside it.
  const key = from?.rect && from.el && at && mode !== "context" && mode !== "sheet" && (Math.max(from.rect.width, from.rect.height) <= 60 || from.el.hasAttribute("data-menu-key")) && at.y >= from.rect.top - 20 && at.y <= from.rect.bottom + 20 ? from.rect : null;
  const y = at ? Math.max(12, key ? (up ? key.top - 8 - tall : key.bottom + 8) : up ? foot - tall : at.y) : 0;
  // Its edge on the key's: the nearer side of the window's.
  const x = at ? Math.max(8, Math.min(key ? (key.left + key.width / 2 > window.innerWidth / 2 ? key.right - width : key.left) : ax, window.innerWidth - width - 8)) : 0;
  const side = at && at.x + width / 2 > window.innerWidth / 2 ? "right" : "left";
  // It grows out of the point it was opened from (the pressed control, or the pointer), held to the menu's edge; without
  // one, out of the corner nearest where it was asked to open.
  const originX = from && at ? `${Math.round(Math.max(16, Math.min(width - 16, from.x - x)))}px` : mode === "pull" ? side : at && at.x - x <= 132 ? "left" : "right";

  return createPortal(
    <AnimatePresence>
      {open && (
        <MenuLayer
          key="menu"
          layer={layer}
          mode={mode}
          from={key ?? (mode === "pull" ? (from?.rect ?? null) : null)}
          opener={key ? (from?.el ?? null) : null}
          travel={mode === "pull" ? travel : 0}
          onClose={onClose}
          preview={preview}
          onPreview={onPreview}
          grown={grown}
          // A sheet dims the screen; a held thing's menu blurs it, as an iPhone's does; a button's menu leaves it as it is.
          backdrop={mode === "context" ? "held-veil" : mode === "sheet" ? "bg-black/35 dark:bg-black/55" : undefined}
          label={title ?? t("common.menu")}
          className={className}
          // It grows out of the corner nearest the point it was opened at.
          menuStyle={grown ? { left: Math.max(10, (window.innerWidth - 460) / 2), width: Math.min(460, window.innerWidth - 20), bottom: 10 + safeBottom() } : (mode === "desktop" || mode === "pull") && at ? { left: x, top: y, transformOrigin: `${originX} ${up ? "bottom" : "top"}` } : undefined}
        >
          {mode === "sheet" && <div className="h-2.5 shrink-0" aria-hidden />}
          {title && mode === "sheet" && <p className="px-5 pt-1.5 pb-2 text-center text-[13px] text-muted-foreground">{title}</p>}
          {note && (
            <p className={cn("text-muted-foreground", mode === "sheet" ? "px-6 pt-1 pb-3 text-center text-[14px] leading-snug" : "border-b border-foreground/[0.09] px-4 pt-3 pb-2.5 text-[13px] leading-snug")}>{note}</p>
          )}
          <div
            ref={listRef}
            className="no-scrollbar flex flex-col overflow-y-auto overscroll-contain"
            // Kept on the screen when a row opens in place under it: past the window's edge the card scrolls.
            style={grown ? { maxHeight: window.innerHeight - safeBottom() - 90 } : at && card ? { maxHeight: floor - y } : mode === "sheet" ? { maxHeight: "80dvh" } : undefined}
            onKeyDown={onMenuKey}
          >
            {grown ? (
              <MenuDrawerRows strip={strip} rows={list} onClose={onClose} />
            ) : (
              <>
            {/* The quick actions: a row of small tiles, icon over a short name, as an iPhone menu's top row. Their padding is
                in pixels, as the card's width is: in rem it grew with the largest text size and cut "Forward" short. */}
            {strip.length > 0 && (
              <div
                // On a phone's card each quick action is a small tile of its own, set in from the card's edge, rather than a
                // cell of one grey band split by lines.
                className={cn("grid", card ? "gap-1 pb-1" : mode === "sheet" ? "gap-1 px-3 pb-1" : "gap-1 pb-1")}
                style={{ gridTemplateColumns: `repeat(${strip.length}, minmax(0, 1fr))` }}
              >
                {strip.map((item) => (
                  <button
                    key={item.key}
                    role="menuitem"
                    aria-label={item.bare ? item.label : undefined}
                    onClick={() => {
                      onClose();
                      item.onSelect();
                    }}
                    className={cn(
                      (item.emoji || item.bare) && "min-h-[42px]! bg-transparent! p-0! active:scale-[0.82]!",
                      "focus-inset flex min-w-0 flex-col items-center justify-center gap-1 text-center transition-[background-color,scale] duration-fast focus-visible:bg-foreground/[0.08]",
                      card
                        ? "min-h-[58px] rounded-[26px] bg-foreground/[0.045] px-0 py-2 text-[12px] font-medium tracking-[-0.01em] hover:bg-foreground/[0.075] active:scale-[0.96] active:bg-foreground/[0.1]"
                        : mode === "sheet"
                          ? "rounded-2xl py-3 text-[13px] font-medium hover:bg-foreground/[0.06] active:bg-foreground/[0.1]"
                          : "rounded-xl py-2 text-[12px] font-medium hover:bg-foreground/[0.06] active:bg-foreground/[0.1]",
                      item.danger ? "text-(--danger)" : "text-foreground",
                    )}
                  >
                    {item.emoji ? (
                      <span className="emoji-text text-[25px] leading-none">{item.label}</span>
                    ) : (
                      <>
                        {item.icon && <item.icon size={item.bare ? 21 : card ? 19 : 17} strokeWidth={1.8} aria-hidden />}
                        {!item.bare && <span className={cn("w-full truncate", !card && "px-[2px]")}>{item.label}</span>}
                      </>
                    )}
                  </button>
                ))}
              </div>
            )}
            {list.map((item, i) => {
              const rowClass = cn(
                "focus-inset flex w-full items-center text-start transition-colors duration-fast",
                mode === "desktop" && "gap-3 rounded-xl px-3 py-2 text-[14px]",
                mode === "sheet" && "gap-3 px-5 py-3.5 text-[15.5px] active:bg-foreground/[0.1]",
                // The symbol, then the words, as an iPhone's menus have them now; the pressed row is a pill inside the panel.
                card && "min-h-[44px] gap-3.5 rounded-[22px] px-3.5 py-[5px] text-[17px] leading-[22px] tracking-[-0.025em] active:bg-foreground/[0.1]",
                "focus-inset hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.08]",
              );
              // Between groups a hairline; between items nothing.
              // (On a card the quick actions' tiles stand apart on their own, so the first row needs nothing over it; a group starts
              // under a full-width hairline with a little air round it.)
              // One true hairline everywhere on a card (half a pixel, the same tint): a group's line runs the card's width, an
              // item's starts at the words. (A whole pixel with air round it read as a thick grey bar on a phone's screen.)
              const sep = card
                ? item.divider
                  ? <div className="mx-[18px] my-1.5 h-[0.75px] bg-foreground/[0.12]" />
                  : null
                : (item.divider || (i === 0 && strip.length > 0)) && <div className="my-1.5 h-px bg-foreground/10 md:mx-2" />;
              if (item.children?.length) {
                const isOpen = expanded === item.key;
                return (
                  <div key={item.key}>
                    {sep}
                    <button
                      role="menuitem"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setExpanded(isOpen ? null : item.key);
                        // Each row 44 px and its hairline.
                        onGrow?.(isOpen ? 0 : (item.children?.length ?? 0) * 45);
                      }}
                      // Opened, the row takes the tint of what it opens, easing into it, so the row and its choices read as one
                      // block that grew out of it; shut, it eases back to the card's own colour.
                      className={cn(rowClass, "text-foreground transition-[background-color] duration-300 ease-out", isOpen && !card && "bg-foreground/[0.04]")}
                    >
                      {item.icon && <item.icon size={card ? 21 : desktop ? 16 : 19} strokeWidth={card ? 1.9 : 1.8} className={cn("shrink-0", !card && "opacity-80")} />}
                      <span className="flex-1">{item.label}</span>
                      <ChevronDown size={card ? 19 : 15} strokeWidth={2} aria-hidden className={cn("shrink-0 opacity-70 transition-transform duration-200 ease-out", isOpen && "rotate-180")} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && mode !== "pull" && (
                        <motion.div
                          key="open"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: "spring", visualDuration: 0.28, bounce: 0 }}
                          onAnimationComplete={(def) => {
                            // Opened near the foot of the card: brought into view.
                            if (typeof def === "object" && def && "height" in def && def.height === "auto")
                              listRef.current?.querySelector(`[data-menu-group="${item.key}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                          }}
                          className="overflow-hidden"
                        >
                          <div data-menu-group={item.key} className={cn(!card && mode === "desktop" && "ps-3")}>
                            {item.children.map((child) => (
                              <div key={child.key}>
                                <button
                                  role="menuitem"
                                  onClick={() => {
                                    onClose();
                                    child.onSelect();
                                  }}
                                  className={cn(rowClass, child.danger ? "text-(--danger)" : "text-foreground")}
                                >
                                  {child.icon && <child.icon size={card ? 21 : desktop ? 16 : 19} strokeWidth={card ? 1.9 : 1.8} className={cn("shrink-0", !card && "opacity-80")} />}
                                  <span className="flex-1">{child.label}</span>
                                  {child.hint && <span className={cn("text-muted-foreground", card ? "text-[15px]" : "text-[12px]")}>{child.hint}</span>}
                                </button>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }
              return (
                <div key={item.key}>
                  {sep}
                  <button
                    role="menuitem"
                    data-opens-call={item.opensCall || undefined}
                    onClick={() => {
                      onClose();
                      item.onSelect();
                    }}
                    className={cn(rowClass, item.danger ? "text-(--danger)" : "text-foreground")}
                  >
                    {item.icon && <item.icon size={card ? 21 : desktop ? 16 : 19} strokeWidth={card ? 1.9 : 1.8} className={cn("shrink-0", !card && "opacity-80")} />}
                    {item.detail && card ? (
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{item.label}</span>
                        <span className="truncate text-[13.5px] leading-tight tracking-normal text-muted-foreground">{item.detail}</span>
                      </span>
                    ) : (
                      <span className="flex-1">{item.label}</span>
                    )}
                    {item.detail && !card && <span className="text-[12px] text-muted-foreground">{item.detail}</span>}
                    {item.hint && <span className={cn("text-muted-foreground", card ? "text-[15px]" : "text-[12px]")}>{item.hint}</span>}
                  </button>
                </div>
              );
            })}
              </>
            )}
          </div>
        </MenuLayer>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// All of a menu, as its drawer has it: the quick ones as tiles across the top, the rest as rows on cards (a card for each part of
// the list), each its symbol on a soft tile and its words. What was behind More stands in a card of its own.
function MenuDrawerRows({ strip, rows, onClose }: { strip: MenuItem[]; rows: MenuItem[]; onClose: () => void }) {
  const parts: MenuItem[][] = [];
  for (const r of rows) {
    const own = r.children?.length ? r.children.map((c, i) => (i ? c : { ...c, divider: true })) : [r];
    for (const o of own) {
      if (!parts.length || o.divider) parts.push([]);
      parts[parts.length - 1].push(o);
    }
  }
  const go = (item: MenuItem) => () => {
    onClose();
    item.onSelect();
  };
  return (
    <div data-menu-drawer className="flex flex-col gap-2.5 px-2.5 pt-2 pb-3">
      <span aria-hidden className="mx-auto h-[5px] w-[38px] rounded-full bg-foreground/[0.18]" />
      {strip.length > 0 && (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${strip.length}, minmax(0, 1fr))` }}>
          {strip.map((item) => (
            <button key={item.key} role="menuitem" type="button" onClick={go(item)} className={cn("focus-inset flex min-w-0 flex-col items-center gap-1.5 rounded-[18px] glass-tile px-1 pt-3 pb-2.5 text-[12.5px] font-medium transition-transform active:scale-[0.95]", item.danger ? "text-(--danger)" : "text-foreground")}>
              {item.icon && <item.icon size={21} strokeWidth={1.8} aria-hidden />}
              <span className="w-full truncate text-center">{item.label}</span>
            </button>
          ))}
        </div>
      )}
      {parts.map((part) => (
        <div key={part[0].key} className="overflow-hidden rounded-[22px] glass-tile">
          {part.map((item, i) => (
            <button key={item.key} role="menuitem" type="button" onClick={go(item)} className={cn("focus-inset flex min-h-[56px] w-full items-center gap-3.5 px-3.5 text-start text-[15.5px] font-medium active:bg-foreground/[0.06]", item.danger ? "text-(--danger)" : "text-foreground")}>
              <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-[12px]", item.danger ? "bg-(--danger)/12" : "bg-foreground/[0.065]")}>{item.icon && <item.icon size={19} strokeWidth={1.8} aria-hidden />}</span>
              <span className={cn("flex min-h-[56px] min-w-0 flex-1 items-center gap-2 pe-1", i > 0 && "shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_7%,transparent)]")}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{item.label}</span>
                  {item.detail && <span className="block truncate text-[13px] font-normal text-muted-foreground">{item.detail}</span>}
                </span>
                {item.hint && <span className="text-[14px] font-normal text-muted-foreground">{item.hint}</span>}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

// A menu's layer: the dimmed screen, on a phone what was held lifted above it, and the menu itself. Its coming and going run
// on the compositor (element.animate), like a sheet's: on a computer a quick fade and scale out of the corner it was opened
// at; on a phone the menu slides up on the smooth spring while the held thing rises with a little give, and both leave
// quickly on iOS's curve.
type MenuMode = "desktop" | "pull" | "context" | "sheet";
// A card riding in with what it hangs from: from `travel` back along that thing's way, to its place, on that thing's spring.
function rideFrom(el: HTMLElement, travel: number): Animation | null {
  if (Math.abs(travel) < 1 || motionReduced()) return null;
  const ride = springCss(0.34, 0.18);
  return el.animate([{ translate: `0 ${-travel}px` }, { translate: "0 0" }], { duration: ride.duration, easing: ride.easing });
}
// An iPhone menu card's width.
const CARD_W = 256;

// A button's box as a clip on a menu card: where the card is the button, before it grows (or after it has gone back). Only for
// a button-sized control near the card (a ⋯, a bar's key), not a whole row a card was opened from.
function morphFrom(el: HTMLElement, from: DOMRect | null | undefined): string | null {
  if (!from || from.width > 120 || from.height > 80) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || from.left > r.right + 40 || from.right < r.left - 40 || from.top > r.bottom + 40 || from.bottom < r.top - 60) return null;
  const round = Math.min(from.width, from.height) / 2;
  const px = (n: number) => `${Math.round(n)}px`;
  return `inset(${px(from.top - r.top)} ${px(r.right - from.right)} ${px(r.bottom - from.bottom)} ${px(from.left - r.left)} round ${px(round)})`;
}

// Where the drawer comes from: its panel moved up to the card's top and cut to the card's size, then whole and in its place.
function drawerFrom(el: HTMLElement, card: DOMRect): [Keyframe, Keyframe] {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const left = card.x - el.offsetLeft;
  return [
    { translate: `0 ${card.y - el.offsetTop}px`, clipPath: `inset(0px ${Math.max(0, w - left - card.width)}px ${Math.max(0, h - card.height)}px ${Math.max(0, left)}px round 32px)` },
    { translate: "0 0", clipPath: "inset(0px 0px 0px 0px round 32px)" },
  ];
}

function MenuLayer({
  layer,
  mode,
  from = null,
  opener = null,
  travel = 0,
  onClose,
  preview,
  onPreview,
  backdrop,
  label,
  menuStyle,
  grown = false,
  className,
  children,
}: {
  // The card has opened out into a drawer.
  grown?: boolean;
  className?: string;
  layer: string;
  mode: MenuMode;
  // The control it was opened from: a button's card grows out of it and goes back into it, as Telegram's do.
  from?: DOMRect | null;
  // The key the card grew out of.
  opener?: HTMLElement | null;
  travel?: number;
  onClose: () => void;
  preview?: ReactNode;
  onPreview?: () => void;
  backdrop?: string;
  label: string;
  menuStyle?: CSSProperties;
  children: ReactNode;
}) {
  const shade = useRef<HTMLDivElement>(null);
  const lifted = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const born = useRef(0);
  const melt = useRef<Melt | null>(null);
  const ride = useRef<Animation | null>(null);
  const travelNow = useRef(travel);
  useLayoutEffect(() => {
    travelNow.current = travel;
  });
  useLayoutEffect(() => {
    born.current = performance.now();
    return () => melt.current?.drop();
  }, []);
  // A held thing's card: a notice at the foot waits under the frost with the rest of the screen (globals.css, data-holding).
  useEffect(() => {
    if (mode !== "context") return;
    const html = document.documentElement;
    html.setAttribute("data-holding", "");
    return () => html.removeAttribute("data-holding");
  }, [mode]);
  const column = useRef<HTMLDivElement>(null);
  const armed = useRef(false);
  const [present, safeToRemove] = usePresence();
  useLayoutEffect(() => {
    const el = menu.current;
    if (!el) return;
    const quiet = motionReduced();
    shade.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: quiet ? 120 : 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    if (quiet) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
      return;
    }
    const button = mode === "pull" || (mode === "desktop" && opener) ? morphFrom(el, from) : null;
    if (mode === "desktop" && !button) {
      const grow = springCss(0.24, 0.08);
      el.animate([{ transform: "scale(0.9)" }, { transform: "none" }], { duration: grow.duration, easing: grow.easing });
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
      return;
    }
    if (mode === "context" && column.current) {
      // The held thing and its card arrive as one piece, together, on one spring: neither leads the other in from its own side.
      const rise = springCss(0.34, 0.14);
      column.current.animate([{ transform: "translateY(22px) scale(0.92)" }, { transform: "none" }], { duration: rise.duration, easing: rise.easing });
      column.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      return;
    }
    const melts = menuMelt();
    if (button && opener && from && melts) {
      // A drop of glass swells out of the key into the card, and shrinks back into it on closing (lib/menu-melt.ts).
      melt.current = melts(el, from, opener);
      melt.current.open();
      return;
    }
    if (mode === "pull" || mode === "context" || button) {
      // The card unfolds out of the corner it hangs from on a lively spring, and is solid almost at once. From half its size,
      // not a speck: grown from a speck, its words were seen tiny and squeezed for the first few frames.
      const pop = springCss(0.36, 0.14);
      el.animate([{ transform: "scale(0.35)" }, { transform: "none" }], { duration: pop.duration, easing: pop.easing });
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
      // Riding along with what it hangs from, on that thing's own spring (`translate`, apart from the pop on `transform`).
      ride.current = rideFrom(el, travel);
    } else {
      const rise = springCss(0.34, 0);
      el.animate([{ transform: "translateY(calc(100% + 8px))" }, { transform: "none" }], { duration: rise.duration, easing: rise.easing });
    }
    if (lifted.current) {
      const lift = springCss(0.34, 0.18);
      lifted.current.animate([{ transform: "translateY(28px) scale(0.88)" }, { transform: "none" }], { duration: lift.duration, easing: lift.easing });
      lifted.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
    }
    // Only as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Opened out: the panel is laid where the drawer goes, and is seen going there from the card's own place and size.
  const cardAt = useRef<DOMRect | null>(null);
  useLayoutEffect(() => {
    const el = menu.current;
    if (!el) return;
    if (!grown) {
      cardAt.current = new DOMRect(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight);
      return;
    }
    melt.current?.drop();
    melt.current = null;
    const card = cardAt.current;
    if (!card || motionReduced()) return;
    const grow = springCss(0.44, 0.12);
    el.animate(drawerFrom(el, card), { duration: grow.duration, easing: grow.easing });
    for (const part of el.children) part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.5 }, { opacity: 1 }], { duration: grow.duration });
  }, [grown]);
  // Its holder hands it a new "safe to remove" at each render while it goes: read at the end, not a reason to go again.
  const removed = useEffectEvent(() => safeToRemove?.());
  useEffect(() => {
    if (present) return;
    const el = menu.current;
    if (!el) return void removed();
    const quiet = motionReduced();
    for (const part of [shade.current, lifted.current, el]) if (part) part.style.pointerEvents = "none";
    // Each part goes from where it is: a menu closed while it is still coming in (a second tap, Back, a tap on the shade) turns
    // round there and goes, rather than jumping to fully open first and then going.
    const now = (node: HTMLElement) => {
      const cs = getComputedStyle(node);
      return { opacity: cs.opacity, transform: cs.transform === "none" ? "none" : cs.transform };
    };
    if (shade.current) shade.current.animate([{ opacity: getComputedStyle(shade.current).opacity }, { opacity: 0 }], { duration: quiet ? 120 : 200, easing: "ease-out", fill: "forwards" });
    if (mode === "context" && column.current) {
      // Long enough to be seen going, and eased in and out, so it shrinks away rather than blinking out (a fast-out curve had
      // it at a third of its strength by the second frame).
      const out = column.current.animate([now(column.current), { opacity: 0, transform: quiet ? "none" : "scale(0.94)" }], { duration: 240, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" });
      void out.finished.catch(() => {}).then(() => removed());
      return;
    }
    if (lifted.current) lifted.current.animate([now(lifted.current), { opacity: 0, transform: "translateY(10px) scale(0.95)" }], { duration: 220, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" });
    if (melt.current && !quiet) {
      void melt.current.close().then(() => removed());
      return;
    }
    if (grown && !quiet && cardAt.current) {
      // Back into the card, and gone with it.
      const [small, whole] = drawerFrom(el, cardAt.current);
      const back = el.animate([{ ...whole, opacity: 1 }, { opacity: 1, offset: 0.45 }, { ...small, opacity: 0 }], { duration: 300, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
      return void back.finished.catch(() => {}).then(() => removed());
    }
    const was = now(el);
    const run = quiet || mode === "desktop"
      ? el.animate([was, { opacity: 0, transform: quiet ? "none" : "scale(0.94)" }], { duration: 200, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" })
      : mode === "sheet"
        ? el.animate([{ transform: was.transform }, { transform: "translateY(calc(100% + 8px))" }], { duration: 280, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" })
        : // A card folds back into the corner it hangs from, gone before the screen behind it has cleared, so it never lingers
          // as a ghost over the messages coming back into view. Hung under something going back to its place (a held message
          // settling), it rides down with that thing as it folds, rather than shrinking where the thing was.
          el.animate(
            [
              { ...was, translate: "0 0", offset: 0 },
              { opacity: 0, offset: 0.62 },
              { opacity: 0, transform: "scale(0.6)", translate: `0 ${Math.round(-travelNow.current)}px`, offset: 1 },
            ],
            { duration: 240, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" },
          );
    void run.finished.catch(() => {}).then(() => removed());
  }, [present, mode, grown]);
  // Moved while open (what it hangs from rose to make room for a row opening in it): it glides to its new place on the
  // same spring, through `translate`, which leaves its coming and going (on `transform`) alone.
  const atTop = typeof menuStyle?.top === "number" ? menuStyle.top : null;
  const wasTop = useRef(atTop);
  useLayoutEffect(() => {
    const el = menu.current;
    const before = wasTop.current;
    wasTop.current = atTop;
    if (!el || before === null || atTop === null || Math.abs(before - atTop) < 1 || motionReduced()) return;
    // Placed again as it opens, before anything of it has been drawn (what it hangs from measured the card and made room for
    // it): no glide from a place it was never seen at. A card riding in with what it hangs from starts its ride again, from
    // that thing's start, on the newest numbers.
    if (performance.now() - born.current < 120) {
      if (ride.current) {
        ride.current.cancel();
        ride.current = rideFrom(el, travelNow.current);
      }
      return;
    }
    const glide = springCss(0.34, 0.18);
    el.animate([{ translate: `0 ${before - atTop}px` }, { translate: "0 0" }], { duration: glide.duration, easing: glide.easing });
  }, [atTop]);
  // The held thing rises out of the screen with its menu card under it, and settles with a little spring.
  const lift = preview && (
    <div className="pointer-events-none relative flex min-h-0 shrink items-center justify-center self-center overflow-hidden pb-2.5">
      <div
        ref={lifted}
        data-menu-preview
        className="pointer-events-auto flex max-h-full min-h-0 origin-bottom flex-col"
        onClick={() => {
          onClose();
          onPreview?.();
        }}
      >
        {preview}
      </div>
    </div>
  );
  const list = (
    <div
      ref={menu}
      role="menu"
      aria-label={label}
      style={menuStyle}
      className={cn(
        "pointer-events-auto relative shrink-0 overflow-hidden",
        // A phone's card is crisp on the frosted screen; a computer's menu and a sheet keep the menu's own face.
        mode === "context" ? "crisp-face w-[256px] rounded-[32px] p-1.5" : mode === "pull" ? cn("menu-glass rounded-[32px]", grown ? "p-0" : "w-[256px] p-1.5") : "menu-glass",
        mode === "desktop" && "absolute w-[264px] rounded-[20px] p-1.5",
        // With no point to open at: iOS's action sheet, a panel of glass clear of the screen's sides and foot.
        mode === "sheet" && "mx-2 mb-[max(8px,env(safe-area-inset-bottom))] rounded-[34px] pb-2 sm:mx-auto sm:w-full sm:max-w-[380px]",
        mode === "pull" && "absolute",
        mode === "context" && "origin-top-left rtl:origin-top-right",
        className,
      )}
    >
      {children}
    </div>
  );
  return (
    <div className={cn("fixed inset-0", mode === "context" ? "flex flex-col justify-center px-4 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+16px)]" : mode === "sheet" ? "flex flex-col justify-end" : "block", layer)}>
      <div
        ref={shade}
        className={cn("absolute inset-0 transition-[background-color] duration-300", backdrop, grown && "bg-black/20 dark:bg-black/40")}
        // Only a press that starts on the shade closes the menu: the finger that held something to open it lifts over the
        // shade, and that lift (and the click a browser makes of it) must not close what it just opened.
        onPointerDown={() => {
          armed.current = true;
        }}
        onClick={() => {
          if (armed.current) onClose();
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          if (armed.current) onClose();
        }}
      />
      {mode === "context" ? (
        // The held thing and its card as one column in the middle of the screen, the card hanging from its leading edge.
        <div ref={column} className="pointer-events-none relative flex max-h-full min-h-0 w-fit max-w-full origin-center flex-col items-start self-center">
          {lift}
          {list}
        </div>
      ) : (
        list
      )}
    </div>
  );
}

// One line of a settings or info list: an icon tile, a title, a line under it (often the current value), and a
// switch, a value or a chevron at the end. A chevron shows on any row that opens something (a page, a sheet),
// unless `chevron` is false; rows that act at once pass false. Destructive rows tint their tile and words red.
export function Row({
  icon: Icon,
  leading,
  title,
  subtitle,
  subtitleLines = 2,
  trailing,
  value,
  href,
  replace,
  onClick,
  danger,
  active,
  className,
  chevron = true,
}: {
  icon?: LucideIcon;
  // In place of the icon, a mark of the row's own (a device's browser and system, on Linked devices).
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  // How many lines the line under the title may take before it is cut: three where a second fact sits on its own line (a
  // device's address under its activity, which on a phone beside a button already takes two).
  subtitleLines?: 2 | 3;
  trailing?: ReactNode;
  // A short value at the end, before the chevron: a count, "None".
  value?: ReactNode;
  href?: string;
  // The link takes this screen's place in the history instead of adding to it (a chat opened beside its list on a computer, so
  // the list's back arrow leaves the list in one step).
  replace?: boolean;
  onClick?: () => void;
  danger?: boolean;
  // The page this row opens is the one on screen (the settings list beside a section on a computer).
  active?: boolean;
  className?: string;
  chevron?: boolean;
}) {
  // The row's own content: an icon, the words and a value.
  const main = (
    <>
      {leading ??
        (Icon && (
          // The icon sits on the card's own inset, so it lines up with the label over the card and the words start one
          // step after it.
          <span data-row-icon className={cn("grid h-9 w-6 shrink-0 place-items-center", danger ? "text-(--danger)" : "text-foreground")}>
            <Icon size={22} strokeWidth={1.8} />
          </span>
        ))}
      <span className="min-w-0 flex-1">
        {/* A row's name is never cut short: it wraps for as many lines as it needs. */}
        <span className={cn("block text-[15.5px] leading-snug font-medium [overflow-wrap:anywhere]", danger && "text-(--danger)")}>{title}</span>
        {subtitle && <span className={cn("mt-0.5 text-[13px] leading-snug text-muted-foreground", subtitleLines === 3 ? "line-clamp-3" : "line-clamp-2")}>{subtitle}</span>}
      </span>
      {value !== undefined && value !== null && <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{value}</span>}
    </>
  );
  // A control at the end (a switch, a count). It is never inside the row's own button, so controls are not nested.
  const sideRef = useRef<HTMLDivElement>(null);
  const side = trailing ? (
    <span className="flex shrink-0 items-center" onClick={(e) => e.stopPropagation()}>
      {trailing}
    </span>
  ) : null;
  const chevronEnd = chevron && (href || onClick) && !trailing ? <ChevronRight size={18} aria-hidden className="-me-1 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" /> : null;
  // On a computer, the tint under the pointer is its card's, gliding from row to row (RowsCard, useHoverGlide); the open row
  // keeps its own.
  const glideRow = active ? "off" : "";
  const base = cn(
    // As a row of an iPhone's list: a press lights it at once (no shrinking inside its card), and letting go fades the light
    // out a little slower; a pointer over it lights it gently.
    "group focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-[background-color] duration-[260ms] ease-out hover:bg-foreground/[0.065] hover:duration-100 active:bg-foreground/[0.08] active:duration-0 md:min-h-[56px] md:py-2.5",
    active && "bg-foreground/[0.06] hover:bg-foreground/[0.06]",
    className,
  );
  if (href) {
    return (
      <Link scroll={false} href={href} replace={replace} data-replace={replace || undefined} data-glide-row={glideRow} className={cn(base, "focus-inset focus-visible:bg-foreground/[0.06]")} aria-current={active ? "page" : undefined}>
        {main}
        {side}
        {chevronEnd}
      </Link>
    );
  }
  if (onClick && trailing) {
    // The row's action is a button of its own, beside its control, so the control is not nested inside a button.
    return (
      <div data-glide-row={glideRow} className={cn("group flex w-full items-center pe-4 transition-colors duration-[260ms] ease-out hover:bg-foreground/[0.065] hover:duration-100 active:bg-foreground/[0.08] active:duration-0", active && "bg-foreground/[0.06] hover:bg-foreground/[0.06]", className)}>
        <button type="button" onClick={onClick} className="focus-inset flex min-h-[60px] min-w-0 flex-1 items-center gap-3.5 ps-4 py-3 text-start md:min-h-[56px] md:py-2.5">
          {main}
        </button>
        {side}
      </div>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} data-glide-row={glideRow} className={cn(base, "focus-inset cursor-pointer focus-visible:bg-foreground/[0.06]")}>
        {main}
        {chevronEnd}
      </button>
    );
  }
  if (trailing) {
    // A row with a switch: tapping anywhere on the row, its padding included, flips the switch. The switch's own
    // taps stop at its wrapper (side), so one tap is one flip.
    return (
      <div
        ref={sideRef}
        onClick={() => sideRef.current?.querySelector<HTMLElement>('[role="switch"]:not([aria-disabled="true"])')?.click()}
        data-glide-row={glideRow}
        className={cn(base, "cursor-pointer")}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3.5 text-start">{main}</span>
        {side}
        {chevronEnd}
      </div>
    );
  }
  return (
    <div className={base} data-glide-row="off">
      {main}
      {side}
      {chevronEnd}
    </div>
  );
}

// A row of chips that scrolls sideways: a mouse can drag it and throw it (let go while moving, it carries on and slows to a
// stop, as a finger's flick does), a click after a drag does nothing, and the wheel moves it. A mouse wheel's steps glide
// rather than jump; a trackpad's, already smooth, are followed as they come.
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean; id: number; trail: { x: number; t: number }[] } | null>(null);
  // The one glide running (a throw or a wheel step), stopped by anything that moves the row itself.
  const glide = useRef<{ raf: number; target?: number } | null>(null);
  const stop = () => {
    if (glide.current) cancelAnimationFrame(glide.current.raf);
    glide.current = null;
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      // The page-wide handler (side-scroll.ts) may have turned it already.
      if (e.defaultPrevented || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      const step = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      // A trackpad sends many small steps, already eased: followed as they come.
      if (Math.abs(step) < 40 || motionReduced()) {
        stop();
        el.scrollLeft += step;
        return;
      }
      // A mouse wheel's notch: glides to where it points, a further notch carrying on from where the last was going.
      const max = el.scrollWidth - el.clientWidth;
      const from = glide.current?.target ?? el.scrollLeft;
      const target = Math.max(0, Math.min(max, from + step));
      if (glide.current) cancelAnimationFrame(glide.current.raf);
      const run = { raf: 0, target };
      glide.current = run;
      const tick = () => {
        const left = el.scrollLeft;
        const next = left + (target - left) * 0.22;
        el.scrollLeft = Math.abs(target - next) < 0.5 ? target : next;
        if (el.scrollLeft !== target && glide.current === run) run.raf = requestAnimationFrame(tick);
        else if (glide.current === run) glide.current = null;
      };
      run.raf = requestAnimationFrame(tick);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", wheel);
      stop();
    };
  }, []);
  // Let go while moving: the row carries on at the speed it had and eases to a stop (about the way a phone's list does).
  const fling = (el: T, velocity: number) => {
    if (Math.abs(velocity) < 0.08 || motionReduced()) return;
    let v = velocity;
    let last = performance.now();
    const run = { raf: 0 };
    glide.current = run;
    const tick = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      const before = el.scrollLeft;
      el.scrollLeft = before + v * dt;
      v *= Math.pow(0.995, dt);
      // Stopped by its own slowing, or by the end of the row.
      if (Math.abs(v) > 0.02 && el.scrollLeft !== before && glide.current === run) run.raf = requestAnimationFrame(tick);
      else if (glide.current === run) glide.current = null;
    };
    run.raf = requestAnimationFrame(tick);
  };
  return {
    ref,
    onPointerDown: (e: ReactPointerEvent<T>) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return;
      stop();
      drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false, id: e.pointerId, trail: [{ x: e.clientX, t: e.timeStamp }] };
    },
    onPointerMove: (e: ReactPointerEvent<T>) => {
      const d = drag.current;
      const el = ref.current;
      if (!d || !el || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 5) return;
      if (!d.moved) {
        d.moved = true;
        // Held from here on, so the drag carries on if the mouse leaves the row.
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = d.left - dx;
      d.trail.push({ x: e.clientX, t: e.timeStamp });
      if (d.trail.length > 6) d.trail.shift();
    },
    onPointerUp: (e: ReactPointerEvent<T>) => {
      const d = drag.current;
      const el = ref.current;
      if (d?.moved && el) {
        // The speed over the last few moves (pixels a millisecond), if the mouse was still moving when it let go.
        const recent = d.trail.filter((p) => e.timeStamp - p.t < 100);
        if (recent.length >= 2) {
          const a = recent[0];
          const b = recent[recent.length - 1];
          if (b.t > a.t) fling(el, -(b.x - a.x) / (b.t - a.t));
        }
        window.setTimeout(() => (drag.current = null), 0);
      } else drag.current = null;
    },
    onPointerCancel: () => {
      drag.current = null;
    },
    onClickCapture: (e: ReactMouseEvent<T>) => {
      if (drag.current?.moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };
}

// The heading over a group of rows, or over a control that stands alone (a segmented choice).
export function SectionLabel({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <h3 id={id} className={cn("arrive px-4 pb-2 text-[12.5px] font-semibold text-muted-foreground", className)}>
      {children}
    </h3>
  );
}

// A card of rows with a heading over it and a note under it. `plain` leaves out the card, for a control that
// has its own surface (a segmented choice), so it still lines up with the groups around it.
export function Group({ title, note, children, className, plain = false }: { title?: string; note?: ReactNode; children: ReactNode; className?: string; plain?: boolean }) {
  return (
    <section className={cn("mb-6", className)}>
      {/* A label and a note sit in from the edge by the same step whether the group is a card or a plain control (a
          segmented row), so every label on a page starts on one line. */}
      {title && <SectionLabel>{title}</SectionLabel>}
      {plain ? children : <RowsCard>{children}</RowsCard>}
      {note && <p className="px-4 pt-2.5 text-[13px] leading-relaxed text-muted-foreground">{note}</p>}
    </section>
  );
}

// The card a group's rows sit in. Rows come and go in it without a jump: when a row is added or taken away (a switch that
// brings its options, a choice that hides one), the card glides to its new height and the rows that moved slide to their new
// places, and a new row fades in once there is room for it. A row whose own height eases (one opening) is simply followed.
const ROWS = springCss(0.3, 0);

// Items that glide to their new places when the list's order changes (a chat moving to the top, one leaving, a shortcut
// coming), on the compositor. Each item carries `data-flip` with its key, directly inside `box`. It measures only when
// `order` changed, before and after that one change, and never on the list's other redraws: a motion `layout` on every row
// measured the whole page twice on each of them.
type FlipProps = { order: string; box: RefObject<HTMLElement | null>; children: ReactNode };
// The colour a list is drawn on, made solid: the first background from it up that is mostly opaque (a sidebar's frosted
// colour counts as its own colour).
function groundOf(el: HTMLElement | null): string {
  for (let at: HTMLElement | null = el; at; at = at.parentElement) {
    const m = /^([a-z-]+)\((.*)\)$/.exec(getComputedStyle(at).backgroundColor);
    if (!m) continue;
    // rgb(r, g, b, a) or rgba(...) with commas, or the newer kinds with " / a" (oklch, color(...)).
    const [main, slash] = m[2].split("/");
    const commas = main.split(",");
    const alpha = slash !== undefined ? parseFloat(slash) : commas.length === 4 ? parseFloat(commas[3]) : 1;
    if (!(alpha > 0.5)) continue;
    const fn = m[1] === "rgba" ? "rgb" : m[1];
    return `${fn}(${(commas.length === 4 ? commas.slice(0, 3).join(",") : main).trim()})`;
  }
  return "";
}
const flips = new WeakMap<Element, Animation>();
export class FlipList extends Component<FlipProps> {
  getSnapshotBeforeUpdate(prev: Readonly<FlipProps>): Map<string, DOMRect> | null {
    const box = this.props.box.current;
    if (prev.order === this.props.order || !box || motionReduced()) return null;
    const at = new Map<string, DOMRect>();
    for (const el of box.querySelectorAll<HTMLElement>(":scope > [data-flip]")) at.set(el.dataset.flip!, el.getBoundingClientRect());
    return at;
  }
  // When the list first drew: a new order that comes in just after (the first sync as the app opens) isn't something the
  // person did, so the rows that moved brighten in where they now are rather than sliding through each other.
  private born = typeof performance === "undefined" ? 0 : performance.now();
  componentDidUpdate(_prev: Readonly<FlipProps>, _state: unknown, at: Map<string, DOMRect> | null) {
    const box = this.props.box.current;
    if (!at || !box) return;
    const items = [...box.querySelectorAll<HTMLElement>(":scope > [data-flip]")];
    // Any glide still going stops where it is first, so the new one starts from what is on screen.
    for (const el of items) flips.get(el)?.cancel();
    const settling = performance.now() - this.born < 1500;
    // A row gliding past others carries the list's own colour, and the one going furthest up passes over the rest, so
    // the words of two rows never show through each other on the way.
    const ground = settling ? "" : groundOf(box);
    for (const el of items) {
      const was = at.get(el.dataset.flip!);
      if (!was) continue;
      const now = el.getBoundingClientRect();
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      if (settling) {
        flips.set(el, el.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }));
        continue;
      }
      const run = el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: ROWS.duration, easing: ROWS.easing, composite: "add" });
      if (ground) {
        const lift = el.style.cssText;
        el.style.background = ground;
        el.style.position = el.style.position || "relative";
        el.style.zIndex = String(Math.max(1, Math.round(dy / 10) + 50));
        const done = () => {
          el.style.cssText = lift;
        };
        run.onfinish = done;
        run.oncancel = done;
      }
      flips.set(el, run);
    }
  }
  render() {
    return this.props.children;
  }
}
// A row going from a list (a chat deleted, archived, or filtered away), the way an iPhone's Mail and Messages do it: it
// stays where it was and closes up, its contents fading and settling back a touch while the space it took shuts on one
// spring, so the rows under it rise into the gap together rather than sliding over a row still fading out under them.
// Used as the list's item in place of a motion.li, inside the list's AnimatePresence (in its plain mode, so the row keeps its
// place while it goes).
const CLOSE_UP = springCss(0.34, 0);
export const ClosingRow = forwardRef<HTMLLIElement, ComponentProps<typeof motion.li>>(function ClosingRow({ children, ...rest }, outer) {
  const [present, safeToRemove] = usePresence();
  const own = useRef<HTMLLIElement | null>(null);
  // Said once the commit is through (as FlipFold's): a row gone at once told its list before the list had noted it was leaving.
  const removed = useEffectEvent(() => {
    const go = safeToRemove;
    queueMicrotask(() => go?.());
  });
  useLayoutEffect(() => {
    if (present) return;
    const el = own.current;
    if (!el || motionReduced()) return void removed();
    const h = el.getBoundingClientRect().height;
    el.style.overflow = "hidden";
    el.style.pointerEvents = "none";
    const face = el.firstElementChild as HTMLElement | null;
    face?.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.965)" }], { duration: CLOSE_UP.duration * 0.62, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "forwards" });
    const run = el.animate([{ height: `${h}px` }, { height: "0px" }], { duration: CLOSE_UP.duration, easing: CLOSE_UP.easing, fill: "forwards" });
    const done = () => removed();
    run.onfinish = done;
    run.oncancel = done;
  }, [present]);
  return (
    <motion.li
      ref={(el: HTMLLIElement | null) => {
        own.current = el;
        if (typeof outer === "function") outer(el);
        else if (outer) outer.current = el;
      }}
      {...rest}
    >
      {children}
    </motion.li>
  );
});

export function RowsCard({ children, className }: { children: ReactNode; className?: string }) {
  const clip = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  // On a computer, one tint under the pointer for the card's rows, gliding from row to row (useHoverGlide). One ref for
  // both, kept the same from render to render (a new function each time would be called again at every render).
  const glideRef = useHoverGlide<HTMLDivElement>();
  const setRows = useCallback(
    (el: HTMLDivElement | null) => {
      rows.current = el;
      glideRef.current = el;
    },
    [glideRef],
  );
  const still = useReduceMotion();
  useLayoutEffect(() => {
    const box = clip.current;
    const list = rows.current;
    if (!box || !list) return;
    let h = list.offsetHeight;
    let tops = new Map<Element, number>();
    const record = () => {
      tops = new Map();
      for (const c of list.children) tops.set(c, (c as HTMLElement).offsetTop);
    };
    record();
    let run: Animation | null = null;
    const ro = new ResizeObserver(() => {
      const next = list.offsetHeight;
      const from = run ? box.offsetHeight : h;
      const before = h;
      h = next;
      // A card that had no size (its page was out of view, under a section on a phone, or not laid out yet) is drawn at its
      // size when it shows: its rows don't grow into place every time the page comes back.
      if (still || before === 0 || Math.abs(next - from) <= 24 || box.offsetParent === null) {
        record();
        return;
      }
      run?.cancel();
      const mine = box.animate([{ height: `${from}px` }, { height: `${next}px` }], { duration: ROWS.duration, easing: ROWS.easing });
      run = mine;
      mine.onfinish = () => {
        if (run === mine) run = null;
      };
      for (const c of list.children) {
        const el = c as HTMLElement;
        const was = tops.get(c);
        if (was === undefined) {
          // New: it waits until the rows around it have mostly made room, then fades in.
          el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 110, easing: "ease-out", fill: "backwards" });
          continue;
        }
        const dy = was - el.offsetTop;
        if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: ROWS.duration, easing: ROWS.easing });
      }
      record();
    });
    ro.observe(list);
    return () => {
      ro.disconnect();
      run?.cancel();
    };
  }, [still]);
  return (
    <div className={cn("glass scroll-rise arrive overflow-hidden rounded-[22px]", className)}>
      <div ref={clip} className="overflow-hidden">
        <div
          ref={setRows}
          data-hover-glide="tint"
          className="inset-rows relative isolate"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

// Where you are in a few steps, as a phone's own set-up pages show it: a dot for each step, the one you're on drawn out into
// a short bar that leads the way along them. Done ones are ink, ones to come are faint. Used by creating an account and by
// setting up Meet people, so every set-up in Parley shows its steps the same way.
// `name` says what the steps are of (a screen reader reads it with the step: "Create account, step 1 of 4").
export function StepDots({ count, at, label, name, className }: { count: number; at: number; label: string; name: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={name} aria-valuemin={1} aria-valuemax={count} aria-valuenow={at + 1} aria-valuetext={label} className={cn("pointer-events-none flex items-center justify-center gap-1.5", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 rounded-full transition-[width,background-color] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0,1)]",
            i === at ? "w-6 bg-foreground" : i < at ? "w-2 bg-foreground" : "w-2 bg-foreground/20",
          )}
        />
      ))}
    </div>
  );
}

// Every empty screen in Parley, one design: a line picture (empty-art.tsx), a short title, at most one line under it, and at
// most one way forward. Three sizes, the same proportions:
// - the default, a list with nothing in it;
// - `pane`, the space beside the list on a computer (nothing open yet), centred a little above the middle of the pane;
// - `compact`, an empty list inside a sheet or under a search, where the picture is smaller.
// `tight` lifts the default on a phone, so an action at the foot of a list clears the tab bar when the list first shows.
export function Empty({
  icon: Icon,
  title,
  text,
  action,
  art,
  tight,
  pane,
  compact,
  className,
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
  art?: EmptyArtVariant;
  tight?: boolean;
  pane?: boolean;
  compact?: boolean;
  className?: string;
}) {
  // A picture not shown yet holds back the words under it too, so the screen comes up whole, picture and words together,
  // rather than words on an empty frame with the picture after. A slow picture doesn't keep the words away for long.
  const [whole, setWhole] = useState(() => !art || artSeen(art));
  const [waited] = useState(() => !whole);
  const [late, setLate] = useState(false);
  const ready = useCallback(() => setWhole(true), []);
  // Not for long: on a slow network an empty frame reads as something gone wrong, so after a beat the words come and the
  // picture comes into focus in its place when it arrives.
  useEffect(() => {
    if (whole) return;
    const id = window.setTimeout(() => {
      setLate(true);
      setWhole(true);
    }, 420);
    return () => clearTimeout(id);
  }, [whole]);
  return (
    <div
      data-empty
      className={cn(
        "flex flex-col items-center text-center transition-[opacity,scale] duration-300 ease-out",
        pane ? "min-h-0 flex-1 justify-center px-10 pb-[6vh]" : compact ? "px-8 py-10" : tight ? "justify-center px-8 py-8 md:py-16 [@media(max-height:700px)]:py-4" : "justify-center px-8 py-14",
        !whole && "scale-[0.985] opacity-0",
        className,
      )}
    >
      {art ? <EmptyArt variant={art} quiet={waited} late={late} onReady={ready} className={compact ? "w-[152px]" : pane ? "w-[232px]" : "w-[clamp(168px,48vw,208px)] [@media(max-height:700px)]:w-[clamp(96px,17vh,150px)] [@media(max-height:600px)]:hidden"} /> : <EmptyIcon icon={Icon} size={compact ? 72 : 96} />}
      {/* A change of words in place (a filter switched) turns one line into the next, rather than the screen going and coming. */}
      <div className={cn("grid", compact ? "mt-3.5" : "mt-5 [@media(max-height:700px)]:mt-3")}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={`${title}|${text ?? ""}`} className="col-start-1 row-start-1" initial={{ opacity: 0, filter: "blur(4px)", transform: "translateY(6px)" }} animate={{ opacity: 1, filter: "blur(0px)", transform: "translateY(0px)", transitionEnd: { filter: "none", transform: "none" } }} exit={{ opacity: 0, filter: "blur(4px)", transform: "translateY(-6px)" }} transition={{ duration: 0.24, ease: EASE }}>
            <p className={cn("font-semibold tracking-[-0.01em] text-balance", pane ? "text-[20px]" : compact ? "text-[16px]" : "text-[17px]")}>{title}</p>
            {text && <p className="mx-auto mt-1.5 max-w-[34ch] text-[14.5px] leading-relaxed text-pretty text-muted-foreground">{text}</p>}
          </motion.div>
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {action && (
          <motion.div key="action" initial={{ opacity: 0, height: 0, overflow: "hidden" }} animate={{ opacity: 1, height: "auto", transitionEnd: { overflow: "visible" } }} exit={{ opacity: 0, height: 0, overflow: "hidden" }} transition={{ duration: 0.24, ease: EASE }}>
            <div className={cn("flex flex-wrap items-center justify-center gap-2", compact ? "pt-3.5" : "pt-4")}>{action}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Every passing notice in Parley, one design: a glass pill with the words and a close button. On a phone they
// rise at the foot of the screen, above the tab bar and the composer; on a computer and an iPad at the bottom
// corner on the end side, the bottom right, whatever is open beside them, above the composer or a call's bar when
// one is showing. At most three, the newest at the foot; each goes after about four seconds, and waits while it is
// pointed at or focused.
// A field that brings up the keyboard (as globals.css names it for the tab bar).
const TEXT_FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="file"], [type="color"]), textarea, [contenteditable="true"], [contenteditable=""]';
// The bars a notice rises above. The chat's whole dock counts, not only the message box inside it: a message request's panel
// sits above the box, and a notice that rose only to the box would cover the panel's Accept.
const LIFTED_BARS = "[data-tab-bar], [data-dock], [data-composer-dock], [data-selection-bar], [data-call-keys]";

/** Whether anything to read or look at lies in this strip of the page: a notice there would cover it. */
function underWords(strip: { left: number; right: number; top: number; bottom: number }, not: Element): boolean {
  const seen = new Set<Element>();
  const hits = (r: DOMRect) => r.width > 0 && r.height > 0 && r.left < strip.right && r.right > strip.left && r.top < strip.bottom && r.bottom > strip.top;
  for (let i = 0; i <= 8; i++)
    for (const y of [strip.top + 2, (strip.top + strip.bottom) / 2, strip.bottom - 2]) {
      // Down through what is there, as far as something solid: a menu's clear cover, still there as the notice comes, is
      // looked through.
      for (const at of document.elementsFromPoint(strip.left + ((strip.right - strip.left) * i) / 8, y)) {
        if (not.contains(at)) continue;
        if (!seen.has(at)) {
          seen.add(at);
          const whole = at.getBoundingClientRect().height > window.innerHeight * 0.6;
          if (!whole && at.closest("img, video, canvas, svg, input, textarea, button, a, [role=button]")) return true;
          // Its own words, where they are drawn, not the box they are in.
          for (const n of at.childNodes) {
            if (n.nodeType !== Node.TEXT_NODE || !n.nodeValue?.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(n);
            if (Array.from(range.getClientRects()).some(hits)) return true;
          }
          if (!whole) {
            const words = document.createTreeWalker(at, NodeFilter.SHOW_TEXT);
            for (let k = 0, n = words.nextNode(); n && k < 60; k++, n = words.nextNode()) {
              if (!n.nodeValue?.trim()) continue;
              const range = document.createRange();
              range.selectNodeContents(n);
              if (Array.from(range.getClientRects()).some(hits)) return true;
            }
          }
        }
        if (/^(rgb\(|#|color\([^/]*\)$|ok[^/]*\)$|lab[^/]*\)$)/.test(getComputedStyle(at).backgroundColor)) break;
      }
    }
  return false;
}

export function Toasts() {
  const { dismissToast } = useApp();
  const toasts = useToastList();
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  // On a phone a notice sits low, just above whatever is along the foot of the screen (the tab bar, the message box, the
  // selection bar), or near the bottom edge when nothing is. The lift is set on the document, so the desktop alerts line
  // (alerts-notice.tsx), which sits outside this box, reads it too. Read when a notice shows, on a change of screen and
  // when the window changes size.
  const count = toasts.length;
  // "Copied", in each of the ways Parley says it: that notice draws a tick as it comes, so what was done reads at a glance.
  const copiedWords = new Set([t("common.copied"), t("calls.link.copied"), t("channels.post.copied"), t("info.share.copied"), t("info.share.usernameCopied"), t("settings.chatBackup.copied"), t("channels.feed.linkCopied"), t("settings.qr.copied"), t("settings.home.usernameCopied")]);
  // "Saved", the same way: a tray takes an arrow as it lands.
  const savedWords = new Set([t("settings.qr.imageSaved")]);
  const pathname = usePathname();
  const showing = useRef(false);
  // On a phone, with words where it would stand at the foot, it stands at the top instead, under the status bar, as Apple's
  // do. Settled as the first one comes; the ones after it keep it company.
  const [high, setHigh] = useState(false);
  useLayoutEffect(() => {
    // With no notice up there is nothing to place, so nothing is measured or watched: reading where the bars are on every
    // change of screen made the browser lay the new screen out an extra time in the middle of drawing it.
    const fresh = !showing.current;
    showing.current = count > 0;
    if (count === 0) return;
    const measure = () => {
      const vh = window.innerHeight;
      // With keys sliding over the page (lib/keyboard-viewport.ts) the foot of what shows is the top of the keys: a notice
      // stands on them, over the message box that rides on them, rather than behind them.
      const kb = parseFloat(pageVar("--kb")) || 0;
      const foot = vh - kb;
      let top = foot;
      // While a field has the keyboard on a phone, the tab bar steps down out of the way (globals.css), so a notice drops
      // into its place; it rises again with the bar. Measured from the bar's place at rest, not mid-glide.
      const typing = document.activeElement?.matches(TEXT_FIELD) === true && window.matchMedia("(width < 48rem) and (pointer: coarse)").matches;
      // A bar along the foot: it reaches to within a few pixels of the bottom edge (the message box floats a little above it).
      for (const bar of document.querySelectorAll<HTMLElement>(LIFTED_BARS)) {
        const tabBar = bar.hasAttribute("data-tab-bar");
        if (tabBar && typing) continue;
        const r = bar.getBoundingClientRect();
        const barTop = tabBar ? vh - bar.offsetHeight : r.top;
        if (r.height > 0 && (tabBar || r.bottom >= foot - 40) && barTop < top) top = barTop;
      }
      // A sheet's own buttons at its foot (Clear chat, Cancel): a notice rises above them, never over them. On a computer
      // only those under the corner the notices sit in count. What merely runs on down to the foot in a sheet that scrolls (a
      // list, a form's fields) doesn't: a notice over a drawer sits low, where a notice goes, not high up above whatever row
      // happened to be near the bottom of the screen.
      const wide = window.matchMedia("(width >= 48rem)").matches;
      const scrolls = new Map<Element, boolean>();
      const inFlow = (control: HTMLElement) => {
        if (control.closest(".sheet-foot, .sheet-bar, [data-sheet-pinned]")) return false;
        const found = control.closest("[data-sheet-body]");
        // (A sheet sized to what is in it scrolls the box round its body.)
        const body = found?.classList.contains("sheet-scroll") ? found : found?.closest(".sheet-scroll");
        if (!body) return false;
        let on = scrolls.get(body);
        if (on === undefined) {
          on = body.scrollHeight > body.clientHeight + 1;
          scrolls.set(body, on);
        }
        return on;
      };
      for (const dialog of document.querySelectorAll<HTMLElement>('[role="dialog"]')) {
        for (const control of dialog.querySelectorAll<HTMLElement>("button, a[href], input, textarea, [role=button]")) {
          const r = control.getBoundingClientRect();
          if (r.height === 0 || r.bottom > foot + 1 || r.bottom < foot - 160) continue;
          if (inFlow(control)) continue;
          if (wide && r.right < window.innerWidth - 470) continue;
          if (r.top - 6 < top) top = r.top - 6;
        }
      }
      setPageVar("--toast-lift", `${Math.round(vh - top)}px`);
    };
    // The first notice is placed where it belongs at once; the place only glides when it moves while one is showing.
    const el = box.current;
    if (fresh && el) el.style.transition = "none";
    measure();
    if (fresh && el) {
      const w = Math.min(window.innerWidth - 32, Math.max(120, el.firstElementChild?.clientWidth ?? 240));
      const lift = parseFloat(pageVar("--toast-lift")) || 0;
      const bottom = window.innerHeight - Math.max(lift, safeBottom()) - 12;
      const mid = window.innerWidth / 2;
      setHigh(window.matchMedia("(width < 48rem)").matches && underWords({ left: mid - w / 2, right: mid + w / 2, top: bottom - 48, bottom: bottom + 2 }, el));
    }
    const glide = fresh && el ? requestAnimationFrame(() => requestAnimationFrame(() => (el.style.transition = ""))) : 0;
    // A screen change slides its bars in over a moment, so the lift is read again once they have settled.
    const settled = window.setTimeout(measure, 450);
    // A bar that gains or loses something while the screen stays put (a message request's panel arriving on an open chat)
    // moves the lift too. Read once per frame at most, however many changes arrive together.
    let queued = false;
    // A bar arriving or going (a call's ring with its keys) moves it as well.
    const WATCHED = `${LIFTED_BARS}, [role="dialog"]`;
    const isBar = (n: Node) => n instanceof Element && (n.matches(WATCHED) || !!n.querySelector(WATCHED));
    let after = 0;
    const watch = new MutationObserver((records) => {
      if (queued || !records.some((r) => (r.target instanceof Element && r.target.closest(LIFTED_BARS)) || [...r.addedNodes].some(isBar) || [...r.removedNodes].some(isBar))) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        measure();
      });
      // A sheet rises over a moment: its buttons are read again once it is up.
      window.clearTimeout(after);
      after = window.setTimeout(measure, 380);
    });
    watch.observe(document.body, { childList: true, subtree: true });
    // The keyboard coming or going moves the tab bar; a notice follows it on the same curve (the bottom's transition).
    const later = () => requestAnimationFrame(measure);
    // And read again once the keys have finished moving (lib/keyboard-viewport.ts, "parley:kb"): read only as they started,
    // the message box was still up where the keys had held it, so it wasn't counted, and a notice came to rest on top of the
    // box once the box was back down at the foot.
    let keysDone = 0;
    const onKeys = () => {
      window.clearTimeout(keysDone);
      keysDone = window.setTimeout(measure, 340);
    };
    window.addEventListener("resize", measure);
    window.addEventListener("focusin", later);
    window.addEventListener("focusout", later);
    document.addEventListener("parley:kb", onKeys);
    return () => {
      cancelAnimationFrame(glide);
      if (el) el.style.transition = "";
      window.clearTimeout(settled);
      window.clearTimeout(after);
      window.clearTimeout(keysDone);
      watch.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("focusin", later);
      window.removeEventListener("focusout", later);
      document.removeEventListener("parley:kb", onKeys);
    };
  }, [count, pathname]);
  return (
    <div
      ref={box}
      data-toasts={high ? "high" : ""}
      role="status"
      aria-live="polite"
      aria-relevant="additions text"
      data-page-vars
      // A phone's at the foot, in the middle; a computer's in the bottom corner on the end side, as a desktop app's are,
      // clear of the conversation. Over everything, a composer or the photo editor included, so a notice about them shows.
      className="pointer-events-none fixed inset-x-0 bottom-[calc(max(var(--toast-lift,0px),env(safe-area-inset-bottom))+12px)] z-[100] flex flex-col items-center gap-2 px-4 transition-[bottom] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] md:bottom-[calc(var(--toast-lift,0px)+24px)] md:items-end md:px-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastPill key={toast.id} id={toast.id} text={toast.text} ms={toast.ms} done={copiedWords.has(toast.text)} saved={savedWords.has(toast.text)} closeLabel={t("common.close")} high={high} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  );
}

// A notice arrives as Telegram's do: a dot appears where it will stand and swells into the pill, overshooting a little, as
// its words come into focus inside it; it goes back to a dot as it leaves. A notice that something was saved or copied draws
// its own small picture as it lands (a tray taking an arrow, a tick).
function ToastPill({ id, text, ms, done, saved, closeLabel, high, onDismiss }: { id: string; text: string; ms: number; done: boolean; saved: boolean; closeLabel: string; high: boolean; onDismiss: (id: string) => void }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(ms);
  const reduce = useReduceMotion();
  // It comes from, and goes back to, the edge of the screen it stands by.
  const way = high ? -1 : 1;
  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), left.current);
    return () => {
      window.clearTimeout(timer);
      left.current = Math.max(800, left.current - (Date.now() - started));
    };
  }, [paused, id, onDismiss]);
  // A pill of glass that comes up whole, from a little lower and a little smaller, and settles; it goes as it came. Tapped, or
  // pushed down, it goes at once: it needs no cross of its own.
  return (
    <motion.div
      layout="position"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 * way, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0, transition: fadeFast } : { opacity: 0, y: 8 * way, scale: 0.95, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: "spring", visualDuration: 0.36, bounce: 0.18, opacity: { duration: 0.14 } }}
      drag={reduce ? false : "y"}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={high ? { top: 0.7, bottom: 0.05 } : { top: 0.05, bottom: 0.7 }}
      onDragEnd={(_, i) => {
        if (i.offset.y * way > 18 || i.velocity.y * way > 300) onDismiss(id);
      }}
      onTap={() => onDismiss(id)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      data-page-vars
      data-toast
      title={closeLabel}
      className="menu-glass pointer-events-auto cursor-default touch-none rounded-[24px]"
    >
      <div className={cn("flex min-h-11 w-max max-w-[min(420px,calc(100vw-var(--list-reserve,0px)-32px))] items-center gap-1 py-1.5 text-[15px] font-medium", done || saved ? "ps-3 pe-5" : "px-5")}>
        {done && (
          // A small ink disc whose tick is drawn in, stroke by stroke, a beat after the pill lands.
          <span aria-hidden className="toast-done me-1.5 grid size-[22px] shrink-0 place-items-center rounded-full bg-foreground text-background">
            <svg viewBox="0 0 24 24" className="size-[13px]" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
              <path pathLength={1} d="M5.5 12.6l4.3 4.2L18.5 7.6" />
            </svg>
          </span>
        )}
        {saved && !done && (
          // A tray taking an arrow: the arrow drops in and the tray gives a little as it lands.
          <span aria-hidden className="toast-saved me-1.5 grid size-[24px] shrink-0 place-items-center">
            <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <g className="toast-saved-arrow">
                <path d="M12 3.5v10" />
                <path d="M7.8 9.6 12 13.8l4.2-4.2" />
              </g>
              <path className="toast-saved-tray" d="M4 14.5v3.2A2.3 2.3 0 0 0 6.3 20h11.4a2.3 2.3 0 0 0 2.3-2.3v-3.2" />
            </svg>
          </span>
        )}
        <span className="min-w-0 flex-1 py-1 leading-snug [overflow-wrap:anywhere]">{text}</span>
      </div>
    </motion.div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-md border border-foreground/15 bg-foreground/[0.04] px-1.5 py-px font-sans text-[11px] text-muted-foreground">
      {children}
    </kbd>
  );
}

// The title of a top-level screen (Chats, Updates, Calls, Settings). The row is always as tall as its buttons,
// so a title with none sits at the same height as one with them, and level with the sub-page headers beside it
// on a computer (a settings section, New chat, Starred).
// A screen that is a step in from somewhere (a section, starred messages, a new chat): the back chevron, the title on one
// line, anything else at the end. Every such header has these exact measures, so going from one to another never moves the
// chevron or the title. On a phone the title sits in the middle of the bar in the navigation weight (17 px semibold), as an
// iPhone's does (globals.css, .sub-header); on a computer it starts the row in 20 px bold and lines up with the tabs' own
// title rows (PageTitle).
export const SUB_HEADER =
  "sub-header relative flex min-h-[calc(env(safe-area-inset-top)+62px)] items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:min-h-[80px] md:gap-2 md:px-6 md:pt-6 md:pb-4";
export const SUB_TITLE = "min-w-0 flex-1 truncate text-[17px] leading-[1.3] font-semibold tracking-[-0.012em] md:text-[20px] md:leading-[1.25] md:font-bold md:tracking-[-0.01em]";

// Puts away what an effect did to the page around it only once its element has really gone. React's <Activity> runs a kept
// screen's effects down when it hides the screen and up again when it shows it, and tab-reveal.ts uncovers a kept screen at
// the tap, a beat before React shows it: anything undone at the hide was missing for that beat (Calls scrolled down drew its
// header without its room, so the top bar came and went). So the undo waits until the commit is through and runs only if
// the element has left the page; a hidden screen keeps what was done to it, and its effects take that up as they find it.
export function afterGone(anchor: Element, undo: () => void) {
  queueMicrotask(() => {
    if (!anchor.isConnected) undo();
  });
}

// The padding a list had of its own, before a tab's header took room in it (PageTitle), kept across the header's effect being
// run down and up again while its screen is hidden.
const ownPad = new WeakMap<HTMLElement, number>();

export function PageTitle({ title, trailing, className }: { title: string; trailing?: ReactNode; className?: string }) {
  // On a phone, the tab's name is big at the start of its row while its list is at the top; scrolled down, it travels to the
  // middle of the row as it shrinks into the small name on its pill (morphTitle), the buttons staying where they are, and
  // back at the top it travels back. The list runs up under the title and the search (their room is the list's own padding),
  // so what scrolls up passes beneath them with nothing behind them but the glass of each: no band across the top.
  const head = useRef<HTMLElement>(null);
  const big = useRef<HTMLHeadingElement>(null);
  const mini = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = head.current;
    if (!el || !big.current || !mini.current) return;
    const bigEl = big.current;
    const miniEl = mini.current;
    // A title shown only on a computer (Channels and Communities have their own header on a phone) takes no room.
    if (getComputedStyle(el).display === "none") return;
    // The list is looked for in the title's own screen only. Channels' list isn't marked as a page, and the search went up
    // past its screen to the kept screens' frame, found Chats' list there and pulled the whole Chats screen up by the
    // height of Channels: Chats was blank until a reload.
    const screen = el.closest("[data-screen]");
    let col: HTMLElement | null = el.parentElement;
    for (let i = 0; col && col !== screen && i < 3 && !col.querySelector("[data-scroll-page], [data-page-scroll]"); i++) col = col.parentElement;
    const box = col?.querySelector<HTMLElement>("[data-scroll-page], [data-page-scroll]");
    if (!col || !box || (screen && !screen.contains(box))) return;
    let top: HTMLElement | null = box;
    while (top && top.parentElement !== col) top = top.parentElement;
    if (!top || top.hasAttribute("data-screen")) return;
    const outer = top;
    const phone = matchMedia("(width < 48rem)");
    // What sits above the list in the column, in the flow (the title row, the search): the list starts that far up.
    const above = () => {
      const kids = [...col.children] as HTMLElement[];
      return kids.slice(0, kids.indexOf(outer)).filter((k) => !/absolute|fixed/.test(getComputedStyle(k).position));
    };
    // Its own padding from its styles, not the room a search field may have given it already (search-fold.tsx): counted in, that
    // room was given twice once the search lifted, as a gap under the field.
    const given = box.style.paddingTop;
    if (!ownPad.has(box)) box.style.paddingTop = "";
    const basePad = ownPad.get(box) ?? (parseFloat(getComputedStyle(box).paddingTop) || 0);
    if (!ownPad.has(box)) box.style.paddingTop = given;
    ownPad.set(box, basePad);
    let room = -1;
    const lifted: HTMLElement[] = [];
    const place = () => {
      const list = above();
      if (!phone.matches || !list.length) {
        if (room !== -1) {
          outer.style.marginTop = "";
          outer.style.isolation = "";
          box.style.paddingTop = "";
          box.style.scrollPaddingTop = "";
          box.removeAttribute("data-over-page");
          room = -1;
        }
        return;
      }
      const h = list[list.length - 1].offsetTop + list[list.length - 1].offsetHeight - list[0].offsetTop;
      if (h === room) return;
      room = h;
      outer.style.marginTop = `${-h}px`;
      outer.style.isolation = "isolate";
      box.style.paddingTop = `${basePad + h}px`;
      box.style.scrollPaddingTop = `${h}px`;
      // What scrolls goes on under the small title and the buttons, each glass of its own (globals.css).
      box.setAttribute("data-over-page", "");
      for (const k of list) {
        if (lifted.includes(k)) continue;
        lifted.push(k);
        if (getComputedStyle(k).position === "static") k.style.position = "relative";
        k.style.zIndex = "2";
      }
    };
    place();
    const ro = new ResizeObserver(place);
    for (const k of above()) ro.observe(k);
    // A search lifting asks for the room at once, before it reads where things are to move them (search-fold.tsx).
    col.addEventListener("parley-room", place);
    // Shown again after being hidden, the title is as it was left.
    let was = miniEl.hasAttribute("data-morph-on");
    const look = () => {
      const now = phone.matches && (was ? box.scrollTop > 8 : box.scrollTop > 24);
      if (now === was) return;
      was = now;
      morphTitle(bigEl, miniEl, now);
    };
    const media = () => {
      place();
      look();
    };
    box.addEventListener("scroll", look, { passive: true });
    phone.addEventListener("change", media);
    return () => {
      ro.disconnect();
      col.removeEventListener("parley-room", place);
      box.removeEventListener("scroll", look);
      phone.removeEventListener("change", media);
      afterGone(el, () => {
        ownPad.delete(box);
        outer.style.marginTop = "";
        outer.style.isolation = "";
        box.style.paddingTop = "";
        box.style.scrollPaddingTop = "";
        box.removeAttribute("data-over-page");
        for (const k of lifted) {
          k.style.position = "";
          k.style.zIndex = "";
        }
      });
    };
  }, []);
  return (
    <header ref={head} className={cn("relative flex min-h-[calc(env(safe-area-inset-top)+66px)] items-center justify-between gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)] pb-3 md:min-h-[80px] md:px-6 md:pt-6 md:pb-4", className)}>
      <h1 ref={big} data-morph="big" className="min-w-0 truncate text-[34px] leading-none font-bold tracking-[-0.022em] md:text-[26px] md:tracking-[-0.02em]">{title}</h1>
      <span ref={mini} aria-hidden data-morph="small" className={cn(SMALL_TITLE, "pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+16px)] mx-auto w-fit max-w-[calc(100%-13rem)] md:hidden")}>
        {title}
      </span>
      <div className="flex h-10 shrink-0 items-center gap-2">{trailing}</div>
    </header>
  );
}

// A question before something that can't be undone: what it does, Cancel, and the button that does it.
// Nothing to ask: not drawn again while it stays so.
// A question over the page: a panel of glass in the middle, 300 wide, that comes down onto it from a little larger, over a light
// shade, its answers side by side on capsules (two), or one under another. react/dialog.tsx of @moerat/liquid-glass (MIT).
export function GlassDialog({ open, onClose, title, body, children, className, stacked = false }: { open: boolean; onClose: () => void; title: string; body?: ReactNode; children: ReactNode; className?: string; stacked?: boolean }) {
  const mounted = useMounted();
  const reduce = useReduceMotion();
  const ref = useRef<HTMLDivElement>(null);
  const name = useId();
  // What it said stays on it as it goes, when its owner has already cleared it.
  const [kept, setKept] = useState({ title, body, children });
  if (open && (kept.title !== title || kept.body !== body || kept.children !== children)) setKept({ title, body, children });
  useLayer(open, onClose, ref);
  if (!mounted) return null;
  const shown = open ? { title, body, children } : kept;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="dialog" className="fixed inset-0 z-[90] grid place-items-center p-6">
          <motion.div aria-hidden className="absolute inset-0 bg-black/20 dark:bg-black/48" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.22 } }} exit={{ opacity: 0, transition: { duration: 0.16 } }} onClick={onClose} />
          <motion.div
            ref={ref}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={name}
            tabIndex={-1}
            className={cn("menu-glass relative w-[300px] max-w-full rounded-[34px] px-3.5 pt-5 pb-3.5 outline-none", className)}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1, transition: { scale: { type: "spring", duration: 0.404, bounce: 0 }, opacity: { duration: 0.16 } } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <h2 id={name} className="px-2 text-[17px] leading-[22px] font-semibold tracking-[-0.022em] text-balance">{shown.title}</h2>
            {shown.body && <div className="mt-2 px-2 text-[14.5px] leading-5 text-pretty opacity-85">{shown.body}</div>}
            <div className={cn("mt-5 flex", stacked ? "flex-col gap-2" : "gap-2.5")}>{shown.children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
export function GlassDialogAction({ kind = "secondary", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "secondary" | "primary" | "destructive" }) {
  return (
    <button
      type="button"
      data-haptic={kind === "destructive" ? "warning" : undefined}
      className={cn(
        "press-quiet min-h-[42px] min-w-0 flex-1 rounded-full px-4 text-[16px] leading-5 font-medium tracking-[-0.018em] transition-[background-color,filter] duration-[140ms] disabled:opacity-45",
        kind === "secondary" && "bg-(--glass-pill) hover:bg-foreground/[0.135] active:bg-foreground/[0.17]",
        kind === "primary" && "bg-(--metal-mid) text-(--metal-text) hover:brightness-110 active:brightness-125",
        kind === "destructive" && "bg-(--danger-fill) text-(--danger-text) hover:brightness-105 active:brightness-95",
        className,
      )}
      {...rest}
    />
  );
}

export const ConfirmSheet = memo(ConfirmSheetView, (a, b) => !a.state && !b.state);

function ConfirmSheetView({
  state,
  onClose,
  className,
}: {
  state: null | { title: string; body: string; label: string; danger?: boolean; run: () => void };
  onClose: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <GlassDialog open={!!state} onClose={onClose} title={state?.title ?? ""} body={state?.body} className={className}>
      <GlassDialogAction onClick={onClose}>{t("common.cancel")}</GlassDialogAction>
      <GlassDialogAction
        kind={state?.danger ? "destructive" : "primary"}
        onClick={() => {
          state?.run();
          onClose();
        }}
      >
        {state?.label}
      </GlassDialogAction>
    </GlassDialog>
  );
}
