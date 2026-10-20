// Reads a Telegram Desktop export: result.json, from "Export chat history" with JSON chosen. Telegram's full-account export
// (several chats at once) and a single chat's export are both read. Telegram writes each message with its time, its
// sender's name and its text, which is either a string or a list of plain pieces and links. Photos, videos, voice notes
// and files are named by their path inside the export's folder ("photos/photo_1.jpg"). The owner of the account is not
// marked in the file, so the person picks which name is them, as with WhatsApp.

import type { ImportedMessage, ParsedChat } from "./whatsapp";

// The same rule as senderList in whatsapp.ts, kept here so this file has no run-time import (the unit checks read it directly).
function senderList(messages: ImportedMessage[]): string[] {
  const count = new Map<string, number>();
  for (const m of messages) if (m.from && m.kind !== "system") count.set(m.from, (count.get(m.from) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

type TgText = string | (string | { type?: string; text?: string })[];
type TgMessage = {
  type?: string;
  date?: string;
  from?: string;
  actor?: string;
  action?: string;
  text?: TgText;
  photo?: string;
  file?: string;
  media_type?: string;
  sticker_emoji?: string;
};
type TgChat = { name?: string; messages?: TgMessage[] };

function textOf(text: TgText | undefined): string {
  if (typeof text === "string") return text;
  if (!Array.isArray(text)) return "";
  return text.map((piece) => (typeof piece === "string" ? piece : piece.text ?? "")).join("");
}

function chatOf(chat: TgChat, fallback: string): ParsedChat {
  const messages: ImportedMessage[] = [];
  for (const m of chat.messages ?? []) {
    const at = m.date ? new Date(m.date).getTime() : NaN;
    if (Number.isNaN(at)) continue;
    if (m.type === "service") {
      const who = m.actor ?? m.from ?? "";
      messages.push({ at, from: "", kind: "system", text: [who, m.action].filter(Boolean).join(" ") });
      continue;
    }
    const from = (m.from ?? "").trim();
    const file = m.photo ?? m.file;
    const text = textOf(m.text);
    if (file && file !== "(File not included. Change data exporting settings to download.)") {
      messages.push({ at, from, kind: "media", text, media: file });
    } else if (m.media_type === "sticker") {
      messages.push({ at, from, kind: "text", text: m.sticker_emoji ?? "🙂" });
    } else if (file || m.photo || m.file) {
      messages.push({ at, from, kind: "text", text: text || "(media not included in the export)" });
    } else {
      messages.push({ at, from, kind: "text", text });
    }
  }
  return { title: chat.name?.trim() || fallback, messages, senders: senderList(messages) };
}

// Every chat in the file. A single chat's export has one list of messages; a full export has a list of chats.
export function parseTelegram(json: unknown, fallbackTitle = "Telegram chat"): ParsedChat[] {
  const root = json as { name?: string; messages?: TgMessage[]; chats?: { list?: TgChat[] } };
  if (root?.chats?.list) return root.chats.list.map((c) => chatOf(c, "Telegram chat")).filter((c) => c.messages.length > 0);
  if (Array.isArray(root?.messages)) return [chatOf(root as TgChat, fallbackTitle)];
  throw new Error("not a Telegram export");
}
