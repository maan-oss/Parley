"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import type { Reaction } from "@/lib/channel";
import { useI18n } from "./i18n";

// Thumbs up and thumbs down under a channel's post: two halves of one pill. Pressed, the thumb jumps out of its half, up for
// one and down for the other, and drops back into it lit, its colour glowing out from under it; pressed again, the light goes
// out. They are the post's 👍 and 👎, and only one of them can be on.
const UP = "👍";
const DOWN = "👎";

export function PostThumbs({ reactions, onReact }: { reactions: Reaction[]; onReact: (emoji: string) => void }) {
  const { format } = useI18n();
  const [jump, setJump] = useState<{ who: string; n: number }>({ who: "", n: 0 });
  const half = (emoji: string) => {
    const r = reactions.find((x) => x.emoji === emoji);
    const other = reactions.find((x) => x.emoji === (emoji === UP ? DOWN : UP));
    const on = !!r?.mine;
    const Icon = emoji === UP ? ThumbsUp : ThumbsDown;
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={r?.count ? `${emoji} ${format.number(r.count)}` : emoji}
        data-thumb={emoji === UP ? "up" : "down"}
        onClick={() => {
          haptic(on ? "selection" : "light");
          if (!on) {
            setJump((j) => ({ who: emoji, n: j.n + 1 }));
            if (other?.mine) onReact(other.emoji);
          }
          onReact(emoji);
        }}
        className={cn("thumb-half glass-tile relative flex h-9 min-w-[46px] items-center justify-center gap-1.5 px-3 text-[13px] font-semibold tabular-nums", emoji === UP ? "rounded-s-full rounded-e-[7px]" : "rounded-s-[7px] rounded-e-full", on && "thumb-on")}
      >
        <span aria-hidden className="thumb-glow absolute inset-0 rounded-[inherit]" />
        <span aria-hidden key={jump.who === emoji ? jump.n : 0} className={cn("relative z-[1] inline-flex", jump.who === emoji && on && (emoji === UP ? "thumb-jump-up" : "thumb-jump-down"))}>
          <Icon size={17} fill="currentColor" strokeWidth={1.4} />
        </span>
        {!!r?.count && <span className="relative">{format.number(r.count)}</span>}
      </button>
    );
  };
  return (
    <span className="inline-flex gap-[2px]" data-post-thumbs>
      {half(UP)}
      {half(DOWN)}
    </span>
  );
}
