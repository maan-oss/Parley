// Sender keys for groups, the browser side (lib/server/sender-keys.ts is the server's part). A message to a group is sealed once,
// with this device's Megolm session for that group, rather than once for every device of every member. The session's key goes to
// each member device once, sealed to it with Olm (the same pairwise sessions one-to-one messages use), and the server keeps and
// hands out the one ciphertext. It is the scheme Matrix calls Megolm and WhatsApp and Signal call sender keys.
//
// Lifecycle, per sending device and group:
// - A session is made when the device first writes to the group, and its key is given to every member device but this one.
// - A device that joins later (a new member, or a new device of a member) is given the key at the session's current index, so it
//   reads from then on and never what came before. Earlier messages reach a new device of yours only through "Earlier messages
//   on a new device" (lib/e2e/history.ts), as before.
// - A new session replaces it after 100 messages or 7 days, and whenever the server says a device it was given is no longer in
//   the group (someone left or was removed, or signed a device out). The server refuses messages on such a session.
// - Each device keeps the sessions it was given (and its own), and opens every message on them. A message names its id, chat
//   and the time it was sealed inside the ciphertext, so its sealed copy can't be shown as another message or an older edit.
//
// Megolm and Olm here are vodozemac's, through Parley's binding (crypto/, lib/e2e/crypto-lib.ts), as for one-to-one chats. A
// session libolm kept (from before the move) is read as it is and written back in vodozemac's form. A session's key reaches
// each device through client.ts, so it travels under the post-quantum layer too (lib/e2e/pq.ts).
import { ackGroupKeys, fetchGroupKeys, groupSendTargets, shareGroupKeys } from "@/app/actions";
import type { GroupKeyRow } from "../protocol";
import { ENVELOPE_VERSION, isDeviceId, isSessionId, parseGroupEnvelope, type EnvelopeEntry, type GroupKeyShare, type Payload } from "./envelope";
import { E2EError, e2eCore, plainFor, rememberPlain, type Device } from "./client";
import { countOf, entriesPage, getItem, setItem } from "./store";

// When a session is replaced, as Megolm recommends. The server refuses one well past either (lib/server/sender-keys.ts).
const ROTATE_MESSAGES = 100;
const ROTATE_MS = 7 * 24 * 3_600_000;
// Devices one share request carries (the server takes up to 250).
const SHARE_BATCH = 200;
// Pages of waiting keys taken in one go (the server gives 200 a page).
const MAX_PAGES = 25;

// This device's session for a group: its pickle, id, and when it was made.
interface Outbound {
  pickle: string;
  s: string;
  at: number;
}
// A session this device can read with: whose it is (sender and their device), for which chat, and the first index it opens.
interface Inbound {
  pickle: string;
  chat: string;
  sender: string;
  sd: string;
  first: number;
}
// Where a message this device sealed or read sits in its session, and when it was sealed. Ask again answers from it.
interface Placed {
  sd: string;
  s: string;
  i: number;
  at: number;
}

// Kept in the store's "sessions" (Olm sessions are there under device ids, which never hold a colon) and "kv".
const outKey = (chatId: string) => `mg-out:${chatId}`;
const inKey = (sender: string, sd: string, s: string) => `mg-in:${sender}:${sd}:${s}`;
const placeKey = (messageId: string) => `mg-msg:${messageId}`;

type Olm = Awaited<ReturnType<typeof e2eCore.olm>>;

// A group message's text as it is sealed, padded with spaces (which JSON ignores) to a multiple of 256 characters, so the
// ciphertext's length gives less away about the message's.
const PAD_BLOCK = 256;
function padded(payload: Payload): string {
  const text = JSON.stringify(payload);
  return text + " ".repeat((PAD_BLOCK - (text.length % PAD_BLOCK)) % PAD_BLOCK);
}

// A session to read with, as it is kept; null when it isn't one or isn't new here (an existing one stays unless the new one
// opens from an earlier index).
async function inboundEntry(olm: Olm, pickleKey: string, sessionKey: string, imported: boolean, record: Omit<Inbound, "pickle" | "first">, sessionId: string): Promise<[string, Inbound] | null> {
  let session: ReturnType<Olm["GroupIn"]["create"]> | null = null;
  try {
    session = imported ? olm.GroupIn.import(sessionKey) : olm.GroupIn.create(sessionKey);
    if (session.session_id() !== sessionId) return null;
    const first = session.first_known_index();
    const key = inKey(record.sender, record.sd, sessionId);
    const held = await getItem<Inbound>("sessions", key);
    if (held && (held.chat !== record.chat || held.first <= first)) return null;
    return [key, { ...record, pickle: session.pickle(pickleKey), first }];
  } catch {
    return null;
  } finally {
    session?.free();
  }
}

// Keeps a session to read with (inboundEntry).
async function keepInbound(olm: Olm, pickleKey: string, sessionKey: string, imported: boolean, record: Omit<Inbound, "pickle" | "first">, sessionId: string): Promise<boolean> {
  const entry = await inboundEntry(olm, pickleKey, sessionKey, imported, record, sessionId);
  if (!entry) return false;
  await setItem("sessions", entry[0], entry[1]);
  return true;
}

// Gives this device's session to some member devices: its key at the current index, sealed with Olm to each, sent in batches.
async function share(chatId: string, sessionId: string, sessionKey: string, from: string, devices: Device[]): Promise<void> {
  const gk: GroupKeyShare = { c: chatId, s: sessionId, sd: from, k: sessionKey };
  const text = JSON.stringify({ v: ENVELOPE_VERSION, body: "", meta: {}, gk } satisfies Payload);
  for (let i = 0; i === 0 || i < devices.length; i += SHARE_BATCH) {
    const part = devices.slice(i, i + SHARE_BATCH);
    const entries = part.length ? (JSON.parse(await e2eCore.sealTo(text, part, chatId)) as { c: Record<string, EnvelopeEntry> }).c : {};
    const res = await shareGroupKeys(chatId, sessionId, from, entries);
    if (!res.ok) throw new E2EError(res.code ?? "e2e.badEnvelope");
  }
}

// Seals a group message (or an edit of one) once, with this device's session for the chat. `refresh` asks the server first whom
// the session still has to reach, or whether it must be replaced: after the server refused a message for either reason, and
// always for a new session. Otherwise the message goes on the session as it is, and the server says if it can't.
// `members`: the people this device shows in the group. The server says which devices the session's key must go to, and a
// server that wanted to read a group could list a device of someone nobody in it can see. So the key goes only to devices of
// people shown here; a device of anyone else stops the message (e2e.groupHidden) rather than be given the key. Left out where
// the list shown is only part of the group (a community's announcements, for someone who isn't one of its admins).
// Returns the group envelope to send.
export function sealForGroup(chatId: string, messageId: string, payload: Payload, refresh = false, members?: readonly string[]): Promise<string> {
  return e2eCore.exclusive(async () => {
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    const me = (await getItem<string>("kv", "owner")) ?? "";
    const now = Date.now();
    let kept = await getItem<Outbound>("sessions", outKey(chatId));
    let session = new olm.GroupOut();
    try {
      let fresh = false;
      const begin = async () => {
        session.free();
        session = new olm.GroupOut();
        kept = { pickle: session.pickle(self.pickleKey), s: session.session_id(), at: now };
        // This device reads its own messages with the same session, from its first index.
        await keepInbound(olm, self.pickleKey, session.session_key(), false, { chat: chatId, sender: me, sd: self.deviceId }, kept.s);
        await setItem("sessions", outKey(chatId), kept);
        fresh = true;
      };
      if (kept) {
        let worn = true;
        try {
          const read = olm.GroupOut.from_pickle(kept.pickle, self.pickleKey);
          session.free();
          session = read;
          worn = session.message_index() >= ROTATE_MESSAGES || now - kept.at >= ROTATE_MS;
        } catch {
          // A session that no longer reads is replaced.
        }
        if (worn) await begin();
      } else {
        await begin();
      }
      if (fresh || refresh) {
        let targets = await groupSendTargets(chatId, kept!.s);
        if (!targets.ok) throw new E2EError(targets.code ?? "e2e.badKeys");
        if (targets.rotate && !fresh) {
          await begin();
          targets = await groupSendTargets(chatId, kept!.s);
          if (!targets.ok) throw new E2EError(targets.code ?? "e2e.badKeys");
        }
        if (targets.rotate) throw new E2EError("e2e.groupRotate");
        // The key at the index the next message takes, so each device reads from this message on. Sent even to nobody (a group
        // of one), so the server knows the session.
        const missing = targets.missing.filter((d) => d.deviceId !== self.deviceId);
        if (members) {
          const shown = new Set(members);
          if (missing.some((d) => !shown.has(d.userId))) throw new E2EError("e2e.groupHidden");
        }
        await share(chatId, kept!.s, session.session_key(), self.deviceId, missing);
      }
      const index = session.message_index();
      const body = session.encrypt(padded({ ...payload, ref: { m: messageId, c: chatId, at: now } }));
      await setItem("sessions", outKey(chatId), { ...kept!, pickle: session.pickle(self.pickleKey) } satisfies Outbound);
      await setItem("kv", placeKey(messageId), { sd: self.deviceId, s: kept!.s, i: index, at: now } satisfies Placed);
      return JSON.stringify({ v: 2, sd: self.deviceId, s: kept!.s, b: body });
    } finally {
      session.free();
    }
  });
}

// Opens a group message with a session this device holds. "missing" when it holds none that opens it (no key yet, or only one
// from a later index); null when it can't be read at all or isn't what it says.
async function openUnlocked(messageId: string, chatId: string, senderId: string, cipher: string, fresh: boolean): Promise<Payload | "missing" | null> {
  const envelope = parseGroupEnvelope(cipher);
  if (!envelope) return null;
  const olm = await e2eCore.olm();
  const self = await e2eCore.device();
  const held = await getItem<Inbound>("sessions", inKey(senderId, envelope.sd, envelope.s));
  if (!held) return "missing";
  if (held.chat !== chatId) return null;
  let out: { message_index: number; plaintext: string };
  let session: ReturnType<Olm["GroupIn"]["create"]> | null = null;
  try {
    session = olm.GroupIn.from_pickle(held.pickle, self.pickleKey);
    try {
      const opened = session.decrypt(envelope.b);
      out = { message_index: opened.message_index, plaintext: opened.plaintext };
      opened.free();
    } catch (err) {
      // Sealed before the index this device's key opens from: the sender can still give it (Ask again).
      return /UNKNOWN_MESSAGE_INDEX/.test(String(err)) ? "missing" : null;
    }
  } catch {
    return null;
  } finally {
    session?.free();
  }
  const payload = e2eCore.payload(out.plaintext);
  const ref = payload?.ref;
  if (!payload || !ref || ref.m !== messageId || ref.c !== chatId || typeof ref.at !== "number") return null;
  // An edit older than the text this device already has (the server can't send one back to undo a later edit).
  if (fresh) {
    const before = await getItem<Placed>("kv", placeKey(messageId));
    if (before && before.at > ref.at) return null;
  }
  const text: Payload = { v: payload.v, body: payload.body, meta: payload.meta, ...(payload.media ? { media: payload.media } : {}) };
  await rememberPlain(messageId, text);
  await setItem("kv", placeKey(messageId), { sd: envelope.sd, s: envelope.s, i: out.message_index, at: ref.at } satisfies Placed);
  return text;
}

// Opens a group message for this device, keeping its text (rememberPlain). When this device has no session that opens it, the
// keys waiting on the server are taken first, once. Null when it can't be read here.
export async function openGroupMessage(messageId: string, chatId: string, senderId: string, cipher: string, fresh = false): Promise<Payload | null> {
  try {
    if (!fresh) {
      const kept = await plainFor(messageId);
      if (kept) return kept;
    }
    let opened = await e2eCore.exclusive(() => openUnlocked(messageId, chatId, senderId, cipher, fresh));
    if (opened === "missing" && (await takeGroupKeys()) > 0) opened = await e2eCore.exclusive(() => openUnlocked(messageId, chatId, senderId, cipher, fresh));
    return opened === "missing" ? null : opened;
  } catch {
    return null;
  }
}

// ----- Keys given to this device -----

// Stores the sessions some shares carry (rows the server listed, or that came live), for this device only. Each share that was
// read, or can never be read, is taken off the server. Returns how many sessions were new here.
export async function storeGroupKeys(rows: GroupKeyRow[]): Promise<number> {
  return (await storeRows(rows)).stored;
}

async function storeRows(rows: GroupKeyRow[]): Promise<{ stored: number; taken: number }> {
  const { stored, taken, left } = await e2eCore.exclusive(async () => {
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    const out = { stored: 0, taken: [] as string[], left: 0 };
    for (const r of rows) {
      if (r.device !== self.deviceId) continue;
      if (!isSessionId(r.sessionId) || !isDeviceId(r.senderDevice) || typeof r.chatId !== "string" || typeof r.senderId !== "string") continue;
      if (await getItem<Inbound>("sessions", inKey(r.senderId, r.senderDevice, r.sessionId))) {
        out.taken.push(r.sessionId);
        continue;
      }
      let kept = false;
      try {
        // Only a device the server lists for the sender opens it (client.ts, decryptUnlocked). The session it carries is kept
        // in the same write as the Olm session that opened it, so a page closed half way can't spend the one and lose the other.
        await e2eCore.open({ v: ENVELOPE_VERSION, sd: r.senderDevice, c: { [self.deviceId]: r.entry } }, r.senderId, async (text) => {
          const gk = e2eCore.payload(text)?.gk;
          // The share must be the session it is filed under, from the device that sealed it, for the chat it came in.
          if (!gk || gk.c !== r.chatId || gk.s !== r.sessionId || gk.sd !== r.senderDevice || typeof gk.k !== "string" || gk.x) return [];
          const entry = await inboundEntry(olm, self.pickleKey, gk.k, false, { chat: r.chatId, sender: r.senderId, sd: r.senderDevice }, r.sessionId);
          if (!entry) return [];
          kept = true;
          return [{ name: "sessions", entries: [entry] }];
        });
      } catch {
        // The sender's devices couldn't be asked for: left on the server for the next try (takeGroupKeys).
        out.left += 1;
        continue;
      }
      out.taken.push(r.sessionId);
      if (kept) out.stored += 1;
    }
    return out;
  });
  if (taken.length) await ackGroupKeys(taken).catch(() => undefined);
  // Some are still on the server: the next message that needs one takes them again.
  if (left) waiting = true;
  return { stored, taken: taken.length };
}

// Whether keys may be waiting on the server for this device: at the start, and again after each reconnect.
let waiting = true;
let taking: Promise<number> | null = null;

export function groupKeysMayWait(): void {
  waiting = true;
}

// Takes the keys waiting on the server for this device, page by page. Calls at the same time share one fetch, and once the
// waiting keys have been taken, a call returns at once until groupKeysMayWait says there may be more.
export function takeGroupKeys(): Promise<number> {
  if (taking) return taking;
  if (!waiting) return Promise.resolve(0);
  waiting = false;
  const run = (async () => {
    let stored = 0;
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await fetchGroupKeys();
      if (!res.ok || res.keys.length === 0) break;
      const done = await storeRows(res.keys);
      stored += done.stored;
      // A page none of which could be taken is left for the next try, rather than asked for again now.
      if (done.taken === 0) {
        waiting = true;
        break;
      }
    }
    return stored;
  })()
    .catch(() => {
      waiting = true;
      return 0;
    })
    .finally(() => {
      taking = null;
    });
  taking = run;
  return run;
}

// ----- Ask again -----

// The key to send with an answer to Ask again: this device's session for the message, exported from the message's own index, so
// the device that asked reads that message and the later ones on the session, never earlier ones. Null when this device has none.
export function groupKeyFor(messageId: string): Promise<GroupKeyShare | null> {
  return e2eCore.exclusive(async () => {
    const placed = await getItem<Placed>("kv", placeKey(messageId));
    const me = await getItem<string>("kv", "owner");
    if (!placed || !me) return null;
    const held = await getItem<Inbound>("sessions", inKey(me, placed.sd, placed.s));
    if (!held) return null;
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    let session: ReturnType<Olm["GroupIn"]["create"]> | null = null;
    try {
      session = olm.GroupIn.from_pickle(held.pickle, self.pickleKey);
      if (session.first_known_index() > placed.i) return null;
      return { c: held.chat, s: placed.s, sd: placed.sd, k: session.export_session(placed.i), x: true, i: placed.i };
    } catch {
      return null;
    } finally {
      session?.free();
    }
  });
}

// ----- Chat backup -----

// A group session this device reads with, as a chat backup carries it (lib/e2e/cloud-backup.ts): whose session it is, for which
// chat, its id, and its key exported from the first index this device knows. Only sessions to read with are ever exported: this
// device's own sending session stays here, since two devices sending on one session would reuse its message keys.
export interface BackupSession {
  sender: string;
  sd: string;
  chat: string;
  s: string;
  k: string;
}

const IN_PREFIX = "mg-in:";

// How many sessions to read with this device holds.
export function inboundCount(): Promise<number> {
  return countOf("sessions", IN_PREFIX);
}

// One page of the sessions to read with, exported, after the store key `after` (from the start when null). Returns the page
// and the key to go on from (null at the end). Each page holds the encryption lock only while it is read.
export function exportInbound(after: string | null, limit: number): Promise<{ rows: BackupSession[]; next: string | null; seen: number }> {
  return e2eCore.exclusive(async () => {
    const page = await entriesPage("sessions", after, limit, IN_PREFIX);
    if (page.length === 0) return { rows: [], next: null, seen: 0 };
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    const rows: BackupSession[] = [];
    for (const [key, value] of page) {
      const held = value as Inbound;
      const s = key.split(":").pop() ?? "";
      if (!held || typeof held.pickle !== "string" || !isSessionId(s)) continue;
      let session: ReturnType<Olm["GroupIn"]["create"]> | null = null;
      try {
        session = olm.GroupIn.from_pickle(held.pickle, self.pickleKey);
        rows.push({ sender: held.sender, sd: held.sd, chat: held.chat, s, k: session.export_session(session.first_known_index()) });
      } catch {
        // A session that no longer opens is left out.
      } finally {
        session?.free();
      }
    }
    return { rows, next: page.length < limit ? null : page[page.length - 1][0], seen: page.length };
  });
}

// Keeps the sessions a restored backup carried, for this device. Each must be the session it says (its id is checked against
// the key) and is kept for the sender, device and chat it was filed under, as a session shared over Olm would be. One held
// already stays, unless the backup's opens from an earlier index. Returns how many were new or wider here.
export function importInbound(rows: BackupSession[]): Promise<number> {
  return e2eCore.exclusive(async () => {
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    let kept = 0;
    for (const r of rows) {
      if (!r || typeof r.sender !== "string" || !isDeviceId(r.sd) || typeof r.chat !== "string" || !isSessionId(r.s) || typeof r.k !== "string") continue;
      if (await keepInbound(olm, self.pickleKey, r.k, true, { chat: r.chat, sender: r.sender, sd: r.sd }, r.s)) kept += 1;
    }
    return kept;
  });
}

// Keeps the session an answer to Ask again carried. `sender` is the person whose device answered, which the server checked is the
// message's sender, and the answer was opened with Olm from one of their devices. Returns whether it opens more than before.
export function importGroupKey(gk: unknown, sender: string): Promise<boolean> {
  const share = gk as Partial<GroupKeyShare> | null;
  if (!share || typeof share.c !== "string" || !isSessionId(share.s) || !isDeviceId(share.sd) || typeof share.k !== "string" || share.x !== true) return Promise.resolve(false);
  return e2eCore.exclusive(async () => {
    const olm = await e2eCore.olm();
    const self = await e2eCore.device();
    return keepInbound(olm, self.pickleKey, share.k!, true, { chat: share.c!, sender, sd: share.sd! }, share.s!);
  });
}
