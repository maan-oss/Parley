"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePresence } from "motion/react";
import { cn } from "@/lib/cn";
import { useLayer, useReduceMotion } from "./ui";
import { springCss } from "./spring-css";

// A page over the screen it was opened from (a plan from its card in a chat, a group's board from its card on the group's
// info), so the app stays where it was. Back (the arrow, the phone's own back, Escape) closes it. Put it in an AnimatePresence
// to see it go.
//
// Opened from a card (`from`: where the card is), on a phone, the card grows into the page: the page starts as small as the
// card and where it is, cut to the card's shape, and opens out to the whole screen, its top first, as an iPhone opens an app
// from its icon; closed, it goes back into the card (or simply fades down if the card has gone, or the page was scrolled).
// Elsewhere it rises in. Only transform, opacity and the cut move.
//
// `side`: the page comes in from the side instead, as an iPhone pushes the next screen (the group's board): it slides in from
// the end edge over a light shade, and goes back the way it came. A drag from the start edge takes it back with the finger,
// and lets it go back once past a third of the way or flicked.
const GROW = springCss(0.46, 0.1);
const SHRINK = springCss(0.34, 0);
// An iPhone's push: its curve and length, in and out.
const PUSH = { duration: 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
const POP = { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
export function GrowOverlay({ onClose, from, children, className, side = false, label }: { onClose: () => void; from?: () => HTMLElement | null; children: ReactNode; className?: string; side?: boolean; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const [present, safeToRemove] = usePresence();
  useLayer(true, onClose, ref);
  // Which way "in" is: from the right, or from the left in a right-to-left language.
  const way = () => (typeof document !== "undefined" && document.documentElement.dir === "rtl" ? -1 : 1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (side) {
      const sh = shade.current;
      const anims = reduce
        ? [el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" })]
        : [
            el.animate([{ transform: `translate3d(${way() * 100}%, 0, 0)` }, { transform: "translate3d(0, 0, 0)" }], PUSH),
            ...(sh ? [sh.animate([{ opacity: 0 }, { opacity: 1 }], PUSH)] : []),
          ];
      for (const a of anims) a.pause();
      const go = requestAnimationFrame(() => requestAnimationFrame(() => anims.forEach((a) => a.playState === "paused" && a.play())));
      return () => cancelAnimationFrame(go);
    }
    const card = reduce ? null : cardFrames(el, from?.() ?? null);
    const anims = reduce
      ? [el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" })]
      : card
        ? [el.animate(card.frames, { duration: GROW.duration, easing: GROW.easing }), el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out" })]
        : [el.animate([{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: GROW.duration, easing: GROW.easing })];
    // The page is drawn in the frame it arrives: the move waits until it has been, then plays from the start.
    for (const a of anims) a.pause();
    const go = requestAnimationFrame(() => requestAnimationFrame(() => anims.forEach((a) => a.playState === "paused" && a.play())));
    return () => cancelAnimationFrame(go);
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (present) return;
    const el = ref.current;
    if (!el) return void safeToRemove?.();
    if (side) {
      // Back the way it came, from wherever a drag had it.
      const at = getComputedStyle(el).transform;
      for (const a of el.getAnimations()) a.cancel();
      const sh = shade.current;
      const anims = reduce
        ? [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" })]
        : [
            el.animate([{ transform: at === "none" ? "translate3d(0, 0, 0)" : at }, { transform: `translate3d(${way() * 100}%, 0, 0)` }], { ...POP, fill: "forwards" }),
            ...(sh ? [sh.animate([{ opacity: getComputedStyle(sh).opacity }, { opacity: 0 }], { ...POP, fill: "forwards" })] : []),
          ];
      let done = false;
      const end = () => {
        if (done) return;
        done = true;
        safeToRemove?.();
      };
      Promise.all(anims.map((a) => a.finished)).then(end, end);
      return;
    }
    for (const a of el.getAnimations()) a.cancel();
    const card = reduce || el.scrollTop > 4 ? null : cardFrames(el, from?.() ?? null);
    const anims = reduce
      ? [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "forwards" })]
      : card
        ? [
            el.animate([...card.frames].reverse(), { duration: SHRINK.duration, easing: SHRINK.easing, fill: "forwards" }),
            // Gone into the card as it lands: the card itself is there under it.
            el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: SHRINK.duration, easing: "linear", fill: "forwards" }),
          ]
        : [el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(28px)" }], { duration: 200, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" })];
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      safeToRemove?.();
    };
    Promise.all(anims.map((a) => a.finished)).then(end, end);
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);
  if (typeof document === "undefined") return null;
  // It is drawn over the page but sits inside what opened it (a message): what happens on it goes no further up than here.
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  // The drag back from the start edge (side only): the page follows the finger across; let go past a third, or flicked, and
  // it goes; otherwise it springs back. Only a drag that starts within the edge's strip and goes more across than down counts.
  const drag = useRef<{ x: number; y: number; t: number; w: number; on: boolean; id: number } | null>(null);
  const edgeDown = (e: React.PointerEvent) => {
    if (!side || reduce || e.pointerType === "mouse") return;
    const w = ref.current?.clientWidth ?? window.innerWidth;
    const fromStart = way() === 1 ? e.clientX : w - e.clientX;
    if (fromStart > 28) return;
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), w, on: false, id: e.pointerId };
  };
  const edgeMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el || e.pointerId !== d.id) return;
    const dx = (e.clientX - d.x) * way();
    if (!d.on) {
      if (Math.abs(e.clientY - d.y) > 12 && Math.abs(e.clientY - d.y) > dx) return void (drag.current = null);
      if (dx < 8) return;
      d.on = true;
      el.setPointerCapture?.(e.pointerId);
      for (const a of el.getAnimations()) a.cancel();
    }
    const k = Math.max(0, dx) / d.w;
    el.style.transform = `translate3d(${(way() * k * 100).toFixed(2)}%, 0, 0)`;
    if (shade.current) shade.current.style.opacity = String(1 - k);
  };
  const edgeUp = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    drag.current = null;
    if (!d?.on || !el) return;
    const dx = (e.clientX - d.x) * way();
    const speed = dx / Math.max(1, performance.now() - d.t);
    if (dx > d.w / 3 || speed > 0.6) return onClose();
    const now = el.style.transform;
    el.style.transform = "";
    el.animate([{ transform: now }, { transform: "translate3d(0, 0, 0)" }], POP);
    if (shade.current) {
      const was = shade.current.style.opacity;
      shade.current.style.opacity = "";
      shade.current.animate([{ opacity: was }, { opacity: 1 }], POP);
    }
  };
  return createPortal(
    <>
    {side && <div ref={shade} aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-black/25" />}
    <div
      ref={ref}
      onClick={stop}
      onDoubleClick={stop}
      onPointerDown={(e) => {
        stop(e);
        edgeDown(e);
      }}
      onPointerUp={(e) => {
        stop(e);
        edgeUp(e);
      }}
      onPointerCancel={(e) => {
        stop(e);
        edgeUp(e);
      }}
      onPointerMove={(e) => {
        stop(e);
        edgeMove(e);
      }}
      onTouchStart={stop}
      onTouchEnd={stop}
      onContextMenu={stop}
      onKeyDown={stop}
      tabIndex={-1}
      role="dialog"
      aria-modal
      aria-label={label}
      className={cn("app-canvas fixed inset-0 z-50 overflow-y-auto overscroll-contain outline-none", side && "shadow-[-12px_0_40px_-8px_rgb(0_0_0/0.28)] rtl:shadow-[12px_0_40px_-8px_rgb(0_0_0/0.28)]", !present && "pointer-events-none", className)}
    >
      {children}
    </div>
    </>,
    document.body,
  );
}

// The page's moves between the card (`card`, where it is now) and the whole screen: placed and scaled to the card's width,
// cut to the card's height and its corners. Null on a computer (the page is a column there, not the screen), or when the card
// isn't on screen.
function cardFrames(page: HTMLElement, card: HTMLElement | null): { frames: Keyframe[] } | null {
  if (!card || window.innerWidth >= 768) return null;
  const r = card.getBoundingClientRect();
  if (r.width < 40 || r.height < 40 || r.bottom < 0 || r.top > window.innerHeight) return null;
  const W = page.clientWidth || window.innerWidth;
  const H = page.clientHeight || window.innerHeight;
  const k = r.width / W;
  const cut = Math.max(0, H - r.height / k);
  const corner = (parseFloat(getComputedStyle(card).borderTopLeftRadius) || 16) / k;
  return {
    frames: [
      { transformOrigin: "0 0", transform: `translate(${r.left.toFixed(2)}px, ${r.top.toFixed(2)}px) scale(${k.toFixed(4)})`, clipPath: `inset(0px 0px ${cut.toFixed(1)}px 0px round ${corner.toFixed(1)}px)` },
      { transformOrigin: "0 0", transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px)" },
    ],
  };
}
