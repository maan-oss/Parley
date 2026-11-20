"use client";

import { useLayoutEffect, useRef } from "react";
import { springCss } from "./spring-css";

// One highlight that slides from choice to choice in a row of choices of different sizes (the chat list's filters): it is a
// single shape placed under the chosen one ([data-pill-on]) and moved with a CSS transition on the snappy spring, so the
// compositor runs it at full smoothness even while the list under it redraws for the choice. Measured from the layout, not
// the screen, so a row that scrolls carries it along. It lands without a slide the first time, and follows the chosen one
// without a slide when its size changes (a count in it going up).
const GLIDE = springCss(0.3, 0.1);

// Returns the refs for the row and for the shape (an empty element first in the row, `absolute top-0 left-0`, with the
// highlight's look). The row needs `relative`.
export function useSlidingPill<R extends HTMLElement, P extends HTMLElement>(chosen: string | number, still: boolean) {
  const row = useRef<R | null>(null);
  const pill = useRef<P | null>(null);
  useLayoutEffect(() => {
    const box = row.current;
    const shape = pill.current;
    if (!box || !shape) return;
    const item = box.querySelector<HTMLElement>("[data-pill-on]");
    const place = (glide: boolean) => {
      if (!item) {
        shape.style.opacity = "0";
        return;
      }
      const t = `${GLIDE.duration}ms ${GLIDE.easing}`;
      shape.style.transition = glide && !still ? `transform ${t}, width ${t}, height ${t}, opacity 120ms ease-out` : "none";
      shape.style.width = `${item.offsetWidth}px`;
      shape.style.height = `${item.offsetHeight}px`;
      shape.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
      shape.style.opacity = "1";
    };
    place(shape.dataset.placed === "1");
    shape.dataset.placed = "1";
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) return void (first = false);
      place(false);
    });
    if (item) ro.observe(item);
    return () => ro.disconnect();
  }, [chosen, still]);
  return { row, pill };
}
