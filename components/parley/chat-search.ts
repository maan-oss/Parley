"use client";

// Search asked for from a chat's info (its Search button): the chat opens with its search already showing. The info
// screen asks, then navigates to the chat. A thread mounted by that navigation takes the request as it mounts; a thread
// already on screen beside the info (a wide screen shows both) hears it at once, and takes it then.
const pending = new Set<string>();
const EVENT = "parley:chat-search";

export function requestChatSearch(chatId: string) {
  pending.add(chatId);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: chatId }));
}

export function takeChatSearch(chatId: string): boolean {
  return pending.delete(chatId);
}

// Calls `open` whenever search is asked for this chat while its thread is on screen.
export function onChatSearch(chatId: string, open: () => void): () => void {
  const hear = (e: Event) => {
    if ((e as CustomEvent<string>).detail === chatId && takeChatSearch(chatId)) open();
  };
  window.addEventListener(EVENT, hear);
  return () => window.removeEventListener(EVENT, hear);
}
