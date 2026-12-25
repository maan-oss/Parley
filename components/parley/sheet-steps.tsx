"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

// What a drawer holds when it goes from one step to the next: the new step fades in where the last one stood, and the drawer
// takes the new step's height on the way, growing or shrinking, rather than jumping to it.
export function SheetSteps({ step, children }: { step: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const read = () => setHeight(el.offsetHeight);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <motion.div initial={false} animate={{ height: height ?? "auto" }} transition={reduce ? { duration: 0 } : { duration: 0.34, ease: [0.32, 0.72, 0, 1] }} className="overflow-hidden">
      <div ref={inner}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.22, delay: 0.06 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// How far something has got, under its picture. null: under way, with no telling how far yet, so a piece of it goes along the bar.
export function StepBar({ fraction }: { fraction: number | null }) {
  return (
    <div className="h-[5px] w-[168px] overflow-hidden rounded-full bg-foreground/10" aria-hidden>
      {fraction === null ? <div className="step-bar-going h-full w-[36%] rounded-full bg-foreground" /> : <div data-step-bar={Math.round(fraction * 100)} className="h-full rounded-full bg-foreground transition-[width] duration-500 ease-out" style={{ width: `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%` }} />}
    </div>
  );
}
