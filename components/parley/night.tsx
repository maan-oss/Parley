"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

// The look of the first run, from the opening to the end of set-up: the app's own page in one plain colour (data-plain,
// app/globals.css), light or dark as the theme is, with one question at a time near the top and one button at the foot. The
// Android app draws the same (ui/auth/Night.kt). What is here: a question whose letters come in one after the other (WaveTitle),
// the bars that say how far along it is (StepBars), and paper thrown at the end (Confetti).

const calm = () => document.documentElement.dataset.powerSave === "true" || document.documentElement.dataset.reduceMotion === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
// The same few numbers for a piece of paper every time it is drawn.
const chance = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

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

// The app's ink or ivory, and warm papers beside it.
const PAPER = { light: ["#1a1814", "#1a1814", "#ffffff", "#c79a5c", "#e8622e", "#f2a03d"], dark: ["#f2ede3", "#f2ede3", "#8d8579", "#c79a5c", "#e8622e", "#f2a03d"] };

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
      if (t > 0) drawConfetti(g, w, h, t, document.documentElement.classList.contains("dark"));
      if (t < 4.2) raf = requestAnimationFrame(tick);
      else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay]);
  return <canvas ref={ref} aria-hidden data-confetti className="pointer-events-none fixed inset-0 z-10 size-full" />;
}

export function drawConfetti(g: CanvasRenderingContext2D, w: number, h: number, t: number, dark: boolean) {
  const paper = PAPER[dark ? "dark" : "light"];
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
    g.strokeStyle = paper[i % paper.length];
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
