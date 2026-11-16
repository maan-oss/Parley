// The post-quantum layer. Everything one device seals to another with Olm (a message, a group session's key, a call's keys, a
// status update's key, earlier messages for a new device) is sealed a second time here, under a key agreed with ML-KEM-1024
// (FIPS 203). Reading it takes breaking both: Olm's Curve25519 and ML-KEM. That keeps what is sent today closed to someone who
// records it now and has a quantum computer later, and it covers group messages too, since a group session's key only ever
// travels this way.
//
// How it works, for one sending device and one receiving device:
// - Every device publishes an ML-KEM-1024 public key, signed with its Ed25519 identity key (lib/server/e2e.ts keeps it). The
//   sender checks that signature before using the key.
// - An epoch is one shared secret. The sender makes it by encapsulating to the receiver's key; the ciphertext rides with every
//   message of the epoch until the receiver has shown it holds the secret (its next message back names the epoch), so a message
//   read out of order, or the first one being lost, never leaves the receiver without it.
// - Each message is sealed with AES-256-GCM under its own key (HKDF-SHA-256 of the epoch's secret and the message's number).
//   What is sealed is the Olm ciphertext, padded to a multiple of 256 bytes so its length gives less away. The header (epoch,
//   number, the epoch being acknowledged, the key used) and the two device ids are authenticated with it.
// - A new epoch replaces an acknowledged one after 50 messages or 7 days, and at once when the receiver's key has changed.
//   Devices replace their key every 7 days and keep the old secret for 30, for messages still on their way.
// - The two directions are independent: each device runs its own epochs towards the other.
//
// What this does not change: who a device is still rests on its Ed25519 key (the safety number, the key directory), as in
// Signal's and Apple's designs. The layer adds secrecy against a quantum computer, not a new proof of identity.
//
// The ML-KEM code is the RustCrypto `ml-kem` crate inside Parley's binding (crypto/). HKDF and AES-GCM are the browser's own.
import type { CryptoLib } from "./crypto-lib";

const PREFIX = "pq1";
const REKEY_MESSAGES = 50;
const REKEY_MS = 7 * 24 * 3_600_000;
export const KEM_ROTATE_MS = 7 * 24 * 3_600_000;
export const KEM_KEEP_MS = 30 * 24 * 3_600_000;
const PAD_BLOCK = 256;
// Epochs kept for reading, per sending device.
const MAX_IN_EPOCHS = 4;

// A device's own ML-KEM keys: the current one (published) and the ones it replaced, kept until `until`.
export interface KemOwn {
  cur: { id: string; pub: string; sec: string; sig: string; at: number };
  old: { id: string; sec: string; until: number }[];
}

// Another device's verified public key.
export interface KemPublic {
  id: string;
  key: string;
}

// The epoch this device is sending on, towards one device.
interface PqOut {
  // The receiver's key it was encapsulated to, and that encapsulation (dropped once acknowledged).
  kid: string;
  ct: string;
  // The epoch's place in this device's epochs towards that device, and its id.
  seq: number;
  ep: string;
  root: string;
  // The next message's number, and when the epoch began.
  n: number;
  at: number;
  acked: boolean;
}

// What this device keeps about one other device: the epoch it sends on, and the epochs it reads with.
export interface PqPeer {
  out?: PqOut;
  in?: Record<string, { root: string; seq: number }>;
  // The newest epoch read from that device, named in the next message back.
  latest?: { ep: string; seq: number };
}

export const pqKey = (deviceId: string) => `pq:${deviceId}`;

// What a device signs to vouch for its key (the server builds the same text, lib/server/e2e.ts).
export function kemSignedText(deviceId: string, keyId: string, publicKey: string): string {
  return `parley-kem-v1\n${deviceId}\n${keyId}\n${publicKey}`;
}

const enc = new TextEncoder();

function b64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/=+$/, "");
}

function unb64(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function randomId(bytes: number): string {
  return b64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/[+/]/g, (c) => (c === "+" ? "-" : "_"));
}

// An epoch's secret from the ML-KEM shared secret, bound to the two devices, the key used and the epoch.
async function rootOf(shared: string, sd: string, rd: string, kid: string, ep: string): Promise<string> {
  const ikm = await crypto.subtle.importKey("raw", unb64(shared), "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: enc.encode(`parley-pq1 root\n${sd}\n${rd}\n${kid}\n${ep}`) }, ikm, 256);
  return b64(new Uint8Array(bits));
}

async function messageKey(root: string, n: number): Promise<CryptoKey> {
  const ikm = await crypto.subtle.importKey("raw", unb64(root), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: enc.encode(`parley-pq1 message\n${n}`) }, ikm, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

function aadOf(sd: string, rd: string, t: number, seq: number, ep: string, n: number, ack: string, kid: string): Uint8Array<ArrayBuffer> {
  return enc.encode(`parley-pq1\n${sd}\n${rd}\n${t}\n${seq}\n${ep}\n${n}\n${ack}\n${kid}`);
}

// Padding: a 0x80 byte, then zeros up to the next multiple of the block.
function pad(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(Math.ceil((bytes.length + 1) / PAD_BLOCK) * PAD_BLOCK);
  out.set(bytes);
  out[bytes.length] = 0x80;
  return out;
}

function unpad(bytes: Uint8Array): Uint8Array | null {
  let end = bytes.length - 1;
  while (end >= 0 && bytes[end] === 0) end -= 1;
  return end >= 0 && bytes[end] === 0x80 ? bytes.subarray(0, end) : null;
}

// A fresh ML-KEM key for this device, signed by `sign` (the device's Olm account).
export function newKemKey(lib: CryptoLib, deviceId: string, sign: (text: string) => string, now: number): KemOwn["cur"] {
  const pair = lib.kem_generate();
  try {
    const id = randomId(9);
    return { id, pub: pair.public, sec: pair.secret, sig: sign(kemSignedText(deviceId, id, pair.public)), at: now };
  } finally {
    pair.free();
  }
}

// The device's keys with a new current one, the old one kept for messages still on their way, and expired ones dropped.
export function rotatedKem(own: KemOwn, next: KemOwn["cur"], now: number): KemOwn {
  return { cur: next, old: [{ id: own.cur.id, sec: own.cur.sec, until: now + KEM_KEEP_MS }, ...own.old].filter((k) => k.until > now).slice(0, 8) };
}

// Whether the next message to a device has to start a new epoch, so the caller can ask for that device's key first.
// `kemId` is the id of the key the device publishes now; `fresh` starts over (a copy sent again to a device that asked).
export function needsEpoch(peer: PqPeer | undefined, kemId: string | undefined, now: number, fresh = false): boolean {
  const out = peer?.out;
  if (!out || fresh) return true;
  if (kemId !== undefined && out.kid !== kemId) return true;
  return out.acked && (out.n >= REKEY_MESSAGES || now - out.at >= REKEY_MS);
}

export interface PqContext {
  // The sending device, the receiving device, and the Olm message's type.
  sd: string;
  rd: string;
  t: 0 | 1;
}

// Seals an Olm ciphertext (base64) for one device. `kem` is that device's verified key, needed when a new epoch starts
// (needsEpoch). Returns what goes in the envelope and the state to keep for the device.
export async function pqWrap(lib: CryptoLib, peer: PqPeer | undefined, kem: KemPublic | null, ctx: PqContext, olmBody: string, now: number, fresh = false): Promise<{ b: string; peer: PqPeer }> {
  let out = peer?.out;
  if (needsEpoch(peer, kem?.id, now, fresh)) {
    if (!kem) throw new Error("pq.noKey");
    const sealed = lib.kem_encapsulate(kem.key);
    try {
      const ep = randomId(9);
      out = { kid: kem.id, ct: sealed.ciphertext, seq: (out?.seq ?? 0) + 1, ep, root: await rootOf(sealed.shared, ctx.sd, ctx.rd, kem.id, ep), n: 0, at: now, acked: false };
    } finally {
      sealed.free();
    }
  }
  if (!out) throw new Error("pq.noKey");
  const n = out.n;
  const ack = peer?.latest?.ep ?? "";
  // The key and its ciphertext ride along until the receiver has shown it holds the epoch.
  const kid = out.acked ? "" : out.kid;
  const ct = out.acked ? "" : out.ct;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aadOf(ctx.sd, ctx.rd, ctx.t, out.seq, out.ep, n, ack, kid) }, await messageKey(out.root, n), pad(unb64(olmBody))),
  );
  const data = new Uint8Array(iv.length + sealed.length);
  data.set(iv);
  data.set(sealed, iv.length);
  return { b: [PREFIX, out.seq, out.ep, n, ack, kid, ct, b64(data)].join("."), peer: { ...peer, out: { ...out, n: n + 1 } } };
}

// Whether an envelope entry's body went through this layer.
export function isPqBody(b: string): boolean {
  return b.startsWith(`${PREFIX}.`);
}

// Opens what pqWrap sealed, with this device's keys. Returns the Olm ciphertext and the state to keep for the sending device
// once Olm has opened it too (only then is the sender known to be who it says), or null when it can't be opened.
export async function pqUnwrap(lib: CryptoLib, peer: PqPeer | undefined, own: KemOwn, ctx: PqContext, b: string, now: number): Promise<{ body: string; peer: PqPeer } | null> {
  const parts = b.split(".");
  if (parts.length !== 8 || parts[0] !== PREFIX) return null;
  const [, seqText, ep, nText, ack, kid, ct, data] = parts;
  const seq = Number(seqText);
  const n = Number(nText);
  if (!Number.isSafeInteger(seq) || seq < 1 || !Number.isSafeInteger(n) || n < 0 || !ep) return null;
  try {
    let root = peer?.in?.[ep]?.root;
    if (!root) {
      if (!kid || !ct) return null;
      const sec = own.cur.id === kid ? own.cur.sec : own.old.find((k) => k.id === kid && k.until > now)?.sec;
      if (!sec) return null;
      root = await rootOf(lib.kem_decapsulate(sec, ct), ctx.sd, ctx.rd, kid, ep);
    }
    const bytes = unb64(data);
    if (bytes.length < 12 + 16) return null;
    const opened = new Uint8Array(
      await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12), additionalData: aadOf(ctx.sd, ctx.rd, ctx.t, seq, ep, n, ack, kid) }, await messageKey(root, n), bytes.subarray(12)),
    );
    const body = unpad(opened);
    if (!body) return null;
    // The epochs kept to read with: this one, and the newest few.
    const kept = Object.entries({ ...peer?.in, [ep]: { root, seq } })
      .sort((a, b) => b[1].seq - a[1].seq)
      .slice(0, MAX_IN_EPOCHS);
    const latest = !peer?.latest || seq > peer.latest.seq ? { ep, seq } : peer.latest;
    // The other device has named the epoch this device sends on: its key no longer has to ride along.
    const out = peer?.out && !peer.out.acked && ack === peer.out.ep ? { ...peer.out, acked: true, ct: "" } : peer?.out;
    return { body: b64(body), peer: { ...(out ? { out } : {}), in: Object.fromEntries(kept), latest } };
  } catch {
    return null;
  }
}
