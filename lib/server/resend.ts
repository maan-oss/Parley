// Asking again for a message a browser can't read (lib/e2e/resend.ts is the browser side). The asking device tells the
// server; the sender's devices that still hold the text seal it again for that device alone, with a fresh session, and
// the server relays the sealed copy to it. Only a device of the sender can answer, only the asking device can fetch the
// answer, and the answer is deleted once fetched.
import { randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { emit } from "./bus";
import { readDoc } from "./docs";
import { archivedMessage } from "./archive";
import { parseEnvelope } from "../e2e/envelope";
import type { ResendEvent } from "../protocol";
import { failure, type Failure } from "../i18n/errors";

const RESEND_MS = 15 * 60_000;
const KEEP_MS = 24 * 3_600_000;
// Most open requests one person may have at once.
const MAX_OPEN = 20;

async function deviceOf(userId: string, sessionId: string): Promise<string | null> {
  const row = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  return row?.id ?? null;
}

function tell(userId: string, event: ResendEvent) {
  emit(userId, { type: "resend", event });
}

// Forgets the requests that are over, and the very old ones.
async function expireDue(now: number) {
  await run("UPDATE resends SET state = 'expired', cipher = NULL WHERE state = 'open' AND expires_at <= ?", [now]);
  await run("DELETE FROM resends WHERE created_at < ?", [now - KEEP_MS]);
}

// Who sent a message the requester has in its copy of the account, or null when it isn't there or was deleted.
async function senderOf(requesterId: string, messageId: string): Promise<string | null> {
  const doc = await readDoc(requesterId);
  if (!doc) return null;
  for (const list of Object.values(doc.messages)) {
    const m = list.find((x) => x.id === messageId);
    if (m) return m.deleted ? null : m.senderId;
  }
  // An old message put away (lib/server/archive.ts) can be asked for again too.
  const old = await archivedMessage(requesterId, messageId);
  return old && !old.deleted ? old.senderId : null;
}

export async function requestResend(requesterId: string, sessionId: string, messageId: string): Promise<{ ok: true; id: string } | Failure> {
  // Checking the device and the message, looking for an open request and counting the open ones before adding this one
  // are one write, so two asks at once can't both be added or push past the limit.
  return tx<{ ok: true; id: string } | Failure>(async () => {
    const device = await deviceOf(requesterId, sessionId);
    if (!device) return failure("e2e.resendUnavailable");
    const sender = await senderOf(requesterId, messageId);
    if (!sender) return failure("e2e.resendUnavailable");
    const now = Date.now();
    await expireDue(now);
    const open = await one<{ id: string }>("SELECT id FROM resends WHERE requester_id = ? AND device_id = ? AND message_id = ? AND state = 'open'", [requesterId, device, messageId]);
    if (open) return { ok: true, id: open.id };
    const count = (await one<{ n: number }>("SELECT COUNT(*) AS n FROM resends WHERE requester_id = ? AND state = 'open'", [requesterId])) as { n: number };
    if (count.n >= MAX_OPEN) return failure("e2e.resendUnavailable");
    const id = randomUUID();
    await run("INSERT INTO resends (id, requester_id, device_id, message_id, sender_id, state, cipher, created_at, expires_at) VALUES (?, ?, ?, ?, ?, 'open', NULL, ?, ?)", [id, requesterId, device, messageId, sender, now, now + RESEND_MS]);
    tell(sender, { kind: "request", id, messageId, requester: requesterId, device, at: now });
    return { ok: true, id };
  });
}

// The sender's device seals the text for the one device that asked. The envelope must be from a device of the sender and
// hold only that device's entry.
export async function relayResend(senderId: string, sessionId: string, id: string, cipher: string): Promise<{ ok: true } | Failure> {
  // Reading the open request and marking it answered are one write, so an answer can't be given twice.
  return tx<{ ok: true } | Failure>(async () => {
    const device = await deviceOf(senderId, sessionId);
    if (!device) return failure("e2e.resendUnavailable");
    const envelope = parseEnvelope(cipher);
    if (!envelope || envelope.sd !== device) return failure("e2e.badEnvelope");
    const row = await one<{ requester_id: string; device_id: string; message_id: string }>("SELECT requester_id, device_id, message_id FROM resends WHERE id = ? AND sender_id = ? AND state = 'open' AND expires_at > ?", [id, senderId, Date.now()]);
    if (!row) return failure("e2e.resendUnavailable");
    const targets = Object.keys(envelope.c);
    if (targets.length !== 1 || targets[0] !== row.device_id) return failure("e2e.badEnvelope");
    await run("UPDATE resends SET state = 'answered', cipher = ? WHERE id = ?", [cipher, id]);
    tell(row.requester_id, { kind: "answer", id, messageId: row.message_id, sender: senderId });
    return { ok: true };
  });
}

// The answer, for the device that asked. It is deleted from the server once it has been given out.
export async function fetchResendFor(requesterId: string, sessionId: string, id: string): Promise<{ ok: true; messageId: string; sender: string; cipher: string } | Failure> {
  // Reading the answer and marking it given out are one write, so two fetches can't both get it.
  return tx<{ ok: true; messageId: string; sender: string; cipher: string } | Failure>(async () => {
    const device = await deviceOf(requesterId, sessionId);
    if (!device) return failure("e2e.resendUnavailable");
    const row = await one<{ message_id: string; sender_id: string; cipher: string }>("SELECT message_id, sender_id, cipher FROM resends WHERE id = ? AND requester_id = ? AND device_id = ? AND state = 'answered'", [id, requesterId, device]);
    if (!row?.cipher) return failure("e2e.resendUnavailable");
    await run("UPDATE resends SET state = 'delivered', cipher = NULL WHERE id = ?", [id]);
    return { ok: true, messageId: row.message_id, sender: row.sender_id, cipher: row.cipher };
  });
}

// On connect: the open requests for a person's messages (for any of their devices to answer), and answers waiting for
// this device. A device that was not listening when the request was made still gets it.
export async function openResendsFor(userId: string, sessionId: string): Promise<ResendEvent[]> {
  const now = Date.now();
  await expireDue(now);
  const device = await deviceOf(userId, sessionId);
  if (!device) return [];
  const out: ResendEvent[] = [];
  const asks = await all<{ id: string; message_id: string; requester_id: string; device_id: string; created_at: number }>("SELECT id, message_id, requester_id, device_id, created_at FROM resends WHERE sender_id = ? AND state = 'open' AND expires_at > ?", [userId, now]);
  for (const r of asks) out.push({ kind: "request", id: r.id, messageId: r.message_id, requester: r.requester_id, device: r.device_id, at: r.created_at });
  const answers = await all<{ id: string; message_id: string; sender_id: string }>("SELECT id, message_id, sender_id FROM resends WHERE requester_id = ? AND device_id = ? AND state = 'answered'", [userId, device]);
  for (const r of answers) out.push({ kind: "answer", id: r.id, messageId: r.message_id, sender: r.sender_id });
  return out;
}
