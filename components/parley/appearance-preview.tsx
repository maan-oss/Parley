"use client";

// The chat a look is shown on, in real words (Settings, Appearance).

import { useState } from "react";
import { CheckCheck } from "lucide-react";
import { QuoteFace, THEME_PRESETS, type ThemeMode, type ThemePreset } from "./appearance";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { bubbleAccentStyle, findWallpaper } from "@/lib/look";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { usePhotoAccent } from "./photo-accent";

// The chat the sliders change, in real words on the wallpaper in use: a message in, your reply to it, and one more.
export function AppearancePreview({ words }: { words: ReturnType<typeof usePreviewWords> }) {
  const { state } = useApp();
  const wall = usePhotoAccent(findWallpaper(state.settings.wallpaperDefault));
  const choice = chatBubble(undefined, state.settings.bubbleDefault);
  const look = choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice);
  // The page's own corners draw these too (app/globals.css), so they are exactly what a chat shows.
  const face = "relative max-w-[82%] rounded-(--bubble-radius) px-3 pt-1.5 pb-1.5 text-(length:--msg-text,0.9375rem) leading-[1.42] [backdrop-filter:var(--bubble-backdrop)]";
  const theirs = (text: string, at: number) => (
    <p data-bubble-face data-first-of-run="" className={cn(face, "self-start bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]")}>
      {text}
      <span suppressHydrationWarning className="relative top-1 float-end ms-2 mt-1.5 -me-0.5 flex h-[14px] items-center text-[0.6875rem] leading-none text-muted-foreground tabular-nums">
        {words.time(at)}
      </span>
    </p>
  );
  return (
    <div aria-hidden data-appearance-preview data-chat-bubble={bubbleShape(choice)} className="relative overflow-hidden border-y border-foreground/[0.07] bg-background" style={look}>
      {wall && wall.id !== "default" && <div className="absolute inset-0" style={{ background: wall.css }} />}
      <div className="relative flex flex-col gap-1.5 px-3 py-4">
        {theirs(words.a, 120_000)}
        <div data-bubble-face data-first-of-run="" data-mine="" className={cn(face, "self-end bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]")}>
          <QuoteFace name={words.who} text={words.a} />
          {words.b}
          <span suppressHydrationWarning className="relative top-1 float-end ms-2 mt-1.5 -me-0.5 flex h-[14px] items-center gap-0.5 text-[0.6875rem] leading-none tabular-nums opacity-80">
            {words.time(60_000)}
            <CheckCheck size={14} strokeWidth={2.2} className="text-(--read-on-out)" />
          </span>
        </div>
        {theirs(words.c, 0)}
      </div>
    </div>
  );
}

// The theme in use: the one whose wallpaper and side of the day match, or the plain one of that side.
export function presetFor(wallpaper: string, mode: ThemeMode): ThemePreset {
  return THEME_PRESETS.find((p) => p.mode === mode && p.wallpaper === wallpaper) ?? THEME_PRESETS.find((p) => p.mode === mode && p.wallpaper === "default") ?? THEME_PRESETS[0];
}

export function usePreviewWords() {
  const { t, format } = useI18n();
  const [now] = useState(() => Date.now());
  return {
    a: t("settings.appearance.previewIn"),
    b: t("settings.appearance.previewOut").replace(/\p{So}/gu, "").trim(),
    c: t("settings.appearance.previewMore"),
    who: t("settings.appearance.previewWho"),
    time: (offset: number) => format.clock(now - offset),
  };
}

