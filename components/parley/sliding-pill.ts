"use client";

import { useLayoutEffect, useRef } from "react";
import { motionReduced, springCss } from "./spring-css";

// One highlight that slides from choice to choice in a row of choices of different sizes (the chat list's filters): it is a
// single shape placed under the chosen one ([data-pill-on]) and moved with a CSS transition on the snappy spring, so the
// compositor runs it at full smoothness even while the list under it redraws for the choice. Measured from the layout, not
// the screen, so a row that scrolls carries it along. It lands without a slide the first time, and follows the chosen one
// without a slide when its size changes (a count in it going up).
const GLIDE = springCss(0.3, 0.1);

// Returns the refs for the row and for the shape (an empty element first in the row, `absolute top-0 left-0`, with the
// highlight's look). The row needs `relative`. `round`: a true circle in the middle of the chosen one, for a row of symbols.
export function useSlidingPill<R extends HTMLElement, P extends HTMLElement>(chosen: string | number, still: boolean, round = false) {
  const row = useRef<R | null>(null);
  const pill = useRef<P | null>(null);
  useLayoutEffect(() => {
    const box = row.current;
    const shape = pill.current;
    if (!box || !shape) return;
    const item = box.querySelector<HTMLElement>("[data-pill-on]");
    if (!item) {
      shape.style.opacity = "0";
      return;
    }
    const place = (glide: boolean) => {
      // Every read before any write, so setting the shape's style never makes the browser lay the row out again to answer
      // the next read.
      const wide = item.offsetWidth;
      const h = item.offsetHeight;
      const w = round && wide ? h : wide;
      const x = item.offsetLeft + (wide - w) / 2;
      const y = item.offsetTop;
      // Not drawn just now (its screen is out of sight): nothing to measure, and the shape keeps where it was.
      if (!w && !h) return;
      const t = `${GLIDE.duration}ms ${GLIDE.easing}`;
      shape.style.transition = glide && !still ? `transform ${t}, width ${t}, height ${t}, opacity 120ms ease-out` : "none";
      shape.style.width = `${w}px`;
      shape.style.height = `${h}px`;
      shape.style.transform = `translate(${x}px, ${y}px)`;
      shape.style.opacity = "1";
    };
    // Placed where the page has just been laid out anyway: a ResizeObserver's first call comes after layout and before the
    // paint, so reading where the chosen one sits costs nothing. Read straight away here, it made the browser lay the whole
    // list out an extra time, in the middle of drawing it (on every return to the chats).
    // It slides only to a choice other than the one it last sat under: a row shown again (its screen coming back) has it
    // where it was, with no slide from wherever it was last measured.
    const glideIn = shape.dataset.placed === "1" && shape.dataset.on !== String(chosen);
    shape.dataset.placed = "1";
    shape.dataset.on = String(chosen);
    let first = true;
    const ro = new ResizeObserver(() => {
      place(first && glideIn);
      first = false;
    });
    ro.observe(item);
    return () => ro.disconnect();
  }, [chosen, still, round]);
  return { row, pill };
}

// Changing what a row of choices shows (the chat list's filters, Connect's, the interests' themes): the next one comes in a
// short way from the side of the choice picked as it fades up, on the smooth spring with no bounce, and the same way in each
// of them. Picked further along the row, it comes from the end of the line; picked back, from the start. A change that isn't
// a move along the row (the same choice, its answer arriving) only fades.
export const SWAP_SHIFT = 22;
export const SWAP_SPRING = springCss(0.34, 0);
export const SWAP_FADE_MS = 220;
export function swapShift(from: number, to: number, rtl: boolean): number {
  if (from === to || from < 0 || to < 0) return 0;
  return (to > from ? 1 : -1) * (rtl ? -1 : 1) * SWAP_SHIFT;
}
export function swapIn(el: HTMLElement | null, dx: number) {
  if (!el || motionReduced()) return;
  if (dx) el.animate([{ transform: `translate3d(${dx}px,0,0)` }, { transform: "none" }], { duration: SWAP_SPRING.duration, easing: SWAP_SPRING.easing });
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SWAP_FADE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
}
