"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// One line of small text that may not fit, such as "last seen yesterday at 11:59 pm" under a chat's name on a phone.
// When it overflows it fades out at its end instead of breaking into an ellipsis, and once, a moment after it shows,
// it slides along to show the rest, waits, and slides back: the whole line is read without opening anything. A new
// line of text gets its own pass; reduced motion keeps it still.
export function RevealLine({ text, still, className }: { text: string; still: boolean; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [over, setOver] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    const inner = line.current;
    if (!el || !inner) return;
    const measure = () => setOver(Math.max(0, Math.ceil(inner.scrollWidth - el.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  useLayoutEffect(() => {
    const inner = line.current;
    if (!inner || over < 8 || still) return;
    const rtl = getComputedStyle(inner).direction === "rtl";
    const far = `translateX(${rtl ? over + 26 : -(over + 26)}px)`; // past the end's fade, so its last letters read clearly
    // A moment to see the start, about 45 px a second along, a pause to read the end, then quickly back.
    const along = Math.min(4000, Math.max(900, (over + 26) * 22));
    const total = 1200 + along + 1600 + 600;
    const ease = "cubic-bezier(0.45, 0, 0.3, 1)";
    const anim = inner.animate(
      [
        { transform: "translateX(0)", offset: 0 },
        { transform: "translateX(0)", offset: 1200 / total, easing: ease },
        { transform: far, offset: (1200 + along) / total },
        { transform: far, offset: (2800 + along) / total, easing: ease },
        { transform: "translateX(0)", offset: 1 },
      ],
      { duration: total },
    );
    return () => anim.cancel();
  }, [over, still, text]);

  return (
    <span
      ref={box}
      className={cn("block min-w-0 overflow-hidden whitespace-nowrap [--reveal-end:right] rtl:[--reveal-end:left]", className)}
      // The end fades instead of an ellipsis, so the line can slide without one moving along with it.
      style={over > 0 ? { maskImage: "linear-gradient(to var(--reveal-end, right), #000 calc(100% - 22px), transparent)", WebkitMaskImage: "linear-gradient(to var(--reveal-end, right), #000 calc(100% - 22px), transparent)" } : undefined}
    >
      <span ref={line} suppressHydrationWarning className="inline-block">
        {text}
      </span>
    </span>
  );
}
