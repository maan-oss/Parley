"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

// The look of the first run, from the opening to the end of set-up: a black screen whatever the theme, light moving in it, one
// question at a time near the top and one button at the foot. The Android app draws the same (ui/auth/Night.kt). What is here:
// the rings of light behind the opening (LightRings), the two soft lights that travel to a new place at each question
// (NightGlow), a question whose letters come in one after the other (WaveTitle), the bars that say how far along it is
// (StepBars), and paper thrown at the end (Confetti).

export const NIGHT = "#070605";

const calm = () => document.documentElement.dataset.powerSave === "true" || document.documentElement.dataset.reduceMotion === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
// The same few numbers for a ring every time it is drawn.
const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Where a ring's light is along it: two bright stretches, one far stronger than the other.
const SHINE: [number, number][] = [[0, 0.1], [0.08, 0.3], [0.15, 1], [0.22, 0.3], [0.32, 0.1], [0.55, 0.1], [0.64, 0.5], [0.73, 0.1], [1, 0.1]];

export function drawRings(g: CanvasRenderingContext2D, w: number, h: number, t: number) {
  if (!w || !h) return;
  const come = ease(t / 1.9);
  g.globalCompositeOperation = "source-over";
  g.fillStyle = NIGHT;
  g.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h * 0.085;
  const far = h * 0.78;
  g.globalCompositeOperation = "lighter";
  g.save();
  g.translate(cx, cy);
  g.scale(Math.max(0.86, Math.min(1.5, (w / h) * 1.5)), 1);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, far * (0.45 + 0.55 * come));
  const lit = (a: number) => (a * come).toFixed(3);
  glow.addColorStop(0, "rgba(6,20,40,0)");
  glow.addColorStop(0.12, `rgba(7,34,70,${lit(0.35)})`);
  glow.addColorStop(0.3, `rgba(9,78,150,${lit(0.8)})`);
  glow.addColorStop(0.55, `rgba(8,46,104,${lit(0.72)})`);
  glow.addColorStop(0.82, `rgba(4,18,46,${lit(0.6)})`);
  glow.addColorStop(1, "rgba(2,8,22,0)");
  g.fillStyle = glow;
  g.fillRect(-w * 2, -h, w * 4, h * 3);
  const gap = h * 0.026;
  const go = t * 0.55;
  const first = Math.floor(go);
  // One wheel of brightness for every ring, turned and dimmed for each.
  const ink = g.createConicGradient(0, 0, 0);
  for (const [at, a] of SHINE) ink.addColorStop(at, `rgba(${Math.round(60 + 90 * a)},${Math.round(150 + 70 * a)},255,${a})`);
  g.strokeStyle = ink;
  for (let i = 0; i < 32; i += 1) {
    const r = h * 0.05 + (i + (go - first)) * gap;
    const id = i - first;
    const k = r / far;
    const seen = smooth((r - h * 0.05) / (h * 0.09)) * Math.pow(Math.max(0, 1 - k), 0.8) * smooth(come * 2.1 - k * 1.1);
    if (seen <= 0.01) continue;
    const c = chance(id);
    const turn = id * 2.4 + t * (0.16 + 0.22 * chance(id + 40)) * (id % 2 ? 1 : -1);
    g.save();
    g.scale(0.92, 1);
    g.rotate(turn);
    g.globalAlpha = (0.35 + 0.65 * c) * seen;
    g.lineWidth = 0.9 + 2.2 * c * c;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  g.restore();
  // It goes out towards the foot, where the buttons are.
  g.globalCompositeOperation = "source-over";
  const foot = g.createLinearGradient(0, h * 0.5, 0, h);
  foot.addColorStop(0, "rgba(7,6,5,0)");
  foot.addColorStop(0.75, "rgba(7,6,5,0.86)");
  foot.addColorStop(1, NIGHT);
  g.fillStyle = foot;
  g.fillRect(0, h * 0.5, w, h * 0.5);
}

/** Rings of light spreading from the top of the screen, drawn for as long as they are on it. `delay`: how long they wait, in ms. */
export function LightRings({ delay = 0, className }: { delay?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    let raf = 0;
    let began = 0;
    const still = calm();
    const draw = (t: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const d = Math.min(1.5, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
        el.width = Math.round(w * d);
        el.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      drawRings(g, w, h, t);
    };
    const tick = (now: number) => {
      began ||= now + delay;
      draw(Math.max(0, (now - began) / 1000));
      raf = requestAnimationFrame(tick);
    };
    const again = () => draw(6);
    if (still) {
      again();
      window.addEventListener("resize", again);
    } else raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", again);
    };
  }, [delay]);
  return <canvas ref={ref} aria-hidden data-light-rings className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}

// Where the blue light and the warm one stand at each question, their middles as shares of the screen.
const PLACES: [number, number, number, number][] = [
  [-0.08, 0.74, 0.84, 0.99],
  [-0.12, 0.66, 0.92, 0.9],
  [0.12, 1, 1.06, 0.68],
  [0.62, 1.02, -0.1, 0.74],
  [1.06, 0.72, 0.16, 1.02],
];

/** The two lights behind a question. They travel to their next place as `at` changes. */
export function NightGlow({ at = 0, className }: { at?: number; className?: string }) {
  const [bx, by, wx, wy] = PLACES[((at % PLACES.length) + PLACES.length) % PLACES.length];
  const place = (x: number, y: number): CSSProperties => ({ transform: `translate3d(${(x * 100).toFixed(1)}cqw, ${(y * 100).toFixed(1)}cqh, 0)` });
  return (
    <div aria-hidden data-night-glow className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", className)}>
      <span className="night-light" style={{ ...place(bx, by), "--light": "18 104 176" } as CSSProperties} />
      <span className="night-light" style={{ ...place(wx, wy), "--light": "168 40 26" } as CSSProperties} />
    </div>
  );
}

// Scripts whose letters stand by themselves; in the others (Arabic, Devanagari, Thai …) a word is drawn as one shape.
const LOOSE = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Armenian}\p{Script=Georgian}\p{Script=Hebrew}\p{N}\p{P}\p{S}]+$/u;

/** A question whose letters come in from the start to the end, each from a little below and out of focus. */
export function WaveTitle({ text, className, delay = 60 }: { text: string; className?: string; delay?: number }) {
  let n = 0;
  return (
    <h1 key={text} aria-label={text} className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i} aria-hidden>
          {i > 0 && " "}
          <span className="inline-block whitespace-nowrap">
            {(LOOSE.test(word) ? [...word] : [word]).map((c, j) => (
              <span key={j} className="wave-letter" style={{ "--d": `${delay + (n += c.length > 1 ? 4 : 1) * 17}ms` } as CSSProperties}>
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}

/** How far along a few questions are: a bar for each, filled as it is reached. */
export function StepBars({ count, at, label, name, className }: { count: number; at: number; label: string; name: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={name} aria-valuemin={1} aria-valuemax={count} aria-valuenow={at + 1} aria-valuetext={label} className={cn("pointer-events-none flex items-center gap-2", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/20">
          <i className={cn("absolute inset-0 origin-left rounded-full bg-foreground transition-transform duration-[620ms] ease-[cubic-bezier(0.32,0.72,0,1)] rtl:origin-right", i <= at ? "scale-x-100" : "scale-x-0")} />
        </span>
      ))}
    </div>
  );
}

const PAPER = ["#f2ede3", "#f2ede3", "#3fa3f5", "#1f6fc0", "#e8622e", "#f2a03d"];

/** Curled strips of paper thrown over the screen once, falling and gone. */
export function Confetti({ delay = 0 }: { delay?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g || calm()) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = el.clientWidth;
    const h = el.clientHeight;
    el.width = w * d;
    el.height = h * d;
    g.scale(d, d);
    let raf = 0;
    let began = 0;
    const tick = (now: number) => {
      began ||= now + delay;
      const t = (now - began) / 1000;
      g.clearRect(0, 0, w, h);
      if (t > 0) drawConfetti(g, w, h, t);
      if (t < 4.2) raf = requestAnimationFrame(tick);
      else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay]);
  return <canvas ref={ref} aria-hidden data-confetti className="pointer-events-none fixed inset-0 z-10 size-full" />;
}

export function drawConfetti(g: CanvasRenderingContext2D, w: number, h: number, t: number) {
  g.lineCap = "round";
  for (let i = 0; i < 110; i += 1) {
    const [a, b, c, e] = [chance(i), chance(i + 200), chance(i + 400), chance(i + 600)];
    const side = i % 2 ? 1 : -1;
    // Thrown up from both lower corners, slowed by the air, then drifting down.
    const drag = 1 - Math.exp(-2.6 * t);
    const x = w / 2 + side * w * 0.56 - side * drag * w * (0.12 + 0.95 * a) + Math.sin(t * (1.5 + 2 * c) + i) * 10;
    const y = h * 0.92 - drag * h * (0.45 + 0.72 * b) + h * (0.1 + 0.13 * c) * t * t * 0.62;
    if (y > h + 20) continue;
    const s = 5 + 6 * e;
    g.save();
    g.translate(x, y);
    g.rotate(i + t * (2 + 5 * c) * side);
    g.scale(1, Math.cos(t * (5 + 6 * a) + i));
    g.strokeStyle = PAPER[i % PAPER.length];
    g.globalAlpha = 1 - smooth((t - 3.1) / 1);
    g.lineWidth = 2.6 + 1.6 * b;
    g.beginPath();
    g.moveTo(-s, 0);
    g.quadraticCurveTo(-s * 0.2, -s * 0.9, s * 0.2, 0);
    g.quadraticCurveTo(s * 0.55, s * 0.7, s, 0.1);
    g.stroke();
    g.restore();
  }
}
