// End-to-end encryption, the parts the server and the browser share.
//
// A message's content is encrypted once per receiving device, with Olm (lib/e2e/client.ts). The result is an
// envelope: one ciphertext for each device that should be able to read it, keyed by device id. The server keeps
// the envelope as the message's `cipher` and never sees the text. Each person's saved copy keeps only the entries
// for their own devices (lib/server/e2e.ts, trimEnvelope), so a large group does not multiply the stored size.

export const ENVELOPE_VERSION = 1;

// Largest envelope the server accepts, and the most device entries it may hold.
export const MAX_ENVELOPE_CHARS = 400_000;
const MAX_ENVELOPE_DEVICES = 1000;

export interface EnvelopeEntry {
  // 0: a pre-key message, which starts the session. 1: a message on an existing session.
  t: 0 | 1;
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
const CLEAR_META_KEYS = ["src", "poster", "items", "viewOnce", "contactId", "videoNote"] as const;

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

// Whether a message is sent encrypted. System lines stay as they are: their notices are written by the server. A poll is
// encrypted like a text: its question and options are sealed in the message, and each vote is a sealed selection the server
// keeps without reading (lib/e2e/poll.ts). An event is the same: its name, time and place are sealed, and each answer is
// sealed with the event's key (lib/e2e/event.ts). A live location is encrypted like a pin, and its position is sealed with
// the share's own key (lib/e2e/secret.ts); only a live flag on another kind keeps a message in the clear.
export function encryptsKind(kind: string, meta: { live?: unknown }): boolean {
  return kind !== "system" && (kind === "location" || !meta.live);
}
