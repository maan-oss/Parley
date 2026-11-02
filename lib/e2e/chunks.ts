// Large files (format 2 in a message's file key, lib/e2e/media.ts). A file is cut into parts of 4 MiB of plaintext,
// and each part is sealed on its own with AES-256-GCM under the file's key. The server keeps each sealed part as one
// row (lib/server/uploads.ts), so neither side ever has to hold a whole file. public/sw-core.js opens the parts with the
// same rules; its copy of these numbers and layouts must change with this file.
//
// Stored size: a part of n bytes of plaintext is stored as n + 16 bytes (its AES-GCM tag). A file of S bytes has
// ceil(S / 4 MiB) parts (one for an empty file), so it takes S + 16 * ceil(S / 4 MiB) bytes on the server.
//
// Nonce (12 bytes): the file's 8-byte random prefix (kept in its key record), then the part's index as 4 bytes, big-endian.
// Additional data (16 bytes): the part's index, the part count and the file's size in plaintext bytes, as 4, 4 and 8
// big-endian bytes. A part that is moved, dropped or cut short doesn't open.

export const PART_BYTES = 4 * 1024 * 1024;
const TAG_BYTES = 16;
export const PREFIX_BYTES = 8;
export const SEALED_PART_BYTES = PART_BYTES + TAG_BYTES;
// Largest file, in any kind of message: 4 GB (4 × 1024³ bytes), twice WhatsApp's 2 GB. Chunked, so it never sits in
// memory whole (1,024 parts at most). The size is 8 bytes of each part's additional data, so it is not bound to 32 bits.
export const MAX_FILE_GB = 4;
export const MAX_FILE_BYTES = MAX_FILE_GB * 1024 * 1024 * 1024;
// The most a single request may carry: view once files (one blob, served once) and the photos of profiles and statuses.
export const SINGLE_FILE_BYTES = 12 * 1024 * 1024;

const TWO_POW_32 = 4294967296;

export function partCount(size: number): number {
  return Math.max(1, Math.ceil(size / PART_BYTES));
}

// The plaintext length of part idx: a full part, except the last, which may be shorter.
export function plainPartBytes(size: number, idx: number): number {
  const parts = partCount(size);
  return idx < parts - 1 ? PART_BYTES : size - PART_BYTES * (parts - 1);
}

export function sealedPartBytes(size: number, idx: number): number {
  return plainPartBytes(size, idx) + TAG_BYTES;
}

// The total stored for a file of this many plaintext bytes.
export function sealedBytes(size: number): number {
  return size + TAG_BYTES * partCount(size);
}

function partNonce(prefix: Uint8Array, idx: number): Uint8Array<ArrayBuffer> {
  const nonce = new Uint8Array(12);
  nonce.set(prefix.subarray(0, PREFIX_BYTES), 0);
  new DataView(nonce.buffer).setUint32(8, idx);
  return nonce;
}

function partAdditionalData(idx: number, parts: number, size: number): Uint8Array<ArrayBuffer> {
  const aad = new Uint8Array(16);
  const view = new DataView(aad.buffer);
  view.setUint32(0, idx);
  view.setUint32(4, parts);
  view.setUint32(8, Math.floor(size / TWO_POW_32));
  view.setUint32(12, size % TWO_POW_32);
  return aad;
}

export function randomPrefix(): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(PREFIX_BYTES));
}

export function partKey(raw: Uint8Array, usage: "encrypt" | "decrypt"): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new Uint8Array(raw), "AES-GCM", false, [usage]);
}

// Opens one sealed part (its ciphertext followed by its tag) into its plaintext. Throws when it doesn't open: the wrong
// key, or a part moved, dropped or cut short.
export async function openPart(key: CryptoKey, prefix: Uint8Array, idx: number, parts: number, size: number, sealed: Uint8Array<ArrayBuffer>): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: partNonce(prefix, idx), additionalData: partAdditionalData(idx, parts, size), tagLength: 128 }, key, sealed);
}

// Seals one part (plain is its plaintext). The result is the part's ciphertext followed by its tag.
export async function sealPart(key: CryptoKey, prefix: Uint8Array, idx: number, parts: number, size: number, plain: ArrayBuffer): Promise<Uint8Array<ArrayBuffer>> {
  const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv: partNonce(prefix, idx), additionalData: partAdditionalData(idx, parts, size), tagLength: 128 }, key, plain);
  return new Uint8Array(out);
}
