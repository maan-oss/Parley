"use client";

import { useEffect, useId, useRef } from "react";
import { useReduceMotion } from "./ui";

// Someone speaking, drawn small: a line of dots in two groups, each group rising into a syllable and falling back, now three
// bars wide, now one tall and thin, with a breath between words. The two never say the same thing at once.
const COUNT = 14;
const LOW = 0.11;
// Each shape is how high the bars about its middle stand.
const SAYS = [
  [0.3, 0.72, 0.98, 0.6, 0.24],
  [0.12, 0.34, 1, 0.3, 0.12],
  [0.14, 0.62, 0.7, 0.62, 0.14],
  [0.1, 0.22, 0.5, 0.86, 0.36],
  [0.36, 0.8, 0.46, 0.2, 0.1],
  [0.1, 0.2, 0.42, 0.2, 0.1],
];
const REST = [4, 9];
const STILL = Array.from({ length: COUNT }, (_, i) => Math.max(LOW, SAYS[0][i - 1] ?? 0, SAYS[1][i - 7] ?? 0));

export function VoiceDots({ still }: { still?: boolean }) {
  const line = useRef<HTMLSpanElement>(null);
  const held = useReduceMotion() || still;
  useEffect(() => {
    if (held) return;
    const bars = [...(line.current?.children ?? [])] as HTMLElement[];
    const at = STILL.map(() => LOW);
    const speed = STILL.map(() => 0);
    const want = STILL.map(() => LOW);
    const next = [0, 240];
    const last = [-1, -1];
    let breath = 0;
    let raf = 0;
    let before = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.034, (now - before) / 1000);
      before = now;
      if (!breath) breath = now + 1500;
      for (let g = 0; g < 2; g++) {
        if (now < next[g]) continue;
        const from = g ? COUNT / 2 : 0;
        const quiet = now > breath;
        let say = -1;
        if (!quiet && Math.random() > 0.16) {
          do say = Math.floor(Math.random() * SAYS.length);
          while (say === last[g]);
        }
        last[g] = say;
        const mid = REST[g] + Math.round(Math.random() * 2 - 1);
        const loud = 0.78 + Math.random() * 0.22;
        for (let i = from; i < from + COUNT / 2; i++) want[i] = i === 0 || i === COUNT - 1 || say < 0 ? LOW : Math.max(LOW, (SAYS[say][i - mid + 2] ?? 0) * loud);
        next[g] = now + (quiet ? 380 : 170 + Math.random() * 190);
        if (quiet && g) breath = now + 1300 + Math.random() * 1500;
      }
      for (let i = 0; i < COUNT; i++) {
        // Quick up, slower down, as loudness is.
        const k = want[i] > at[i] ? 330 : 190;
        speed[i] += ((want[i] - at[i]) * k - speed[i] * 26) * dt;
        at[i] = Math.max(LOW * 0.9, at[i] + speed[i] * dt);
        if (bars[i]) bars[i].style.height = `${(at[i] * 24).toFixed(2)}px`;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [held]);
  return (
    <span ref={line} aria-hidden className="flex h-6 items-center gap-[3.5px]">
      {STILL.map((h, i) => (
        <i key={i} className="act-voice" style={{ height: held ? h * 24 : LOW * 24 }} />
      ))}
    </span>
  );
}

// The microphone (or camera) beside it, its line running from orange through pink to violet.
export function VoiceMark({ video }: { video?: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={21} height={21} fill="none" stroke={`url(#${id})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="6" y1="2" x2="17" y2="22">
          <stop offset="0" stopColor="#ff9a3c" />
          <stop offset="0.48" stopColor="#f5367f" />
          <stop offset="1" stopColor="#8a4dff" />
        </linearGradient>
      </defs>
      {video ? (
        <>
          <rect x="2" y="6" width="13.5" height="12" rx="3.4" />
          <path d="m15.5 13.2 5 3.2a.7.7 0 0 0 1.1-.6V8.2a.7.7 0 0 0-1.1-.6l-5 3.2" />
        </>
      ) : (
        <>
          <rect x="8.6" y="2.4" width="6.8" height="12.4" rx="3.4" />
          <path d="M5 11.4a7 7 0 0 0 14 0M12 18.6v3" />
        </>
      )}
    </svg>
  );
}
