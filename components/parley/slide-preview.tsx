"use client";

import { useEffect, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { GlassRange } from "./glass-controls";

// What a slider is set to, shown in a small glass bubble over its knob while a finger is on it: the thing itself where it can be
// (letters at their size, a corner, a brush), so it grows and shrinks under the finger. Let go, it blurs away.
// Drawn over the page, not in the slider's own card, which would cut it off.
export function SlideBubble({ on, at, dark, children }: { on: boolean; at: number; dark?: boolean; children: ReactNode }) {
  const spot = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  // Kept on the page a moment after it is let go, to blur away.
  const [up, setUp] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (on) {
      const raf = requestAnimationFrame(() => {
        setUp(true);
        requestAnimationFrame(() => setShown(true));
      });
      return () => cancelAnimationFrame(raf);
    }
    const hide = requestAnimationFrame(() => setShown(false));
    const gone = window.setTimeout(() => setUp(false), 320);
    return () => {
      cancelAnimationFrame(hide);
      window.clearTimeout(gone);
    };
  }, [on]);
  useLayoutEffect(() => {
    const r = spot.current?.getBoundingClientRect();
    if (!r || !bubble.current) return;
    bubble.current.style.left = `${r.left}px`;
    bubble.current.style.top = `${r.top - 6}px`;
  });
  return (
    <>
      <span ref={spot} aria-hidden className="pointer-events-none absolute top-0 size-0" style={{ insetInlineStart: `${at * 100}%` }} />
      {up &&
        createPortal(
          <span ref={bubble} aria-hidden data-slide-bubble={shown ? "on" : ""} className={cn("slide-bubble pointer-events-none fixed z-[200] grid min-h-[36px] min-w-[36px] place-items-center rounded-full px-2.5 py-1 text-[14px] leading-none font-semibold whitespace-nowrap tabular-nums", dark ? "bg-neutral-800/90 text-white" : "crisp-face text-foreground", shown && "slide-bubble-on")}>
            {children}
          </span>,
          document.body,
        )}
    </>
  );
}

// A browser's own slider with that bubble over it.
export function RangeWithPreview({ preview, dark, wrap, knob = 37, ...rest }: InputHTMLAttributes<HTMLInputElement> & { preview: ReactNode; dark?: boolean; wrap?: string; knob?: number }) {
  const [on, setOn] = useState(false);
  const off = useRef(0);
  useEffect(() => () => window.clearTimeout(off.current), []);
  const min = Number(rest.min ?? 0);
  const max = Number(rest.max ?? 100);
  const at = max > min ? (Number(rest.value ?? min) - min) / (max - min) : 0;
  const hide = (ms: number) => {
    window.clearTimeout(off.current);
    off.current = window.setTimeout(() => setOn(false), ms);
  };
  const show = () => {
    window.clearTimeout(off.current);
    setOn(true);
  };
  return (
    <span className={cn("relative flex min-w-0 items-center", wrap)}>
      <span className="absolute inset-y-0" style={{ insetInline: knob / 2 }}>
        <SlideBubble on={on} at={at} dark={dark}>
          {preview}
        </SlideBubble>
      </span>
      <GlassRange
        {...rest}
        className={undefined}
        dark={dark}
        onPointerDown={show}
        onPointerUp={() => hide(320)}
        onPointerCancel={() => hide(0)}
        onKeyDown={show}
        onKeyUp={() => hide(700)}
        onBlur={() => hide(0)}
      />
    </span>
  );
}
