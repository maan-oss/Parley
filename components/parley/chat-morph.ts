"use client";

// Opening a chat from its row, and its info from the chat's header (and back). In the classic header nothing flies between
// them: a picture travelling across the screen on every open read as busy once it had been seen a few times, and repeated
// quickly it stacked up. The new screen simply comes in (screenEnter in globals.css: a short fade with a small rise).
type Opening = [from: HTMLElement | null, chatId: string, open: () => void, still: boolean];

export function openChatWithFlight(...[, , open]: Opening) {
  open();
}

export function openInfoWithFlight(...[, , open]: Opening) {
  open();
}

// The portrait header's flight (portrait-morph.ts) is only for Plus's portrait header, so it loads when that header is drawn
// (loadMorph, called from portrait-head.tsx), not with every page. Asked for before it has arrived, the screen simply opens.
type Morph = typeof import("./portrait-morph");
let morph: Morph | null = null;
let loading: Promise<Morph> | null = null;
export function loadMorph(): Promise<Morph> {
  loading ??= import("./portrait-morph").then((m) => (morph = m));
  return loading;
}

export function morphToInfo(...args: Parameters<Morph["morphToInfo"]>) {
  if (morph) return morph.morphToInfo(...args);
  void loadMorph();
  args[2]();
}

export function morphToChat(...args: Parameters<Morph["morphToChat"]>) {
  if (morph) return morph.morphToChat(...args);
  void loadMorph();
  args[1]();
}
