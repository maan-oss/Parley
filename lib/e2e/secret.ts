// Small values sealed under a content key, in the browser (Web Crypto). A content key is 32 random bytes, used with AES-256-GCM.
// The key travels to the people a message is sent to inside the message's payload (meta.key, lib/e2e/envelope.ts), so the server
// never holds it. Each seal uses a fresh 12-byte nonce. The sealed text is "n.c": the nonce and the ciphertext with its tag, each
// in base64url. Files keep their own format (lib/e2e/media.ts); this one is for values such as a live location's position.
import { toBase64 } from "./media";

const KEY_BYTES = 32;
const NONCE_BYTES = 12;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

// A new content key, as base64.
export function newKey(): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(KEY_BYTES)));
}

function base64urlOf(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Standard or URL-safe base64, with or without padding.
function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const standard = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(standard + "=".repeat((4 - (standard.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function importKey(key: string, use: "encrypt" | "decrypt"): Promise<CryptoKey> {
  const raw = bytesOf(key);
  if (raw.length !== KEY_BYTES) throw new Error("secret: a content key is 32 bytes");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [use]);
}

// Seals a JSON value under a content key. Returns the "n.c" text.
export async function sealWith(key: string, value: unknown): Promise<string> {
  const aes = await importKey(key, "encrypt");
  const nonce = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, encoder.encode(JSON.stringify(value)));
  return `${base64urlOf(nonce)}.${base64urlOf(new Uint8Array(cipher))}`;
}

// Opens a sealed value. Null when the text is malformed, the key is wrong, or the value doesn't open.
export async function openWith<T = unknown>(key: string, text: string): Promise<T | null> {
  try {
    const [nonce, cipher, ...rest] = text.split(".");
    if (!nonce || !cipher || rest.length > 0) return null;
    const iv = bytesOf(nonce);
    if (iv.length !== NONCE_BYTES) return null;
    const aes = await importKey(key, "decrypt");
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, aes, bytesOf(cipher));
    return JSON.parse(decoder.decode(plain)) as T;
  } catch {
    return null;
  }
}
