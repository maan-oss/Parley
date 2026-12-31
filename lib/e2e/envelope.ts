// End-to-end encryption, the parts the server and the browser share.
//
// A one-to-one message's content is encrypted once per receiving device, with Olm (lib/e2e/client.ts). The result is an
// envelope: one ciphertext for each device that should be able to read it, keyed by device id. The server keeps
// the envelope as the message's `cipher` and never sees the text. Each person's saved copy keeps only the entries
// for their own devices (lib/server/e2e.ts, envelopeFor). A group message is sealed once instead (the group envelope
// below), and messages sent before that change keep their per-device envelopes.

export const ENVELOPE_VERSION = 1;

// Largest envelope the server accepts, and the most device entries it may hold. An entry is a few hundred characters, and about
// 3,500 when it starts a post-quantum epoch with its device (lib/e2e/pq.ts), which every entry of a first message to many
// devices can do at once.
export const MAX_ENVELOPE_CHARS = 4_000_000;
const MAX_ENVELOPE_DEVICES = 1000;

export interface EnvelopeEntry {
  // 0: a pre-key message, which starts the session. 1: a message on an existing session.
  t: 0 | 1;
  // The Olm ciphertext, sealed again by the post-quantum layer (lib/e2e/pq.ts): "pq1." and its fields.
  b: string;
}

export interface Envelope {
  v: typeof ENVELOPE_VERSION;
  // The sending device's id.
  sd: string;
  c: Record<string, EnvelopeEntry>;
}

// What is inside the ciphertext: the message's text and its details, and the keys of its media files.
export interface Payload {
  v: typeof ENVELOPE_VERSION;
  body: string;
  meta: Record<string, unknown>;
  // Keys for the files the message points to (meta.src, meta.poster, meta.items), by media id. Base64 AES-256 keys.
  media?: Record<string, PayloadMedia>;
  // A group message (sender keys, lib/e2e/sender-keys.ts) names the message and chat it was sealed for, and when it was sealed.
  // The reader checks them, so the server can't show one sealed copy as another message, in another chat, or as an older edit.
  ref?: { m: string; c: string; at: number };
  // A group session's key, carried to one device over Olm (lib/e2e/sender-keys.ts). Never kept with a message's text.
  gk?: GroupKeyShare;
}

// One sender's group session for one chat, as its key travels to a device: the chat, the session's id, the device that made it,
// and the session's key. `x` marks a key exported from index `i` (an answer to Ask again) rather than the session's own key.
export interface GroupKeyShare {
  c: string;
  s: string;
  sd: string;
  k: string;
  x?: true;
  i?: number;
}

// A file's key as a message carries it. A file in parts (format 2, lib/e2e/chunks.ts) also has its size, part count and
// the prefix of its nonces (base64); a file without format is one request, as before.
export interface PayloadMedia {
  k: string;
  t: string;
  once?: boolean;
  format?: 2;
  size?: number;
  parts?: number;
  prefix?: string;
}

// The parts of a message's meta the server still reads, so they are sent in the clear. Everything else in a
// message's meta travels inside the ciphertext, a reply's status quote included. `videoNote` is in the clear so an alert
// sent while the app is closed can say "Video message" rather than "Video"; the server already knows the message is a clip.
// `silent` tells the server the alert makes no sound. `keep` holds an entry of who owes who (lib/ledger.ts) past the chat's disappearing timer.
const CLEAR_META_KEYS = ["src", "poster", "items", "viewOnce", "contactId", "videoNote", "keep", "silent"] as const;

export function clearMeta<T extends object>(meta: T): Partial<T> {
  const source = meta as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of CLEAR_META_KEYS) {
    if (source[key] !== undefined) out[key] = source[key];
  }
  return out as Partial<T>;
}

const DEVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;

// Earlier messages sent to a new device (lib/e2e/history.ts): sealed in batches of up to 200 messages and 512 KB of
// text each. Sealing makes a batch a little larger, so its envelope may be up to MAX_HISTORY_CHARS.
export const MAX_HISTORY_CHARS = 1_000_000;
export interface HistoryBatch {
  v: typeof ENVELOPE_VERSION;
  messages: { id: string; p: Payload }[];
  // The keys of encrypted groups (lib/e2e/group.ts), so a new device can read their names. Sent in the first batch only.
  keys?: { chatId: string; key: string }[];
}

// What a saved copy holds once the server has cleared a message's envelope (lib/server/envelopes.ts). An envelope's message keys
// are used up the first time a device opens it, and each device keeps what it read (lib/e2e/client.ts, rememberPlain), so once
// every device has had its chance the envelope is dead weight. The copy still says the message is encrypted: a browser that kept
// the text shows it, and one that didn't shows "Ask again", as for any message it can't open. It parses as an envelope with no
// device in it, which no browser can open.
export const CLEARED_CIPHER = '{"v":1,"sd":"","c":{}}';
// How an envelope cut for a person ends when it holds none of their devices (lib/server/e2e.ts, envelopeFor writes c last).
const NO_ENTRIES = '"c":{}}';

// Whether a saved message still holds a pairwise envelope: not a plain message, a group message's stub, or a cleared one.
export function holdsEnvelope(m: { cipher?: string }): boolean {
  return typeof m.cipher === "string" && m.cipher.length > 0 && m.cipher !== CLEARED_CIPHER && !isGroupCipher(m.cipher);
}

// Whether a copy's envelope still has an entry some device of the person could open: an envelope cut for nobody (the sender's
// own copy, sent from their only device) holds nothing to wait for.
export function holdsEntries(m: { cipher?: string }): boolean {
  return holdsEnvelope(m) && !m.cipher!.endsWith(NO_ENTRIES);
}

// Checks an envelope's shape. The server uses it before storing; the browser uses it before decrypting.
export function parseEnvelope(raw: unknown, maxChars = MAX_ENVELOPE_CHARS): Envelope | null {
  let value: unknown = raw;
  if (typeof raw === "string") {
    if (raw.length > maxChars) return null;
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const e = value as Partial<Envelope>;
  if (e.v !== ENVELOPE_VERSION || typeof e.sd !== "string" || !DEVICE_ID.test(e.sd)) return null;
  if (!e.c || typeof e.c !== "object" || Array.isArray(e.c)) return null;
  const entries = Object.entries(e.c);
  // A copy kept for someone with no device in the message has no entries; the sender's copy always has some.
  if (entries.length > MAX_ENVELOPE_DEVICES) return null;
  for (const [device, entry] of entries) {
    if (!DEVICE_ID.test(device)) return null;
    if (!entry || (entry.t !== 0 && entry.t !== 1) || typeof entry.b !== "string" || entry.b.length === 0) return null;
  }
  return e as Envelope;
}

// ----- Group messages: sealed once, with the sender's group session (sender keys, lib/e2e/sender-keys.ts) -----
//
// A message to a group is not sealed for each device. The sending device keeps a Megolm session for the group, whose key it has
// given each member device once, over Olm. The message is sealed once with that session, and the server keeps that one copy
// (group_messages, lib/server/sender-keys.ts). Its cipher is a group envelope: version 2, the sending device, the session, and
// the ciphertext. Each person's saved copy of the message holds only GROUP_STUB; the server puts the rest back when it sends the
// message to a browser.

export const GROUP_ENVELOPE_VERSION = 2;
export const GROUP_STUB = '{"v":2}';
// Largest group ciphertext the server keeps: a message's text and details are at most a few tens of kilobytes.
const MAX_GROUP_CIPHER_CHARS = 200_000;
// A Megolm session's id is its signing key, 32 bytes as unpadded base64.
const SESSION_ID = /^[A-Za-z0-9+/]{43}$/;
const MEGOLM_BODY = /^[A-Za-z0-9+/]+$/;

export interface GroupEnvelope {
  v: typeof GROUP_ENVELOPE_VERSION;
  sd: string;
  s: string;
  b: string;
}

export function isSessionId(value: unknown): value is string {
  return typeof value === "string" && SESSION_ID.test(value);
}

export function isDeviceId(value: unknown): value is string {
  return typeof value === "string" && DEVICE_ID.test(value);
}

// Whether a message's cipher is a group envelope (or the stub a saved copy keeps). Both sides write it with JSON.stringify, so
// it starts with its version.
export function isGroupCipher(raw: unknown): raw is string {
  return typeof raw === "string" && raw.startsWith('{"v":2');
}

// Checks a group envelope's shape. Null when it isn't one, or is only the stub.
export function parseGroupEnvelope(raw: unknown): GroupEnvelope | null {
  if (typeof raw !== "string" || raw.length > MAX_GROUP_CIPHER_CHARS + 200) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  const e = value as Partial<GroupEnvelope> | null;
  if (!e || typeof e !== "object" || e.v !== GROUP_ENVELOPE_VERSION) return null;
  if (!isDeviceId(e.sd) || !isSessionId(e.s)) return null;
  if (typeof e.b !== "string" || e.b.length === 0 || e.b.length > MAX_GROUP_CIPHER_CHARS || !MEGOLM_BODY.test(e.b)) return null;
  return { v: GROUP_ENVELOPE_VERSION, sd: e.sd, s: e.s, b: e.b };
}

// One Olm entry for one device, as a group session's key travels to it.
export function isEnvelopeEntry(value: unknown, maxChars = 8_000): value is EnvelopeEntry {
  const entry = value as Partial<EnvelopeEntry> | null;
  return !!entry && (entry.t === 0 || entry.t === 1) && typeof entry.b === "string" && entry.b.length > 0 && entry.b.length <= maxChars;
}

// Whether a message is sent encrypted. System lines stay as they are: their notices are written by the server. A poll is
// encrypted like a text: its question and options are sealed in the message, and each vote is a sealed selection the server
// keeps without reading (lib/e2e/poll.ts). An event is the same: its name, time and place are sealed, and each answer is
// sealed with the event's key (lib/e2e/event.ts). A live location is encrypted like a pin, and its position is sealed with
// the share's own key (lib/e2e/secret.ts); only a live flag on another kind keeps a message in the clear.
export function encryptsKind(kind: string, meta: { live?: unknown }): boolean {
  return kind !== "system" && (kind === "location" || !meta.live);
}
