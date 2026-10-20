// Frame encryption for group calls (AES-256-GCM, in the spirit of SFrame). The browser hands each encoded audio or video
// frame to the worker in call-frames.js, which encrypts it before it is sent and decrypts it after it is received. The
// media server forwards the bytes and can't read them. The codec's own header stays in the clear, so the server can still
// tell a keyframe from a delta frame and forward it as it is.
//
// Frame layout:
//   byte 0       version (1)
//   byte 1       how many bytes after the header stay in the clear (the codec's header)
//   bytes 2-5    key id, big-endian: which of the sender's keys made this frame
//   bytes 6-17   IV, random for each frame
//   next N       the clear bytes
//   the rest     AES-GCM ciphertext of everything after the clear bytes, with its 16-byte tag
// The header, clear bytes included, is the additional data. Changing any of it makes the frame fail to decrypt.

export const FRAME_VERSION = 1;
export const HEADER_BYTES = 18;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MAX_CLEAR = 255;

// VP8 (the video codec the media server carries) starts each frame with an uncompressed chunk: 10 bytes on a keyframe
// (frame tag, start code and size), 3 bytes on a delta frame. Opus audio has none, so none is left in the clear.
export function clearBytesFor(kind, frameType) {
  if (kind !== "video") return 0;
  return frameType === "key" ? 10 : 3;
}

export function importFrameKey(raw) {
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

// The key id of a frame this module made, or null when the bytes can't be one.
export function keyIdOf(data) {
  if (data.length < HEADER_BYTES || data[0] !== FRAME_VERSION) return null;
  return new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(2);
}

// Encrypts one frame's bytes with the sender's key. Returns the bytes to send.
export async function encryptFrame(data, key, keyId, clear) {
  const n = Math.min(clear, MAX_CLEAR, data.length);
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const header = new Uint8Array(HEADER_BYTES + n);
  header[0] = FRAME_VERSION;
  header[1] = n;
  new DataView(header.buffer).setUint32(2, keyId >>> 0);
  header.set(iv, 6);
  header.set(data.subarray(0, n), HEADER_BYTES);
  const body = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: header, tagLength: 128 }, key, data.subarray(n));
  const out = new Uint8Array(header.length + body.byteLength);
  out.set(header, 0);
  out.set(new Uint8Array(body), header.length);
  return out;
}

// Decrypts one frame's bytes. Throws when the frame isn't well formed, or the key isn't the one that made it.
export async function decryptFrame(data, key) {
  if (data.length < HEADER_BYTES + TAG_BYTES || data[0] !== FRAME_VERSION) throw new Error("not a frame");
  const n = data[1];
  const headerLength = HEADER_BYTES + n;
  if (data.length < headerLength + TAG_BYTES) throw new Error("short frame");
  const iv = data.subarray(6, HEADER_BYTES);
  const body = await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: data.subarray(0, headerLength), tagLength: 128 }, key, data.subarray(headerLength));
  const out = new Uint8Array(n + body.byteLength);
  out.set(data.subarray(HEADER_BYTES, headerLength), 0);
  out.set(new Uint8Array(body), n);
  return out;
}
