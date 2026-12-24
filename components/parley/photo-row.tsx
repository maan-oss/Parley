"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

// Photos side by side, each as wide as the row, swiped from one to the next under the finger (the browser's own scrolling, stopping at
// each). `at` is the one showing: moved from outside (a key, an arrow) the row goes there; moved by a swipe it is told through `onAt`.
export function PhotoRow({ ids, at, onAt, children }: { ids: string[]; at: number; onAt: (i: number) => void; children: (id: string, i: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const told = useRef(at);
  const place = (el: HTMLElement, i: number, smooth: boolean) => {
    const page = el.children[i] as HTMLElement | undefined;
    if (page) el.scrollTo({ left: page.offsetLeft, behavior: smooth ? "smooth" : "instant" });
  };
  useLayoutEffect(() => {
    if (ref.current) place(ref.current, at, false);
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (told.current === at || !ref.current) return;
    told.current = at;
    place(ref.current, at, true);
  }, [at]);
  return (
    <div
      ref={ref}
      className="no-scrollbar relative flex size-full snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain"
      onScroll={(e) => {
        const el = e.currentTarget;
        const i = Math.max(0, Math.min(ids.length - 1, Math.round(Math.abs(el.scrollLeft) / (el.clientWidth + 16))));
        // While it is on its way to a photo asked for from outside, the ones it passes aren't told.
        if (i === told.current) return;
        const page = el.children[i] as HTMLElement | undefined;
        if (!page || Math.abs(page.offsetLeft - el.scrollLeft) > el.clientWidth * 0.3) return;
        told.current = i;
        onAt(i);
      }}
    >
      {ids.map((id, i) => (
        <div key={id} className="grid size-full shrink-0 snap-center place-items-center [scroll-snap-stop:always]">
          {Math.abs(i - at) <= 1 ? children(id, i) : null}
        </div>
      ))}
    </div>
  );
}
