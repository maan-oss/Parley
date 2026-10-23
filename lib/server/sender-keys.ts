// Sender keys for groups, the server's part (lib/e2e/sender-keys.ts is the browser's). A group message is sealed once, with the
// sending device's Megolm session for that group. The server keeps that one ciphertext (group_messages) and hands it to every
// member; each person's saved copy holds only GROUP_STUB, which the server fills in on the way out (hydrate*).
//
// The session's key reaches each member device once, sealed to it with Olm by the sender's browser. The server relays those
// shares (group_keys, until the device takes them) and records which devices each session was given to
// (group_session_devices). It uses that record to hold every sender to two rules, whatever the browser does:
// - a message goes only on a session every current member device has been given, so nobody in the group is left unable to read;
// - a message never goes on a session that was given to a device no longer in the group (someone left or was removed, or signed
//   a device out), so the sender has to start a new session that only the current devices get.
// The server never holds a session key: it sees which devices were sent one, as it already sees who is in each chat.
import { afterCommit, all, one, run, tx } from "./pg";
import { emit } from "./bus";
import { takeTurn } from "./security";
import { failure, type Failure } from "../i18n/errors";
import { GROUP_ENVELOPE_VERSION, GROUP_STUB, isDeviceId, isEnvelopeEntry, isGroupCipher, isSessionId, parseGroupEnvelope, type EnvelopeEntry, type GroupEnvelope } from "../e2e/envelope";
import type { GroupKeyRow } from "../protocol";
import type { Op } from "../ops";
import type { Message, State } from "../types";
import type { DeviceInfo } from "./e2e";

const DAY = 24 * 3_600_000;
// Backstops for a browser that doesn't replace its session. The browser starts a new one after 100 messages or 7 days.
const MAX_SESSION_MESSAGES = 200;
const MAX_SESSION_MS = 8 * DAY;
// Shares one call may carry, and the most new sessions one person may start in an hour (each costs a share per member device).
const MAX_SHARES = 250;
const NEW_SESSIONS_PER_HOUR = 300;
// Shares waiting for one device, given out a page at a time.
export const KEYS_PAGE = 200;

interface SessionRow {
  id: string;
  chat_id: string;
  sender_id: string;
  device_id: string;
  created_at: number;
  messages: number;
}

// Sender keys can be turned off for a rollout (PARLEY_SENDER_KEYS=0): browsers then seal group messages per device again, as
// before. The server reads and accepts both kinds either way.
export function senderKeysOn(): boolean {
  const v = process.env.PARLEY_SENDER_KEYS?.trim().toLowerCase();
  return !(v === "0" || v === "off" || v === "false" || v === "no");
}

// Whether a chat takes group envelopes from this person: a group or an announcement channel they are in.
async function groupMember(chatId: string, actor: string): Promise<boolean> {
  const row = await one<{ kind: string }>("SELECT c.kind FROM chats c JOIN chat_members m ON m.chat_id = c.id WHERE c.id = ? AND m.user_id = ?", [chatId, actor]);
  return !!row && row.kind !== "direct";
}

// Every device of everyone in a chat now.
export async function memberDevices(chatId: string): Promise<DeviceInfo[]> {
  const rows = await all<{ id: string; user_id: string; curve25519: string; ed25519: string }>(
    "SELECT d.id, d.user_id, d.curve25519, d.ed25519 FROM chat_members m JOIN e2e_devices d ON d.user_id = m.user_id WHERE m.chat_id = ? ORDER BY m.joined_at, m.seq, d.created_at",
    [chatId],
  );
  return rows.map((r) => ({ deviceId: r.id, userId: r.user_id, curve25519: r.curve25519, ed25519: r.ed25519 }));
}

function sessionRow(id: string): Promise<SessionRow | undefined> {
  return one<SessionRow>("SELECT id, chat_id, sender_id, device_id, created_at, messages FROM group_sessions WHERE id = ?", [id]);
}

function wornOut(row: SessionRow, now: number): boolean {
  return row.messages >= MAX_SESSION_MESSAGES || now - row.created_at >= MAX_SESSION_MS;
}

// Where a session stands in its chat: stale when a device it was given is no longer a member device, and the member devices it
// hasn't been given yet (the sending device aside).
async function standing(row: SessionRow, members: DeviceInfo[]): Promise<{ stale: boolean; missing: DeviceInfo[] }> {
  const given = new Set((await all<{ device_id: string }>("SELECT device_id FROM group_session_devices WHERE session_id = ?", [row.id])).map((r) => r.device_id));
  const current = new Set(members.map((d) => d.deviceId));
  let stale = false;
  for (const id of given) if (!current.has(id)) stale = true;
  return { stale, missing: members.filter((d) => d.deviceId !== row.device_id && !given.has(d.deviceId)) };
}

// What the sender's browser must do before sealing on a session: start a new one (rotate), or give the session to the devices
// listed (missing). A session the server hasn't seen yet is missing every member device.
export async function sendTargets(actor: string, chatId: string, sessionId: string | null): Promise<{ ok: true; rotate: boolean; missing: DeviceInfo[] } | Failure> {
  if (typeof chatId !== "string" || !(await groupMember(chatId, actor))) return failure("chats.notMember");
  if (sessionId !== null && !isSessionId(sessionId)) return failure("e2e.badKeys");
  const members = await memberDevices(chatId);
  const row = sessionId === null ? undefined : await sessionRow(sessionId);
  if (!row) return { ok: true, rotate: false, missing: members };
  if (row.chat_id !== chatId || row.sender_id !== actor || wornOut(row, Date.now())) return { ok: true, rotate: true, missing: [] };
  const { stale, missing } = await standing(row, members);
  return stale ? { ok: true, rotate: true, missing: [] } : { ok: true, rotate: false, missing };
}

// Multi-row inserts, a few hundred rows a statement.
async function insertRows(head: string, tail: string, rows: unknown[][]): Promise<void> {
  for (let i = 0; i < rows.length; i += 200) {
    const part = rows.slice(i, i + 200);
    const marks = part.map((r) => `(${r.map(() => "?").join(", ")})`).join(", ");
    await run(`${head} VALUES ${marks} ${tail}`, part.flat());
  }
}

// The sender's browser gives its session for a chat to some member devices: one Olm entry for each. The session is recorded the
// first time it is seen. Entries for devices that aren't in the chat now, or for the sending device itself, are dropped. Each
// share waits for its device (group_keys) and goes to the device's open tabs at once.
export async function shareSession(
  actor: string,
  input: { chatId: string; sessionId: string; device: string; entries: Record<string, EnvelopeEntry> },
): Promise<{ ok: true } | Failure> {
  const { chatId, sessionId, device, entries } = input ?? ({} as typeof input);
  if (typeof chatId !== "string" || !isSessionId(sessionId) || !isDeviceId(device)) return failure("e2e.badEnvelope");
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) return failure("e2e.badEnvelope");
  const list = Object.entries(entries);
  if (list.length > MAX_SHARES || !list.every(([to, entry]) => isDeviceId(to) && isEnvelopeEntry(entry))) return failure("e2e.badEnvelope");
  if (!(await one("SELECT 1 FROM e2e_devices WHERE id = ? AND user_id = ?", [device, actor]))) return failure("e2e.badEnvelope");
  if (!(await groupMember(chatId, actor))) return failure("chats.notMember");
  const counted = { done: false };
  return tx<{ ok: true } | Failure>(async () => {
    const now = Date.now();
    const row = await sessionRow(sessionId);
    if (row && (row.chat_id !== chatId || row.sender_id !== actor || row.device_id !== device)) return failure("e2e.badEnvelope");
    if (row && wornOut(row, now)) return failure("e2e.groupRotate");
    if (!row) {
      // Counted once, even when the transaction runs again.
      if (!counted.done && !takeTurn(`group-session:${actor}`, NEW_SESSIONS_PER_HOUR, 3_600_000)) return failure("e2e.groupTooMany");
      counted.done = true;
      await run("INSERT INTO group_sessions (id, chat_id, sender_id, device_id, created_at, messages) VALUES (?, ?, ?, ?, ?, 0)", [sessionId, chatId, actor, device, now]);
    }
    const owners = new Map((await memberDevices(chatId)).map((d) => [d.deviceId, d.userId]));
    const kept = list.filter(([to]) => owners.has(to) && to !== device);
    await insertRows("INSERT INTO group_session_devices (session_id, device_id)", "ON CONFLICT DO NOTHING", kept.map(([to]) => [sessionId, to]));
    await insertRows(
      "INSERT INTO group_keys (device_id, session_id, sender_id, sender_device, chat_id, entry, created_at)",
      "ON CONFLICT (device_id, session_id) DO UPDATE SET entry = EXCLUDED.entry, created_at = EXCLUDED.created_at",
      kept.map(([to, entry]) => [to, sessionId, actor, device, chatId, JSON.stringify({ t: entry.t, b: entry.b }), now]),
    );
    const byUser = new Map<string, GroupKeyRow[]>();
    for (const [to, entry] of kept) {
      const owner = owners.get(to)!;
      byUser.set(owner, [...(byUser.get(owner) ?? []), { device: to, senderId: actor, senderDevice: device, chatId, sessionId, entry: { t: entry.t, b: entry.b } }]);
    }
    afterCommit(() => {
      for (const [userId, keys] of byUser) emit(userId, { type: "groupKeys", keys });
    });
    return { ok: true };
  });
}

// Checks a group message (or an edit of one) as its sender sent it: a group envelope from one of the sender's devices, on that
// device's session for this chat, which every member device has been given and no departed device holds. Returns the envelope
// to keep. Writes nothing (keepGroupMessage does, once every other check has passed).
export async function checkGroupMessage(actor: string, chatId: string, raw: string): Promise<{ ok: true; envelope: GroupEnvelope } | Failure> {
  const envelope = parseGroupEnvelope(raw);
  if (!envelope) return failure("e2e.badEnvelope");
  if (!(await one("SELECT 1 FROM e2e_devices WHERE id = ? AND user_id = ?", [envelope.sd, actor]))) return failure("e2e.badEnvelope");
  const row = await sessionRow(envelope.s);
  // A session nobody has been given yet: the browser shares it and sends again.
  if (!row) return failure("e2e.groupDevices");
  if (row.chat_id !== chatId || row.sender_id !== actor || row.device_id !== envelope.sd) return failure("e2e.badEnvelope");
  if (wornOut(row, Date.now())) return failure("e2e.groupRotate");
  const { stale, missing } = await standing(row, await memberDevices(chatId));
  if (stale) return failure("e2e.groupRotate");
  if (missing.length) return failure("e2e.groupDevices");
  return { ok: true, envelope };
}

export function groupCipherOf(e: GroupEnvelope): string {
  return JSON.stringify({ v: GROUP_ENVELOPE_VERSION, sd: e.sd, s: e.s, b: e.b });
}

// Keeps the one sealed copy of a group message, and counts it against its session. An edit replaces the copy. False when the
// message's id is already another chat's or another sender's.
export async function keepGroupMessage(message: Pick<Message, "id" | "chatId" | "senderId" | "createdAt">, envelope: GroupEnvelope, edit = false): Promise<boolean> {
  const { id, chatId, senderId } = message;
  const existing = await one<{ chat_id: string; sender_id: string }>("SELECT chat_id, sender_id FROM group_messages WHERE id = ?", [id]);
  if (existing && (existing.chat_id !== chatId || existing.sender_id !== senderId)) return false;
  if (existing && !edit) return true;
  await run("UPDATE group_sessions SET messages = messages + 1 WHERE id = ?", [envelope.s]);
  if (existing) {
    await run("UPDATE group_messages SET device_id = ?, session_id = ?, cipher = ? WHERE id = ?", [envelope.sd, envelope.s, envelope.b, id]);
  } else {
    await run("INSERT INTO group_messages (id, chat_id, sender_id, device_id, session_id, cipher, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      id,
      chatId,
      senderId,
      envelope.sd,
      envelope.s,
      envelope.b,
      message.createdAt,
    ]);
  }
  return true;
}

// The sealed copy goes with a message deleted for everyone, or with one whose words were replaced by a per-device edit.
export async function dropGroupMessage(id: string, chatId: string): Promise<void> {
  await run("DELETE FROM group_messages WHERE id = ? AND chat_id = ?", [id, chatId]);
}

// ----- Saved copies keep the stub; what goes to a browser carries the sealed copy -----

function slimMessage(m: Message): Message {
  return isGroupCipher(m.cipher) && m.cipher !== GROUP_STUB ? { ...m, cipher: GROUP_STUB } : m;
}

// The operations as a person's saved copy keeps them: a group message's cipher is the stub.
export function slimOps(ops: Op[]): Op[] {
  return ops.map((op) => {
    if (op.type === "insert" && isGroupCipher(op.message.cipher)) return { ...op, message: slimMessage(op.message) };
    if (op.type === "newChat" && op.messages.some((m) => isGroupCipher(m.cipher))) return { ...op, messages: op.messages.map(slimMessage) };
    if (op.type === "edit" && isGroupCipher(op.cipher) && op.cipher !== GROUP_STUB) return { ...op, cipher: GROUP_STUB };
    return op;
  });
}

interface SealedRow {
  id: string;
  chat_id: string;
  sender_id: string;
  device_id: string;
  session_id: string;
  cipher: string;
}

async function sealedRows(ids: string[]): Promise<Map<string, SealedRow>> {
  const out = new Map<string, SealedRow>();
  const unique = [...new Set(ids)];
  for (let i = 0; i < unique.length; i += 500) {
    const part = unique.slice(i, i + 500);
    const rows = await all<SealedRow>(`SELECT id, chat_id, sender_id, device_id, session_id, cipher FROM group_messages WHERE id IN (${part.map(() => "?").join(",")})`, part);
    for (const r of rows) out.set(r.id, r);
  }
  return out;
}

function fullCipher(r: SealedRow): string {
  return groupCipherOf({ v: GROUP_ENVELOPE_VERSION, sd: r.device_id, s: r.session_id, b: r.cipher });
}

// Messages as a browser gets them: each stub filled in with the message's sealed copy. A copy that is gone (or isn't this
// chat's and sender's) leaves the stub, which the browser shows as waiting.
export async function hydrateMessages(list: Message[]): Promise<Message[]> {
  const need = list.filter((m) => m.cipher === GROUP_STUB).map((m) => m.id);
  if (need.length === 0) return list;
  const rows = await sealedRows(need);
  return list.map((m) => {
    if (m.cipher !== GROUP_STUB) return m;
    const r = rows.get(m.id);
    return r && r.chat_id === m.chatId && r.sender_id === m.senderId ? { ...m, cipher: fullCipher(r) } : m;
  });
}

export async function hydrateState(messages: State["messages"]): Promise<State["messages"]> {
  const out: State["messages"] = {};
  const all = Object.values(messages).flat();
  if (!all.some((m) => m.cipher === GROUP_STUB)) return messages;
  const filled = new Map((await hydrateMessages(all)).map((m) => [m.id + "\u0000" + m.chatId, m]));
  for (const [chatId, list] of Object.entries(messages)) out[chatId] = list.map((m) => filled.get(m.id + "\u0000" + m.chatId) ?? m);
  return out;
}

// The operations as they go to a browser: every stub filled in.
export async function hydrateOps(ops: Op[]): Promise<Op[]> {
  const stubbed = ops.some(
    (op) => (op.type === "insert" && op.message.cipher === GROUP_STUB) || (op.type === "newChat" && op.messages.some((m) => m.cipher === GROUP_STUB)) || (op.type === "edit" && op.cipher === GROUP_STUB),
  );
  if (!stubbed) return ops;
  const out: Op[] = [];
  for (const op of ops) {
    if (op.type === "insert" && op.message.cipher === GROUP_STUB) out.push({ ...op, message: (await hydrateMessages([op.message]))[0] });
    else if (op.type === "newChat" && op.messages.some((m) => m.cipher === GROUP_STUB)) out.push({ ...op, messages: await hydrateMessages(op.messages) });
    else if (op.type === "edit" && op.cipher === GROUP_STUB) {
      const r = (await sealedRows([op.messageId])).get(op.messageId);
      if (r) out.push({ ...op, cipher: fullCipher(r) });
    } else out.push(op);
  }
  return out;
}

// ----- Shares waiting for a device -----

async function deviceOf(userId: string, sessionId: string): Promise<string | null> {
  const row = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  return row?.id ?? null;
}

// The shares waiting for this browser's device, oldest first, a page at a time.
export async function pendingKeys(userId: string, sessionId: string): Promise<GroupKeyRow[]> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return [];
  const rows = await all<{ session_id: string; sender_id: string; sender_device: string; chat_id: string; entry: string }>(
    "SELECT session_id, sender_id, sender_device, chat_id, entry FROM group_keys WHERE device_id = ? ORDER BY created_at, session_id LIMIT ?",
    [device, KEYS_PAGE],
  );
  return rows.map((r) => ({ device, senderId: r.sender_id, senderDevice: r.sender_device, chatId: r.chat_id, sessionId: r.session_id, entry: JSON.parse(r.entry) as EnvelopeEntry }));
}

// The device has taken these shares (or found it can't read them): they are deleted.
export async function ackKeys(userId: string, sessionId: string, sessionIds: string[]): Promise<{ ok: true } | Failure> {
  if (!Array.isArray(sessionIds) || sessionIds.length > 1000 || !sessionIds.every(isSessionId)) return failure("e2e.badKeys");
  const device = await deviceOf(userId, sessionId);
  if (!device) return failure("e2e.notRegistered");
  for (let i = 0; i < sessionIds.length; i += 500) {
    const part = sessionIds.slice(i, i + 500);
    await run(`DELETE FROM group_keys WHERE device_id = ? AND session_id IN (${part.map(() => "?").join(",")})`, [device, ...part]);
  }
  return { ok: true };
}

// Deletes the sealed copies of these messages that no saved copy points to any more. lib/server/docs.ts calls it when it deletes
// message rows (a chat cleared or removed, messages past a disappearing timer), so the ciphertext goes with the last copy.
export async function dropUnreferenced(ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += 500) {
    const part = ids.slice(i, i + 500);
    await run(`DELETE FROM group_messages g WHERE g.id IN (${part.map(() => "?").join(",")}) AND NOT EXISTS (SELECT 1 FROM messages m WHERE m.id = g.id)`, part);
  }
}

// Sealed copies looked at per sweep: the sweep walks the table in id order, a batch at a time, and starts again at the end.
const SWEEP_BATCH = 20_000;

// Clears what is no longer needed: sealed copies no saved copy points to (left behind when accounts are deleted, which removes
// their rows without docs.ts), the record of who holds sessions too old to send on, and very old session records and shares.
// A session's own record is kept a long while after it is too old to use, so it can't be shared out again as if new.
export async function sweepGroupData(now = Date.now()): Promise<void> {
  const cursor = (await one<{ value: string }>("SELECT value FROM config WHERE key = 'group_sweep_cursor'"))?.value ?? "";
  const rows = await all<{ id: string }>("SELECT id FROM group_messages WHERE id > ? AND created_at < ? ORDER BY id LIMIT ?", [cursor, now - 3_600_000, SWEEP_BATCH]);
  await dropUnreferenced(rows.map((r) => r.id));
  const next = rows.length < SWEEP_BATCH ? "" : rows[rows.length - 1].id;
  await run("INSERT INTO config (key, value) VALUES ('group_sweep_cursor', ?) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [next]);
  // Sessions that turned too old in the last three weeks: the sweep runs every few minutes, so each is seen many times.
  await run("DELETE FROM group_session_devices WHERE session_id IN (SELECT id FROM group_sessions WHERE created_at < ? AND created_at >= ?)", [now - MAX_SESSION_MS - DAY, now - 30 * DAY]);
  await run("DELETE FROM group_sessions WHERE created_at < ?", [now - 400 * DAY]);
  await run("DELETE FROM group_keys WHERE created_at < ?", [now - 400 * DAY]);
}
