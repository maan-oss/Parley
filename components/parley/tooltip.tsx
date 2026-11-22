"use client";

import { cloneElement, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import { useI18n } from "./i18n";

// A small label that shows beside a control: after the pointer has rested on it, or the control has keyboard focus.
// It sits on a card in the app's ink, fades in over 0.15 s and slides 4 px, and goes when the pointer leaves, on a press,
// on Escape, or when the page scrolls. The trigger gets aria-describedby while it shows; its own name stays on aria-label.
export type TipSide = "end" | "top" | "bottom";

const DELAY_MS = 350;
const GAP = 8;

export interface TipProps {
  onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerDown: () => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  "aria-describedby"?: string;
}

// Whether a control is still on the page and drawn: in the document, with a box, not hidden.
function stillThere(el: HTMLElement): boolean {
  if (!el.isConnected || el.getClientRects().length === 0) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && Number(style.opacity) > 0.05 && !el.closest("[inert]");
}

// A control that comes up under a pointer that hasn't moved since a press (the microphone, where Send was a moment ago)
// is sent a "pointer over" though nobody pointed at it. Its label waits until the pointer moves. Set up by TitleTips,
// which is on every page (app/layout.tsx).
// A page that has just opened is the same: the pointer is wherever it was left, over whatever the page drew there, so
// nothing is labelled until it moves (its first report only says where it is).
let resting = true;
let restAt: { x: number; y: number } | null = null;
const onWake = new Set<() => void>();
function watchPointer(): () => void {
  const down = (e: globalThis.PointerEvent) => {
    resting = true;
    restAt = { x: e.clientX, y: e.clientY };
  };
  const move = (e: globalThis.PointerEvent) => {
    if (!resting) return;
    if (!restAt) {
      restAt = { x: e.clientX, y: e.clientY };
      return;
    }
    if (Math.hypot(e.clientX - restAt.x, e.clientY - restAt.y) < 4) return;
    resting = false;
    for (const wake of [...onWake]) wake();
  };
  document.addEventListener("pointerdown", down, true);
  document.addEventListener("pointermove", move, true);
  return () => {
    document.removeEventListener("pointerdown", down, true);
    document.removeEventListener("pointermove", move, true);
  };
}

const noopStore = () => () => {};
const onClient = () => true;
const onServer = () => false;

// The handlers for a trigger. `text` undefined turns it off (no props, no bubble), so it can be called unconditionally.
export function useTooltip(text: string | undefined, side: TipSide = "end", keys?: string[]): { props: Partial<TipProps>; node: ReactNode } {
  const id = useId();
  const { dir } = useI18n();
  const mounted = useSyncExternalStore(noopStore, onClient, onServer);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const waiting = useRef<(() => void) | null>(null);

  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    if (waiting.current) onWake.delete(waiting.current);
    waiting.current = null;
  };
  const hide = () => {
    cancel();
    setAt(null);
  };
  const show = (el: HTMLElement) => {
    if (!text) return;
    cancel();
    trigger.current = el;
    timer.current = window.setTimeout(() => {
      timer.current = null;
      const r = el.getBoundingClientRect();
      if (side === "end") setAt({ x: dir === "rtl" ? r.left - GAP : r.right + GAP, y: r.top + r.height / 2 });
      else setAt({ x: r.left + r.width / 2, y: side === "top" ? r.top - GAP : r.bottom + GAP });
    }, DELAY_MS);
  };

  // Scrolling or resizing moves the trigger, so the label goes rather than hang in the wrong place.
  const onMoved = useEffectEvent(() => hide());
  useEffect(() => {
    if (!at) return;
    const away = () => onMoved();
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    return () => {
      window.removeEventListener("scroll", away, true);
      window.removeEventListener("resize", away);
    };
  }, [at]);
  useEffect(() => cancel, []);
  // A control that goes away, or is hidden, under a pointer that hasn't moved sends no "leave", so the label would stay
  // behind (a call's minimise chip, gone as the call ends). While it shows, the control is checked: still there, still
  // drawn, and still under the pointer or holding the focus.
  useEffect(() => {
    if (!at) return;
    const check = window.setInterval(() => {
      const el = trigger.current;
      if (!el || !stillThere(el) || (!el.matches(":hover") && document.activeElement !== el)) onMoved();
    }, 200);
    return () => window.clearInterval(check);
  }, [at]);

  const props: Partial<TipProps> = text
    ? {
        ...(at ? { "aria-describedby": id } : {}),
        // A finger's tap is not a hover: a touch screen shows no label.
        onPointerEnter: (e) => {
          if (e.pointerType === "touch") return;
          const el = e.currentTarget;
          if (!resting) return show(el);
          cancel();
          const wake = () => {
            onWake.delete(wake);
            waiting.current = null;
            if (el.isConnected && el.matches(":hover")) show(el);
          };
          waiting.current = wake;
          onWake.add(wake);
        },
        onPointerLeave: hide,
        onPointerDown: hide,
        // Keyboard focus shows it; a mouse click, which also focuses, does not.
        onFocus: (e) => {
          if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget);
        },
        onBlur: hide,
        onKeyDown: (e) => {
          if (e.key === "Escape") hide();
        },
      }
    : {};

  const node =
    mounted && text ? (
      createPortal(<AnimatePresence>{at && <TipBubble key="tip" id={id} text={text} keys={keys} at={at} side={side} rtl={dir === "rtl"} />}</AnimatePresence>, document.body)
    ) : null;

  return { props, node };
}

// Merges the trigger's own props with the tooltip's: the trigger's handlers run first, then the tooltip's.
export function withTip<P extends object>(own: P, tip: Partial<TipProps>): P & Partial<TipProps> {
  const out = { ...own } as Record<string, unknown>;
  for (const [key, value] of Object.entries(tip)) {
    const prev = out[key];
    if (typeof value === "function" && typeof prev === "function") {
      out[key] = (...args: unknown[]) => {
        (prev as (...a: unknown[]) => void)(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
    } else out[key] = value;
  }
  return out as P & Partial<TipProps>;
}

// For a control that isn't drawn by IconButton: wraps one element and gives it the tooltip. The element keeps its own props and ref.
export function Tooltip({ text, side = "end", children }: { text: string; side?: TipSide; children: ReactElement<Record<string, unknown>> }) {
  const tip = useTooltip(text, side);
  return (
    <>
      {cloneElement(children, withTip(children.props, tip.props))}
      {tip.node}
    </>
  );
}

function TipBubble({ id, text, keys, at, side, rtl }: { id: string; text: string; keys?: string[]; at: { x: number; y: number }; side: TipSide; rtl: boolean }) {
  const reduce = useReducedMotionConfig() ?? false;
  const box = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState<number | null>(null);
  // Measured before paint: beside the trigger on the end side; centred on top or below, kept inside the window.
  useLayoutEffect(() => {
    const w = box.current?.offsetWidth ?? 0;
    if (side === "end") setLeft(rtl ? at.x - w : at.x);
    else setLeft(Math.min(Math.max(at.x - w / 2, 8), window.innerWidth - w - 8));
  }, [at, side, rtl]);
  const dx = side === "end" ? (rtl ? 4 : -4) : 0;
  const dy = side === "end" ? 0 : side === "top" ? 4 : -4;
  const shift = side === "end" ? "translateY(-50%)" : side === "top" ? "translateY(-100%)" : undefined;
  return (
    <div style={{ position: "fixed", left: left ?? -9999, top: at.y, transform: shift, zIndex: 70, pointerEvents: "none" }}>
      <motion.div
        ref={box}
        id={id}
        role="tooltip"
        initial={{ opacity: 0, transform: `translateX(${dx}px) translateY(${dy}px)` }}
        animate={{ opacity: 1, transform: "translateX(0px) translateY(0px)", transitionEnd: { transform: "none" } }}
        exit={{ opacity: 0, transform: `translateX(${dx}px) translateY(${dy}px)` }}
        transition={reduce ? { duration: 0 } : { duration: 0.15, ease: "easeOut" }}
        className="rounded-[10px] bg-card px-2.5 py-1.5 text-[12.5px] leading-tight font-medium whitespace-nowrap text-foreground shadow-[0_10px_26px_-12px_rgb(0_0_0/0.4)] ring-1 ring-foreground/10"
      >
        {text}
        {keys?.map((k) => (
          <kbd key={k} className="ms-2 rounded-md border border-foreground/15 bg-foreground/[0.04] px-1.5 py-px font-sans text-[11px] font-medium text-muted-foreground">
            {k}
          </kbd>
        ))}
      </motion.div>
    </div>
  );
}

// The browser's own tooltip (an element's title) is the system's grey box, unlike everything else in Parley. This takes over
// every title on the page instead: on hover it is moved to data-tip (so the browser has nothing to show) and Parley's own
// label shows under the element, as useTooltip's does (above it near the foot of the window). A control with no name of
// its own keeps the words as its aria-label. Mounted once, at the root (app/layout.tsx).
export function TitleTips() {
  const [tip, setTip] = useState<{ text: string; at: { x: number; y: number }; side: TipSide; n: number } | null>(null);
  const { dir } = useI18n();
  const mounted = useSyncExternalStore(noopStore, onClient, onServer);
  useEffect(() => {
    let timer = 0;
    let watch = 0;
    let current: HTMLElement | null = null;
    let n = 0;
    const take = (el: HTMLElement) => {
      const title = el.getAttribute("title");
      if (title) {
        el.dataset.tip = title;
        el.removeAttribute("title");
        if (!el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby") && !el.textContent?.trim()) el.setAttribute("aria-label", title);
      }
      return el.dataset.tip ?? "";
    };
    const unwatch = watchPointer();
    const hide = () => {
      window.clearTimeout(timer);
      window.clearInterval(watch);
      current = null;
      setTip(null);
    };
    // Shown after a pointer has rested on it, or, for one that came up under a still pointer, once the pointer moves.
    const wake = () => {
      const el = current;
      current = null;
      if (el?.isConnected && el.matches(":hover")) over({ target: el, pointerType: "mouse" } as unknown as globalThis.PointerEvent);
    };
    onWake.add(wake);
    const over = (e: globalThis.PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const el = target?.closest<HTMLElement>("[title], [data-tip]") ?? null;
      if (el === current) return;
      window.clearTimeout(timer);
      window.clearInterval(watch);
      setTip(null);
      current = el;
      if (!el || el instanceof SVGElement || el.closest("iframe, [data-native-title]")) return;
      const text = take(el);
      if (!text || e.pointerType === "touch" || resting) return;
      timer = window.setTimeout(() => {
        if (current !== el || !el.isConnected) return;
        const r = el.getBoundingClientRect();
        const below = r.bottom + 44 < window.innerHeight;
        setTip({ text, at: { x: r.left + r.width / 2, y: below ? r.bottom + GAP : r.top - GAP }, side: below ? "bottom" : "top", n: ++n });
        // An element that goes away or is hidden under a still pointer sends nothing, so it is checked while its label shows.
        watch = window.setInterval(() => {
          if (current !== el || !stillThere(el) || !el.matches(":hover")) hide();
        }, 200);
      }, DELAY_MS);
    };
    document.addEventListener("pointerover", over, true);
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("keydown", hide, true);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    window.addEventListener("blur", hide);
    return () => {
      unwatch();
      onWake.delete(wake);
      window.clearTimeout(timer);
      window.clearInterval(watch);
      document.removeEventListener("pointerover", over, true);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("keydown", hide, true);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{tip && <TipBubble key={tip.n} id="title-tip" text={tip.text} at={tip.at} side={tip.side} rtl={dir === "rtl"} />}</AnimatePresence>, document.body);
}
