"use client";

// Opening a chat from its row, and its info from the chat's header (and back). Nothing flies between them: a picture
// travelling across the screen on every open read as busy once it had been seen a few times, and repeated quickly it
// stacked up. The new screen simply comes in (screenEnter in globals.css: a short fade with a small rise).
type Opening = [from: HTMLElement | null, chatId: string, open: () => void, still: boolean];

export function openChatWithFlight(...[, , open]: Opening) {
  open();
}

export function openInfoWithFlight(...[, , open]: Opening) {
  open();
}
