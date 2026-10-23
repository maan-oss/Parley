"use client";

import { useState } from "react";

// Helpers for screens and sheets whose code loads on demand (next/dynamic), so the first load of Parley carries only
// what the chat list and a chat need.

// True from the first render where `on` is true, and from then on. A part that loads when first needed stays mounted
// after, so it keeps its state and its exit animations.
export function useLatch(on: boolean): boolean {
  const [seen, setSeen] = useState(on);
  if (on && !seen) setSeen(true);
  return seen || on;
}

// Fetches code the person is likely to need soon, once the page has settled: after the first load is done and the main
// thread is idle, so it never competes with drawing the chat list. Returns a cancel for an effect's cleanup.
export function whenIdle(load: () => Promise<unknown>, delay = 2500): () => void {
  if (typeof window === "undefined") return () => {};
  let idle = 0;
  const run = () => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) idle = w.requestIdleCallback(() => void load().catch(() => {}), { timeout: 4000 });
    else void load().catch(() => {});
  };
  const timer = window.setTimeout(run, delay);
  return () => {
    window.clearTimeout(timer);
    const w = window as Window & { cancelIdleCallback?: (id: number) => void };
    if (idle && w.cancelIdleCallback) w.cancelIdleCallback(idle);
  };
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
