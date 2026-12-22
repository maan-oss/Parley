"use client";

import type { ReactNode } from "react";
import type { Chat, Message, State } from "@/lib/types";
import { cn } from "@/lib/cn";
import { localTranscript } from "./voice-words";
import { fold } from "@/lib/search-fold";

// Search shared by the chat list and the Ctrl+K palette: which chats and which messages match, and how a
// match is drawn. Messages people write are matched as typed; the query is matched without regard to case.

export interface MessageHit {
  chat: Chat;
  message: Message;
}

// Text messages (and captions) in these chats that contain the query, newest first. Everything is read from this device (the
// chats it keeps, lib/device-store.ts), so search works the same without a network. `waiting`: messages still on their way
// out that aren't in the chats yet (a photo whose file waits for the network), found too.
export function searchMessages(state: State, chats: Chat[], query: string, limit = 50, waiting: readonly Message[] = []): MessageHit[] {
  // Without regard to case, Unicode form or Latin accents (lib/search-fold.ts).
  const q = fold(query.trim());
  if (!q) return [];
  const hits: MessageHit[] = [];
  const seen = new Set<string>();
  const byId = new Map(chats.map((c) => [c.id, c]));
  const consider = (chat: Chat, message: Message) => {
    if (seen.has(message.id) || message.deleted || message.kind === "system" || message.kind === "pin") return;
    seen.add(message.id);
    const text = messageText(message);
    if (text && fold(text).includes(q)) hits.push({ chat, message });
  };
  for (const chat of chats) for (const message of state.messages[chat.id] ?? []) consider(chat, message);
  for (const message of waiting) {
    const chat = byId.get(message.chatId);
    if (chat) consider(chat, message);
  }
  return hits.sort((a, b) => b.message.createdAt - a.message.createdAt).slice(0, limit);
}

// The words a message can be found by: its text, a photo's or video's caption, a document's name, a voice message's transcript
// (the sender's, or one written down on this device), an event's name and place, or a poll's question and options.
export function messageText(m: Message): string {
  switch (m.kind) {
    case "text":
      return m.body;
    case "voice":
      // The sender's words, or those written down on this device (voice-words.ts).
      return m.meta.transcript ?? localTranscript(m.id) ?? "";
    case "document":
      return [m.meta.name, m.meta.caption].filter(Boolean).join(" · ");
    case "event":
      return [m.meta.title, m.meta.place].filter(Boolean).join(" · ");
    case "poll":
      return [(m.edited && m.body.trim()) || m.meta.question, ...(m.meta.options ?? []).map((o) => o.text)].filter(Boolean).join(" · ");
    case "product":
      return [m.meta.product?.name, m.meta.product?.description].filter(Boolean).join(" · ");
    default:
      return m.meta.caption ?? "";
  }
}

// A long message is cut so the match shows: the start is dropped, up to a word, with an ellipsis.
export function snippet(text: string, query: string, lead = 28): string {
  const q = query.trim().toLowerCase();
  const flat = text.replace(/\s+/g, " ");
  const at = q ? flat.toLowerCase().indexOf(q) : -1;
  if (at <= lead) return flat;
  const from = flat.lastIndexOf(" ", at - lead / 2);
  return `…${flat.slice(from > 0 ? from + 1 : at - lead / 2)}`;
}

// As Messages marks it: the match in the ink's own weight, with no box behind it. A single letter isn't marked: every "a"
// in a line in bold reads as noise, not as a match.
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return <>{text}</>;
  const lower = text.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  for (let at = lower.indexOf(q); at >= 0 && lower.length === text.length; at = lower.indexOf(q, from)) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <mark key={at} className="bg-transparent font-semibold text-foreground">
        {text.slice(at, at + q.length)}
      </mark>,
    );
    from = at + q.length;
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
}

// "Chats", "Messages": the small heading over each group of results.
export function ResultsHeading({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("px-5 pt-3 pb-1.5 text-[12.5px] font-semibold text-muted-foreground md:px-5", className)}>
      {children}
    </h2>
  );
}
