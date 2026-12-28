"use client";

// A row pulled to its start with a finger to be deleted (the app's is ui/components/SwipeAway.kt): a red pill opens behind it
// with a bin; past two fifths the bin springs larger, with a tap that is felt, and letting go there, or a flick, takes the row
// off the side. Let go before that, it goes back. The page still scrolls: only a pull along the row is taken. Everything is
// moved straight on the elements, so a finger's every move is a transform and nothing drawn again by React.

import { useEffect, useRef, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { swallowNextClick } from "@/lib/swallow-click";

const FAR = 0.42;

export function SwipeAway({ enabled, onGone, children }: { enabled: boolean; onGone: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const gone = useRef(onGone);
  useEffect(() => {
    gone.current = onGone;
  });
  useEffect(() => {
    const el = box.current;
    const f = face.current;
    const p = pill.current;
    if (!enabled || !el || !f || !p) return;
    const way = getComputedStyle(el).direction === "rtl" ? 1 : -1;
    let from: { x: number; y: number; at: number } | null = null;
    let mine = false;
    let x = 0;
    let last = { x: 0, at: 0, v: 0 };
    let armed = false;
    const put = (to: number, ease = "") => {
      x = to;
      f.style.transition = ease ? `transform ${ease}` : "none";
      p.style.transition = ease ? `width ${ease}, opacity ${ease}` : "none";
      f.style.transform = to ? `translateX(${way * to}px)` : "";
      p.style.width = `${Math.max(0, to - 8)}px`;
      p.style.opacity = to > 8 ? "1" : "0";
    };
    const arm = (on: boolean) => {
      if (on === armed) return;
      armed = on;
      p.dataset.armed = on ? "true" : "false";
      if (on) haptic("selection");
    };
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      from = { x: t.clientX, y: t.clientY, at: e.timeStamp };
      last = { x: t.clientX, at: e.timeStamp, v: 0 };
      mine = false;
    };
    const move = (e: TouchEvent) => {
      if (!from) return;
      const t = e.touches[0];
      const dx = (t.clientX - from.x) * way;
      const dy = t.clientY - from.y;
      if (!mine) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) return void (from = null);
        if (dx < 10) return;
        mine = true;
      }
      e.preventDefault();
      const dt = e.timeStamp - last.at;
      if (dt > 0) last = { x: t.clientX, at: e.timeStamp, v: ((t.clientX - last.x) * way) / dt };
      put(Math.max(0, dx - 10));
      arm(x > el.clientWidth * FAR);
    };
    const end = () => {
      if (!from || !mine) return void (from = null);
      from = null;
      swallowNextClick();
      const far = (armed && last.v > -0.3) || (last.v > 0.9 && x > el.clientWidth * 0.12);
      if (!far) {
        arm(false);
        return put(0, "320ms cubic-bezier(0.32, 0.72, 0, 1)");
      }
      arm(true);
      put(el.clientWidth + 16, "200ms cubic-bezier(0.4, 0, 0.8, 0.6)");
      window.setTimeout(() => gone.current(), 170);
      // Not taken off after all (no connection): it comes back.
      window.setTimeout(() => {
        if (!el.isConnected) return;
        arm(false);
        put(0, "260ms ease");
      }, 4000);
    };
    const cancel = () => {
      from = null;
      arm(false);
      put(0, "260ms ease");
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", cancel);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", cancel);
    };
  }, [enabled]);
  return (
    <div ref={box} className="relative overflow-x-clip">
      <div ref={pill} aria-hidden data-swipe-pill className="absolute inset-y-1 end-2 flex w-0 items-center justify-end overflow-hidden rounded-[20px] bg-(--danger) pe-5 text-white opacity-0">
        <Trash2 size={20} strokeWidth={2} className="shrink-0 transition-transform duration-200 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] in-data-[armed=true]:scale-[1.3]" />
      </div>
      <div ref={face}>{children}</div>
    </div>
  );
}
