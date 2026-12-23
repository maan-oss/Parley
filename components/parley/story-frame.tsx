"use client";

import { useLayoutEffect, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// How every story screen is laid out (updates/StoryFrame.kt in the app, the same numbers), so text, a photo, a video and a
// collage are one place whose contents change. The measures are in app/globals.css, under "Story screens":
//
//   the ground     near black, whole screen, whatever the app's theme
//   the card       9 by 16, as wide as the screen, under the status bar, its corners 12 round; on a screen too short for it, as
//                  tall as there is room for and in the middle. It is what the people who see the story will see, and it never
//                  changes size: not for the keyboard, not for a drawer.
//   on the card    along its top, 8 in: close, who sees it and when, then what isn't about drawing on it (HD, sound, music);
//                  along its foot, 8 in: the caption, 44 high
//   under the card the tools in one row, 48 high in a band of 60, and Send at its end, 48 across. What a tall screen has over
//                  goes a third above the card and the rest round the tools.
//   the keyboard   slides over the card; the caption (or, while words are typed on the card, the tools) rides up on it.

// While a story is open the app's frame keeps its size under the keyboard (globals.css, data-story-open): squeezed into what the
// keys left, the story stood at half its height with the page showing under it.
let open = 0;
export function useStoryOpen(on = true) {
  useLayoutEffect(() => {
    if (!on) return;
    open += 1;
    document.documentElement.setAttribute("data-story-open", "");
    return () => {
      open -= 1;
      if (!open) document.documentElement.removeAttribute("data-story-open");
    };
  }, [on]);
}

// The row under the card: the tools in one piece of dark glass, then Send.
export function StoryBar({ children, send, away = false, typing = false, label }: { children: ReactNode; send: ReactNode; away?: boolean; typing?: boolean; label: string }) {
  return (
    <div data-page-vars data-rides={typing ? "" : undefined} inert={away || undefined} className={cn("story-bar z-20 flex items-center gap-2.5 text-white", away && "story-bar-away")}>
      <div role="toolbar" aria-label={label} className="glass-dark flex h-12 min-w-0 flex-1 items-center justify-evenly rounded-full px-1.5">
        {children}
      </div>
      {send}
    </div>
  );
}

// A tool in that row: 44 by 48 to touch, its mark at 22; on, it is lit.
export function StoryTool({ label, on = false, disabled, onClick, children, tool, ref }: { label: string; on?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode; tool?: string; ref?: React.Ref<HTMLButtonElement> }) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} aria-pressed={on || undefined} disabled={disabled} onClick={onClick} data-editor-tool={tool} className="focus-light grid h-12 w-11 shrink-0 place-items-center rounded-full transition-[scale,opacity] duration-150 active:scale-90 disabled:opacity-35">
      <span className={cn("grid size-[38px] place-items-center rounded-full transition-colors duration-150", on ? "bg-white text-[#1d1b18]" : "text-white")}>{children}</span>
    </button>
  );
}
