"use client";

import { morphKit } from "./screen-push";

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

// The Plus "Portrait" header is the exception: its picture is the way into the info, so the picture morphs into the info's
// own and the name into its title, while the chat fades out and the info fades in round them; back is the same the other
// way (screen-push.tsx, morph).
export function morphToInfo(from: { avatar: HTMLElement | null; name: HTMLElement | null }, _chatId: string, open: () => void, still: boolean) {
  const kit = morphKit();
  if (!still && kit) {
    // Tapped again while it's already on its way in: the info is coming, once.
    if (kit.morphFlying(true)) return;
    kit.morphNextPush(from, from.avatar?.closest<HTMLElement>("[data-push-under]"));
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
  const kit = morphKit();
  if (!still && kit && document.documentElement.hasAttribute("data-chat-portrait")) {
    // The picture and the name set off for the header at once; the info stays as it is round them until the chat is there
    // to fade to (the chat isn't drawn under it till then).
    // Tapped again while it's already on its way back: once (a second back would go past the chat).
    if (kit.morphFlying(false)) return;
    if (!kit.morphBackNow()) kit.zoomNextPush(null);
    return afterAFrame(open);
  }
  open();
}
