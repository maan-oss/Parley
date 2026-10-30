"use client";

import { useEffect, useState } from "react";

// A row of chips that scrolls sideways. On a computer a mouse wheel turns into a sideways scroll, and a mouse can drag the
// row along. Touch keeps its own swipe. A drag doesn't also count as a tap on the chip it ends on.
// The row's element is held in state and the listeners follow it: they attach when the row mounts and again whenever it is
// mounted anew, however the list re-renders. Pass the returned function as the row's ref.
export function useChipRow(): (el: HTMLElement | null) => void {
  const [el, setEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!el) return;
    const sign = () => (getComputedStyle(el).direction === "rtl" ? -1 : 1);

    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      // A sideways gesture (a trackpad's) already scrolls the row; only a vertical wheel needs turning.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY * sign();
    };

    let drag: { x: number; left: number; id: number; moved: boolean } | null = null;
    let justDragged = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: el.scrollLeft, id: e.pointerId, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 5) return;
      if (!drag.moved) el.setPointerCapture?.(e.pointerId);
      drag.moved = true;
      el.scrollLeft = drag.left - dx * sign();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        justDragged = true;
        window.setTimeout(() => (justDragged = false), 0);
      }
      drag = null;
    };
    // The tap that ends a drag isn't a tap on the chip.
    const onClick = (e: MouseEvent) => {
      if (!justDragged) return;
      e.preventDefault();
      e.stopPropagation();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, [el]);

  return setEl;
}
