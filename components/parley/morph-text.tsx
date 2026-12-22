"use client";

import { useState, type ReactNode } from "react";

// Words that turn into other words letter by letter: what the two share at the start stays where it is, the old letters after it
// blur away and the new ones come into focus one after another ("Copy" to "Copied" keeps its "Cop"). Scripts whose letters join
// or stack are changed as a whole word. The words themselves are there once for a screen reader.
const APART = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{N}\p{P}\p{Zs}\p{S}]*$/u;
const pieces = (s: string) => (APART.test(s) ? [...s] : [s]);

export function MorphText({ text, className }: { text: string; className?: string }) {
  const [pair, setPair] = useState({ now: text, was: "" });
  if (pair.now !== text) setPair({ now: text, was: pair.now });
  const now = pieces(pair.now);
  const was = pieces(pair.was);
  let same = 0;
  while (pair.was && same < now.length && same < was.length && now[same] === was[same]) same++;
  return (
    <span className={`relative inline-block whitespace-pre ${className ?? ""}`}>
      <span className="sr-only">{pair.now}</span>
      <span aria-hidden key={pair.now}>
        {now.map((c, i) => (
          <span key={i} className={pair.was && i >= same ? "morph-in" : undefined} style={i >= same ? { animationDelay: `${(i - same) * 22}ms` } : undefined}>
            {c}
          </span>
        ))}
      </span>
      {pair.was && (
        <span aria-hidden key={`${pair.was}>${pair.now}`} className="pointer-events-none absolute start-0 top-0">
          {was.map((c, i) => (
            <span key={i} className={i < same ? "invisible" : "morph-out"} style={i >= same ? { animationDelay: `${(i - same) * 12}ms` } : undefined}>
              {c}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

// One mark blurring into another in the same place (a copy mark into its tick).
export function SwapMark({ on, from, to }: { on: boolean; from: ReactNode; to: ReactNode }) {
  return (
    <span aria-hidden className="relative inline-grid place-items-center [&>span]:[grid-area:1/1]">
      <span className="swap-mark" data-off={on ? "" : undefined}>{from}</span>
      <span className="swap-mark" data-off={on ? undefined : ""}>{to}</span>
    </span>
  );
}
