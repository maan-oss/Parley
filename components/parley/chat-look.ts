"use client";

import type { CSSProperties } from "react";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { bubbleAccentStyle, findWallpaper, onPage } from "@/lib/look";
import type { BubbleStyle } from "@/lib/bubbles";
import { usePhotoAccent } from "./photo-accent";
import { useApp } from "./provider";
import { chatWallpaperId } from "@/lib/folders";
import type { Chat } from "@/lib/types";

// How a chat's bubbles and wallpaper look, as the chat itself draws them (thread.tsx): the bubble style and colour chosen for
// it or for every chat, and its wallpaper. For what shows a chat's messages outside the chat (a message being scheduled, an
// imported chat), so they look as they will there. `scope` goes on the element around the bubbles.
export function useChatLook(chat: { bubble?: string; wallpaper?: string; id?: string; kind?: Chat["kind"]; unread?: number; mutedUntil?: Chat["mutedUntil"] } | null | undefined): {
  scope: { "data-chat-bubble": BubbleStyle; style: CSSProperties | undefined };
  wallpaper: string;
} {
  const { state } = useApp();
  const wall = usePhotoAccent(findWallpaper(chatWallpaperId(chat, state.settings.wallpaperDefault, state.folders)));
  const choice = chatBubble(chat?.bubble, state.settings.bubbleDefault);
  return {
    scope: { "data-chat-bubble": bubbleShape(choice), style: choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice) },
    wallpaper: wall && wall.id !== "default" ? onPage(wall.css, "transparent") : "none",
  };
}
