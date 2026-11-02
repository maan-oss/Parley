import type { Id, Reminder } from "@/lib/types";

// The reminders this browser has opened (components/parley/reminders.tsx sets and shows them). Each reminder's content is sealed
// under the account's vault key; what opened is kept here by its sealed text, so it is opened once.

// A reminder is about a message, an event, or a call link's call set for a time ("link": chatId and messageId are then both the
// link's id, and url leads to its room).
export interface ReminderContent {
  v: 1;
  kind: "message" | "event" | "link";
  chatId: Id;
  messageId: Id;
  // An event's reminder: how many minutes before it starts (0 is at the time), and whether Parley set it when Going was picked.
  before?: number;
  auto?: boolean;
  // The alert, as the service worker shows it: its words, written when it was set, and where it opens.
  title: string;
  body: string;
  url: string;
}

export interface OpenedReminder {
  id: Id;
  at: number;
  content: ReminderContent;
}

// What opened, by cipher (null: this browser can't open it, yet).
export const openedContent = new Map<string, ReminderContent | null>();
let list: OpenedReminder[] = [];
let byMessage = new Map<Id, OpenedReminder>();
const listeners = new Set<() => void>();

export function subscribeReminders(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function readContent(value: unknown): ReminderContent | null {
  const c = value as Partial<ReminderContent> | null;
  if (!c || c.v !== 1 || (c.kind !== "message" && c.kind !== "event" && c.kind !== "link") || typeof c.chatId !== "string" || typeof c.messageId !== "string") return null;
  return {
    v: 1,
    kind: c.kind,
    chatId: c.chatId,
    messageId: c.messageId,
    before: typeof c.before === "number" ? c.before : undefined,
    auto: c.auto === true,
    title: String(c.title ?? ""),
    body: String(c.body ?? ""),
    url: String(c.url ?? ""),
  };
}

// Puts the person's reminders, as far as they are opened, where the screens read them.
export function publishReminders(reminders: Reminder[]): void {
  const next: OpenedReminder[] = [];
  for (const r of reminders) {
    const content = openedContent.get(r.cipher);
    if (content) next.push({ id: r.id, at: r.at, content });
  }
  list = next;
  // The newest reminder of a message stands for it.
  byMessage = new Map(next.map((r) => [r.content.messageId, r] as const));
  for (const fn of listeners) fn();
}

export function openedReminders(): OpenedReminder[] {
  return list;
}

export function reminderOf(messageId: Id): OpenedReminder | undefined {
  return byMessage.get(messageId);
}
