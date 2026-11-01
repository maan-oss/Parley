"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { STATS } from "./content";

// "100 MB" becomes 100 and " MB", so the number can count up while the unit stays put.
function split(value: string) {
  const match = value.match(/^(\d+)(.*)$/);
  return match ? { n: Number(match[1]), rest: match[2] } : null;
}

// A number that counts up once, when it first scrolls into view. Without motion, or without a number, it just shows.
function Count({ value }: { value: string }) {
  const parts = split(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  // The value is fixed for the life of the page, so the count is set up once per number.
  const watch = useEffectEvent(() => {
    const el = ref.current;
    if (!parts || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = parts.n;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1100);
          setShown(Math.round(target * (1 - Math.pow(1 - t, 3))));
          if (t < 1) requestAnimationFrame(tick);
        };
        setShown(0);
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  });
  useEffect(() => {
    return watch();
  }, []);

  if (!parts) return <span>{value}</span>;
  return (
    <span ref={ref} className="tabular-nums">
      {shown ?? parts.n}
      {parts.rest}
    </span>
  );
}

// Five numbers from the app itself. Each one is the limit or the default that the feature text describes. On a phone
// the first one has the width of the row; on a wide screen the five sit side by side.
export function Stats() {
  return (
    <section aria-label="Parley in numbers" className="relative px-5 pt-20 md:pt-28">
      <dl className="mx-auto grid max-w-[1180px] grid-cols-2 gap-x-6 gap-y-10 border-y border-[var(--glass-line)] py-10 md:py-12 lg:grid-cols-5 lg:gap-x-10 lg:py-16">
        {STATS.map((stat, i) => (
          <div key={stat.label} className={cn(i === 0 && "col-span-2 lg:col-span-1", "flex flex-col-reverse gap-2")}>
            <dt className="max-w-[16rem] text-[15px] leading-snug text-muted-foreground lg:text-[15.5px]">{stat.label}</dt>
            <dd
              className={cn(
                "leading-none font-bold tracking-[-0.05em]",
                i === 0 ? "text-[clamp(3.6rem,14vw,4.6rem)] lg:text-[clamp(3.4rem,5vw,5.2rem)]" : "text-[clamp(2.2rem,8vw,2.8rem)] lg:text-[clamp(2.6rem,3.8vw,4rem)]",
              )}
            >
              <Count value={stat.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
