"use client";

import { AUTO_BUBBLE, DEFAULT_BUBBLE, isBubbleStyle, splitBubble, type BubbleStyle } from "@/lib/bubbles";
import type { Key, Translate } from "@/lib/i18n";

// Every style has a name, the retired ones too: a chat or Settings may still hold one of them. The bubble offered now is
// Plain; a picked colour is not named (its swatch shows it).
const BUBBLE_NAMES: Record<BubbleStyle | typeof AUTO_BUBBLE, Key> = {
  plain: "thread.wallpaper.bubble.plain",
  classic: "thread.wallpaper.bubble.classic",
  soft: "thread.wallpaper.bubble.soft",
  outline: "thread.wallpaper.bubble.outline",
  glass: "thread.wallpaper.bubble.glass",
  original: "thread.wallpaper.bubble.original",
  sharp: "thread.wallpaper.bubble.sharp",
  pill: "thread.wallpaper.bubble.pill",
  candy: "thread.wallpaper.bubble.candy",
  sticker: "thread.wallpaper.bubble.sticker",
  pop: "thread.wallpaper.bubble.pop",
  neon: "thread.wallpaper.bubble.neon",
  forest: "thread.wallpaper.bubble.forest",
  auto: "thread.wallpaper.bubble.auto",
};

export function bubbleName(id: string, t: Translate): string {
  const { style } = splitBubble(id);
  if (style === AUTO_BUBBLE) return t(BUBBLE_NAMES[AUTO_BUBBLE]);
  return t(BUBBLE_NAMES[isBubbleStyle(style) ? style : DEFAULT_BUBBLE]);
}
