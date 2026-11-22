"use client";

// A panel that comes out of the button that opened it and goes back into it. The whole panel, surface and contents
// together, scales up from the button's middle and fades in on a spring with a little give, so it is never an empty card
// waiting for what's in it; its tiles (data-morph-item) follow a beat behind, each rising a little way from the button's
// side, nearest first. Closing is quicker and plainer: it shrinks a little towards the button and fades.
//
// Only transform and opacity move, so the browser's compositor carries all of it and a phone keeps every frame, however
// heavy the panel (the emoji panel is hundreds of pictures). The moves run on the page itself (element.animate) with the
// app's springs as CSS easings, so the first frame is already the start of the move.
//
// Inside AnimatePresence it opens as it mounts and closes before it leaves. Kept mounted instead (a panel too heavy to
// build each time), `open` shows and hides it, and a hidden one is out of sight, out of the way and out of the tab order.

import { usePresence } from "motion/react";
import { useEffectEvent, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { motionReduced, springCss } from "./spring-css";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  // The button it grows from, looked for in the panel's positioned parent.
  from: string;
  // The card's corner radius at rest.
  radius: number;
  // The card's look: its surface and shadow.
  card: string;
  // For a panel kept mounted: shown or not. Left out, AnimatePresence decides.
  open?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

const EASE_IN = "cubic-bezier(0.4, 0, 1, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MorphPanel({ from, radius, card, open = true, className, ref, children, ...rest }: Props) {
  const [present, safeToRemove] = usePresence();
  const shown = present && open;
  const root = useRef<HTMLDivElement | null>(null);
  const running = useRef<Animation[]>([]);
  const mounted = useRef(false);
  const generation = useRef(0);

  // Only a change of shown starts a move; the rest is read as it stands.
  const move = useEffectEvent(() => {
    const el = root.current;
    if (!el) return;
    const first = !mounted.current;
    mounted.current = true;
    const gen = ++generation.current;
    for (const a of running.current) a.cancel();
    running.current = [];
    if (first && !shown) {
      el.style.visibility = "hidden";
      el.inert = true;
      return;
    }
    const run = (target: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = target.animate(frames, options);
      running.current.push(a);
      return a;
    };
    // The button's middle in the panel's own terms: what the panel grows from and shrinks back to. Measured with the panel
    // at rest (its transform is only ever moved here, and every move is cancelled above).
    const r = el.getBoundingClientRect();
    const b = el.offsetParent?.querySelector<HTMLElement>(from)?.getBoundingClientRect();
    const still = motionReduced() || !b || !b.width || !r.width;
    const ox = b ? b.left + b.width / 2 - r.left : r.width / 2;
    const oy = b ? b.top + b.height / 2 - r.top : r.height;
    el.style.transformOrigin = `${ox}px ${oy}px`;

    if (shown) {
      el.style.visibility = "";
      el.inert = false;
      el.style.pointerEvents = "";
      if (still) {
        run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: "ease-out" });
        return;
      }
      // Bigger panels start a little bigger, so each travels about the same distance on screen.
      const from0 = Math.min(0.86, Math.max(0.6, 1 - 120 / Math.max(r.width, r.height)));
      const grow = springCss(0.32, 0.12);
      run(el, [{ transform: `scale(${from0})` }, { transform: "none" }], { duration: grow.duration, easing: grow.easing });
      run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: EASE_OUT });
      const items = [...el.querySelectorAll<HTMLElement>("[data-morph-item]")];
      if (items.length) {
        const rise = springCss(0.3, 0.12);
        const near = items.map((item) => {
          const t = item.getBoundingClientRect();
          const dx = ox - (t.left - r.left + t.width / 2);
          const dy = oy - (t.top - r.top + t.height / 2);
          return { item, dx, dy, d: Math.hypot(dx, dy) };
        });
        const far = Math.max(1, ...near.map((n) => n.d));
        for (const { item, dx, dy, d } of near) {
          // A short way from the button's side, not all the way from it: enough to read as coming out of it. They start with
          // the card, the farthest only a beat later, so the card is never seen empty.
          const k = 12 / Math.max(1, d);
          const delay = (d / far) * 45;
          run(item, [{ transform: `translate(${dx * k}px, ${dy * k + 4}px) scale(0.86)` }, { transform: "none" }], { duration: rise.duration, easing: rise.easing, delay, fill: "backwards" });
          run(item, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: EASE_OUT, delay, fill: "backwards" });
        }
      }
      return;
    }

    // Closing: quick, towards the button, and out.
    el.style.pointerEvents = "none";
    el.inert = true;
    const done = still
      ? run(el, [{ opacity: 0 }], { duration: 120, easing: "ease-in", fill: "forwards" }).finished
      : Promise.all([
          run(el, [{ transform: "none" }, { transform: "scale(0.9)" }], { duration: 170, easing: EASE_IN, fill: "forwards" }).finished,
          run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "linear", delay: 20, fill: "forwards" }).finished,
        ]);
    void done
      .catch(() => {})
      .then(() => {
        // Opened again before it finished closing: that move has taken over.
        if (gen !== generation.current) return;
        if (!present) return safeToRemove?.();
        // Kept mounted: out of sight until it opens again, with nothing of the move left on it.
        if (root.current && !open) {
          root.current.style.visibility = "hidden";
          for (const a of running.current) a.cancel();
          running.current = [];
        }
      });
  });
  useLayoutEffect(() => {
    move();
  }, [shown]);

  useLayoutEffect(
    () => () => {
      for (const a of running.current) a.cancel();
    },
    [],
  );

  return (
    <div
      {...rest}
      ref={(el) => {
        root.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
      }}
      className={className}
      data-morph-panel={shown ? "open" : "closed"}
    >
      {/* The panel's surface, under what's in it. */}
      <div aria-hidden className={cn("absolute inset-0", card)} style={{ borderRadius: radius }} />
      {children}
    </div>
  );
}
