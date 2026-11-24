"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { useReduceMotion } from "./ui";

// The name of the section a long list is in, over the top of the list, as a grid of emoji or stickers has it. One title floats
// there rather than each section's own pinned in turn: what scrolls up under it fades out softly (the list's top edge is
// faded, FADE_TOP), so nothing is cut off by a hard line or a box with corners, and when the next section reaches the top its
// name rises into the title's place as the old one lifts away. Each section is a [data-section] with an aria-label (its
// name), anywhere inside the list; its own title, in the list, scrolls away under the fade.

export type SectionHeadingState = { label: string; dir: 1 | -1; on: boolean };

// The section at the top of `list`: the last one whose top has reached `reach` pixels from the list's top.
export function useSectionHeading(listRef: RefObject<HTMLElement | null>, reach = 16): SectionHeadingState {
  const [state, setState] = useState<SectionHeadingState>({ label: "", dir: 1, on: false });
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    let last = -1;
    const read = () => {
      frame = 0;
      const top = list.getBoundingClientRect().top;
      let at = -1;
      let label = "";
      const sections = list.querySelectorAll<HTMLElement>("[data-section]");
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top - top > reach) break;
        at = i;
        label = sections[i].getAttribute("aria-label") ?? "";
      }
      const on = at >= 0 && !!label;
      const dir: 1 | -1 = at >= last ? 1 : -1;
      last = at;
      setState((s) => (s.label === label && s.on === on ? s : { label, dir, on }));
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    list.addEventListener("scroll", soon, { passive: true });
    const ro = new ResizeObserver(soon);
    ro.observe(list);
    // Sections drawn later (the rest of the emoji, a pack that loads) count once they are there.
    const mo = new MutationObserver(soon);
    mo.observe(list, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener("scroll", soon);
      ro.disconnect();
      mo.disconnect();
    };
  }, [listRef, reach]);
  return state;
}

// The list's top edge fades out over the title's height, so what scrolls under the title goes softly. Put on the scrolling list
// while a title shows.
export const FADE_TOP: CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 0, transparent 20px, #000 38px)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 0, transparent 20px, #000 38px)",
};

// The title itself, over the list (a sibling of it, in a positioned parent). `className` gives the same padding as the
// sections' own titles, so it sits exactly where theirs scroll away from.
export function SectionHeading({ state, className }: { state: SectionHeadingState; className?: string }) {
  const reduce = useReduceMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[2]">
      <AnimatePresence initial={false}>
        {state.on && (
          <motion.div key="heading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className={cn("relative text-[11.5px] font-semibold text-muted-foreground", className)}>
            <AnimatePresence initial={false} mode="popLayout" custom={state.dir}>
              <motion.span
                key={state.label}
                custom={state.dir}
                className="block truncate"
                variants={{
                  enter: (d: number) => ({ opacity: 0, y: 9 * d, filter: "blur(3px)" }),
                  center: { opacity: 1, y: 0, filter: "blur(0px)" },
                  leave: (d: number) => ({ opacity: 0, y: -9 * d, filter: "blur(3px)" }),
                }}
                initial="enter"
                animate="center"
                exit="leave"
                transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0 }}
              >
                {state.label}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
