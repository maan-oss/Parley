"use client";

import { useEffect, useState, type ComponentType } from "react";

// Helpers for screens and sheets whose code loads on demand (next/dynamic), so the first load of Parley carries only
// what the chat list and a chat need.

type Loaded<P> = ComponentType<P> | { default: ComponentType<P> };

// A part whose code loads when it is first shown, and only in the browser: what next/dynamic with { ssr: false } does, but
// without its Suspense boundary. Through one, the first opening of every such part waited 300 ms, even with its code fetched
// long before: React holds back a boundary's content for 300 ms after it last showed its fallback (so a page doesn't
// flicker), and a lazy part always shows its fallback once, however soon its code is there. The tap did nothing for a third
// of a second, and the opening began late. Here the part draws nothing for the one frame its code takes to come in (at
// once when it was fetched already), and after that it draws at once. A failed load is thrown from the part as before, for
// the error screens (lib/new-build.ts loads a new build's page again).
export function lazyPart<P extends object>(loader: () => Promise<Loaded<P>>): ComponentType<P> {
  let ready: ComponentType<P> | null = null;
  let loading: Promise<ComponentType<P>> | null = null;
  const load = () =>
    (loading ??= loader().then(
      (got) => (ready = typeof got === "object" && got !== null && "default" in got ? got.default : (got as ComponentType<P>)),
      (error: unknown) => {
        // Asked again next time: a network that dropped for a moment doesn't leave the part broken for good.
        loading = null;
        throw error;
      },
    ));
  function LazyPart(props: P) {
    const [Part, setPart] = useState<ComponentType<P> | null>(() => ready);
    const [failed, setFailed] = useState<{ error: unknown } | null>(null);
    useEffect(() => {
      if (Part) return;
      let live = true;
      load().then(
        (got) => live && setPart(() => got),
        (error: unknown) => live && setFailed({ error }),
      );
      return () => {
        live = false;
      };
    }, [Part]);
    if (failed) throw failed.error;
    return Part ? <Part {...props} /> : null;
  }
  return LazyPart;
}

// True from the first render where `on` is true, and from then on. A part that loads when first needed stays mounted
// after, so it keeps its state and its exit animations.
export function useLatch(on: boolean): boolean {
  const [seen, setSeen] = useState(on);
  if (on && !seen) setSeen(true);
  return seen || on;
}

// Fetches code the person is likely to need soon, once the page has settled: after the first load is done and the main
// thread is idle, so it never competes with drawing the chat list. Returns a cancel for an effect's cleanup.
// The loads wait their turn in one line, one at a time, and never while the person is touching, typing or scrolling, or
// while something is moving on screen: a part's code arriving costs the page a moment, and that moment must not land in
// the middle of a tap's answer or a sheet rising.
export function whenIdle(load: () => Promise<unknown>, delay = 2500): () => void {
  if (typeof window === "undefined") return () => {};
  const job = { load, cancelled: false };
  const timer = window.setTimeout(() => {
    queue.push(job);
    pump();
  }, delay);
  return () => {
    window.clearTimeout(timer);
    job.cancelled = true;
  };
}

type Job = { load: () => Promise<unknown>; cancelled: boolean };
const queue: Job[] = [];
let pumping = false;
let lastInput = 0;
let watching = false;

function watchInput() {
  if (watching) return;
  watching = true;
  const note = () => (lastInput = performance.now());
  for (const type of ["pointerdown", "keydown", "wheel", "touchstart"] as const) window.addEventListener(type, note, { capture: true, passive: true });
}

// Something with an end is moving: a sheet, a screen, a press. Endless ones (a spinner, a live dot) don't count.
function moving(): boolean {
  if (typeof document.getAnimations !== "function") return false;
  for (const a of document.getAnimations()) {
    if (a.playState !== "running") continue;
    const end = a.effect?.getComputedTiming().endTime;
    if (typeof end === "number" && Number.isFinite(end)) return true;
  }
  return false;
}

function pump() {
  if (pumping) return;
  pumping = true;
  watchInput();
  const w = window as Window & { requestIdleCallback?: (cb: (d: { timeRemaining: () => number; didTimeout: boolean }) => void, o?: { timeout: number }) => number };
  const next = () => {
    const job = queue.shift();
    if (!job) {
      pumping = false;
      return;
    }
    if (job.cancelled) return next();
    let waited = 0;
    const attempt = () => {
      // Busy: try again shortly. After a long wait it goes anyway, at the next idle moment, so nothing is put off for good.
      const later = () => {
        waited += 300;
        window.setTimeout(attempt, 300);
      };
      const busy = performance.now() - lastInput < 900 || document.visibilityState !== "visible";
      if (busy && waited < 20_000) return later();
      const go = () => {
        if (job.cancelled) return next();
        // The next one waits for this one's code to arrive, but not for long work that goes on after (keeping media).
        const done = Promise.resolve().then(job.load).catch(() => {});
        void Promise.race([done, new Promise((r) => window.setTimeout(r, 1500))]).then(() => window.setTimeout(next, 120));
      };
      // What is moving is asked only inside an idle moment, when the page's styles are already worked out: asked from a
      // timer in the middle of a slide, the question itself made the browser work out every style on the page again.
      if (w.requestIdleCallback)
        w.requestIdleCallback(
          (d) => {
            if (waited < 20_000 && moving()) return later();
            if (d.timeRemaining() > 8 || d.didTimeout) go();
            else window.setTimeout(attempt, 100);
          },
          { timeout: 3000 },
        );
      else if (waited < 20_000 && moving()) later();
      else go();
    };
    attempt();
  };
  next();
}

// Starts loading a part's code on a pointer coming near (hover, or a finger landing) so it is there by the tap.
export function preload(load: () => Promise<unknown>): () => void {
  let started = false;
  return () => {
    if (started) return;
    started = true;
    void load().catch(() => {
      started = false;
    });
  };
}
