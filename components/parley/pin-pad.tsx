"use client";

import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { Delete } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";

// The keys of a passcode screen: round, the digits large and light, Delete in the corner once there is something to take back.
// Each answers as the finger lands, as a phone's keypad does, not on its lift: it lights up at once and fades back, and never
// changes size.
export function PinPad({ onDigit, onDelete, disabled, canDelete }: { onDigit: (d: string) => void; onDelete: () => void; disabled?: boolean; canDelete: boolean }) {
  const { t } = useI18n();
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  const press = (run: () => void) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      e.preventDefault();
      haptic("light");
      run();
    },
    // The keyboard (Enter or Space on a focused key) and assistive technology still click.
    onClick: (e: ReactMouseEvent<HTMLButtonElement>) => {
      if (e.detail === 0) run();
    },
  });
  return (
    <div className="mx-auto mt-1 grid w-fit grid-cols-3 gap-x-[clamp(16px,6vw,26px)] gap-y-3" dir="ltr" data-pin-pad>
      {keys.map((k, i) =>
        k === "" ? (
          <span key={i} aria-hidden />
        ) : k === "del" ? (
          <button
            key={k}
            type="button"
            aria-label={t("common.delete")}
            disabled={disabled || !canDelete}
            {...press(onDelete)}
            className="grid size-[clamp(64px,19vw,74px)] place-items-center rounded-full text-foreground/75 transition-[opacity,background-color] duration-150 active:bg-foreground/[0.08] active:duration-0 disabled:pointer-events-none disabled:opacity-0"
          >
            <Delete size={26} strokeWidth={1.7} className="-translate-x-px" aria-hidden />
          </button>
        ) : (
          <button
            key={k}
            type="button"
            disabled={disabled}
            {...press(() => onDigit(k))}
            className="grid size-[clamp(64px,19vw,74px)] place-items-center rounded-full bg-foreground/[0.07] text-[30px] leading-none font-light tabular-nums transition-[background-color] duration-300 ease-out active:bg-foreground/[0.2] active:duration-0 disabled:opacity-40"
          >
            {k}
          </button>
        ),
      )}
    </div>
  );
}
