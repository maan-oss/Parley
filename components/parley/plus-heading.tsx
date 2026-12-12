"use client";

import type { ReactNode } from "react";
import { Gem } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "./i18n";

// The head of a part of a screen that comes with Plus (a folder's theme and sounds, Plus's ringtones): the gem on a
// small metal tile and "Parley Plus", lined up with the card's own edge under it, so it reads as the top of that part
// and not as one more grey label. Small on purpose: a tile and a line, nothing to tap.
export function PlusHeading({ id, end, className }: { id?: string; end?: ReactNode; className?: string }) {
  const t = useT();
  return (
    <div className={cn("flex min-h-8 items-center gap-2.5 ps-1 pe-1", className)} data-plus-heading>
      <span aria-hidden className="metal grid size-7 shrink-0 place-items-center rounded-[9px]">
        <Gem size={14} strokeWidth={2.2} />
      </span>
      <h3 id={id} className="min-w-0 flex-1 truncate text-[15.5px] font-semibold tracking-[-0.01em]">
        {t("settings.plus.title")}
      </h3>
      {end}
    </div>
  );
}
