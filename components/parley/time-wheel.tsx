"use client";

import localFont from "next/font/local";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";

// The time wheels: heavy rounded figures standing round a drum that is turned by the finger. The row in the middle faces you
// at full height; the ones above and below are turned away, so they are squashed as well as fainter, and two rows off only a
// sliver of one shows before the drum's edge. Thrown, it runs on and settles exactly on a row, with a tick for each row it
// passes. The same numbers as the app's (ui/components/TimeWheel.kt).

const figures = localFont({ src: "./figures/figures.woff2", weight: "700", display: "swap", preload: false, variable: "--font-figures", adjustFontFallback: false, fallback: ["ui-rounded", "system-ui"] });

const ROW = 46; // from the middle row to the next, on the drum's face
const TURN = 39; // degrees round the drum from one row to the next
const RAD = Math.PI / 180;
const RADIUS = ROW / Math.sin(TURN * RAD);
const HEIGHT = 176;
const COAST = 0.35; // seconds of its speed a thrown wheel runs on for

// The figures are drawn a little heavier than the face has them.
const INK = "0.045em currentColor";

const mod = (n: number, m: number) => ((n % m) + m) % m;

interface Motion {
  pos: number; // the row in the middle, in rows, with its fraction; on a wheel that goes round it is never wrapped
  target: number;
  raf: number;
  seen: number;
}

export function Wheel({ label, values, value, show, onChange, width, size = 60, loop = false }: { label: string; values: readonly number[]; value: number; show: (v: number) => string; onChange: (v: number) => void; width: number; size?: number; loop?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLSpanElement | null)[]>([]);
  const n = values.length;
  const index = Math.max(0, values.indexOf(value));
  const m = useRef<Motion>({ pos: index, target: index, raf: 0, seen: index });
  const latest = useRef({ values, value, show, onChange });
  useEffect(() => {
    latest.current = { values, value, show, onChange };
  });

  // Puts the rows round the drum for where it stands. Seven spans are used over and over for whichever rows are in sight.
  const draw = useCallback(() => {
    const { values: all, show: words } = latest.current;
    const at = m.current.pos;
    const near = Math.round(at);
    for (let k = 0; k < 7; k++) {
      const el = rows.current[k];
      if (!el) continue;
      // Each span keeps the rows that are k more than a multiple of seven, so none changes its words while it can be seen.
      const row = near - 3 + mod(k - (near - 3), 7);
      const turn = (row - at) * TURN;
      if (Math.abs(turn) >= 88 || (!loop && (row < 0 || row >= all.length))) {
        el.style.visibility = "hidden";
        continue;
      }
      const text = words(all[mod(row, all.length)]);
      if (el.textContent !== text) el.textContent = text;
      el.style.visibility = "visible";
      el.style.transform = `translate3d(0,${(RADIUS * Math.sin(turn * RAD)).toFixed(2)}px,0) scaleY(${Math.cos(turn * RAD).toFixed(4)})`;
    }
    if (near !== m.current.seen) {
      m.current.seen = near;
      haptic("selection");
    }
  }, [loop]);

  const say = useCallback((row: number) => {
    const { values: all, value: was, onChange: tell } = latest.current;
    const v = all[mod(row, all.length)];
    if (v !== was) tell(v);
  }, []);

  // Runs to `target` from where it is with the speed it has, without passing it: quick when let go near a row, long when thrown.
  const run = useCallback(
    (target: number, speed: number) => {
      const s = m.current;
      cancelAnimationFrame(s.raf);
      s.target = target;
      const from = s.pos - target;
      const w = Math.abs(speed) > 1.5 ? 2 / COAST : 15;
      const c = speed + w * from;
      let t0 = 0;
      const step = (now: number) => {
        t0 ||= now - 16;
        const t = (now - t0) / 1000;
        const off = (from + c * t) * Math.exp(-w * t);
        if (Math.abs(off) < 0.003 && t > 0.05) {
          s.pos = target;
          s.raf = 0;
          draw();
          return;
        }
        s.pos = target + off;
        draw();
        s.raf = requestAnimationFrame(step);
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.pos = target;
        s.raf = 0;
        draw();
      } else s.raf = requestAnimationFrame(step);
    },
    [draw],
  );

  // Where it settles: the row nearest where its speed would carry it, inside the ends of a wheel that has ends.
  const land = useCallback(
    (speed: number) => {
      let to = Math.round(m.current.pos + speed * COAST);
      if (!loop) to = Math.min(n - 1, Math.max(0, to));
      say(to);
      run(to, speed);
    },
    [loop, n, run, say],
  );

  // It starts on its value, and turns to one chosen elsewhere the short way round.
  useEffect(() => {
    const s = m.current;
    if (mod(s.target, n) === index) {
      draw();
      return;
    }
    let to = index;
    if (loop) {
      const d = mod(index - s.pos + n / 2, n) - n / 2;
      to = Math.round(s.pos + d);
    }
    s.seen = to;
    run(to, 0);
  }, [index, n, loop, draw, run]);
  useEffect(() => {
    const s = m.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  // A finger (or a mouse) turns it; a tap on a row brings that row to the middle.
  const drag = useRef<{ id: number; y: number; from: number; moved: boolean; trail: { y: number; t: number }[] } | null>(null);
  const wheelEnd = useRef<number | undefined>(undefined);
  const turnTo = (pos: number) => {
    const last = n - 1;
    m.current.pos = loop ? pos : pos < 0 ? pos * 0.35 : pos > last ? last + (pos - last) * 0.35 : pos;
    draw();
  };
  const step = (by: number) => {
    let to = Math.round(m.current.target) + by;
    if (!loop) to = Math.min(n - 1, Math.max(0, to));
    say(to);
    run(to, 0);
  };
  // The page behind (or the drawer round it) mustn't scroll while the wheel is turned by a mouse's wheel.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(m.current.raf);
      const by = (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) / 90;
      const pos = m.current.pos + by;
      m.current.pos = loop ? pos : Math.min(n - 1, Math.max(0, pos));
      draw();
      window.clearTimeout(wheelEnd.current);
      wheelEnd.current = window.setTimeout(() => land(0), 90);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelEnd.current);
    };
  }, [draw, land, loop, n]);

  return (
    <div
      ref={box}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuetext={show(value)}
      aria-valuemin={Math.min(...values)}
      aria-valuemax={Math.max(...values)}
      data-time-wheel
      onKeyDown={(e) => {
        const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[e.key];
        if (!by) return;
        e.preventDefault();
        step(by);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        cancelAnimationFrame(m.current.raf);
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, y: e.clientY, from: m.current.pos, moved: m.current.raf !== 0, trail: [{ y: e.clientY, t: e.timeStamp }] };
        m.current.raf = 0;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dy) < 4) return;
        d.moved = true;
        d.trail.push({ y: e.clientY, t: e.timeStamp });
        while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > 100) d.trail.shift();
        turnTo(d.from - dy / ROW);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d || d.id !== e.pointerId) return;
        if (!d.moved) {
          const r = e.currentTarget.getBoundingClientRect();
          const off = Math.max(-0.99, Math.min(0.99, (e.clientY - (r.top + r.height / 2)) / RADIUS));
          step(Math.round(Math.asin(off) / RAD / TURN));
          return;
        }
        const first = d.trail[0];
        const span = e.timeStamp - first.t;
        const rested = e.timeStamp - d.trail[d.trail.length - 1].t > 80;
        land(rested || span < 8 ? 0 : (-(e.clientY - first.y) / ROW / span) * 1000);
      }}
      onPointerCancel={() => {
        drag.current = null;
        land(0);
      }}
      className={cn(figures.className, "relative cursor-grab touch-none overflow-hidden rounded-[18px] outline-none select-none focus-visible:ring-2 focus-visible:ring-foreground/25 active:cursor-grabbing")}
      style={{
        width,
        height: HEIGHT,
        fontSize: size,
        maskImage: MASK,
        WebkitMaskImage: MASK,
      }}
    >
      {Array.from({ length: 7 }, (_, k) => (
        <span
          key={k}
          ref={(el) => {
            rows.current[k] = el;
          }}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 -mt-[0.5em] block h-[1em] text-center leading-none whitespace-nowrap will-change-transform"
          style={{ visibility: "hidden", WebkitTextStroke: INK }}
        />
      ))}
    </div>
  );
}

// Full in the middle, fading to nothing at the drum's edge.
const px = (d: number) => `${(HEIGHT / 2 + d * RADIUS).toFixed(1)}px`;
const MASK = `linear-gradient(to bottom, transparent ${px(-1)}, rgb(0 0 0 / 0.2) ${px(-0.92)}, rgb(0 0 0 / 0.42) ${px(-0.82)}, rgb(0 0 0 / 0.78) ${px(-0.42)}, #000 ${px(-0.34)}, #000 ${px(0.34)}, rgb(0 0 0 / 0.78) ${px(0.42)}, rgb(0 0 0 / 0.42) ${px(0.82)}, rgb(0 0 0 / 0.2) ${px(0.92)}, transparent ${px(1)})`;

// Whether the locale tells the time on a 12-hour clock, and the words for morning and afternoon on it.
function clockStyle(locale: string) {
  const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
  const h12 = cycle === "h12" || cycle === "h11";
  const period = (h: number) => {
    const at = new Date(2024, 0, 1, h);
    return new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(at).find((p) => p.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
  };
  return { h12, am: period(9), pm: period(21) };
}

const H12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const H24 = Array.from({ length: 24 }, (_, i) => i);
const M60 = Array.from({ length: 60 }, (_, i) => i);

// The hour and minute (and morning or afternoon, on a 12-hour clock).
export function TimeWheels({ value, onChange }: { value: number; onChange: (at: number) => void }) {
  const { t, locale } = useI18n();
  const style = clockStyle(locale);
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false });
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const d = new Date(value);
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const set = (h: number, m: number) => {
    const next = new Date(value);
    next.setHours(h, m, 0, 0);
    onChange(next.getTime());
  };
  const pm = hours >= 12;
  return (
    <div className="mx-auto mb-3 flex w-fit items-center justify-center" dir="ltr">
      {style.h12 ? (
        <Wheel loop label={t("thread.schedule.hour")} width={84} values={H12} value={hours % 12 || 12} show={(h) => digits.format(h)} onChange={(h) => set((h % 12) + (pm ? 12 : 0), minutes)} />
      ) : (
        <Wheel loop label={t("thread.schedule.hour")} width={84} values={H24} value={hours} show={(h) => digits.format(h)} onChange={(h) => set(h, minutes)} />
      )}
      <span aria-hidden className={cn(figures.className, "-mt-[0.1em] text-center text-[56px] leading-none")} style={{ WebkitTextStroke: INK, width: 22 }}>
        :
      </span>
      <Wheel loop label={t("thread.schedule.minute")} width={84} values={M60} value={minutes} show={(m) => digits.format(m)} onChange={(m) => set(hours, m)} />
      {style.h12 && <Wheel label={t("thread.schedule.period")} width={58} size={27} values={[0, 1]} value={pm ? 1 : 0} show={(p) => (p ? style.pm : style.am)} onChange={(p) => set((hours % 12) + (p ? 12 : 0), minutes)} />}
    </div>
  );
}
