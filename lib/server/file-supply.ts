import { createHash } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { blobKey, deleteBlob, putBlob } from "./blobs";
import { sealedPartBytes } from "../e2e/chunks";
import { emit } from "./bus";
import { failure, type Failure } from "../i18n/errors";

// Files that leave the server once nobody has opened them for a while, and come back from a device that still has them.
//
// A message's photo, video, voice note or document is read from the server mostly in its first days: once by each person it
// went to, and after that from their own devices (lib/media-cache.ts keeps every file a device has opened, sealed as the
// server stores it). Keeping every file for good costs more every month, for ever (HANDOFF.md, section 3). WhatsApp deletes
// them after about a month, and a phone that didn't keep one shows "this media is no longer available". Here nothing is
// lost that a device still has:
//
// - A message's file that nobody has opened for PARLEY_MEDIA_KEEP_DAYS (30 by default, as WhatsApp; "off" or 0 keeps every file) loses
//   its bytes on the server (expireFiles). Its rows stay: its size, its parts, and the SHA-256 of each part as it was first
//   sent (lib/server/uploads.ts, storePart). Only files a message sent are touched (purpose = 'message', set when the upload
//   starts); profile photos, group photos, statuses, channel posts and the rest are never.
// - A browser that asks for it is told it is gone (202 and X-Parley-Gone, app/media/[id]/route.ts) rather than refused, so a
//   device that has it keeps opening its own copy (public/sw-core.js). It asks the chat for it (askForFile): every member's
//   open devices hear which file, and so do the asker's own other devices.
// - Any of them that has every part sends the parts back (storeBack, app/media/[id]/back/[n]). Each part is checked against
//   the hash it had, so nothing but the very bytes first sent can be put back. Once all are in, the file is whole on the
//   server again, counts as just read, and everyone waiting hears it is back; their pages open it.
// - Someone with the file who isn't online then hears of it when Parley next opens (wantedFor), for 30 days.
//
// - A device that makes room (lib/media-room.ts) lets a file go only once the server has it for good (holdFiles): from then on it
//   never leaves the server. One whose bytes have gone already is sent back first, by that device.
//
// The server never sees what a file holds: it keeps sealed bytes, and checks sealed bytes.

const DAY = 24 * 60 * 60_000;
const BATCH = 100;
const WANT_KEEP = 30 * DAY;

export function fileKeepMs(value = process.env.PARLEY_MEDIA_KEEP_DAYS): number {
  const v = value?.trim().toLowerCase();
  if (v === "off" || v === "0") return 0;
  const days = v ? Number(v) : NaN;
  return (Number.isFinite(days) && days > 0 ? days : 30) * DAY;
}

export function partHash(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

// Takes the bytes of message files nobody has opened for the keep time off the server, a batch at a time, for at most
// `budgetMs`. Each is marked gone before its bytes go, so a read in between is told it is gone rather than half served.
// A file with a part whose hash wasn't kept (sent before hashes were) stays. Returns how many went.
export async function expireFiles(now = Date.now(), budgetMs = 10_000, keepMs = fileKeepMs()): Promise<number> {
  if (!keepMs) return 0;
  const started = Date.now();
  let gone = 0;
  for (;;) {
    const claimed = await tx(
      () =>
        all<{ id: string; parts: number }>(
          `UPDATE media m SET gone_at = ? FROM (
             SELECT x.id, c.parts FROM media x JOIN media_chunks c ON c.media_id = x.id
             WHERE x.purpose = 'message' AND x.gone_at IS NULL AND x.held_at IS NULL AND c.complete = 1
               AND GREATEST(x.created_at, COALESCE(x.read_at, 0)) < ?
               AND NOT EXISTS (SELECT 1 FROM media_parts p WHERE p.media_id = x.id AND p.sha256 IS NULL)
             ORDER BY GREATEST(x.created_at, COALESCE(x.read_at, 0)) LIMIT ? FOR UPDATE OF x SKIP LOCKED
           ) due
           WHERE m.id = due.id
           RETURNING m.id, due.parts`,
          [now, now - keepMs, BATCH],
        ),
      { readCommitted: true },
    );
    for (const f of claimed) {
      for (let i = 0; i < Number(f.parts); i++) await deleteBlob(blobKey(f.id, i)).catch((err) => console.error("file expiry", f.id, err));
      await run("DELETE FROM media_back WHERE media_id = ?", [f.id]);
      gone += 1;
    }
    if (claimed.length < BATCH || Date.now() - started > budgetMs) return gone;
  }
}

// Whether a file's bytes have gone from the server (and so must come back from a device).
export async function fileGone(id: string): Promise<boolean> {
  return !!(await one("SELECT 1 FROM media WHERE id = ? AND gone_at IS NOT NULL", [id]));
}

async function membersOf(chatId: string): Promise<string[]> {
  return (await all<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ?", [chatId])).map((r) => r.user_id);
}

// Someone in `chatId` wants a file whose bytes have gone: everyone in the chat, the asker's other devices too, hears which.
// "back" when it is whole on the server already (another device sent it back a moment ago).
export async function askForFile(userId: string, id: string, chatId: string): Promise<{ ok: true; back: boolean } | Failure> {
  if (typeof id !== "string" || typeof chatId !== "string" || id.length > 100 || chatId.length > 100) return failure("media.fileGone");
  if (!(await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, userId]))) return failure("chats.notMember");
  const file = await one<{ gone_at: number | null }>("SELECT gone_at FROM media WHERE id = ?", [id]);
  if (!file) return failure("media.fileGone");
  if (file.gone_at === null) return { ok: true, back: true };
  await run(
    "INSERT INTO media_wanted (media_id, user_id, chat_id, at) VALUES (?, ?, ?, ?) ON CONFLICT (media_id, user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id, at = EXCLUDED.at",
    [id, userId, chatId, Date.now()],
  );
  for (const member of await membersOf(chatId)) emit(member, { type: "file", id, chatId, back: false });
  return { ok: true, back: false };
}

// The files people are waiting for in this person's chats (theirs among them), so a device that has one sends it back when
// Parley opens. The newest first, at most 100.
export async function wantedFor(userId: string): Promise<{ id: string; chatId: string }[]> {
  const rows = await all<{ media_id: string; chat_id: string }>(
    `SELECT DISTINCT ON (w.media_id) w.media_id, w.chat_id FROM media_wanted w
       JOIN chat_members cm ON cm.chat_id = w.chat_id AND cm.user_id = ?
       JOIN media m ON m.id = w.media_id AND m.gone_at IS NOT NULL
     WHERE w.at > ? ORDER BY w.media_id, w.at DESC LIMIT 100`,
    [userId, Date.now() - WANT_KEEP],
  );
  return rows.map((r) => ({ id: r.media_id, chatId: r.chat_id }));
}

// How long part `idx` of a gone file is, for the route to read exactly that much; "whole" when the file is back already, null
// when there is no such part or file.
export async function backBytes(id: string, idx: number): Promise<number | "whole" | null> {
  const file = await one<{ gone_at: number | null; size: number; parts: number }>(
    "SELECT m.gone_at, c.size, c.parts FROM media m JOIN media_chunks c ON c.media_id = m.id WHERE m.id = ?",
    [id],
  );
  if (!file) return null;
  if (file.gone_at === null) return "whole";
  if (!Number.isSafeInteger(idx) || idx < 0 || idx >= Number(file.parts)) return null;
  return sealedPartBytes(Number(file.size), idx);
}

// One part of a gone file, sent back by a device that has it. Only someone in a chat that is waiting for it (or who sent it)
// may, and only the very bytes first sent: the part's length and its SHA-256 must match. When the last part is in, the file
// is whole again and everyone waiting hears so.
export async function storeBack(userId: string, id: string, idx: number, data: Uint8Array): Promise<{ ok: true; whole: boolean } | Failure> {
  const file = await one<{ owner_id: string; gone_at: number | null; size: number; parts: number }>(
    "SELECT m.owner_id, m.gone_at, c.size, c.parts FROM media m JOIN media_chunks c ON c.media_id = m.id WHERE m.id = ?",
    [id],
  );
  if (!file) return failure("media.fileGone");
  if (file.gone_at === null) return { ok: true, whole: true };
  const parts = Number(file.parts);
  if (!Number.isSafeInteger(idx) || idx < 0 || idx >= parts) return failure("media.fileType");
  const allowed =
    file.owner_id === userId ||
    !!(await one("SELECT 1 FROM media_wanted w JOIN chat_members cm ON cm.chat_id = w.chat_id AND cm.user_id = ? WHERE w.media_id = ? LIMIT 1", [userId, id]));
  if (!allowed) return failure("media.fileGone");
  if (data.byteLength !== sealedPartBytes(Number(file.size), idx)) return failure("media.partWrongSize");
  const want = await one<{ sha256: string | null }>("SELECT sha256 FROM media_parts WHERE media_id = ? AND idx = ?", [id, idx]);
  if (!want?.sha256 || want.sha256 !== partHash(data)) return failure("media.fileGone");
  await putBlob(blobKey(id, idx), data);
  const done = await tx(
    async () => {
      await run("INSERT INTO media_back (media_id, idx) VALUES (?, ?) ON CONFLICT DO NOTHING", [id, idx]);
      const have = Number((await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM media_back WHERE media_id = ?", [id]))?.n ?? 0);
      if (have < parts) return null;
      const opened = await one("UPDATE media SET gone_at = NULL, read_at = ?, cold = false WHERE id = ? AND gone_at IS NOT NULL RETURNING id", [Date.now(), id]);
      await run("DELETE FROM media_back WHERE media_id = ?", [id]);
      if (!opened) return null;
      return await all<{ user_id: string; chat_id: string }>("DELETE FROM media_wanted WHERE media_id = ? RETURNING user_id, chat_id", [id]);
    },
    { readCommitted: true },
  );
  if (!done) return { ok: true, whole: false };
  const told = new Set<string>();
  for (const w of done) {
    for (const member of await membersOf(w.chat_id)) {
      if (told.has(member)) continue;
      told.add(member);
      emit(member, { type: "file", id, chatId: w.chat_id, back: true });
    }
  }
  return { ok: true, whole: true };
}

// A device is about to let these files go to make room. Those whole on the server are kept there for good from now on, and are
// named back: only they may go. Those whose bytes have left it are named as gone, and noted as wanted in their chat so this
// device may send them back (storeBack); nobody else is asked to.
export async function holdFiles(userId: string, items: { id: string; chatId: string }[]): Promise<{ held: string[]; gone: string[] }> {
  const list = items.filter((x) => typeof x?.id === "string" && x.id.length <= 100).slice(0, 200);
  if (!list.length) return { held: [], gone: [] };
  const now = Date.now();
  const ids = list.map((x) => x.id);
  const held = await all<{ id: string }>(
    `UPDATE media m SET held_at = COALESCE(m.held_at, ?) WHERE m.id = ANY(?::text[]) AND m.gone_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM media_chunks c WHERE c.media_id = m.id AND c.complete = 0) RETURNING m.id`,
    [now, ids],
  );
  const gone = new Set((await all<{ id: string }>("SELECT id FROM media WHERE id = ANY(?::text[]) AND gone_at IS NOT NULL", [ids])).map((r) => r.id));
  if (gone.size) {
    const mine = new Set((await all<{ chat_id: string }>("SELECT chat_id FROM chat_members WHERE user_id = ? AND chat_id = ANY(?::text[])", [userId, list.map((x) => String(x.chatId ?? ""))])).map((r) => r.chat_id));
    for (const x of list) if (gone.has(x.id) && mine.has(x.chatId)) await run("INSERT INTO media_wanted (media_id, user_id, chat_id, at) VALUES (?, ?, ?, ?) ON CONFLICT (media_id, user_id) DO NOTHING", [x.id, userId, x.chatId, now]);
  }
  return { held: held.map((r) => r.id), gone: [...gone] };
}

// Requests nobody could answer in 30 days are let go: the file stays gone until someone asks again.
export async function sweepWanted(now = Date.now()): Promise<void> {
  await run("DELETE FROM media_wanted WHERE at < ?", [now - WANT_KEEP]);
}
