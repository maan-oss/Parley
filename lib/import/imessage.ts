// Reads an iMessage or SMS database: the Mac's chat.db (~/Library/Messages), or sms.db from an iPhone backup. Both are SQLite.
// sql.js (SQLite compiled to WebAssembly) reads it on this device; nothing is sent anywhere. Apple writes many message bodies
// only in "attributedBody", a typed-stream archive, so the text is read from there when the plain text column is empty.

import type { Database, SqlJsStatic } from "sql.js";
import type { ImportedMessage, ParsedChat } from "./whatsapp";

const APPLE_EPOCH_MS = Date.UTC(2001, 0, 1);

// Apple's time: seconds since 1 January 2001. macOS 10.13 and iOS 11 and later write nanoseconds, which is the only
// case with a value above 10^11 (seconds would not reach that until the year 5138).
export function appleTime(raw: number): number {
  if (!raw) return 0;
  const seconds = Math.abs(raw) > 1e11 ? raw / 1e9 : raw;
  return APPLE_EPOCH_MS + Math.round(seconds * 1000);
}

const NSSTRING = new TextEncoder().encode("NSString");

function indexOf(bytes: Uint8Array, pattern: Uint8Array): number {
  outer: for (let i = 0; i <= bytes.length - pattern.length; i++) {
    for (let j = 0; j < pattern.length; j++) if (bytes[i + j] !== pattern[j]) continue outer;
    return i;
  }
  return -1;
}

// The text in an attributedBody: after "NSString", a '+' (0x2B) marks a C string, then its length (one byte, or 0x81 with
// two bytes, or 0x82 with four, little-endian), then the UTF-8 bytes. Returns null when the blob has no such string.
export function attributedText(bytes: Uint8Array): string | null {
  const at = indexOf(bytes, NSSTRING);
  if (at < 0) return null;
  let i = at + NSSTRING.length;
  while (i < bytes.length && bytes[i] !== 0x2b) i++;
  i += 1;
  if (i >= bytes.length) return null;
  let len: number;
  let start: number;
  const b = bytes[i];
  if (b === 0x81) {
    len = (bytes[i + 1] ?? 0) | ((bytes[i + 2] ?? 0) << 8);
    start = i + 3;
  } else if (b === 0x82) {
    len = ((bytes[i + 1] ?? 0) | ((bytes[i + 2] ?? 0) << 8) | ((bytes[i + 3] ?? 0) << 16) | ((bytes[i + 4] ?? 0) << 24)) >>> 0;
    start = i + 5;
  } else {
    len = b;
    start = i + 1;
  }
  if (start + len > bytes.length) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(start, start + len));
  } catch {
    return null;
  }
}

// An attachment's place in the export: the path from "Attachments/" on, so it is found wherever the folder sits in a zip.
// Attachments are stored as "~/Library/Messages/Attachments/…" on a Mac, and in a backup under a path that doesn't carry
// that folder, so those come out as their file name and are reported missing.
export function attachmentPath(filename: string | null): string {
  if (!filename) return "";
  const i = filename.indexOf("Attachments/");
  if (i >= 0) return filename.slice(i);
  return filename.slice(filename.lastIndexOf("/") + 1);
}

export async function loadSqlJs(): Promise<SqlJsStatic> {
  const init = (await import("sql.js")).default;
  return init({ locateFile: (file: string) => `/sql/${file}` });
}

function rows(db: Database, sql: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const stmt = db.prepare(sql);
  try {
    while (stmt.step()) out.push(stmt.getAsObject() as Record<string, unknown>);
  } finally {
    stmt.free();
  }
  return out;
}

// Every conversation in the database. `me` is the name for messages the owner sent: the database doesn't carry it.
export async function readMessagesDb(bytes: Uint8Array, me: string, load: () => Promise<SqlJsStatic> = loadSqlJs): Promise<ParsedChat[]> {
  const SQL = await load();
  const db = new SQL.Database(bytes);
  try {
    const handles = new Map<number, string>();
    for (const r of rows(db, "SELECT ROWID AS id, id AS address FROM handle")) handles.set(Number(r.id), String(r.address ?? ""));

    const people = new Map<number, string[]>();
    for (const r of rows(db, "SELECT chj.chat_id AS chat, h.id AS address FROM chat_handle_join chj JOIN handle h ON h.ROWID = chj.handle_id")) {
      const list = people.get(Number(r.chat)) ?? [];
      list.push(String(r.address ?? ""));
      people.set(Number(r.chat), list);
    }

    const attachments = new Map<number, string[]>();
    for (const r of rows(db, "SELECT j.message_id AS message, a.filename AS filename FROM message_attachment_join j JOIN attachment a ON a.ROWID = j.attachment_id")) {
      const list = attachments.get(Number(r.message)) ?? [];
      list.push(attachmentPath(r.filename == null ? null : String(r.filename)));
      attachments.set(Number(r.message), list);
    }

    // Reactions (tapbacks) and group events are not messages people wrote, so they are left out.
    const messages = rows(
      db,
      `SELECT m.ROWID AS id, m.text AS text, m.attributedBody AS body, m.date AS date, m.is_from_me AS fromMe,
              m.handle_id AS handle, c.ROWID AS chat
         FROM message m
         JOIN chat_message_join j ON j.message_id = m.ROWID
         JOIN chat c ON c.ROWID = j.chat_id
        WHERE (m.associated_message_type IS NULL OR m.associated_message_type = 0)
          AND (m.item_type IS NULL OR m.item_type = 0)
        ORDER BY c.ROWID, m.date`,
    );

    const byChat = new Map<number, ImportedMessage[]>();
    for (const r of messages) {
      const id = Number(r.id);
      const chat = Number(r.chat);
      const at = appleTime(Number(r.date));
      const from = Number(r.fromMe) === 1 ? me : (handles.get(Number(r.handle)) ?? "");
      const body = typeof r.text === "string" && r.text.trim() ? r.text.trim() : r.body instanceof Uint8Array ? (attributedText(r.body)?.trim() ?? "") : "";
      const files = attachments.get(id) ?? [];
      const list = byChat.get(chat) ?? [];
      if (files.length > 0) {
        files.forEach((media, i) => list.push({ at, from, kind: "media", text: i === 0 ? body : "", media }));
      } else if (body) {
        list.push({ at, from, kind: "text", text: body });
      }
      byChat.set(chat, list);
    }

    const chats: ParsedChat[] = [];
    for (const c of rows(db, "SELECT ROWID AS id, display_name AS name, chat_identifier AS identifier FROM chat ORDER BY ROWID")) {
      const messagesOf = byChat.get(Number(c.id));
      if (!messagesOf || messagesOf.length === 0) continue;
      const named = typeof c.name === "string" ? c.name.trim() : "";
      const title = named || (people.get(Number(c.id)) ?? []).join(", ") || String(c.identifier ?? "");
      chats.push({ title, messages: messagesOf, senders: [] });
    }
    return chats;
  } finally {
    db.close();
  }
}
