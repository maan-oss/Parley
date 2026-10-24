"use client";

import { cn } from "@/lib/cn";
import { isBubbleStyle, type BubbleStyle } from "@/lib/bubbles";
import type { Key, Translate } from "@/lib/i18n";
import { Tail } from "./messages";

const BUBBLE_NAMES: Record<BubbleStyle, Key> = {
  classic: "thread.wallpaper.bubble.classic",
  soft: "thread.wallpaper.bubble.soft",
  outline: "thread.wallpaper.bubble.outline",
  glass: "thread.wallpaper.bubble.glass",
  sharp: "thread.wallpaper.bubble.sharp",
  pill: "thread.wallpaper.bubble.pill",
  candy: "thread.wallpaper.bubble.candy",
  forest: "thread.wallpaper.bubble.forest",
};

export function bubbleName(id: string, t: Translate): string {
  return t(BUBBLE_NAMES[isBubbleStyle(id) ? id : "classic"]);
}

// A chat in miniature in the bubble style `data-chat-bubble` names on it or above it: two messages in, one out, in the
// style's own colours and shape. It draws nothing of its own, so it takes whatever style its place sets.
export function MiniChat() {
  return (
    <span aria-hidden className="absolute inset-x-2 bottom-2.5 flex flex-col gap-1.5">
      <MiniBubble mine={false} width="66%" />
      <MiniBubble mine width="54%" />
      <MiniBubble mine={false} width="42%" />
    </span>
  );
}

function MiniBubble({ mine, width }: { mine: boolean; width: string }) {
  return (
    <span className={cn("relative flex h-3.5", mine && "ms-auto")} style={{ width }}>
      <span
        className={cn(
          "relative block h-full w-full rounded-(--bubble-radius) [backdrop-filter:var(--bubble-backdrop)]",
          mine ? "bg-(--bubble-out) rounded-se-(--bubble-corner) [box-shadow:var(--bubble-out-shadow)]" : "bg-(--bubble-in) rounded-ss-(--bubble-corner) [box-shadow:var(--bubble-in-shadow)]",
        )}
      >
        <span className={cn("absolute inset-x-1.5 top-1/2 h-[3px] -translate-y-1/2 rounded-full", mine ? "bg-(--bubble-out-text)" : "bg-foreground/35")} />
        <Tail mine={mine} />
      </span>
    </span>
  );
}

// One bubble style, previewed on a tile: its own variables are set here, so the preview is the real look.
export function BubbleSample({ id }: { id: BubbleStyle }) {
  return (
    <span data-chat-bubble={id} aria-hidden className="absolute inset-0">
      <MiniChat />
    </span>
  );
}
