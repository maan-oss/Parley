"use client";

// Clearing a chat plays a dissolve over its messages where the chat is open (thread.tsx), then clears it. The request goes
// out as a window event: the open chat takes it, and calls `done` once the messages have gone. When no chat is open for it
// (the chat list, say), `done` runs at once.

export const CLEAR_CHAT_EVENT = "parley:clear-chat";

export interface ClearChatRequest {
  chatId: string;
  claimed: boolean;
  done: () => void;
}

export function clearChatWithDissolve(chatId: string, done: () => void) {
  const req: ClearChatRequest = { chatId, claimed: false, done };
  window.dispatchEvent(new CustomEvent<ClearChatRequest>(CLEAR_CHAT_EVENT, { detail: req }));
  if (!req.claimed) done();
}
