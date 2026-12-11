"use client";

import { zoomNextPush } from "./screen-push";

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

// The Plus "Portrait" header is the exception, asked for after another app's: its picture is the way into the info, so the
// info grows out of that picture (from a small page round it to the whole screen) as the chat fades behind it, and going
// back is a quick cross-fade (screen-push.tsx, zoom). Nothing is copied or flown: the info's own picture grows with its page.
export function morphToInfo(from: { avatar: HTMLElement | null; name: HTMLElement | null }, _chatId: string, open: () => void, still: boolean) {
  if (!still) {
    const r = (from.avatar?.querySelector<HTMLElement>("[data-avatar]") ?? from.avatar)?.getBoundingClientRect();
    zoomNextPush(r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null, from.avatar?.closest<HTMLElement>("[data-push-under]"));
    return afterAFrame(open);
  }
  open();
}

// The address changes a frame after the tap, so the chat's first fade is on the screen at once: drawing the next screen
// holds the page for a moment, and in that moment nothing new could be shown.
function afterAFrame(go: () => void) {
  requestAnimationFrame(() => window.setTimeout(go, 0));
}

// From the info back into the chat, when the chat shows the portrait header.
export function morphToChat(_chatId: string, open: () => void, still: boolean) {
  if (!still && document.documentElement.hasAttribute("data-chat-portrait")) {
    // The info stays as it is until the chat is there to fade to (the chat isn't drawn under it till then).
    zoomNextPush(null);
    return afterAFrame(open);
  }
  open();
}
