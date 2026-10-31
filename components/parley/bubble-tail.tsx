"use client";

import { cn } from "@/lib/cn";

// The point at the top corner of the first bubble in a run: flush with the bubble's top edge, curving back
// into its side. It overlaps the bubble by two pixels, so the bubble's own edge ring (its inset shadow) sits under the
// tail's fill wherever the tail meets it. A one-pixel overlap let that ring show through as a thin line at fractional
// positions, so the fill now runs well into the bubble, which is the same colour and hides it. Kept apart from the message
// renderer (messages.tsx), so a call's line in the Calls list doesn't load every bubble.
export function Tail({ mine }: { mine: boolean }) {
  return (
    <svg
      aria-hidden
      data-tail
      viewBox="0 0 11 14"
      className={cn(
        "pointer-events-none absolute top-0 h-3.5 w-[11px] [display:var(--bubble-tail)]",
        mine ? "-end-[9px] scale-x-[-1] rtl:scale-x-100 fill-(--bubble-out)" : "-start-[9px] rtl:scale-x-[-1] fill-(--bubble-in)",
      )}
    >
      <path d="M11 0H1.9C.45 0-.25 1.5.85 2.5 3.9 5.3 7.6 9 10 14H11Z" />
    </svg>
  );
}
