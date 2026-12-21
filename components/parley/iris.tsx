"use client";

// A wash of iridescent light (lilac, sky, peach, mint) that sweeps once across whatever holds it when something finishes: an
// upload done, a cost saved, a payment marked. What is under the band blurs a little as it passes, as if seen through it,
// so the change underneath reads as being carried across by the light. Put it last inside a `relative overflow-hidden` box,
// and change `play` (a time, a count) to run it again; 0 or false shows nothing.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useReduceMotion } from "./ui";

export function IrisSweep({ play, duration = 1.05 }: { play: number | boolean | string; duration?: number }) {
  const reduce = useReduceMotion();
  if (reduce) return null;
  return (
    <AnimatePresence>
      {play ? (
        <motion.span
          key={String(play)}
          aria-hidden
          className="iris-sweep pointer-events-none absolute inset-y-[-40%] start-0 w-[70%]"
          initial={{ x: "-110%", opacity: 0 }}
          animate={{ x: "260%", opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration, ease: [0.45, 0.05, 0.25, 1], opacity: { duration, times: [0, 0.15, 0.75, 1] } }}
        />
      ) : null}
    </AnimatePresence>
  );
}
