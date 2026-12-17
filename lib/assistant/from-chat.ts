// A chat's messages as the recap reads them (lib/assistant/recap.ts): one line a message, with its words. A photo with a
// caption reads as its caption, a voice note as its transcript where there is one, a poll as its question, and everything
// else as the stand-in the chat list uses ("Photo", "Location"). Calls, notices, deleted and view-once messages are left out.

import { plainMarks } from "@/lib/format-text";
import { messagePreview } from "@/lib/preview";
import type { Lang } from "@/lib/i18n";
import type { Id, Message, State } from "@/lib/types";
import type { ChatLine } from "./recap";

function wordsOf(m: Message, lang: Lang, localWords?: (m: Message) => string | undefined): string {
  const stand = messagePreview(m, lang);
  switch (m.kind) {
    case "text":
      return plainMarks(m.body).trim();
    case "image":
    case "album":
    case "video": {
      const caption = (m.edited && m.body) || m.meta.caption || (m.kind === "image" ? m.body : "");
      return caption ? `${stand}: ${plainMarks(caption).trim()}` : stand;
    }
    case "voice": {
      const heard = m.meta.transcript || localWords?.(m);
      return heard ? `${stand}: ${heard.trim()}` : stand;
    }
    case "document":
      return m.meta.name ? `${stand}: ${m.meta.name}` : stand;
    case "poll":
      return m.meta.question ? `${stand}: ${m.meta.question}` : stand;
    default:
      return stand;
  }
}

export function chatLines(messages: Message[], state: Pick<State, "me" | "users">, lang: Lang, localWords?: (m: Message) => string | undefined): ChatLine[] {
  const lines: ChatLine[] = [];
  for (const m of messages) {
    if (m.deleted || m.kind === "system" || m.kind === "pin" || m.meta.callLog || m.meta.keyNotice || m.meta.viewOnce) continue;
    const text = wordsOf(m, lang, localWords);
    if (!text) continue;
    const mine = m.senderId === state.me.id;
    lines.push({ id: m.id, who: mine ? state.me.name : (state.users[m.senderId]?.name ?? "?"), mine, text, at: m.createdAt });
  }
  return lines;
}

// What a recap covers: the unread messages when there are a few, with a little of what came before them for context; or the
// newest messages when everything has been read.
export type Scope = { kind: "unread"; count: number } | { kind: "recent"; count: number };

export const RECENT = 80;
const CONTEXT_BEFORE = 6;

export function scopeLines(lines: ChatLine[], unreadFrom: Id | null): { lines: ChatLine[]; scope: Scope } {
  const at = unreadFrom ? lines.findIndex((l) => l.id === unreadFrom) : -1;
  if (at >= 0 && lines.length - at >= 3) {
    return { lines: lines.slice(Math.max(0, at - CONTEXT_BEFORE)), scope: { kind: "unread", count: lines.slice(at).filter((l) => !l.mine).length } };
  }
  const recent = lines.slice(-RECENT);
  return { lines: recent, scope: { kind: "recent", count: recent.length } };
}
