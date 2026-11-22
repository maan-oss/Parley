// What the server has to read but a copy of its database shouldn't show: each account's phone number, its two-step secret,
// and the addresses its devices signed in from. Each is sealed with AES-256-GCM under the server's data key, bound to what it
// is and whose it is (so one can't be moved onto another account and read there). A phone number is also kept as a mark (an
// HMAC under a second key from the same root), which is what the database compares: one number per account, finding people
// among a phone's contacts, a search for an exact number. Sign-in addresses are compared the same way.
//
// The data key is PARLEY_DATA_KEY (32 bytes, as 64 hex digits or base64). Without it, the server makes one once and keeps it
// in a file beside its data, never in the database: PARLEY_DATA_DIR/data.key (./data/data.key by default), readable by the
// server's user only. Losing it loses the phone numbers and two-step secrets; keep it with the archive key.
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SEALED = "s1.";
const MARKED = "m1.";

type Keys = { seal: Buffer; mark: Buffer };
type Globals = typeof globalThis & { __parleyAtRest?: Keys };
const g = globalThis as Globals;

function rootKey(): Buffer {
  const set = process.env.PARLEY_DATA_KEY?.trim();
  if (set) {
    const raw = /^[0-9a-f]{64}$/i.test(set) ? Buffer.from(set, "hex") : Buffer.from(set, "base64");
    if (raw.length !== 32) throw new Error("PARLEY_DATA_KEY must be 32 bytes, as 64 hex digits or base64");
    return raw;
  }
  const dir = process.env.PARLEY_DATA_DIR?.trim() || path.join(process.cwd(), "data");
  const file = path.join(dir, "data.key");
  try {
    const kept = Buffer.from(fs.readFileSync(file, "utf8").trim(), "base64");
    if (kept.length === 32) return kept;
  } catch {
    // Not made yet.
  }
  fs.mkdirSync(dir, { recursive: true });
  const fresh = randomBytes(32);
  try {
    fs.writeFileSync(file, fresh.toString("base64"), { mode: 0o600, flag: "wx" });
    return fresh;
  } catch {
    // Another process made it first: theirs is the one.
    return Buffer.from(fs.readFileSync(file, "utf8").trim(), "base64");
  }
}

function keys(): Keys {
  if (g.__parleyAtRest) return g.__parleyAtRest;
  const root = rootKey();
  const derive = (info: string) => Buffer.from(hkdfSync("sha256", root, Buffer.alloc(0), info, 32));
  g.__parleyAtRest = { seal: derive("parley at-rest seal v1"), mark: derive("parley at-rest mark v1") };
  return g.__parleyAtRest;
}

const b64url = (b: Buffer) => b.toString("base64url");

// `bind` names what the value is and whose ("phone:<user id>"), and must be the same to open it.
export function sealAtRest(value: string, bind: string): string {
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", keys().seal, nonce);
  c.setAAD(Buffer.from(bind));
  const body = Buffer.concat([c.update(value, "utf8"), c.final()]);
  return SEALED + b64url(Buffer.concat([nonce, body, c.getAuthTag()]));
}

// The value, opened. A value from before sealing (no prefix) is returned as it is, until the start-up pass seals it
// (sealOldSecrets). Null for none, or for one that won't open.
export function openAtRest(value: string | null | undefined, bind: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (!value.startsWith(SEALED)) return value;
  try {
    const buf = Buffer.from(value.slice(SEALED.length), "base64url");
    const d = createDecipheriv("aes-256-gcm", keys().seal, buf.subarray(0, 12));
    d.setAAD(Buffer.from(bind));
    d.setAuthTag(buf.subarray(buf.length - 16));
    return Buffer.concat([d.update(buf.subarray(12, buf.length - 16)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export const isSealedAtRest = (value: string | null | undefined): boolean => typeof value === "string" && value.startsWith(SEALED);

// The mark the database compares in place of the value itself. `what` keeps a phone's mark apart from an address's.
export function markOf(value: string, what: "phone" | "ip" | "url"): string {
  return MARKED + b64url(createHmac("sha256", keys().mark).update(`${what}\n${value}`).digest());
}

export const isMark = (value: string | null | undefined): boolean => typeof value === "string" && value.startsWith(MARKED);

// ----- The three kinds, as the code reads and writes them -----

export const phoneBind = (userId: string) => `phone:${userId}`;
export const totpBind = (userId: string) => `totp:${userId}`;
export const ipBind = (sessionId: string) => `ip:${sessionId}`;

// The account's number from its row: the sealed copy, or (from before sealing) the plain one.
export function phoneOf(row: { id: string; phone: string | null; phone_cipher?: string | null }): string | null {
  if (row.phone_cipher) return openAtRest(row.phone_cipher, phoneBind(row.id));
  if (!row.phone || isMark(row.phone)) return null;
  return row.phone;
}

// What a number is written as: its mark in `phone`, and its sealed copy in `phone_cipher`.
export function phoneColumns(userId: string, phone: string | null): { phone: string | null; phone_cipher: string | null } {
  return phone ? { phone: markOf(phone, "phone"), phone_cipher: sealAtRest(phone, phoneBind(userId)) } : { phone: null, phone_cipher: null };
}
