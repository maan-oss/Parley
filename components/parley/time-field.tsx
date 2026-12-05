"use client";

import { useRef, useState } from "react";
import { Clock3 } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Popover } from "./date-picker";
import { TimeWheels } from "./schedule";

// A time of day, as minutes after midnight, picked on Parley's own wheels (the ones a scheduled message uses) in a small card
// under the field, on a phone as on a computer: these fields sit inside sheets and rows, where a second sheet would stack.
// The field shows the time in the person's own clock (14:30, or 2:30 pm), and its wheels move it live.
const DAY = new Date(2026, 0, 15).getTime();

export function TimeField({ minutes, onChange, label, className, ...data }: { minutes: number; onChange: (minutes: number) => void; label: string; className?: string } & Record<`data-${string}`, string | undefined>) {
  const { format } = useI18n();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const at = DAY + (((minutes % 1440) + 1440) % 1440) * 60_000;
  return (
    <>
      <button
        ref={button}
        type="button"
        data-popover-anchor
        aria-label={`${label}: ${format.clock(at)}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn("field flex h-12 w-full min-w-0 items-center justify-between gap-2 rounded-2xl px-4 text-start text-[15.5px] tabular-nums outline-none", open && "ring-2 ring-foreground/20", className)}
        {...data}
      >
        <span suppressHydrationWarning className="truncate">
          {format.clock(at)}
        </span>
        <Clock3 size={17} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={button} title={label} width={292} height={256}>
        <p className="px-2 pt-0.5 pb-2 text-[13px] font-semibold text-muted-foreground">{label}</p>
        <TimeWheels
          value={at}
          onChange={(next) => {
            const d = new Date(next);
            onChange(d.getHours() * 60 + d.getMinutes());
          }}
        />
      </Popover>
    </>
  );
}
