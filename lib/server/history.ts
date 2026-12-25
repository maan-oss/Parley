import { randomUUID } from "node:crypto";
import { afterCommit, all, one, run, tx } from "./pg";
import { emit, sessionOnline } from "./bus";
import { checkEnvelope } from "./e2e";
import { MAX_HISTORY_CHARS } from "../e2e/envelope";
import type { HistoryEvent } from "../protocol";
import { failure, type Failure } from "../i18n/errors";
import { t } from "../i18n";
import { accountLanguage } from "./language";
import { pushToUser } from "./push";

// Earlier messages for a new device (the browser side is lib/e2e/history.ts). A browser that has just registered its
// keys asks the account's other devices for the messages from before it, and nothing is shared until one of them
// approves. The approving device seals batches of the messages it can read to the new device alone, and the server only
// relays them. The new device fetches each batch, stores what it reads, and then deletes the batch from here.

// How long a request stays open for another device to answer. Long enough to go and find the other device and open the
// app on it; a quarter of an hour was often over before that. Nothing is shared until someone approves it there.
const HISTORY_MS = 2 * 3_600_000;
// A request and its batches are forgotten a day after it was made, fetched or not.
const KEEP_MS = 24 * 3_600_000;
const MAX_SEQ = 100_000;
const FETCH_LIMIT = 4;

interface RequestRow {
  id: string;
  user_id: string;
  device_id: string;
  label: string;
  created_at: number;
  expires_at: number;
  state: string;
  approver_device: string | null;
}

// The device a signed-in session registered, or null when it has none.
async function deviceOf(userId: string, sessionId: string): Promise<string | null> {
  const row = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  return row?.id ?? null;
}

function tell(userId: string, event: HistoryEvent) {
  emit(userId, { type: "history", event });
}

// Ends the open requests whose time is up, and forgets the very old ones (their batches go with them).
async function expireDue(now: number): Promise<void> {
  const due = await all<{ id: string; user_id: string }>("SELECT id, user_id FROM history_requests WHERE state = 'open' AND expires_at <= ?", [now]);
  for (const r of due) {
    const res = await run("UPDATE history_requests SET state = 'expired' WHERE id = ? AND state = 'open'", [r.id]);
    if (Number(res.changes) > 0) tell(r.user_id, { kind: "closed", id: r.id, reason: "expired" });
  }
  await run("DELETE FROM history_requests WHERE created_at < ?", [now - KEEP_MS]);
}

// Whether this device has another of the account's devices to bring its earlier messages from, and that device's name (the
// one used most recently; "" for a browser that couldn't be named). Asked before the offer to bring them is shown, so a
// person whose only device this is isn't offered something nothing can answer.
export async function earlierSourceOf(userId: string, sessionId: string): Promise<{ ok: true; other: boolean; from: string } | Failure> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return failure("e2e.notRegistered");
  const other = await one<{ device: string }>(
    "SELECT s.device FROM e2e_devices d JOIN sessions s ON s.id = d.session_id WHERE d.user_id = ? AND d.id <> ? ORDER BY s.last_seen DESC LIMIT 1",
    [userId, device],
  );
  // An account with no messages yet (one just made) has nothing earlier to bring over: no offer, so no "Bringing over your
  // earlier messages" on a brand-new account.
  if (other && !(await hasMessages(userId))) return { ok: true, other: false, from: "" };
  return { ok: true, other: !!other, from: other && !other.device.startsWith("Browser on") ? other.device : "" };
}

async function hasMessages(userId: string): Promise<boolean> {
  return !!(await one<{ x: number }>("SELECT 1 AS x FROM messages WHERE user_id = ? LIMIT 1", [userId]));
}

// Asks the account's other devices to share their earlier messages with this one. Does nothing when the account has no
// other device with keys.
// With `again` (the person on the new device tapped Ask again), a request still open is put away and a new one made, so a
// device where it was turned down, or closed without a look, asks once more. One made in the last moments is left as it is.
const AGAIN_AFTER_MS = 5_000;
// What the new device is told: whether the other devices were asked, the request's id, and the name of the other device
// used most recently ("Parley on Android"), which the new device names in its note (history-share.tsx, EarlierNotice).
export type EarlierAsked = { ok: true; requested: boolean; id?: string; from?: string };
// `since`: how far back the new device wants (ms since 1970); 0 for everything.
// `chats`: only these; none for all of them.
const MAX_CHATS = 1000;
export function pickedChats(chats: unknown): string[] {
  if (!Array.isArray(chats)) return [];
  return [...new Set(chats.filter((c): c is string => typeof c === "string" && c.length > 0 && c.length <= 200))].slice(0, MAX_CHATS);
}
export async function requestEarlier(userId: string, sessionId: string, again = false, since = 0, chats: unknown = []): Promise<EarlierAsked | Failure> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return failure("e2e.notRegistered");
  // Some were picked and none can be read: refused, since an empty list means all of them.
  const picked = pickedChats(chats);
  if (Array.isArray(chats) && chats.length > 0 && picked.length === 0) return failure("e2e.historyFailed");
  // The checks and the new request are one transaction, so two tabs of one device can't both open a request.
  return tx<EarlierAsked | Failure>(async () => {
    const now = Date.now();
    await expireDue(now);
    const other = await one<{ device: string }>(
      "SELECT s.device FROM e2e_devices d JOIN sessions s ON s.id = d.session_id WHERE d.user_id = ? AND d.id <> ? ORDER BY s.last_seen DESC LIMIT 1",
      [userId, device],
    );
    if (!other || !(await hasMessages(userId))) return { ok: true, requested: false };
    const from = other.device.startsWith("Browser on") ? "" : other.device;
    const open = await one<{ id: string; created_at: number }>("SELECT id, created_at FROM history_requests WHERE device_id = ? AND state = 'open'", [device]);
    if (open) {
      if (!again || now - open.created_at < AGAIN_AFTER_MS) return { ok: true, requested: true, id: open.id, from };
      await run("UPDATE history_requests SET state = 'closed' WHERE id = ? AND state = 'open'", [open.id]);
      const gone = open.id;
      afterCommit(() => tell(userId, { kind: "closed", id: gone, reason: "expired" }));
    }
    // The browser's name ("Chrome on Linux") is shown to the other devices. One that couldn't be named is sent as "" and
    // shown as "a new device".
    const session = await one<{ device: string }>("SELECT device FROM sessions WHERE id = ?", [sessionId]);
    const label = session && !session.device.startsWith("Browser on") ? session.device : "";
    const id = randomUUID();
    await run("INSERT INTO history_requests (id, user_id, device_id, label, created_at, expires_at, state, since, chats) VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?)", [id, userId, device, label, now, now + HISTORY_MS, since > 0 && since < now ? Math.floor(since) : 0, picked.length ? JSON.stringify(picked) : null]);
    // The request ends at its time even if no device is listening; the checks above catch anything this misses.
    setTimeout(() => void expireDue(Date.now()), HISTORY_MS + 1000).unref();
    tell(userId, { kind: "request", id, device: label, at: now, requester: device });
    // The Android app sends them from this alert by itself, without being opened (Alerts.kt, ParleyMessaging).
    // The person's other devices are alerted too: a phone with Parley put away hears nothing on the stream, and the new device
    // waited for an answer that only came once the phone happened to be opened. Opening the alert opens Parley, where the
    // request is waiting (openRequestsFor).
    afterCommit(() => {
      void accountLanguage(userId).then((lang) =>
        pushToUser(userId, { title: t(lang, "history.arriving"), body: label || t(lang, "history.newDevice"), tag: `history-${id}`, url: "/chats", history: device }),
      ).catch(() => {});
    });
    return { ok: true, requested: true, id, from };
  });
}

// A device that stops listening (its tab was closed, or it went offline or signed out) can't take an answer while it is
// away, so its open requests stop being offered after a short wait, and are marked "left". A device that is back
// (reconnects its stream) asks again with a new request, if nobody answered and its time isn't up (reopenEarlier).
// A reload or a brief drop reconnects inside the wait and keeps the request.
const LEFT_GRACE_MS = 20_000;
export async function requesterLeft(userId: string, sessionId: string): Promise<void> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return;
  setTimeout(() => void markLeft(userId, sessionId, device), LEFT_GRACE_MS).unref();
}

async function markLeft(userId: string, sessionId: string, device: string): Promise<void> {
  if (await sessionOnline(sessionId)) return;
  const open = await all<{ id: string }>("SELECT id FROM history_requests WHERE device_id = ? AND user_id = ? AND state = 'open'", [device, userId]);
  for (const r of open) {
    const res = await run("UPDATE history_requests SET state = 'left' WHERE id = ? AND state = 'open'", [r.id]);
    if (Number(res.changes) > 0) tell(userId, { kind: "closed", id: r.id, reason: "left" });
  }
}

// A device whose request ended because it had left asks again when its stream reconnects: a new request, for the time the
// first one had left, and only once (the old request is then closed for good).
export async function reopenEarlier(userId: string, sessionId: string): Promise<void> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return;
  // Closing the old request and opening the new one are one transaction, so two reconnects can't both reopen it.
  await tx(async () => {
    const left = await one<{ id: string; label: string; expires_at: number; since: number; chats: string | null }>(
      "SELECT id, label, expires_at, since, chats FROM history_requests WHERE device_id = ? AND user_id = ? AND state = 'left' AND approver_device IS NULL ORDER BY created_at DESC LIMIT 1",
      [device, userId],
    );
    if (!left) return;
    const now = Date.now();
    await run("UPDATE history_requests SET state = 'closed' WHERE id = ?", [left.id]);
    if (left.expires_at <= now) return;
    const id = randomUUID();
    await run("INSERT INTO history_requests (id, user_id, device_id, label, created_at, expires_at, state, since, chats) VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?)", [id, userId, device, left.label, now, left.expires_at, left.since, left.chats]);
    afterCommit(() => void setTimeout(() => void expireDue(Date.now()), left.expires_at - now + 1000).unref());
    tell(userId, { kind: "request", id, device: left.label, at: now, requester: device });
  });
}

// The requests this device can still answer, sent when its stream connects. A device never answers its own request, and
// a request that another device is already sharing is left out.
export async function openRequestsFor(userId: string, sessionId: string): Promise<HistoryEvent[]> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return [];
  await expireDue(Date.now());
  const rows = await all<{ id: string; device_id: string; label: string; created_at: number }>(
    "SELECT id, device_id, label, created_at FROM history_requests WHERE user_id = ? AND device_id <> ? AND state = 'open' AND approver_device IS NULL",
    [userId, device],
  );
  return rows.map((r): HistoryEvent => ({ kind: "request", id: r.id, device: r.label, at: r.created_at, requester: r.device_id }));
}

// One sealed batch from a device that approved a request. The first batch makes that device the one sharing: batches
// from any other device are refused, and the other devices' sheets for the request close.
export async function relayBatch(userId: string, sessionId: string, requestId: string, cipher: string, seq: number, last: boolean, total = 0): Promise<{ ok: true } | Failure> {
  const approver = await deviceOf(userId, sessionId);
  if (!approver) return failure("e2e.notRegistered");
  if (typeof requestId !== "string" || requestId.length > 64 || !Number.isInteger(seq) || seq < 0 || seq > MAX_SEQ || typeof last !== "boolean") {
    return failure("e2e.badEnvelope");
  }
  // Reading the request, checking who may write to it, and writing the batch are one transaction. Otherwise two devices
  // could both see no approver yet, and both write.
  return tx<{ ok: true } | Failure>(async () => {
    await expireDue(Date.now());
    const row = await one<RequestRow>("SELECT id, user_id, device_id, label, created_at, expires_at, state, approver_device FROM history_requests WHERE id = ? AND user_id = ?", [requestId, userId]);
    if (!row || row.state !== "open" || row.device_id === approver) return failure("e2e.historyGone");
    if (row.approver_device && row.approver_device !== approver) return failure("e2e.historyTaken");
    const checked = await checkEnvelope(userId, cipher, MAX_HISTORY_CHARS);
    if (!checked.ok) return failure("e2e.badEnvelope");
    // Sealed by this device, and holding a key for the device that asked.
    if (checked.envelope.sd !== approver || !checked.envelope.c[row.device_id]) return failure("e2e.badEnvelope");
    const first = !row.approver_device;
    await run("INSERT INTO history_batches (request_id, seq, cipher) VALUES (?, ?, ?) ON CONFLICT (request_id, seq) DO UPDATE SET cipher = EXCLUDED.cipher", [requestId, seq, JSON.stringify(checked.envelope)]);
    await run("UPDATE history_requests SET approver_device = ?, state = ? WHERE id = ?", [approver, last ? "done" : "open", requestId]);
    if (first) tell(userId, { kind: "closed", id: requestId, reason: "answered" });
    tell(userId, { kind: "batch", id: requestId, to: row.device_id, seq, last, ...(Number.isInteger(total) && total > 0 && total <= MAX_SEQ + 1 ? { total } : {}) });
    return { ok: true };
  });
}

// The sealed batches waiting for this device, oldest request first. Plain objects: a server action can't return anything
// with a prototype to the browser.
export async function batchesFor(userId: string, sessionId: string): Promise<{ requestId: string; seq: number; cipher: string }[]> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return [];
  const rows = await all<{ requestId: string; seq: number; cipher: string }>(
    'SELECT b.request_id AS "requestId", b.seq AS seq, b.cipher AS cipher FROM history_batches b JOIN history_requests r ON r.id = b.request_id WHERE r.device_id = ? AND r.user_id = ? ORDER BY r.created_at, b.seq LIMIT ?',
    [device, userId, FETCH_LIMIT],
  );
  return rows.map((r) => ({ requestId: r.requestId, seq: r.seq, cipher: r.cipher }));
}

// Deletes a batch this device has stored.
export async function ackBatch(userId: string, sessionId: string, requestId: string, seq: number): Promise<{ ok: true } | Failure> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return failure("e2e.notRegistered");
  if (typeof requestId !== "string" || !Number.isInteger(seq)) return failure("e2e.badEnvelope");
  await run("DELETE FROM history_batches WHERE request_id = ? AND seq = ? AND EXISTS (SELECT 1 FROM history_requests r WHERE r.id = history_batches.request_id AND r.device_id = ? AND r.user_id = ?)", [requestId, seq, device, userId]);
  return { ok: true };
}
