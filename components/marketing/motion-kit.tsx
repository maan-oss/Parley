"use client";

import { useRef, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";

// A media query as a boolean, read on the client only. The server and the first paint get `false`, which is the
// simpler version of every effect below.
export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// A hairline across the top of the page that fills as the reader scrolls through it.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scale = useSpring(scrollYProgress, { stiffness: 220, damping: 42, restDelta: 0.0005 });
  return <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[var(--foreground)]" style={{ scaleX: scale }} />;
}

// A surface that leans toward the pointer in 3D, with a soft light that follows the same point. Only a mouse with a
// fine pointer gets it, and only when motion is allowed; everywhere else the child sits flat, unchanged.
export function Tilt({ children, className, max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const fine = useMedia("(hover: hover) and (pointer: fine)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const live = fine && !reduce;
  const rx = useSpring(0, { stiffness: 160, damping: 20, mass: 0.7 });
  const ry = useSpring(0, { stiffness: 160, damping: 20, mass: 0.7 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const lit = useSpring(0, { stiffness: 140, damping: 26 });
  const glare = useTransform([gx, gy], ([x, y]: number[]) => `radial-gradient(420px circle at ${x}% ${y}%, rgb(255 255 255 / 0.55), transparent 62%)`);

  function onMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!live || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width;
    const py = (event.clientY - box.top) / box.height;
    ry.set((px - 0.5) * max * 2);
    rx.set((0.5 - py) * max * 2);
    gx.set(px * 100);
    gy.set(py * 100);
    lit.set(1);
  }

  function onLeave() {
    rx.set(0);
    ry.set(0);
    lit.set(0);
  }

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave} className={cn("relative [perspective:1400px]", className)}>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative h-full w-full will-change-transform">
        {children}
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glare, opacity: lit }} />
      </motion.div>
    </div>
  );
}

// Scroll-linked progress for one element, from 0 when its top reaches `from` of the viewport to 1 when its bottom
// reaches `to`. Returns a ref for the element and the progress value.
export function useElementProgress<T extends HTMLElement>(from: number, to: number) {
  const ref = useRef<T>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${from}`, `end ${to}`] });
  return { ref, progress: scrollYProgress };
}
