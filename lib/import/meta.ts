// Reads a Meta export of direct messages: Messenger and Instagram. Each conversation is a folder whose message_1.json (and
// message_2.json, ... for long threads) holds its messages, newest first. Meta writes every text as UTF-8 bytes stored as
// Latin-1 characters, so "é" arrives as "Ã©"; metaText puts the characters back. The owner of the account isn't marked in a
// thread, so the owner is the name that is in the most conversations (metaOwner): it is in all of them.

import type { ImportedMessage, ParsedChat } from "./whatsapp";

export type MetaSource = "messenger" | "instagram";

type MetaFile = { uri?: string };
export type MetaMessage = {
  sender_name?: string;
  timestamp_ms?: number;
  content?: string;
  type?: string;
  is_unsent?: boolean;
  call_duration?: number;
  photos?: MetaFile[];
  videos?: MetaFile[];
  audio_files?: MetaFile[];
  files?: MetaFile[];
  gifs?: MetaFile[];
  sticker?: MetaFile;
  share?: { link?: string; share_text?: string };
};
export type MetaThread = {
  title?: string;
  participants?: { name?: string }[];
  messages?: MetaMessage[];
};

// The text as written, put back from Meta's Latin-1 form when every character is one byte of a UTF-8 sequence. Text that is
// already right (it has characters above 255, or its bytes aren't valid UTF-8) passes through unchanged.
export function metaText(s: string): string {
  if (!/[\u0080-ÿ]/.test(s) || /[^\u0000-ÿ]/.test(s)) return s;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(s, (c) => c.charCodeAt(0)));
  } catch {
    return s;
  }
}

function callText(seconds: number | undefined): string {
  if (!seconds) return "Missed call";
  return `Call · ${Math.max(1, Math.round(seconds / 60))} min`;
}

// One conversation's messages. Messages from a page are newest first; the pages are joined and sorted here.
export function parseMetaMessages(messages: MetaMessage[]): ImportedMessage[] {
  const out: ImportedMessage[] = [];
  for (const m of messages) {
    if (typeof m.timestamp_ms !== "number") continue;
    const at = m.timestamp_ms;
    if (m.is_unsent) {
      out.push({ at, from: "", kind: "system", text: "Unsent message" });
      continue;
    }
    if (m.type === "Call") {
      out.push({ at, from: "", kind: "system", text: callText(m.call_duration) });
      continue;
    }
    const from = metaText(m.sender_name ?? "");
    const caption = m.content ? metaText(m.content) : "";
    const files = [...(m.photos ?? []), ...(m.videos ?? []), ...(m.audio_files ?? []), ...(m.files ?? []), ...(m.gifs ?? []), ...(m.sticker ? [m.sticker] : [])].filter(
      (f) => typeof f.uri === "string" && f.uri.length > 0,
    );
    if (files.length === 0) {
      const text = caption || m.share?.link || m.share?.share_text || "";
      if (text) out.push({ at, from, kind: "text", text: metaText(text) });
      continue;
    }
    // A caption goes with the first file, so a photo album reads as one message with its text.
    files.forEach((f, i) => out.push({ at, from, kind: "media", text: i === 0 ? caption : "", media: f.uri }));
  }
  return out.sort((a, b) => a.at - b.at);
}

// A conversation from its thread files: the title and the messages of every page. The pages are read in the order given.
export function parseMetaThread(pages: MetaThread[], fallbackTitle: string): ParsedChat {
  const messages = parseMetaMessages(pages.flatMap((p) => p.messages ?? []));
  const title = metaText(pages.find((p) => p.title)?.title ?? "") || fallbackTitle;
  return { title, messages, senders: [] };
}

// The account's own name: the one found in the most conversations. Ties go to the first name seen.
export function metaOwner(threads: MetaThread[]): string {
  const count = new Map<string, number>();
  for (const t of threads) {
    const names = new Set((t.participants ?? []).map((p) => metaText(p.name ?? "")).filter(Boolean));
    for (const n of names) count.set(n, (count.get(n) ?? 0) + 1);
  }
  let best = "";
  let bestCount = 0;
  for (const [name, n] of count) {
    if (n > bestCount) {
      best = name;
      bestCount = n;
    }
  }
  return best;
}

// Groups thread files by their conversation folder: "messages/inbox/alice_123/message_1.json" and "…/message_2.json" are one thread.
export function threadFolder(name: string): string {
  const i = name.lastIndexOf("/");
  return i < 0 ? "" : name.slice(0, i);
}

// Which app the export came from, by its folder names. Instagram's export is in "your_instagram_activity"; Messenger's in
// "your_facebook_activity" or in a messages-only download.
export function metaSourceOf(names: string[]): MetaSource {
  return names.some((n) => /instagram/i.test(n)) ? "instagram" : "messenger";
}

// Whether a file in a Meta export is one of its conversation pages.
export const isMetaThreadFile = (name: string) => /(^|\/)messages\/(inbox|archived_threads|message_requests|filtered_threads)\/[^/]+\/message_\d+\.json$/i.test(name);

// Whether a parsed JSON value is one Meta conversation page (a single file opened on its own).
export function isMetaPage(value: unknown): value is MetaThread {
  return !!value && typeof value === "object" && Array.isArray((value as MetaThread).messages) && (value as MetaThread).messages!.some((m) => typeof m?.timestamp_ms === "number");
}
