"use client";

import { useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { springCss } from "./spring-css";
import { IconButton, PickMark, SHEET_TITLE_PILL } from "./ui";

// Choosing, the same everywhere (chats in the list, messages in a chat): a close and how many at the top, what can be done with
// them on a glass bar at the foot, and a circle sliding in at the start of each row. All of it runs on one curve, in and out
// (SelectBar.kt in the Android app).
const SLIDE = springCss(0.32, 0);
export const SELECT_SPRING = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
// The room a circle takes: its 22 and 12 after it.
export const PICK_ROOM = 34;
// On what moves over to make that room. One property on one curve: there is nothing to take away at the end, so nothing steps.
export const pickSlide = (on: boolean) => ({ "--pick": on ? `${PICK_ROOM}px` : "0px", transition: `padding ${SLIDE.duration}ms ${SLIDE.easing}, background-color 150ms` }) as React.CSSProperties;

// The circle itself, standing in that room (its row is `relative`). Always there, out of sight, so it leaves as it came; the tick it
// had stays on it as it goes.
export function PickSlot({ on, picked, className }: { on: boolean; picked: boolean; className?: string }) {
  const [last, setLast] = useState(picked);
  if (on && last !== picked) setLast(picked);
  return (
    <span
      aria-hidden
      data-pick-slot={on ? "on" : "off"}
      className={cn("pointer-events-none absolute top-1/2 -mt-[11px] flex", on ? "opacity-100 [--from:0px]" : "opacity-0 [--from:-34px] rtl:[--from:34px]", className)}
      style={{ transform: `translateX(var(--from)) scale(${on ? 1 : 0.6})`, transition: `transform ${SLIDE.duration}ms ${SLIDE.easing}, opacity ${SLIDE.duration}ms ${SLIDE.easing}` }}
    >
      <PickMark on={on ? picked : last} />
    </span>
  );
}

// The top: a close, how many, and `more` at the end. Each on its own glass, with nothing behind them.
export function SelectTop({ count, closeLabel, onClose, more, className }: { count: string; closeLabel: string; onClose: () => void; more?: ReactNode; className?: string }) {
  return (
    <motion.header
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      data-select-top
      className={cn("absolute inset-x-0 top-0 z-[4] flex h-[calc(env(safe-area-inset-top)+66px)] items-center gap-2 px-4 pt-[env(safe-area-inset-top)] md:h-[80px] md:px-6", className)}
    >
      <IconButton label={closeLabel} icon={X} tone="bar" onClick={onClose} />
      <p data-select-count aria-live="polite" className="flex min-w-0 flex-1 justify-center">
        <span className={cn(SHEET_TITLE_PILL, "tabular-nums")}>{count}</span>
      </p>
      {more ?? <span aria-hidden className="size-11 shrink-0" />}
    </motion.header>
  );
}

export type SelectKey = { key: string; label: string; icon: LucideIcon; run: () => void; disabled?: boolean; danger?: boolean };

// The bar at the foot, the tab bar's own size and place on a phone; on a computer it stands at the foot of its own pane.
export function SelectFoot({ keys, label, className }: { keys: SelectKey[]; label: string; className?: string }) {
  return (
    <motion.div
      initial={{ transform: "translateY(130%)" }}
      animate={{ transform: "translateY(0%)" }}
      exit={{ transform: "translateY(130%)" }}
      transition={SELECT_SPRING}
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] md:pb-4", className)}
    >
      <div role="toolbar" aria-label={label} data-select-foot className="crisp-face pointer-events-auto flex h-[62px] w-full max-w-[400px] items-stretch rounded-full px-2.5">
        {keys.map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={k.run}
            disabled={k.disabled}
            aria-label={k.label}
            className={cn(
              "press-quiet flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-full transition-opacity duration-150 disabled:opacity-[0.38]",
              k.danger ? "text-(--danger)" : "text-foreground",
            )}
          >
            <k.icon size={21} strokeWidth={1.8} aria-hidden />
            <span className="max-w-full truncate text-[11px] leading-[14px] font-medium">{k.label}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
