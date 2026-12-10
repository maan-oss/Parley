"use client";

import * as motion from "motion/react-m";
import type { ReactNode } from "react";
import { spring } from "./ui";

// One banner across the top of a chat. It is a full-width band that fades into the messages
// under it (see .banner-band in globals.css). The content sits in the same column as the messages.
// `onMenu`: a long press or a right click on it, with where it was (a booked call's band offers call now, edit and delete).
export function Band({ children, onClick, label, onMenu }: { children: ReactNode; onClick?: () => void; label?: string; onMenu?: (x: number, y: number) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(-10px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      exit={{ opacity: 0, transform: "translateY(-10px)" }}
      transition={spring}
      className="banner-band w-full"
    >
      {/* The whole band answers the pointer, edge to edge and faintly; what is in it keeps to the chat's width. */}
      <button
        type="button"
        onClick={onClick}
        onContextMenu={
          onMenu
            ? (e) => {
                e.preventDefault();
                onMenu(e.clientX, e.clientY);
              }
            : undefined
        }
        aria-label={label}
        className="block w-full text-start transition-colors duration-150 select-none [-webkit-touch-callout:none] hover:bg-foreground/[0.028] active:bg-foreground/[0.05]"
      >
        <span className="mx-auto flex w-full max-w-[860px] items-center gap-3 px-4 pt-2.5 pb-3">{children}</span>
      </button>
    </motion.div>
  );
}
