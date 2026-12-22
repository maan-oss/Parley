"use client";

// Interests as a field of bubbles ("What are you into?"): rounds of different sizes, each with its object and its name, loosely
// packed. One picked swells into its own colour with a tick on its shoulder and shoves the others aside; they bump, lean and
// settle. Every bubble is a body in a small simulation run only while something moves: a spring to where it rests, circles
// that can't overlap, and a tilt from its speed. Moving on (`leaving`), the ones not picked are swept up and away and the
// picked ones shoot to a row at the top on trails of their colour.
// The objects are Microsoft's Fluent Emoji 3D (MIT licence; public/objects/LICENSE.txt), drawn as pictures.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useReduceMotion } from "./ui";

// Each interest's own colour, steady across screens.
export function interestHue(key: string): number {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
  return h;
}
// A bubble's colour when picked, by its place in the field, so two beside each other are never alike.
const COLOURS = ["#ffd978", "#c6bcff", "#ffc0e4", "#a9ecc4", "#ffc79a", "#a6dcff", "#ffb3ac", "#d9ec8b"];
export const interestObject = (key: string) => `/objects/${key}.webp`;

// An interest's object, small, for lists and profiles.
export function InterestGlyph({ id, size = 22 }: { id: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={interestObject(id)} alt="" aria-hidden width={size} height={size} draggable={false} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

type Spot = { x: number; y: number; r: number };
const GAP = 5;

// Where the bubbles rest: staggered rows filled in order, then pushed apart until none overlap, kept between the sides. The rows
// stay the rows, so a pick makes room round itself rather than reshuffling the field.
function rest(radii: number[], base: number[], w: number): { spots: Spot[]; h: number } {
  const p: Spot[] = [];
  let i = 0;
  let y = 0;
  for (let row = 0; i < radii.length; row++) {
    const line: number[] = [];
    let used = 0;
    while (i + line.length < radii.length && (line.length < 2 || used + base[i + line.length] * 2 + GAP * line.length <= w * 0.98)) {
      used += base[i + line.length] * 2;
      line.push(i + line.length);
      if (used > w * 0.8 && line.length >= 3) break;
    }
    const tall = Math.max(...line.map((k) => base[k]));
    const space = Math.max(0, w - used) / (line.length + 1);
    let x = space * (row % 2 ? 1.5 : 0.5);
    for (const [n, k] of line.entries()) {
      x += base[k];
      p[k] = { x, y: y + tall + (n % 2 === row % 2 ? -1 : 1) * tall * 0.18, r: radii[k] };
      x += base[k] + space;
    }
    y += tall * 1.86;
    i += line.length;
  }
  const home = p.map((s) => ({ x: s.x, y: s.y }));
  for (let it = 0; it < 160; it++) {
    for (let a = 0; a < p.length; a++) {
      p[a].x += (home[a].x - p[a].x) * 0.02;
      p[a].y += (home[a].y - p[a].y) * 0.02;
      for (let b = a + 1; b < p.length; b++) part(p[a], p[b], 1);
      p[a].x = Math.max(p[a].r, Math.min(w - p[a].r, p[a].x));
    }
  }
  const top = Math.min(...p.map((s) => s.y - s.r));
  const bottom = Math.max(...p.map((s) => s.y + s.r));
  return { spots: p.map((s) => ({ x: s.x, y: s.y - top + 6, r: s.r })), h: bottom - top + 12 };
}
// Two circles moved off each other, the smaller one the more.
function part(a: Spot, b: Spot, how: number): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 0.01;
  const over = a.r + b.r + GAP - d;
  if (over <= 0) return;
  const wa = (b.r * b.r) / (a.r * a.r + b.r * b.r);
  const k = (over / d) * how;
  a.x -= dx * k * wa;
  a.y -= dy * k * wa;
  b.x += dx * k * (1 - wa);
  b.y += dy * k * (1 - wa);
}

type Body = Spot & { vx: number; vy: number; vr: number; turn: number };

export function InterestBubbles({ items, picked, full, label, onToggle, leaving = false }: { items: string[]; picked: string[]; full: boolean; label: (key: string) => string; onToggle: (key: string) => void; leaving?: boolean }) {
  const reduce = useReduceMotion();
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(340);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setW(Math.min(560, el.clientWidth || 340));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const unit = Math.max(33, Math.min(46, w / 8.6));
  // Sizes of their own, the same every time.
  const base = useMemo(() => items.map((k) => unit * (0.88 + ((interestHue(k) * 7) % 100) / 260)), [items, unit]);
  const key = items.map((k) => (picked.includes(k) ? `${k}*` : k)).join(",");
  const { spots, h } = useMemo(() => rest(items.map((k, i) => base[i] * (picked.includes(k) ? 1.46 : 1)), base, w), [key, w, base]); // eslint-disable-line react-hooks/exhaustive-deps

  const els = useRef(new Map<string, HTMLElement>());
  const bodies = useRef(new Map<string, Body>());
  const goal = useRef({ items, spots, picked, leaving, w });
  const frame = useRef(0);
  const ends = useRef(0);
  const draw = () => {
    for (const [k, b] of bodies.current) {
      const el = els.current.get(k);
      if (!el) continue;
      el.style.transform = `translate3d(${(b.x - b.r).toFixed(2)}px, ${(b.y - b.r).toFixed(2)}px, 0) rotate(${b.turn.toFixed(2)}deg)`;
      el.style.width = el.style.height = `${(b.r * 2).toFixed(2)}px`;
      el.style.setProperty("--r", `${b.r.toFixed(2)}px`);
      // The trail is as long as it is moving fast.
      el.style.setProperty("--trail", `${goal.current.leaving ? Math.min(420, Math.max(0, -b.vy * 0.24)).toFixed(0) : 0}px`);
    }
  };
  useLayoutEffect(() => {
    goal.current = { items, spots, picked, leaving, w };
    const all = bodies.current;
    for (const k of [...all.keys()]) if (!items.includes(k)) all.delete(k);
    items.forEach((k, i) => {
      if (!all.has(k)) all.set(k, { ...spots[i], vx: 0, vy: 0, vr: 0, turn: ((interestHue(k) % 9) - 4) * 0.9 });
    });
    if (reduce) {
      items.forEach((k, i) => Object.assign(all.get(k)!, spots[i], { turn: 0 }));
      return draw();
    }
    draw();
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const run = (now: number) => {
      // Fixed steps, so it moves the same at 60 and 120 frames a second.
      // (The first frame can carry a time from before this was asked for.)
      let dt = now > last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      let moving = false;
      const g = goal.current;
      const mine = g.items.filter((k) => g.picked.includes(k));
      while (dt > 0) {
        const s = Math.min(dt, 1 / 120);
        dt -= s;
        g.items.forEach((k, i) => {
          const b = all.get(k)!;
          const on = g.picked.includes(k);
          let to = g.spots[i];
          let stiff = 150;
          let drag = 14;
          if (g.leaving && on) {
            // Into a row across the top, smaller, in the order they stand.
            const n = mine.length;
            const r = Math.min(38, (g.w - 12 * (n - 1)) / n / 2);
            to = { x: g.w / 2 + (mine.indexOf(k) - (n - 1) / 2) * (r * 2 + 12), y: r + 6, r };
            stiff = 92;
            drag = 16;
          }
          const tilt = ((interestHue(k) % 9) - 4) * 0.9;
          if (g.leaving && !on) {
            b.vy -= (2600 + (interestHue(k) % 7) * 180) * s;
            b.turn += (interestHue(k) % 2 ? 1 : -1) * 190 * s;
          } else {
            b.vx += ((to.x - b.x) * stiff - b.vx * drag) * s;
            b.vy += ((to.y - b.y) * stiff - b.vy * drag) * s;
            // Leans into the way it moves, and rights itself.
            b.turn += (tilt * (on ? 0.5 : 1) + Math.max(-16, Math.min(16, b.vx * 0.05)) - b.turn) * Math.min(1, 12 * s);
          }
          b.vr += ((to.r - b.r) * 320 - b.vr * 19) * s;
          b.r = Math.max(4, b.r + b.vr * s);
          b.x += b.vx * s;
          b.y += b.vy * s;
          if (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) > 0.6 || Math.abs(to.r - b.r) > 0.1) moving = true;
        });
        if (!g.leaving) {
          for (let i = 0; i < g.items.length; i++)
            for (let j = i + 1; j < g.items.length; j++) {
              const a = all.get(g.items[i])!;
              const b = all.get(g.items[j])!;
              const ax = a.x, ay = a.y, bx = b.x, by = b.y;
              part(a, b, 0.5);
              // What it was moved is felt as a push.
              a.vx += (a.x - ax) * 9;
              a.vy += (a.y - ay) * 9;
              b.vx += (b.x - bx) * 9;
              b.vy += (b.y - by) * 9;
            }
        }
      }
      draw();
      if (g.leaving && now > ends.current) moving = false;
      if (moving) frame.current = requestAnimationFrame(run);
    };
    if (leaving) ends.current = last + 1400;
    frame.current = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame.current);
    // `picked` and `items` are in `key`; `spots` changes with them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spots, leaving, reduce]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <div ref={box} className="relative w-full" data-interest-bubbles data-leaving={leaving ? "" : undefined}>
      <div className="relative mx-auto transition-[height] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]" style={{ width: w, height: h }}>
        {items.map((k, n) => {
          const on = picked.includes(k);
          return (
            <button
              key={k}
              ref={(el) => {
                if (el) els.current.set(k, el);
                else els.current.delete(k);
              }}
              type="button"
              aria-pressed={on}
              disabled={(!on && full) || leaving}
              onClick={() => {
                haptic(on ? "light" : "rigid");
                // A push of its own as it is tapped.
                const b = bodies.current.get(k);
                if (b) b.vr += on ? -120 : 260;
                onToggle(k);
              }}
              data-interest={k}
              className={cn("group absolute top-0 left-0 rounded-full text-center select-none focus-visible:outline-none [-webkit-touch-callout:none]", on && "z-[1]", !on && full && !leaving && "opacity-40")}
              style={{ "--own": COLOURS[(n * 3) % COLOURS.length] } as React.CSSProperties}
            >
              {on && <span aria-hidden className="absolute top-1/2 left-0 w-full origin-top [clip-path:polygon(0_0,100%_0,90%_100%,10%_100%)]" style={{ height: "var(--trail, 0px)", background: "linear-gradient(to bottom, var(--own), transparent)" }} />}
              <span aria-hidden className={cn("absolute inset-0 rounded-full transition-[background-color] duration-300 group-focus-visible:ring-2 group-focus-visible:ring-foreground", on ? "bg-(--own)" : "bg-foreground/[0.065]")} />
              <span className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingTop: "calc(var(--r) * 0.08)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={interestObject(k)} alt="" aria-hidden draggable={false} className="pointer-events-none object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.16)]" style={{ width: "calc(var(--r) * 0.98)", height: "calc(var(--r) * 0.98)" }} />
                <span className={cn("max-w-[94%] truncate leading-[1.25] font-bold tracking-[-0.01em]", on ? "text-[#1d1b22]" : "text-foreground")} style={{ fontSize: "clamp(9.5px, calc(var(--r) * 0.29), 19px)" }}>
                  {label(k)}
                </span>
              </span>
              <span aria-hidden className={cn("absolute grid size-[22px] place-items-center rounded-full bg-[#1d1b22] text-white transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.2,1.6,0.4,1)]", on && !leaving ? "scale-100 opacity-100" : "scale-0 opacity-0")} style={{ top: "calc(var(--r) * 0.12)", right: "calc(var(--r) * 0.12)" }}>
                <Check size={13} strokeWidth={3.2} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
