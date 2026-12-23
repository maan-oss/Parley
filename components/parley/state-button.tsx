"use client";

import "./x-motion.css";
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { RollText } from "./roll-text";

// One button through everything it does: a word, the per cent rolling up, the next word, a ring that closes, the last word. It is
// one pill the whole way: it draws in to a circle for the ring and opens out again for a word, and what it says comes into focus
// as the last thing it said goes out of it.
export type Say = { word: string } | { percent: number } | { ring: number | null } | { mark: ReactNode; id: string };
const keyOf = (s: Say) => ("word" in s ? `w${s.word}` : "percent" in s ? "p" : "ring" in s ? "r" : `m${s.id}`);

export function StateButton({ say, height = 36, className, label, ...props }: { say: Say; height?: number; label?: string } & Omit<ComponentProps<"button">, "children">) {
  const key = keyOf(say);
  const [turn, setTurn] = useState<{ key: string; say: Say; gone: { key: string; say: Say } | null }>({ key, say, gone: null });
  if (turn.key !== key) setTurn({ key, say, gone: { key: turn.key, say: turn.say } });
  else if (turn.say !== say) setTurn({ ...turn, say });
  const box = useRef<HTMLButtonElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  // As wide as what it says; the width goes from one to the next on the pill's spring.
  useLayoutEffect(() => {
    if (box.current && face.current) box.current.style.width = `${face.current.offsetWidth}px`;
  });
  return (
    <button ref={box} type="button" aria-label={label} style={{ height }} className={cn("state-button bg-current/10 text-[14px] font-semibold", className)} {...props}>
      <span ref={face} key={turn.key} data-in={turn.gone ? "" : undefined} className="state-say">
        <Face say={say} height={height} />
      </span>
      {turn.gone && (
        <span key={`${turn.gone.key}>${turn.key}`} aria-hidden data-out="" className="state-say absolute" onAnimationEnd={() => setTurn((x) => ({ ...x, gone: x.gone && null }))}>
          <Face say={turn.gone.say} height={height} />
        </span>
      )}
    </button>
  );
}

function Face({ say, height }: { say: Say; height: number }) {
  if ("word" in say || "percent" in say)
    return (
      <span className="grid min-w-[58px] place-items-center px-[15px]" style={{ height }}>
        {"word" in say ? say.word : <RollText text={`${Math.floor(Math.min(1, Math.max(0, say.percent)) * 100)}%`} />}
      </span>
    );
  return (
    <span className="grid place-items-center" style={{ height, width: height }}>
      {"ring" in say ? <StateRing value={say.ring} size={height * 0.44} /> : say.mark}
    </span>
  );
}

// A ring over its own faint circle, closing as the value goes to 1; turning when there is no telling.
export function StateRing({ value, size }: { value: number | null; size: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden className={value === null ? "state-turn" : undefined}>
      <circle cx={10} cy={10} r={8.4} opacity={0.18} />
      <circle cx={10} cy={10} r={8.4} pathLength={100} strokeDasharray={`${(value === null ? 0.28 : Math.max(0.02, Math.min(1, value))) * 100} 200`} transform="rotate(-90 10 10)" style={{ transition: "stroke-dasharray 260ms ease-out" }} />
    </svg>
  );
}
