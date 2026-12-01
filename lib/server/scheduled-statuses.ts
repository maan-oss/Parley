import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { envelopeFor } from "./e2e";
import { checkSealedStatus, dropMedia, postStatus } from "./statuses";
import { circleOf } from "./status-audience";
import { sendScheduledNow } from "./scheduled";
import { STATUS_MENTIONS_MAX, STATUS_NOTE_GAP_MS, STATUS_SCHEDULE_MAX_MS } from "../status";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import type { Status } from "../types";

// Status updates booked to be shared later. The browser seals the update when it is booked, exactly as it does one shared at
// once (lib/e2e/flow.ts sealStatus): its words, look and file keys are one ciphertext, and its key is in an envelope to the
// devices of the people its circle reaches at that moment. The server keeps that sealed copy and the envelope, never the words,
// and at the set time posts it through postStatus, the path a share takes, so every check a share makes runs again then. Who
// gets a copy is decided then too: someone the owner has taken out of the circle since gets nothing, and someone who has come
// into it gets their copy from the owner's browser (postStatus `late`, keyless).
//
// The update's files are uploaded when it is booked and wait here, for the owner alone (statusMediaAllowed). The notes to the
// people it mentions are ordinary scheduled messages (lib/server/scheduled.ts) booked by the same browser, listed in `notes`:
// they move with the update, go just after it, and are cancelled with it.

type Result = { ok: true } | Failure;

// The server allows a little under the minute the browser asks for, so a booking isn't refused for the time it took to arrive.
const MIN_LEAD_MS = 30_000;
const MAX_PENDING = 30;
// How long a machine holds the updates it is sharing. If it stops before finishing, another machine shares them after this.
const CLAIM_MS = 60_000;
// An update that couldn't go is kept a week for the person to see, then dropped with its files.
const FAILED_KEEP_MS = 7 * 24 * 3_600_000;

export interface ScheduledStatus {
  id: string;
  sendAt: number;
  // Why it couldn't go at its time, or null while it is waiting.
  failed: ErrorCode | null;
  // The update as the owner's own devices open it (lib/e2e/flow.ts openStatus): its kind, its sealed content and the owner's
  // own copy of its key, and its circle. Plain objects, for the browser.
  status: Status;
}

interface Row {
  id: string;
  user_id: string;
  status_id: string;
  send_at: number;
  audience: string;
  status: string;
  own_envelope: string;
  notes: string;
  media: string | null;
  poster: string | null;
  music: string | null;
  failed: string | null;
}

// The sealed update as it is kept: what postStatus needs at the time, and nothing it can read.
interface Kept {
  kind: Status["kind"];
  cipher: string;
  envelope: string;
  meta?: { src?: string; poster?: string; musicSrc?: string };
}

function keptOf(s: Status): Kept {
  const meta: Kept["meta"] = {};
  if (typeof s.meta?.src === "string") meta.src = s.meta.src;
  if (typeof s.meta?.poster === "string") meta.poster = s.meta.poster;
  if (typeof s.meta?.musicSrc === "string") meta.musicSrc = s.meta.musicSrc;
  return { kind: s.kind, cipher: s.cipher ?? "", envelope: s.envelope ?? "", ...(meta.src || meta.poster || meta.musicSrc ? { meta } : {}) };
}

function notesOf(row: Pick<Row, "notes">): string[] {
  try {
    const list: unknown = JSON.parse(row.notes);
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function timeProblem(sendAt: number, now: number): Failure | null {
  return !Number.isFinite(sendAt) || sendAt < now + MIN_LEAD_MS || sendAt > now + STATUS_SCHEDULE_MAX_MS ? failure("schedule.statusBadTime") : null;
}

// Books a sealed update to be shared at sendAt. Refused when the update isn't one that could be shared now, when the time is
// out of range, or when the person already has too many waiting. `notes`: the scheduled messages to the people it mentions,
// booked by the same browser just before; only the person's own are kept with it.
export async function scheduleStatus(actor: string, s: Status, sendAt: number, notes: unknown): Promise<Result & { id?: string }> {
  const now = Date.now();
  const late = timeProblem(sendAt, now);
  if (late) return late;
  const checked = await checkSealedStatus(actor, s);
  if (!checked.ok) return checked;
  // A booked update goes to the owner's contacts only (its audience is kept as one of those); group and channel updates are
  // posted as they are shared, not booked.
  if (checked.scope) return failure("status.cantShare");
  const wanted = Array.isArray(notes) ? notes.filter((n): n is string => typeof n === "string" && n.length <= 64).slice(0, STATUS_MENTIONS_MAX) : [];
  // The duplicate check, the pending count and the insert are one write, so two bookings can't both pass the limit.
  return tx(async () => {
    // Booked twice (a retry after a dropped connection): the first booking stands. Another person's id is refused.
    const again = await one<{ id: string; user_id: string }>("SELECT id, user_id FROM scheduled_statuses WHERE status_id = ?", [s.id]);
    if (again) return again.user_id === actor ? { ok: true as const, id: again.id } : failure("status.cantShare");
    if (await one("SELECT 1 FROM statuses WHERE id = ?", [s.id])) return failure("status.cantShare");
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM scheduled_statuses WHERE user_id = ?", [actor]);
    if (Number(count?.n ?? 0) >= MAX_PENDING) return failure("schedule.statusTooMany");
    const own = wanted.length ? (await all<{ id: string }>("SELECT id FROM scheduled_messages WHERE user_id = ? AND id = ANY(?::text[])", [actor, wanted])).map((r) => r.id) : [];
    const id = randomUUID();
    await run(
      "INSERT INTO scheduled_statuses (id, user_id, status_id, send_at, audience, status, own_envelope, notes, media, poster, music, failed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)",
      [id, actor, s.id, sendAt, circleOf(s.audience), JSON.stringify(keptOf(s)), envelopeFor(checked.sent.envelope, checked.sent.owners, actor), JSON.stringify(own), checked.media, checked.poster, checked.music, now],
    );
    return { ok: true as const, id };
  });
}

function toScheduled(row: Row): ScheduledStatus {
  let kind: Status["kind"] = "text";
  let cipher = "";
  try {
    const kept = JSON.parse(row.status) as Kept;
    kind = kept.kind;
    cipher = kept.cipher;
  } catch {
    // An unreadable copy shows as one this device can't open; it can still be cancelled.
  }
  const status: Status = { id: row.status_id, userId: row.user_id, kind, body: "", bg: "", createdAt: Number(row.send_at), viewed: true, cipher, envelope: row.own_envelope };
  if (circleOf(row.audience) === "close") status.audience = "close";
  return { id: row.id, sendAt: Number(row.send_at), failed: (row.failed as ErrorCode | null) ?? null, status };
}

// This person's waiting and failed updates, soonest first.
export async function scheduledStatusesOf(userId: string): Promise<ScheduledStatus[]> {
  const rows = await all<Row>("SELECT * FROM scheduled_statuses WHERE user_id = ? ORDER BY send_at LIMIT ?", [userId, MAX_PENDING]);
  return rows.map(toScheduled);
}

// Moves a waiting (or failed) update to another time, with the notes to the people it mentions. One that failed is tried again
// at the new time. One being shared at this moment can't be moved.
export async function rescheduleStatus(userId: string, id: string, sendAt: number): Promise<Result> {
  const now = Date.now();
  const late = timeProblem(sendAt, now);
  if (late) return late;
  if (typeof id !== "string") return failure("schedule.statusGone");
  return tx<Result>(async () => {
    const row = await one<Pick<Row, "notes">>(
      "UPDATE scheduled_statuses SET send_at = ?, failed = NULL WHERE id = ? AND user_id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING notes",
      [sendAt, id, userId, now],
    );
    if (!row) return failure("schedule.statusGone");
    const notes = notesOf(row);
    if (notes.length) await run("UPDATE scheduled_messages SET send_at = ?, failed = NULL WHERE user_id = ? AND id = ANY(?::text[])", [sendAt + STATUS_NOTE_GAP_MS, userId, notes]);
    return { ok: true };
  });
}

// Removes a waiting or failed update before it goes, with its notes and its files.
export async function cancelScheduledStatus(userId: string, id: string): Promise<Result> {
  if (typeof id !== "string") return failure("schedule.statusGone");
  const row = await tx(async () => {
    const gone = await one<Row>("DELETE FROM scheduled_statuses WHERE id = ? AND user_id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING *", [id, userId, Date.now()]);
    if (!gone) return null;
    const notes = notesOf(gone);
    if (notes.length) await run("DELETE FROM scheduled_messages WHERE user_id = ? AND id = ANY(?::text[])", [userId, notes]);
    return gone;
  });
  if (!row) return failure("schedule.statusGone");
  await dropMedia(row);
  return { ok: true };
}

// Shares one waiting or failed update now, instead of at its time, and its notes with it.
export async function shareScheduledNow(userId: string, id: string): Promise<Result> {
  if (typeof id !== "string") return failure("schedule.statusGone");
  // Claimed first, so the same update can't go from two machines (or from the timer and this button at once).
  const now = Date.now();
  const row = await one<Row>("UPDATE scheduled_statuses SET claimed_until = ? WHERE id = ? AND user_id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING *", [now + CLAIM_MS, id, userId, now]);
  if (!row) return failure("schedule.statusGone");
  const out = await deliver(row);
  if (out.ok) for (const note of notesOf(row)) await sendScheduledNow(userId, note).catch(() => undefined);
  return out;
}

// Shares one booked update. Gone on success. On a refusal it stays, marked with the reason, for the person to see, and its notes
// are taken back (they would point to an update that isn't there): the scheduler doesn't retry it, so an update that can't go
// doesn't keep trying.
async function deliver(row: Row): Promise<Result> {
  let out: Result;
  try {
    const kept = JSON.parse(row.status) as Kept;
    const s: Status = { id: row.status_id, userId: row.user_id, kind: kept.kind, body: "", bg: "", createdAt: Date.now(), viewed: true, cipher: kept.cipher, envelope: kept.envelope };
    if (kept.meta) s.meta = { ...kept.meta };
    if (circleOf(row.audience) === "close") s.audience = "close";
    out = await postStatus(row.user_id, s, "", true);
  } catch (err) {
    // A stored copy that can't be read is marked, not retried every few seconds.
    console.error("scheduled status", err);
    out = failure("sync.failed");
  }
  if (out.ok) {
    await run("DELETE FROM scheduled_statuses WHERE id = ?", [row.id]);
  } else {
    await run("UPDATE scheduled_statuses SET failed = ?, claimed_until = NULL WHERE id = ?", [out.code ?? "sync.failed", row.id]);
    const notes = notesOf(row);
    if (notes.length) await run("DELETE FROM scheduled_messages WHERE user_id = ? AND id = ANY(?::text[])", [row.user_id, notes]);
  }
  return out;
}

// Shares every booked update whose time has come, oldest first. Called by the scheduler every few seconds on every machine, just
// before the scheduled messages, so a note to someone an update mentions never arrives before the update. Each run claims its
// updates in one statement (rows locked by another machine are skipped), so an update goes out once.
export async function deliverDueStatuses(now = Date.now()): Promise<number> {
  const stale = await all<Row>("DELETE FROM scheduled_statuses WHERE failed IS NOT NULL AND send_at < ? RETURNING *", [now - FAILED_KEEP_MS]);
  for (const row of stale) await dropMedia(row);
  const due = await all<Row>(
    `UPDATE scheduled_statuses SET claimed_until = ? WHERE id IN (
       SELECT id FROM scheduled_statuses
       WHERE send_at <= ? AND failed IS NULL AND (claimed_until IS NULL OR claimed_until < ?)
       ORDER BY send_at LIMIT 50 FOR UPDATE SKIP LOCKED)
     RETURNING *`,
    [now + CLAIM_MS, now, now],
  );
  due.sort((a, b) => Number(a.send_at) - Number(b.send_at));
  let shared = 0;
  for (const row of due) {
    try {
      if ((await deliver(row)).ok) shared += 1;
    } catch (err) {
      console.error("scheduled status share", err);
    }
  }
  return shared;
}
