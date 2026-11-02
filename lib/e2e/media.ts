// Files in messages are encrypted before they are uploaded. Each file gets its own AES-256-GCM key, which travels
// inside the message's encrypted text (lib/e2e/flow.ts). A file sent in one request (a view once file) is stored as the
// 12-byte nonce followed by the ciphertext. A larger file is stored as sealed parts (format 2, lib/e2e/chunks.ts), and its
// key record says so. The service worker (public/sw-core.js) decrypts a file when the page asks for it, using the key stored here.
import { PREFIX_BYTES, partCount } from "./chunks";
import type { PayloadMedia } from "./envelope";
import { getItem, setItem } from "./store";

const NONCE_BYTES = 12;

interface MediaKey {
  // The raw AES-256 key.
  key: Uint8Array;
  // The file's real type, which the server doesn't know (it stores the file as application/octet-stream).
  mime: string;
  // A view once file is decrypted once and never kept by the browser (public/sw-core.js).
  once?: boolean;
  // A file in parts (format 2): its size in plaintext bytes, its part count, and the prefix of its nonces.
  format?: 2;
  size?: number;
  parts?: number;
  prefix?: Uint8Array;
  // Sealed and kept on this device while offline, not on the server yet (components/parley/upload.ts). The service worker
  // never asks the server about such a file, nor takes it off this device, until it has gone.
  waiting?: boolean;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

// Encrypts a file's bytes for one request. Returns the blob to upload and the key that opens it.
export async function encryptFile(blob: Blob): Promise<{ data: Blob; key: Uint8Array }> {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const aes = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, await blob.arrayBuffer());
  return { data: new Blob([nonce, cipher], { type: "application/octet-stream" }), key: raw };
}

export async function rememberMediaKey(id: string, record: MediaKey): Promise<void> {
  await setItem("media", id, record);
}

export async function mediaKey(id: string): Promise<MediaKey | undefined> {
  return getItem<MediaKey>("media", id);
}

// A file's key as a message carries it (Payload.media in lib/e2e/envelope.ts).
export function payloadMediaOf(record: MediaKey, once: boolean): PayloadMedia {
  return {
    k: toBase64(record.key),
    t: record.mime,
    ...(once ? { once: true } : {}),
    ...(record.format === 2 && record.prefix ? { format: 2, size: record.size, parts: record.parts, prefix: toBase64(record.prefix) } : {}),
  };
}

// The key record for a file a message carries, or null when the record doesn't describe a file this browser can open.
export function mediaRecordOf(m: PayloadMedia): MediaKey | null {
  const key = fromBase64(m.k);
  if (m.format === undefined) return { key, mime: m.t, once: m.once };
  if (m.format !== 2) return null;
  const prefix = typeof m.prefix === "string" ? fromBase64(m.prefix) : new Uint8Array(0);
  const size = m.size;
  if (typeof size !== "number" || !Number.isSafeInteger(size) || size < 1) return null;
  if (m.parts !== partCount(size) || prefix.length !== PREFIX_BYTES) return null;
  return { key, mime: m.t, once: m.once, format: 2, size, parts: m.parts, prefix };
}
