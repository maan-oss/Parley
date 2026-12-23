"use client";

import "./x-motion.css";
import { useState } from "react";
import { cn } from "@/lib/cn";

// A number that turns over to its new figures: each figure that changed rolls through, soft as it goes, and the rest stand still.
// Counted from the end, so the ones keep their place as it grows. The number itself is there once for a screen reader.
function Figure({ ch }: { ch: string }) {
  const [pair, setPair] = useState({ now: ch, was: "", n: 0 });
  if (pair.now !== ch) setPair({ now: ch, was: pair.now, n: pair.n + 1 });
  const way = pair.now >= pair.was ? 1 : -1;
  return (
    <span style={{ "--way": way } as React.CSSProperties}>
      <span key={`i${pair.n}`} className={pair.n ? "roll-in" : undefined}>{pair.now}</span>
      {pair.n > 0 && <span key={`o${pair.n}`} className="roll-out">{pair.was}</span>}
    </span>
  );
}

export function RollText({ text, className }: { text: string; className?: string }) {
  const figures = [...text];
  return (
    <span className={cn("relative", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden dir="ltr" className="roll">
        {figures.map((ch, i) => (
          <Figure key={figures.length - i} ch={ch} />
        ))}
      </span>
    </span>
  );
}
