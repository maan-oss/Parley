// How many were unread in a chat at the moment it was opened from the Chats list. The list marks the chat read as the
// row is tapped (so its badge clears at once), which happens before the chat's screen is drawn; the chat reads its unread
// count from here instead, so its "unread messages" line, the jump to the first unread and Catch up still show.
const opened = new Map<string, { n: number; at: number }>();

export function noteUnreadAtOpen(chatId: string, n: number) {
  if (n > 0) opened.set(chatId, { n, at: Date.now() });
}

// Read once: the count holds for the opening that set it, and only for a few seconds after the tap.
export function takeUnreadAtOpen(chatId: string): number {
  const v = opened.get(chatId);
  opened.delete(chatId);
  return v && Date.now() - v.at < 8000 ? v.n : 0;
}
