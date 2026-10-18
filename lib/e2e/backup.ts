// An encrypted backup of the messages this browser has read, as one file the person keeps. The file is sealed with a
// passphrase the person chooses (PBKDF2-SHA-256 to make the key, AES-256-GCM to seal the text), so the file itself is
// unreadable without it. Parley never receives the file or the passphrase: the backup is made and opened in the
// browser, and only the person who has it can restore it.
//
// This module doesn't touch the browser's store or the server. lib/e2e/backup-flow.ts does that, and is the one place
// the messages are read and written. No imports from the app here, apart from types, so the tests can run it alone
// (e2e/backup-crypto.mjs).

import type { Payload } from "./envelope";

export const BACKUP_FORMAT = "parley-backup";
export const BACKUP_VERSION = 1;
// How many times the passphrase is stretched. A higher number makes guessing slower, and costs about a second on a phone.
export const BACKUP_ITERATIONS = 600_000;
export const MIN_PASSPHRASE = 8;

export interface BackupEntry {
  // The message's id, and the text and details this browser had for it (the same shape as a history batch's item).
  id: string;
  p: Payload;
}

export interface BackupContents {
  v: typeof BACKUP_VERSION;
  // The account the messages belong to. A backup restores only into that account.
  userId: string;
  createdAt: number;
  entries: BackupEntry[];
}

// The failures the backup can report, as codes (lib/i18n/ns/errors.ts has the words for each).
export type BackupFailure = "backup.notBackup" | "backup.unsupported" | "backup.wrongPassphrase" | "backup.otherAccount" | "backup.passphraseShort";

export class BackupError extends Error {
  readonly code: BackupFailure;
  constructor(code: BackupFailure) {
    super(code);
    this.code = code;
  }
}

interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  kdf: { name: "PBKDF2"; hash: "SHA-256"; iterations: number; salt: string };
  cipher: { name: "AES-GCM"; iv: string };
  data: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

// The header is authenticated: changing its settings (say, the iteration count) makes the file fail to open.
function headerOf(file: Omit<BackupFile, "data">): Uint8Array<ArrayBuffer> {
  return new Uint8Array(new TextEncoder().encode(JSON.stringify(file)));
}

async function keyFor(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number, usage: KeyUsage[]): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    usage,
  );
}

export function passphraseProblem(passphrase: string): BackupFailure | null {
  return passphrase.length >= MIN_PASSPHRASE ? null : "backup.passphraseShort";
}

// The backup as the text of a file. The passphrase must be at least MIN_PASSPHRASE characters.
export async function sealBackup(contents: BackupContents, passphrase: string, iterations = BACKUP_ITERATIONS): Promise<string> {
  const problem = passphraseProblem(passphrase);
  if (problem) throw new BackupError(problem);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const header: Omit<BackupFile, "data"> = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    kdf: { name: "PBKDF2", hash: "SHA-256", iterations, salt: bytesToBase64(salt) },
    cipher: { name: "AES-GCM", iv: bytesToBase64(iv) },
  };
  const key = await keyFor(passphrase, salt, iterations, ["encrypt"]);
  const plain = new Uint8Array(new TextEncoder().encode(JSON.stringify(contents)));
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: headerOf(header) }, key, plain);
  const file: BackupFile = { ...header, data: bytesToBase64(new Uint8Array(sealed)) };
  return JSON.stringify(file);
}

// Reads a backup file. Throws BackupError: not a backup, a newer format, a wrong passphrase (or a damaged file, which
// the same check catches), or a backup made for another account when `forUser` is given.
export async function openBackup(text: string, passphrase: string, forUser?: string): Promise<BackupContents> {
  let file: BackupFile;
  try {
    file = JSON.parse(text) as BackupFile;
  } catch {
    throw new BackupError("backup.notBackup");
  }
  if (!file || typeof file !== "object" || file.format !== BACKUP_FORMAT) throw new BackupError("backup.notBackup");
  if (file.version !== BACKUP_VERSION) throw new BackupError("backup.unsupported");
  const { kdf, cipher } = file;
  if (!kdf || kdf.name !== "PBKDF2" || kdf.hash !== "SHA-256" || !cipher || cipher.name !== "AES-GCM") throw new BackupError("backup.notBackup");
  if (!Number.isInteger(kdf.iterations) || kdf.iterations < 100_000 || kdf.iterations > 5_000_000) throw new BackupError("backup.notBackup");
  if (typeof kdf.salt !== "string" || typeof cipher.iv !== "string" || typeof file.data !== "string") throw new BackupError("backup.notBackup");
  const salt = base64ToBytes(kdf.salt);
  const iv = base64ToBytes(cipher.iv);
  if (salt.length !== 16 || iv.length !== 12) throw new BackupError("backup.notBackup");
  const header: Omit<BackupFile, "data"> = { format: file.format, version: file.version, kdf, cipher };

  let plain: ArrayBuffer;
  try {
    const key = await keyFor(passphrase, salt, kdf.iterations, ["decrypt"]);
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: headerOf(header) }, key, base64ToBytes(file.data));
  } catch {
    throw new BackupError("backup.wrongPassphrase");
  }

  let contents: BackupContents;
  try {
    contents = JSON.parse(new TextDecoder().decode(plain)) as BackupContents;
  } catch {
    throw new BackupError("backup.notBackup");
  }
  if (!contents || contents.v !== BACKUP_VERSION || typeof contents.userId !== "string" || !Array.isArray(contents.entries)) {
    throw new BackupError("backup.notBackup");
  }
  for (const entry of contents.entries) {
    if (!entry || typeof entry.id !== "string" || !entry.p || typeof entry.p !== "object") throw new BackupError("backup.notBackup");
  }
  if (forUser !== undefined && contents.userId !== forUser) throw new BackupError("backup.otherAccount");
  return contents;
}
