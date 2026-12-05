"use client";

import { useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { createPortal } from "react-dom";
import { VEIL_FACE, VEIL_FACE_TOP, VEIL_NAME_TOP, clearCssVeil, takeArrival, type Arrival } from "@/lib/switch-veil";
import { readAppLock } from "@/lib/app-lock";
import { motionReduced, springCss } from "./spring-css";

// The two halves of an account switch's movement (lib/switch-veil.ts has the whole story). SwitchVeil is the page leaving: the
// screen fades to the background while the chosen account's photo moves from its row to the middle, its name rising under
// it. SwitchArrival is the page that loaded in: it takes over the CSS veil at once, waits for the app to draw under it, then
// lifts the veil while the photo moves on to its place in the tab bar or the rail and lets go there. Both are the app's short
// springs (spring-css.ts, run straight on the page, so the first screen carries no animation engine for them); with reduced
// motion nothing moves and the veil only fades.

const VEIL = "fixed inset-0 z-[2147483000] bg-background";
const FACE_STYLE = { width: VEIL_FACE, height: VEIL_FACE, insetInlineStart: `calc(50% - ${VEIL_FACE / 2}px)`, top: `calc(50% - ${VEIL_FACE_TOP}px)` } as const;
const FADE = { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

// Runs one animation and keeps where it ends. Resolves when it has finished (or was cut short).
function run(el: Element, frames: Keyframe[], timing: { duration: number; easing: string; delay?: number }): Promise<void> {
  const a = el.animate(frames, { ...timing, fill: "forwards" });
  return a.finished.then(
    () => undefined,
    () => undefined,
  );
}

const spring = (visualDuration: number, bounce = 0, delay = 0) => ({ ...springCss(visualDuration, bounce), delay });

// The face as the CSS veil draws it (app/globals.css): the same background, initials and shadow, so the hand-over is exact.
function Face({ arrival, faceRef }: { arrival: Arrival; faceRef?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={faceRef}
      aria-hidden
      className="absolute grid place-items-center rounded-full text-[32px] font-semibold text-white shadow-[0_22px_44px_-20px_rgb(0_0_0/0.45)] will-change-transform"
      style={{ ...FACE_STYLE, background: arrival.face }}
    >
      {arrival.initials}
    </div>
  );
}

function Name({ arrival, nameRef }: { arrival: Arrival; nameRef?: Ref<HTMLParagraphElement> }) {
  return (
    <p ref={nameRef} aria-hidden className="absolute inset-x-4 truncate text-center text-[17px] font-semibold text-foreground" style={{ top: `calc(50% + ${VEIL_NAME_TOP}px)` }}>
      <bdi>{arrival.name}</bdi>
    </p>
  );
}

// Where the face sits on the veil, as a point on the screen: its centre.
function veilCentre() {
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 - VEIL_FACE_TOP + VEIL_FACE / 2 };
}

// A transform that puts the face's centre on a box's centre at the box's size. Transforms move in screen space, whichever side
// the page reads from.
function onto(r: DOMRect): string {
  const c = veilCentre();
  return `translate(${r.left + r.width / 2 - c.x}px, ${r.top + r.height / 2 - c.y}px) scale(${r.width / VEIL_FACE})`;
}

// The page leaving for another account. `from` is where the account's photo was (its row in the Accounts sheet); without one
// the photo grows in place. `onShown` runs once the photo has arrived in the middle, and the page then loads. `label` is said to
// screen readers ("Switching to Ada").
export function SwitchVeil({ arrival, from, label, onShown }: { arrival: Arrival; from: DOMRect | null; label: string; onShown: () => void }) {
  const veil = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLParagraphElement>(null);
  const shown = useRef(onShown);
  useEffect(() => {
    shown.current = onShown;
  });
  useLayoutEffect(() => {
    if (!veil.current || !face.current || !name.current) return;
    // The device's reduced-motion setting, or Parley's own Reduce motion and Power saving (they mark the page): the veil is
    // drawn outside the app's MotionConfig, so it asks both itself.
    const still = motionReduced();
    if (still) {
      void run(veil.current, [{ opacity: 0 }, { opacity: 1 }], FADE);
      void run(face.current, [{ opacity: 0 }, { opacity: 1 }], FADE);
    } else {
      void run(veil.current, [{ opacity: 0 }, { opacity: 1 }], spring(0.3));
      void run(face.current, from ? [{ transform: onto(from) }, { transform: "none" }] : [{ transform: "scale(0.7)", opacity: 0 }, { transform: "none", opacity: 1 }], spring(0.42, 0.18));
    }
    void run(name.current, still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], still ? FADE : spring(0.34, 0, 80));
    // The page starts loading once the photo is visibly in the middle, not when its spring has quite come to rest: the browser
    // keeps this last frame on screen until the next page paints, and that page starts on the same picture.
    const id = window.setTimeout(() => shown.current(), still ? 190 : 400);
    return () => window.clearTimeout(id);
  }, [from]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div ref={veil} role="status" aria-live="polite" className={VEIL} style={{ opacity: 0 }}>
      <span className="sr-only">{label}</span>
      <Face arrival={arrival} faceRef={face} />
      <Name arrival={arrival} nameRef={name} />
    </div>,
    document.body,
  );
}

// The place the account's photo lives on this screen: the Settings tab's photo in the phone's tab bar, or the rail's.
function homeOfFace(): DOMRect | null {
  for (const sel of ["[data-tab-account]", "[data-rail-profile] [data-avatar]"]) {
    const r = document.querySelector(sel)?.getBoundingClientRect();
    if (r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) return r;
  }
  return null;
}

// Waits until the app has drawn under the veil (AppShell marks its frame), for a moment at most.
function appDrawn(maxMs: number): Promise<void> {
  return new Promise((resolve) => {
    const until = performance.now() + maxMs;
    const look = () => {
      if (document.querySelector("[data-shell-ready]") || performance.now() > until) return resolve();
      requestAnimationFrame(look);
    };
    look();
  });
}

// The arriving account's lock screen, once it is really drawn (components/parley/app-lock.tsx; until its code has loaded a plain
// cover stands in for it), or null if none comes in time.
function lockDrawn(maxMs: number): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const until = performance.now() + maxMs;
    const look = () => {
      const cover = document.querySelector<HTMLElement>(".app-lock-cover");
      if (cover || performance.now() > until) return resolve(cover);
      requestAnimationFrame(look);
    };
    look();
  });
}

// The page that loaded in from a switch. Drawn in the root layout, outside the app's own tree, so it lifts whatever shows first.
// An account that opens locked (lib/app-lock.ts) is not shown at all: the veil stays until its lock screen is drawn, then lifts
// onto that, and the photo, instead of going off to the rail, comes to rest on the lock screen's own picture just above where
// it was. The lock screen's words and cells wait for that moment to rise in (globals.css, data-lock-arrival).
export function SwitchArrival() {
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [done, setDone] = useState(false);
  const veil = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLParagraphElement>(null);

  // Read once, before the first paint after hydration, so this veil is in place before the CSS one is taken down.
  useLayoutEffect(() => {
    const a = takeArrival();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (a) setArrival(a);
    else clearCssVeil();
  }, []);

  useLayoutEffect(() => {
    if (!arrival) return;
    clearCssVeil();
    let live = true;
    const root = document.documentElement;
    // Known at once, from this device: whether the account arriving has a lock.
    const locked = readAppLock() !== null;
    if (locked) root.setAttribute("data-lock-arrival", "");
    void (async () => {
      await appDrawn(1600);
      const lock = locked ? await lockDrawn(3000) : null;
      // One more frame, so the screen under the veil has painted before it shows.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      if (!live || !veil.current || !face.current || !name.current) return;
      const still = motionReduced();
      if (lock) {
        const slot = lock.querySelector<HTMLElement>("[data-lock-face]")?.getBoundingClientRect();
        const rest = !still && slot && slot.width > 0 ? slot : null;
        // The lock screen's parts start to rise as the veil goes. Its own picture stays out of sight until the photo has come
        // to rest on it (data-lock-landing), and is then simply there in the photo's place: one picture all the way, never two.
        root.setAttribute("data-lock-arrived", "");
        if (rest) root.setAttribute("data-lock-landing", "");
        root.removeAttribute("data-lock-arrival");
        void run(name.current, still ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 0, transform: "translateY(6px)" }], { duration: 160, easing: "ease-out" });
        if (rest) {
          // Only the veil's ground clears: the photo on it stays whole while it moves.
          const ground = getComputedStyle(veil.current).backgroundColor;
          await Promise.all([
            run(veil.current, [{ backgroundColor: ground }, { backgroundColor: "transparent" }], spring(0.4, 0, 60)),
            run(face.current, [{ transform: "none" }, { transform: onto(rest) }], spring(0.46, 0.1)),
          ]);
        } else {
          await Promise.all([
            run(veil.current, [{ opacity: 1 }, { opacity: 0 }], still ? FADE : spring(0.4, 0, 60)),
            run(face.current, still ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none", opacity: 1 }, { transform: "scale(0.86)", opacity: 0 }], still ? FADE : spring(0.3)),
          ]);
        }
        root.removeAttribute("data-lock-landing");
        if (live) setDone(true);
        return;
      }
      root.removeAttribute("data-lock-arrival");
      const target = still ? null : homeOfFace();
      void run(name.current, still ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 0, transform: "translateY(-4px)" }], { duration: 140, easing: "ease-out" });
      await Promise.all([
        run(veil.current, [{ opacity: 1 }, { opacity: 0 }], still ? FADE : spring(0.36, 0, 40)),
        target
          ? run(face.current, [{ transform: "none" }, { transform: onto(target) }], spring(0.44, 0.12))
          : run(face.current, still ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none", opacity: 1 }, { transform: "scale(0.86)", opacity: 0 }], still ? FADE : spring(0.3)),
      ]);
      if (live) setDone(true);
    })();
    return () => {
      live = false;
      root.removeAttribute("data-lock-arrival");
      root.removeAttribute("data-lock-landing");
    };
  }, [arrival]);

  if (!arrival || done || typeof document === "undefined") return null;
  return createPortal(
    // Taps go through to the app as soon as it shows; the veil only covers the moment it takes to draw.
    <div ref={veil} aria-hidden className={`${VEIL} pointer-events-none`}>
      <Face arrival={arrival} faceRef={face} />
      <Name arrival={arrival} nameRef={name} />
    </div>,
    document.body,
  );
}
