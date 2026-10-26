"use client";

"use client";

// Search asked for from a chat's info (its Search button): the chat opens with its search already showing. The info
// screen asks, then navigates to the chat, which mounts a fresh thread; that thread takes the request once on mount.
// (The info screen's own thread is unmounted by the navigation, so it must not take the request.)
const pending = new Set<string>();

export function requestChatSearch(chatId: string) {
  pending.add(chatId);
}

export function takeChatSearch(chatId: string): boolean {
  return pending.delete(chatId);
}
