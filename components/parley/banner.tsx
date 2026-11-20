"use client";

import * as motion from "motion/react-m";
import type { ReactNode } from "react";
import { spring } from "./ui";

// One banner across the top of a chat. It is a full-width band that fades into the messages
// under it (see .banner-band in globals.css). The content sits in the same column as the messages.
export function Band({ children, onClick, label }: { children: ReactNode; onClick?: () => void; label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(-10px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      exit={{ opacity: 0, transform: "translateY(-10px)" }}
      transition={spring}
      className="banner-band w-full"
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="mx-auto flex w-full max-w-[860px] items-center gap-3 px-4 pt-2.5 pb-3 text-start transition-colors duration-150 hover:bg-foreground/[0.025] active:opacity-80"
      >
        {children}
      </button>
    </motion.div>
  );
}
