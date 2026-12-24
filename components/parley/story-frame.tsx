"use client";

import { useLayoutEffect, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// How every story screen is laid out (updates/StoryFrame.kt in the app, the same numbers), so text, a photo, a video and a
// collage are one place whose contents change. The measures are in app/globals.css, under "Story screens":
//
//   the ground     near black, whole screen, whatever the app's theme
//   the card       9 by 16, as wide as the screen, under the status bar, its corners 12 round; on a screen too short for it, as
//                  tall as there is room for and in the middle. It is what the people who see the story will see, and it never
//                  changes size: not for the keyboard, not for a drawer.
//   on the card    along its top, 8 in: close at the left, everything done to it at the right in one piece of glass no wider than
//                  what is in it (and under that, for a video, its trim strip). Nothing else stands on it.
//   under the card 8 below it the caption, 44 high; 8 below that who sees it, when, and Send at the end, 44 high. For words, which
//                  have no caption, the kinds of story stand in its place, so the card is one size whatever is on it.
//   the keyboard   slides over the card; only the caption rides up on it.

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

// Along the card's top: close, then the `count` tools in one piece of glass, no wider than they are.
export function StoryHead({ close, children, count, label, light = false, away = false, under, className }: { close: ReactNode; children: ReactNode; count: number; label: string; light?: boolean; away?: boolean; under?: ReactNode; className?: string }) {
  return (
    <div inert={away || undefined} className={cn("story-top z-20 flex flex-col gap-2 transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]", light ? "text-[#1d1b18]" : "text-white", away && "-translate-y-20 opacity-0", className)} style={{ "--tools": count } as CSSProperties}>
      <div className="flex items-center justify-between gap-2">
        {close}
        <div role="toolbar" aria-label={label} data-story-tools className={cn("flex h-11 items-center rounded-full px-[3px]", light ? "bg-[#fbf8f2] text-[#1d1b18] shadow-[0_2px_10px_rgb(0_0_0/0.18)]" : "glass-dark")}>
          {children}
        </div>
      </div>
      {under}
    </div>
  );
}

// Under the caption: who sees it and when (AudienceChip, each as wide as its words), and Send at the end.
export function StoryFoot({ children, send, away = false }: { children: ReactNode; send: ReactNode; away?: boolean }) {
  return (
    <div inert={away || undefined} className={cn("story-who z-20 flex items-center gap-2 text-white transition-opacity duration-200", away && "pointer-events-none opacity-0")}>
      {children}
      {send}
    </div>
  );
}

// A tool along the top: 44 to touch where there is room, its mark at 22; on, it is lit.
export function StoryTool({ label, on = false, disabled, onClick, children, tool, light = false, pressed, ref }: { label: string; on?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode; tool?: string; light?: boolean; pressed?: boolean; ref?: React.Ref<HTMLButtonElement> }) {
  return (
    <button ref={ref} type="button" aria-label={label} title={label} aria-pressed={pressed ?? (on || undefined)} disabled={disabled} onClick={onClick} data-editor-tool={tool} className="story-tool focus-light grid h-11 shrink-0 place-items-center rounded-full transition-[scale,opacity] duration-150 active:scale-90 disabled:opacity-35">
      <span className={cn("grid size-[min(36px,calc(var(--tool)-2px))] place-items-center rounded-full transition-colors duration-150", on ? (light ? "bg-[#1d1b18] text-white" : "bg-white text-[#1d1b18]") : light ? "text-[#1d1b18]" : "text-white")}>{children}</span>
    </button>
  );
}
