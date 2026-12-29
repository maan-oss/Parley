import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { checkEnvelope } from "./e2e";
import { chatAllowsEmpty, commitOp, sendRefusal, type Result } from "./engine";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import { clearMeta } from "../e2e/envelope";
import type { Op } from "../ops";
import { isWhenOnline, WHEN_ONLINE } from "../when-online";
import { isAttentive } from "./bus";
import { isRepeat, MAX_SERIES, SERIES_AHEAD, type Repeat } from "../repeat";

// Scheduled messages (text only). The browser seals the text when it is booked, so the server keeps only the sealed
// insert, never the words. At the set time the server sends it through commitOp, the same path a send takes, so every
// check a send makes runs again then: a chat that has changed since is refused and marked, not sent.

// The server allows a little under a minute so a booking isn't refused for travel time. The browser asks for a minute.
const MIN_LEAD_MS = 30_000;
const MAX_LEAD_MS = 365 * 24 * 3_600_000;
const MAX_PENDING = 50;

export interface Scheduled {
  id: string;
  chatId: string;
  messageId: string;
  sendAt: number;
  failed: ErrorCode | null;
  // A time of a repeating message (lib/repeat.ts): its series and rule.
  series?: string;
  repeat?: Repeat;
}

// A repeating message, as the device that keeps it sealed ahead reads it (components/parley/repeat-send.ts).
export interface Series {
  id: string;
  chatId: string;
  repeat: Repeat;
  anchorAt: number;
  // The latest time sealed so far, and its message (whose words the device that sealed it has).
  lastAt: number;
  lastMessageId: string;
  // How many times are sealed and waiting.
  pending: number;
}

interface Row {
  id: string;
  user_id: string;
  op: string;
  series?: string | null;
}

type InsertOp = Extract<Op, { type: "insert" }>;

// The checks a booking makes before it is kept: a text, sealed, to a chat that takes it now. The stored copy keeps no words
// and no clear details beyond what a send keeps.
async function checkedBooking(userId: string, op: Op): Promise<{ ok: true; stored: InsertOp } | Failure> {
  if (op.type !== "insert" || op.message.kind !== "text") return failure("schedule.textOnly");
  const m = op.message;
  if (typeof m.id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(m.id)) return failure("sync.failed");
  if (m.cipher === undefined) return failure("e2e.badEnvelope");
  const checked = await checkEnvelope(userId, m.cipher, undefined, await chatAllowsEmpty(m.chatId, userId));
  if (!checked.ok) return failure(checked.code);
  const refused = await sendRefusal(userId, m.chatId);
  if (refused) return failure(refused);
  return { ok: true, stored: { ...op, message: { ...m, body: "", meta: clearMeta(m.meta ?? {}) as InsertOp["message"]["meta"] } } };
}

// Books a sealed text to go at sendAt. Refused when the chat won't take it now, when the time is out of range, or
// when the person already has too many waiting.
export async function scheduleSend(userId: string, op: Op, sendAt: number): Promise<Result & { id?: string }> {
  const now = Date.now();
  // "Send when online" has no time to check: it waits for someone in the chat (see releaseWhenOnline).
  const online = isWhenOnline(sendAt);
  if (!online && (!Number.isFinite(sendAt) || sendAt < now + MIN_LEAD_MS || sendAt > now + MAX_LEAD_MS)) return failure("schedule.badTime");
  const checked = await checkedBooking(userId, op);
  if (!checked.ok) return checked;
  const m = checked.stored.message;
  // The duplicate check, the pending count and the insert are one write, so two bookings can't both pass the limit.
  const booked = await tx(async () => {
    // Booked twice (a retry after a dropped connection): the first booking stands. Another person's id is refused.
    const again = await one<{ id: string; user_id: string }>("SELECT id, user_id FROM scheduled_messages WHERE message_id = ?", [m.id]);
    if (again) return again.user_id === userId ? { ok: true as const, id: again.id, fresh: false } : failure("sync.failed");
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM scheduled_messages WHERE user_id = ? AND series IS NULL", [userId]);
    if ((count?.n ?? 0) >= MAX_PENDING) return failure("schedule.tooMany");
    const id = randomUUID();
    await run(
      "INSERT INTO scheduled_messages (id, user_id, chat_id, message_id, send_at, op, failed, created_at) VALUES (?, ?, ?, ?, ?, ?, NULL, ?)",
      [id, userId, m.chatId, m.id, sendAt, JSON.stringify(checked.stored), now],
    );
    return { ok: true as const, id, fresh: true };
  });
  // Someone else in the chat may already be online: then it goes at once, not when they next come online.
  if (booked.ok && booked.fresh && online) await releaseIfSomeoneOnline(booked.id, m.chatId, userId);
  return booked.ok ? { ok: true, id: booked.id } : booked;
}

// Repeating messages (lib/repeat.ts). A series's times can be no closer than this, and no further ahead than this.
const MIN_GAP_MS = 12 * 3_600_000;
const MAX_SERIES_LEAD_MS = 4 * 365 * 24 * 3_600_000;

// Checks the times sealed for a series: each its own sealed text to the same chat, in order, far enough apart, the first
// after `after`, and no more than the rule keeps ahead (`room`).
async function checkedTimes(userId: string, items: unknown, chatId: string | null, after: number, room: number): Promise<{ ok: true; rows: { stored: InsertOp; sendAt: number }[] } | Failure> {
  if (!Array.isArray(items) || items.length === 0 || items.length > room) return failure("schedule.badTime");
  const now = Date.now();
  const rows: { stored: InsertOp; sendAt: number }[] = [];
  let prev = after;
  for (const item of items as { op?: Op; sendAt?: unknown }[]) {
    const sendAt = Number(item?.sendAt);
    if (!Number.isFinite(sendAt) || sendAt < now + MIN_LEAD_MS || sendAt > now + MAX_SERIES_LEAD_MS) return failure("schedule.badTime");
    if (prev > 0 && sendAt < prev + MIN_GAP_MS) return failure("schedule.badTime");
    if (!item?.op) return failure("sync.failed");
    const checked = await checkedBooking(userId, item.op);
    if (!checked.ok) return checked;
    const target = checked.stored.message.chatId;
    if ((chatId ?? rows[0]?.stored.message.chatId ?? target) !== target) return failure("sync.failed");
    rows.push({ stored: checked.stored, sendAt });
    prev = sendAt;
  }
  return { ok: true, rows };
}

async function insertTimes(userId: string, series: string, rows: { stored: InsertOp; sendAt: number }[], now: number): Promise<Failure | null> {
  for (const r of rows) {
    // A time booked twice (a retry after a dropped connection) is kept once.
    const again = await one<{ user_id: string }>("SELECT user_id FROM scheduled_messages WHERE message_id = ?", [r.stored.message.id]);
    if (again) {
      if (again.user_id !== userId) return failure("sync.failed");
      continue;
    }
    await run(
      "INSERT INTO scheduled_messages (id, user_id, chat_id, message_id, send_at, op, failed, created_at, series) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)",
      [randomUUID(), userId, r.stored.message.chatId, r.stored.message.id, r.sendAt, JSON.stringify(r.stored), now, series],
    );
  }
  return null;
}

// Books a repeating message: its rule, its first time (`anchor`, the time it repeats from) and its first few times, each
// sealed on its own by the browser. Returns the series's id.
export async function scheduleSeries(userId: string, items: unknown, repeat: unknown, anchor: unknown): Promise<{ ok: true; series: string } | Failure> {
  if (!isRepeat(repeat)) return failure("schedule.badTime");
  const checked = await checkedTimes(userId, items, null, 0, SERIES_AHEAD[repeat]);
  if (!checked.ok) return checked;
  const first = checked.rows[0];
  if (Number(anchor) !== first.sendAt) return failure("schedule.badTime");
  const last = checked.rows[checked.rows.length - 1];
  const now = Date.now();
  return tx(async () => {
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM scheduled_series WHERE user_id = ?", [userId]);
    if ((count?.n ?? 0) >= MAX_SERIES) return failure("schedule.tooManyRepeats", { count: MAX_SERIES });
    const series = randomUUID();
    await run(
      "INSERT INTO scheduled_series (id, user_id, chat_id, repeat, anchor_at, last_at, last_message_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [series, userId, first.stored.message.chatId, repeat, first.sendAt, last.sendAt, last.stored.message.id, now],
    );
    const refused = await insertTimes(userId, series, checked.rows, now);
    if (refused) throw Object.assign(new Error("refused"), { refused });
    return { ok: true as const, series };
  }).catch((err: { refused?: Failure }) => {
    if (err?.refused) return err.refused;
    throw err;
  });
}

// Seals more times of a series ahead (the device that keeps it, when Parley opens): each after the latest one sealed so far.
export async function extendSeries(userId: string, seriesId: string, items: unknown): Promise<Result> {
  const row = await one<{ chat_id: string; repeat: string; last_at: number }>("SELECT chat_id, repeat, last_at FROM scheduled_series WHERE id = ? AND user_id = ?", [seriesId, userId]);
  if (!row || !isRepeat(row.repeat)) return failure("schedule.gone");
  const waiting = await one<{ n: number }>("SELECT COUNT(*) AS n FROM scheduled_messages WHERE series = ? AND failed IS NULL", [seriesId]);
  const room = SERIES_AHEAD[row.repeat] - Number(waiting?.n ?? 0);
  if (room <= 0) return { ok: true };
  const checked = await checkedTimes(userId, items, row.chat_id, Number(row.last_at), room);
  if (!checked.ok) return checked;
  const last = checked.rows[checked.rows.length - 1];
  const now = Date.now();
  return tx(async () => {
    // Stopped meanwhile, or extended by another device first: nothing is added.
    const moved = await run("UPDATE scheduled_series SET last_at = ?, last_message_id = ? WHERE id = ? AND user_id = ? AND last_at = ?", [last.sendAt, last.stored.message.id, seriesId, userId, row.last_at]);
    if (Number(moved.changes) === 0) return failure("schedule.gone");
    const refused = await insertTimes(userId, seriesId, checked.rows, now);
    if (refused) throw Object.assign(new Error("refused"), { refused });
    return { ok: true as const };
  }).catch((err: { refused?: Failure }) => {
    if (err?.refused) return err.refused;
    throw err;
  });
}

// This person's repeating messages, with how many times of each are waiting.
export async function seriesOf(userId: string): Promise<Series[]> {
  const rows = await all<{ id: string; chat_id: string; repeat: string; anchor_at: number; last_at: number; last_message_id: string; pending: number }>(
    `SELECT s.id, s.chat_id, s.repeat, s.anchor_at, s.last_at, s.last_message_id,
            (SELECT COUNT(*) FROM scheduled_messages m WHERE m.series = s.id AND m.failed IS NULL) AS pending
       FROM scheduled_series s WHERE s.user_id = ? ORDER BY s.created_at LIMIT ?`,
    [userId, MAX_SERIES],
  );
  return rows.filter((r) => isRepeat(r.repeat)).map((r) => ({ id: r.id, chatId: r.chat_id, repeat: r.repeat as Repeat, anchorAt: Number(r.anchor_at), lastAt: Number(r.last_at), lastMessageId: r.last_message_id, pending: Number(r.pending) }));
}

// Stops a repeating message: its waiting times go with it.
export async function stopSeries(userId: string, seriesId: string): Promise<Result> {
  return tx(async () => {
    const gone = await run("DELETE FROM scheduled_series WHERE id = ? AND user_id = ?", [seriesId, userId]);
    if (Number(gone.changes) === 0) return failure("schedule.gone");
    await run("DELETE FROM scheduled_messages WHERE series = ? AND user_id = ? AND failed IS NULL", [seriesId, userId]);
    return { ok: true as const };
  });
}

// "Send when online": a booked message waits for someone else in its chat. Called when a person comes online (the events
// stream, app/api/events/route.ts): their waiting messages are due now, and the scheduler sends them within a few seconds.
// A message's own sender isn't released by their own coming online.
export async function releaseWhenOnline(userId: string): Promise<void> {
  await run(
    "UPDATE scheduled_messages SET send_at = ? WHERE send_at = ? AND failed IS NULL AND user_id <> ? AND chat_id IN (SELECT chat_id FROM chat_members WHERE user_id = ?)",
    [Date.now(), WHEN_ONLINE, userId, userId],
  );
}

async function releaseIfSomeoneOnline(id: string, chatId: string, senderId: string): Promise<void> {
  const others = await all<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ? AND user_id <> ?", [chatId, senderId]);
  for (const other of others) {
    if (!(await isAttentive(other.user_id))) continue;
    await run("UPDATE scheduled_messages SET send_at = ? WHERE id = ? AND send_at = ?", [Date.now(), id, WHEN_ONLINE]);
    return;
  }
}

// This person's waiting and failed messages in one chat, soonest first. Plain objects, for the browser.
export async function scheduledFor(userId: string, chatId: string): Promise<Scheduled[]> {
  const rows = await all<{ id: string; chatId: string; messageId: string; sendAt: number; failed: string | null; series: string | null; repeat: string | null }>(
    `SELECT m.id, m.chat_id AS "chatId", m.message_id AS "messageId", m.send_at AS "sendAt", m.failed, m.series, s.repeat
       FROM scheduled_messages m LEFT JOIN scheduled_series s ON s.id = m.series
      WHERE m.user_id = ? AND m.chat_id = ? ORDER BY m.send_at LIMIT ?`,
    [userId, chatId, MAX_PENDING + MAX_SERIES * SERIES_AHEAD.daily],
  );
  return rows.map((r) => ({
    id: r.id,
    chatId: r.chatId,
    messageId: r.messageId,
    sendAt: Number(r.sendAt),
    failed: (r.failed as ErrorCode | null) ?? null,
    ...(r.series && isRepeat(r.repeat) ? { series: r.series, repeat: r.repeat } : {}),
  }));
}

// Removes a waiting or failed message before it goes.
export async function cancelScheduled(userId: string, id: string): Promise<Result> {
  const out = await run("DELETE FROM scheduled_messages WHERE id = ? AND user_id = ?", [id, userId]);
  return Number(out.changes) > 0 ? { ok: true } : failure("schedule.gone");
}

// Sends one waiting or failed message now, instead of at its time.
export async function sendScheduledNow(userId: string, id: string): Promise<Result> {
  // Claimed first, so the same message can't go from two machines (or from the timer and this button at once).
  const now = Date.now();
  const row = await one<Row>(
    "UPDATE scheduled_messages SET claimed_until = ? WHERE id = ? AND user_id = ? AND (claimed_until IS NULL OR claimed_until < ?) RETURNING id, user_id, op, series",
    [now + CLAIM_MS, id, userId, now],
  );
  if (!row) return failure("schedule.gone");
  return deliver(row);
}

// Sends one stored message. Gone on success. On a refusal it stays, marked with the reason, for the person to see:
// the scheduler doesn't retry it, so a message that can't go doesn't keep trying.
async function deliver(row: Row): Promise<Result> {
  let out: Result;
  try {
    const op = JSON.parse(row.op) as InsertOp;
    out = await commitOp(row.user_id, { ...op, message: { ...op.message, createdAt: Date.now() } }, "");
  } catch (err) {
    // A stored copy that can't be read is marked, not retried every few seconds.
    console.error("scheduled message", err);
    out = failure("sync.failed");
  }
  if (out.ok) await run("DELETE FROM scheduled_messages WHERE id = ?", [row.id]);
  else {
    await run("UPDATE scheduled_messages SET failed = ?, claimed_until = NULL WHERE id = ?", [out.code ?? "sync.failed", row.id]);
    // A repeating message that can't go stops: the chat won't take its next times either. The time that failed stays, marked.
    if (row.series) {
      await run("DELETE FROM scheduled_messages WHERE series = ? AND failed IS NULL", [row.series]);
      await run("DELETE FROM scheduled_series WHERE id = ?", [row.series]);
    }
  }
  return out;
}

// A message that couldn't go is kept a week for the person to see, then dropped.
const FAILED_KEEP_MS = 7 * 24 * 3_600_000;

// How long a machine holds the messages it is sending. If it stops before finishing, another machine sends them after this.
const CLAIM_MS = 60_000;

// Sends every waiting message whose time has come, oldest first. Called by the scheduler every few seconds on every
// machine. Each run claims its messages in one statement (rows locked by another machine are skipped), so a message
// goes out once, from whichever machine claimed it.
export async function deliverDue(now = Date.now()): Promise<number> {
  await run("DELETE FROM scheduled_messages WHERE failed IS NOT NULL AND send_at < ?", [now - FAILED_KEEP_MS]);
  const due = await all<Row & { send_at: number }>(
    `UPDATE scheduled_messages SET claimed_until = ? WHERE id IN (
       SELECT id FROM scheduled_messages
       WHERE send_at <= ? AND failed IS NULL AND (claimed_until IS NULL OR claimed_until < ?)
       ORDER BY send_at LIMIT 100 FOR UPDATE SKIP LOCKED)
     RETURNING id, user_id, op, send_at, series`,
    [now + CLAIM_MS, now, now],
  );
  due.sort((a, b) => a.send_at - b.send_at);
  let sent = 0;
  for (const row of due) {
    try {
      if ((await deliver(row)).ok) sent += 1;
    } catch (err) {
      console.error("scheduled send", err);
    }
  }
  return sent;
}
