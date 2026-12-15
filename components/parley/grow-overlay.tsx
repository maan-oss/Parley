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
const GROW = springCss(0.46, 0.1);
const SHRINK = springCss(0.34, 0);
export function GrowOverlay({ onClose, from, children, className }: { onClose: () => void; from?: () => HTMLElement | null; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const [present, safeToRemove] = usePresence();
  useLayer(true, onClose, ref);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  return createPortal(
    <div
      ref={ref}
      onClick={stop}
      onDoubleClick={stop}
      onPointerDown={stop}
      onPointerUp={stop}
      onPointerMove={stop}
      onTouchStart={stop}
      onTouchEnd={stop}
      onContextMenu={stop}
      onKeyDown={stop}
      tabIndex={-1}
      role="dialog"
      aria-modal
      className={cn("app-canvas fixed inset-0 z-50 overflow-y-auto overscroll-contain outline-none", !present && "pointer-events-none", className)}
    >
      {children}
    </div>,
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
