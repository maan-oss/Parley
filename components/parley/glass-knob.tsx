"use client";

import { useImperativeHandle, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";
import { LensFlex, LensLift, Spring, runner } from "@/lib/glass-motion";

// The knob of a colour's square, a hue bar, a bar with stops: at rest what it always was; held, it lifts into a drop of clear
// glass, as a slider's does (glass-controls.tsx), and what is under it is seen through it, larger in the middle and drawn in at
// the rim. No browser on a phone bends what is behind an element, so the lens holds its own two pictures of the bar (`copy`),
// one enlarged and one drawn in and kept to the rim, and the bar itself is cut away under it (elements with data-under-lens).
// The Android app's GlassPad.kt.

export type KnobHandle = {
  press: () => void;
  release: () => void;
  /** Where its middle is, in px of the box it is in; `glide`: it goes there rather than being there. */
  place: (x: number, y: number, glide?: boolean) => void;
  /** Its box is `k` times as wide as it was: it keeps its place in it, and whatever way it was on. */
  fit: (k: number) => void;
};

const calm = () => document.documentElement.dataset.reduceMotion === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const ENLARGED = 1.2;
const DRAWN_IN = 0.8;

/** Puts a lens's two pictures where the bar's own point under its middle stays in the middle. */
export function bendCopies(big: HTMLElement | null, rim: HTMLElement | null, at: { x: number; y: number; w: number; h: number; W: number; H: number }) {
  for (const [el, k] of [
    [big, ENLARGED],
    [rim, DRAWN_IN],
  ] as const) {
    if (!el) continue;
    el.style.width = `${at.W}px`;
    el.style.height = `${at.H}px`;
    el.style.transform = `translate(${(at.w / 2 - at.x * k).toFixed(2)}px, ${(at.h / 2 - at.y * k).toFixed(2)}px) scale(${k})`;
  }
}

/** The two pictures, for a lens. */
export function LensCopies({ copy, big, rim, holder }: { copy: ReactNode; big: Ref<HTMLSpanElement>; /** None over a bar that is see-through: two of it, one on the other, would show. */ rim: Ref<HTMLSpanElement> | null; holder: Ref<HTMLSpanElement> }) {
  return (
    <span ref={holder} className="absolute inset-0 overflow-hidden rounded-full" style={{ display: "none" }}>
      <span ref={big} className="absolute top-0 left-0 block origin-top-left">
        {copy}
      </span>
      {rim && (
        <span className="lens-rim absolute inset-0 block overflow-hidden rounded-full">
          <span ref={rim} className="absolute top-0 left-0 block origin-top-left">
            {copy}
          </span>
        </span>
      )}
    </span>
  );
}

export function GlassKnob({ ref, size = 28, copy, face, className, style, tight = false }: { /** It keeps right to the finger, with no glide of its own (a colour's square). */ tight?: boolean; ref: Ref<KnobHandle>; size?: number; copy: ReactNode; face?: ReactNode; className?: string; style?: CSSProperties }) {
  const knob = useRef<HTMLSpanElement>(null);
  const rest = useRef<HTMLSpanElement>(null);
  const holder = useRef<HTMLSpanElement>(null);
  const big = useRef<HTMLSpanElement>(null);
  const rim = useRef<HTMLSpanElement>(null);
  const m = useRef<{ x: Spring; y: Spring; lift: LensLift; flex: LensFlex; ready: boolean; cut: boolean; near: boolean } | null>(null);
  const run = useRef<ReturnType<typeof runner> | null>(null);
  const get = () => (m.current ??= { x: new Spring(0), y: new Spring(0), lift: new LensLift(), flex: new LensFlex(), ready: false, cut: false, near: false });
  const draw = () => {
    const k = knob.current;
    const box = k?.parentElement;
    if (!k || !box || !rest.current || !holder.current) return;
    const s = get();
    const e = s.lift.expansion;
    const lift = s.lift.progress;
    const w = size * (1 + 0.55 * e) * s.flex.sx;
    const h = size * (1 + 0.55 * e) * s.flex.sy;
    const x = s.x.value + s.flex.offset;
    const y = s.y.value;
    k.style.width = `${w.toFixed(2)}px`;
    k.style.height = `${h.toFixed(2)}px`;
    k.style.transform = `translate(${(x - w / 2).toFixed(2)}px, ${(y - h / 2).toFixed(2)}px)`;
    k.style.setProperty("--lift", lift.toFixed(3));
    // For a bar that is filled up to the knob: it goes with it, wherever it is on its way.
    box.style.setProperty("--knob", `${x.toFixed(2)}px`);
    rest.current.style.opacity = String(1 - lift);
    const clear = lift > 0.01;
    if (!holder.current) return;
    holder.current.style.display = clear ? "" : "none";
    if (clear) bendCopies(big.current, rim.current, { x, y, w, h, W: box.clientWidth, H: box.clientHeight });
    if (clear || s.cut) {
      s.cut = clear;
      const hole = clear ? `radial-gradient(${(w / 2 - 0.5).toFixed(1)}px ${(h / 2 - 0.5).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent 98%, #000 100%)` : "";
      for (const el of box.querySelectorAll<HTMLElement>(":scope > [data-under-lens]")) {
        // The hole is in the box's own px: a bar that doesn't fill the box is told where it starts.
        el.style.maskImage = hole;
        el.style.maskPosition = clear ? `${-el.offsetLeft}px ${-el.offsetTop}px` : "";
        el.style.maskSize = clear ? `${box.clientWidth}px ${box.clientHeight}px` : "";
        el.style.maskRepeat = clear ? "no-repeat" : "";
      }
    }
  };
  useLayoutEffect(() => {
    const r = runner((dt) => {
      const s = get();
      const a = s.x.step(dt);
      const b = s.y.step(dt);
      s.lift.step(dt);
      if (s.lift.raised || s.lift.moving) s.flex.step(dt, s.x.value, size * 1.55, size * 1.55);
      else s.flex.reset();
      draw();
      return a || b || s.lift.moving || s.flex.moving;
    });
    run.current = r;
    draw();
    return () => r.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);
  useImperativeHandle(ref, () => ({
    press: () => {
      get().near = false;
      if (!calm()) get().lift.press();
      run.current?.wake();
    },
    release: () => {
      get().lift.release();
      run.current?.wake();
    },
    fit: (k) => {
      const s = get();
      s.x.value *= k;
      s.x.target *= k;
      s.x.velocity *= k;
      if (run.current) run.current.wake();
      else draw();
    },
    place: (x, y, glide = true) => {
      const s = get();
      if (!s.ready || calm() || !glide || (tight && s.lift.raised)) {
        s.x.set(x);
        s.y.set(y);
        s.ready = true;
      } else {
        // Touched away from it, it glides there; once it has caught up with the finger it keeps to it.
        if (Math.hypot(s.x.value - x, s.y.value - y) < 14) s.near = true;
        const pace = s.lift.raised ? (s.near ? 0.1 : 0.3) : 0.36;
        if (s.x.target !== x) s.x.to(x, pace, 1);
        if (s.y.target !== y) s.y.to(y, pace, 1);
      }
      if (run.current) run.current.wake();
      else draw();
    },
  }));
  return (
    <span ref={knob} aria-hidden data-keep-motion className={cn("glass-lens lens-bright", "pointer-events-none absolute top-0 left-0 z-[1] rounded-full", className)} style={{ width: size, height: size, ...style }}>
      <LensCopies copy={copy} big={big} rim={rim} holder={holder} />
      <span ref={rest} className="absolute inset-0 rounded-full">
        {face}
      </span>
    </span>
  );
}
