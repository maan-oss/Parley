// Chat backup, the sealing rules (lib/e2e/cloud-backup.ts makes and restores backups with them; lib/server/cloud-backup.ts
// keeps the sealed parts). Nothing here touches the browser's store or the server, so the rules can be tested alone
// (e2e/cloud-backup-crypto.mjs).
//
// Keys:
// - The secret is a 64-digit recovery key (60 random digits and 4 check digits) or the output of a passkey's PRF extension
//   (32 bytes, the same each time for the same passkey and salt).
// - master = HKDF-SHA-256(secret, salt = the protection's own 16 random bytes, info = "parley/backup/master/v1/<account id>").
//   The device that makes backups keeps master (as a key that can't be read out), so a backup never asks for the secret.
// - check = HKDF-SHA-256(master, no salt, info = "parley/backup/check/v1"), 16 bytes. The server keeps it beside the backup,
//   so a wrong key is told at once, before anything is downloaded. It says nothing about master.
// - Each backup's data key = HKDF-SHA-256(master, salt = the backup's own 16 random bytes, info = "parley/backup/data/v1"),
//   used with AES-256-GCM. A new backup always has a new data key.
//
// Parts: the backup is one stream (JSON lines, gzipped where the browser can), cut into parts of CHUNK_BYTES. Each part is
// sealed on its own: its plaintext is a 4-byte length, the stream's bytes and zero padding. Every part but the last is
// exactly CHUNK_BYTES, and the last is padded to a multiple of PAD_BYTES, so the stored size says little about the exact
// length. The nonce is the part's index (the data key is never used for another backup), and the associated data names the
// format, the version, the account, the backup, the compression, the part's index and whether it is the last. So no part
// can be moved to another account, backup or position, a backup can't be cut short, and changing any of these fails.

export const CLOUD_BACKUP_VERSION = 1;
// The oldest format this code still opens.
export const CLOUD_BACKUP_MIN_VERSION = 1;
export const CHUNK_BYTES = 1 << 20;
export const PAD_BYTES = 64 << 10;
const FRAME_BYTES = 4;
const TAG_BYTES = 16;
// The most a sealed part can be.
export const SEALED_PART_MAX = CHUNK_BYTES + TAG_BYTES;
export const SALT_BYTES = 16;
export const CHECK_BYTES = 16;
export const PRF_SALT_BYTES = 32;

export const RECOVERY_DIGITS = 64;
const KEY_DIGITS = 60;

export type Compression = "gzip" | "none";

// The refusals a backup or a restore can end with, as codes (lib/i18n/ns/errors.ts has the words for each).
export type CloudBackupFailure =
  | "cloudBackup.keyShort"
  | "cloudBackup.keyLong"
  | "cloudBackup.keyTypo"
  | "cloudBackup.keyLetters"
  | "cloudBackup.wrongKey"
  | "cloudBackup.wrongPasskey"
  | "cloudBackup.damaged"
  | "cloudBackup.newer"
  | "cloudBackup.tooOld"
  | "cloudBackup.none"
  | "cloudBackup.noKey"
  | "cloudBackup.tooLarge"
  | "cloudBackup.tooMany"
  | "cloudBackup.network"
  | "cloudBackup.passkeyCancelled"
  | "cloudBackup.passkeyUnsupported"
  | "cloudBackup.failed";

export class CloudBackupError extends Error {
  readonly code: CloudBackupFailure;
  // Worth trying again: a dropped connection, or the server failing on its side.
  readonly retry: boolean;
  constructor(code: CloudBackupFailure, retry = false) {
    super(code);
    this.code = code;
    this.retry = retry;
  }
}

const encoder = new TextEncoder();

export function toB64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

// Standard or URL-safe base64, with or without padding. Throws on anything else.
export function fromB64(text: string): Uint8Array<ArrayBuffer> {
  const body = text.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (!/^[A-Za-z0-9+/]*$/.test(body) || body.length % 4 === 1) throw new CloudBackupError("cloudBackup.damaged");
  const binary = atob(body + "=".repeat((4 - (body.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function toB64Url(bytes: Uint8Array): string {
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(new ArrayBuffer(n)));
}

// ----- The recovery key -----

// Digits in the scripts people type them in (Devanagari, Gujarati, Bengali, Arabic and others), read as 0 to 9. Each block
// of ten digits starts at one of these code points.
const DIGIT_BLOCKS = [0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x17e0, 0x1810, 0xff10];

function digitOf(ch: string): string | null {
  if (ch >= "0" && ch <= "9") return ch;
  const cp = ch.codePointAt(0)!;
  for (const base of DIGIT_BLOCKS) if (cp >= base && cp <= base + 9) return String(cp - base);
  return null;
}

// The digits in some typed text, as 0 to 9, whatever script they were typed in. Everything else is dropped.
export function digitsIn(input: string): string {
  let out = "";
  for (const ch of input.normalize("NFKC")) {
    const d = digitOf(ch);
    if (d !== null) out += d;
  }
  return out;
}

// The 4 check digits for the 60 digits of a key: the first four bytes of a SHA-256, as a number under 10,000.
async function checkDigits(body: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(`parley/recovery-key/v1/${body}`)));
  const n = ((digest[0] << 24) | (digest[1] << 16) | (digest[2] << 8) | digest[3]) >>> 0;
  return String(n % 10_000).padStart(4, "0");
}

// A new recovery key: 60 random digits (about 199 bits) and 4 check digits, 64 in all.
export async function newRecoveryKey(): Promise<string> {
  let body = "";
  while (body.length < KEY_DIGITS) {
    for (const b of randomBytes(64)) {
      // 250 is the largest multiple of ten under 256, so every digit is equally likely.
      if (b < 250 && body.length < KEY_DIGITS) body += String(b % 10);
    }
  }
  return body + (await checkDigits(body));
}

// A key as typed: spaces, dashes and line breaks between digits are ignored, and digits in other scripts count. Returns the
// 64 digits, or throws: too few, too many, letters in it, or a check that fails (a digit typed wrong).
export async function parseRecoveryKey(input: string): Promise<string> {
  let digits = "";
  let letters = false;
  for (const ch of input.normalize("NFKC")) {
    const d = digitOf(ch);
    if (d !== null) digits += d;
    else if (!/[\s\-‐-―_.,·•/]/u.test(ch)) letters = true;
  }
  if (letters) throw new CloudBackupError("cloudBackup.keyLetters");
  if (digits.length < RECOVERY_DIGITS) throw new CloudBackupError("cloudBackup.keyShort");
  if (digits.length > RECOVERY_DIGITS) throw new CloudBackupError("cloudBackup.keyLong");
  if ((await checkDigits(digits.slice(0, KEY_DIGITS))) !== digits.slice(KEY_DIGITS)) throw new CloudBackupError("cloudBackup.keyTypo");
  return digits;
}

// The key in 16 groups of 4, as it is shown and written down.
export function recoveryGroups(key: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < key.length; i += 4) out.push(key.slice(i, i + 4));
  return out;
}

// The secret a recovery key gives: its digits, as bytes.
export function recoverySecret(key: string): Uint8Array<ArrayBuffer> {
  return new Uint8Array(encoder.encode(key));
}

// ----- Keys -----

async function hkdfBits(base: CryptoKey, salt: Uint8Array<ArrayBuffer>, info: string, bits: number): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info: encoder.encode(info) }, base, bits));
}

// The backup's master key, from the secret, the protection's salt and the account. Returned as an HKDF key that can't be read
// out of the browser, which the device keeps to make backups without asking for the secret again.
export async function masterKey(secret: Uint8Array<ArrayBuffer>, salt: Uint8Array<ArrayBuffer>, userId: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  const raw = await hkdfBits(base, salt, `parley/backup/master/v1/${userId}`, 256);
  try {
    return await crypto.subtle.importKey("raw", raw, "HKDF", false, ["deriveBits", "deriveKey"]);
  } finally {
    raw.fill(0);
  }
}

// The value the server keeps to tell a wrong key at once: 16 bytes from master, base64.
export async function keyCheck(master: CryptoKey): Promise<string> {
  return toB64(await hkdfBits(master, new Uint8Array(new ArrayBuffer(0)), "parley/backup/check/v1", CHECK_BYTES * 8));
}

// Compares two key checks without stopping at the first difference.
export function sameCheck(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// One backup's data key, from master and the backup's own salt.
export async function dataKey(master: CryptoKey, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt, info: encoder.encode("parley/backup/data/v1") },
    master,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

// ----- Parts -----

// What every part of one backup is bound to.
export interface PartContext {
  version: number;
  userId: string;
  backupId: string;
  compression: Compression;
}

function nonceOf(index: number): Uint8Array<ArrayBuffer> {
  const nonce = new Uint8Array(new ArrayBuffer(12));
  new DataView(nonce.buffer).setUint32(8, index >>> 0);
  new DataView(nonce.buffer).setUint32(4, Math.floor(index / 2 ** 32));
  return nonce;
}

function aadOf(ctx: PartContext, index: number, last: boolean): Uint8Array<ArrayBuffer> {
  return new Uint8Array(encoder.encode(`parley-backup/v${ctx.version}/${ctx.userId}/${ctx.backupId}/${ctx.compression}/${index}/${last ? "last" : "more"}`));
}

// The data a part can carry: every part but the last is full.
export const PART_DATA = CHUNK_BYTES - FRAME_BYTES;

// Seals one part. `data` is at most PART_DATA bytes, and exactly that for every part but the last.
export async function sealPart(key: CryptoKey, ctx: PartContext, index: number, last: boolean, data: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  if (data.length > PART_DATA || (!last && data.length !== PART_DATA)) throw new Error("cloud backup: a part's data is the wrong size");
  const used = FRAME_BYTES + data.length;
  const size = last ? Math.min(CHUNK_BYTES, Math.ceil(used / PAD_BYTES) * PAD_BYTES) : CHUNK_BYTES;
  const frame = new Uint8Array(new ArrayBuffer(size));
  new DataView(frame.buffer).setUint32(0, data.length);
  frame.set(data, FRAME_BYTES);
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonceOf(index), additionalData: aadOf(ctx, index, last), tagLength: 128 }, key, frame);
  return new Uint8Array(sealed);
}

// Opens one part, and returns the data it carries. A part that doesn't open (a wrong key, a damaged or moved part) or whose
// frame doesn't add up is "damaged".
export async function openPart(key: CryptoKey, ctx: PartContext, index: number, last: boolean, sealed: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  if (sealed.length < TAG_BYTES + FRAME_BYTES || sealed.length > SEALED_PART_MAX) throw new CloudBackupError("cloudBackup.damaged");
  let frame: Uint8Array<ArrayBuffer>;
  try {
    frame = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonceOf(index), additionalData: aadOf(ctx, index, last), tagLength: 128 }, key, sealed));
  } catch {
    throw new CloudBackupError("cloudBackup.damaged");
  }
  const length = new DataView(frame.buffer).getUint32(0);
  if (FRAME_BYTES + length > frame.length || (!last && (frame.length !== CHUNK_BYTES || length !== PART_DATA))) throw new CloudBackupError("cloudBackup.damaged");
  return frame.subarray(FRAME_BYTES, FRAME_BYTES + length);
}

// Cuts a stream of bytes into parts and seals each as it fills. `flush` seals what is left as the last part (which may carry
// nothing), so a reader always meets a part marked last.
export class PartWriter {
  private buffer = new Uint8Array(new ArrayBuffer(PART_DATA));
  private used = 0;
  private index = 0;
  private readonly key: CryptoKey;
  private readonly ctx: PartContext;
  private readonly emit: (sealed: Uint8Array<ArrayBuffer>, index: number) => Promise<void>;
  // Plain fields, not constructor parameters, so Node can run this file by stripping its types (the unit test does).
  constructor(key: CryptoKey, ctx: PartContext, emit: (sealed: Uint8Array<ArrayBuffer>, index: number) => Promise<void>) {
    this.key = key;
    this.ctx = ctx;
    this.emit = emit;
  }

  async write(bytes: Uint8Array): Promise<void> {
    let at = 0;
    while (at < bytes.length) {
      const take = Math.min(PART_DATA - this.used, bytes.length - at);
      this.buffer.set(bytes.subarray(at, at + take), this.used);
      this.used += take;
      at += take;
      if (this.used === PART_DATA) {
        const sealed = await sealPart(this.key, this.ctx, this.index, false, this.buffer);
        this.used = 0;
        await this.emit(sealed, this.index++);
      }
    }
  }

  // Seals the last part. Returns how many parts there are.
  async flush(): Promise<number> {
    const sealed = await sealPart(this.key, this.ctx, this.index, true, this.buffer.subarray(0, this.used));
    this.used = 0;
    await this.emit(sealed, this.index++);
    return this.index;
  }
}

// ----- What is inside -----

// The first line of a backup's stream: what it is, for whom, and when it was made (the device's clock), sealed with the rest so
// the server can't change it. The restore screen shows this date, not the server's.
export interface BackupHeader {
  k: "parley-backup";
  v: number;
  u: string;
  id: string;
  at: number;
  videos: boolean;
}

// The last line: how many of each kind of line came before, so a backup cut short at a line boundary is caught too.
export interface BackupTrailer {
  end: { m: number; s: number };
}

export function checkHeader(value: unknown, ctx: PartContext, madeAt: number): BackupHeader {
  const h = value as Partial<BackupHeader> | null;
  if (!h || h.k !== "parley-backup" || typeof h.v !== "number") throw new CloudBackupError("cloudBackup.damaged");
  if (h.v > CLOUD_BACKUP_VERSION) throw new CloudBackupError("cloudBackup.newer");
  if (h.v !== ctx.version || h.u !== ctx.userId || h.id !== ctx.backupId || h.at !== madeAt || typeof h.videos !== "boolean") throw new CloudBackupError("cloudBackup.damaged");
  return h as BackupHeader;
}

// Whether this code can open a backup of a given format version: a newer one needs a newer Parley, and one older than the
// oldest still read can't be restored.
export function versionProblem(version: number): CloudBackupFailure | null {
  if (!Number.isInteger(version) || version < 1) return "cloudBackup.damaged";
  if (version > CLOUD_BACKUP_VERSION) return "cloudBackup.newer";
  if (version < CLOUD_BACKUP_MIN_VERSION) return "cloudBackup.tooOld";
  return null;
}
