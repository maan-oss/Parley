// A status update's poll sticker, the browser side. Its results are for the poster alone: each poll has a key pair of its own
// (ECDH on P-256, Web Crypto). The public half goes in the update's sealed content, so everyone who may see the update can seal
// a vote to it; the private half goes only to the poster's own devices, inside their envelope of the update's key
// (lib/e2e/flow.ts). A vote is sealed to the public half with a one-off key pair of the voter's (ECIES: ECDH, then HKDF-SHA-256,
// then AES-256-GCM), bound to the update and the voter, so nobody else who may see the update can read it, and the server can't
// pass one person's vote off as another's. The server keeps who voted and the sealed vote, never the option.
//
// The voter also keeps their own pick, sealed under the update's own key (the "nonce.ciphertext" form of lib/e2e/secret.ts), so
// their other devices show it. No runtime imports, so the unit checks (e2e/status-rules.mjs) can run it on its own.

const CURVE = { name: "ECDH", namedCurve: "P-256" } as const;
const INFO = new TextEncoder().encode("parley status poll vote v1");
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function b64url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const standard = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(standard + "=".repeat((4 - (standard.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export interface PollKeys {
  // The public key, raw (uncompressed point), base64url.
  pub: string;
  // The private key as JWK text ({ d, x, y }).
  priv: string;
}

export async function newPollKeys(): Promise<PollKeys> {
  const pair = (await crypto.subtle.generateKey(CURVE, true, ["deriveBits"])) as CryptoKeyPair;
  const pub = b64url(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
  const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  return { pub, priv: JSON.stringify({ d: jwk.d, x: jwk.x, y: jwk.y }) };
}

// The AES key both sides arrive at from one ECDH secret. The one-off public key is the salt, so each vote's key is its own.
async function aesFrom(secret: ArrayBuffer, salt: Uint8Array<ArrayBuffer>, use: "encrypt" | "decrypt"): Promise<CryptoKey> {
  const hk = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: INFO }, hk, { name: "AES-GCM", length: 256 }, false, [use]);
}

const bound = (statusId: string, voterId: string) => encoder.encode(`${statusId}:${voterId}`);

// A vote for option `choice`, sealed to the poll's public key: "epk.nonce.ciphertext", each base64url.
export async function sealPollVote(pub: string, statusId: string, voterId: string, choice: number): Promise<string> {
  const peer = await crypto.subtle.importKey("raw", bytesOf(pub), CURVE, false, []);
  const own = (await crypto.subtle.generateKey(CURVE, true, ["deriveBits"])) as CryptoKeyPair;
  const epk = new Uint8Array(await crypto.subtle.exportKey("raw", own.publicKey));
  const secret = await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, own.privateKey, 256);
  const aes = await aesFrom(secret, epk, "encrypt");
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: bound(statusId, voterId) }, aes, encoder.encode(JSON.stringify({ c: choice })));
  return `${b64url(epk)}.${b64url(nonce)}.${b64url(new Uint8Array(cipher))}`;
}

const privateKeys = new Map<string, Promise<CryptoKey | null>>();
function importPrivate(priv: string): Promise<CryptoKey | null> {
  let key = privateKeys.get(priv);
  if (!key) {
    key = (async () => {
      try {
        const { d, x, y } = JSON.parse(priv) as { d: string; x: string; y: string };
        return await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d, x, y, ext: true }, CURVE, false, ["deriveBits"]);
      } catch {
        return null;
      }
    })();
    privateKeys.set(priv, key);
  }
  return key;
}

// Opens one vote with the poll's private key. Null when it doesn't open (not sealed for this poll, this update or this voter),
// or isn't one of the poll's `options` options.
export async function openPollVote(priv: string, statusId: string, voterId: string, cipher: string, options: number): Promise<number | null> {
  try {
    const [epkText, nonceText, body, ...rest] = cipher.split(".");
    if (!epkText || !nonceText || !body || rest.length) return null;
    const key = await importPrivate(priv);
    if (!key) return null;
    const epk = bytesOf(epkText);
    const peer = await crypto.subtle.importKey("raw", epk, CURVE, false, []);
    const secret = await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, key, 256);
    const aes = await aesFrom(secret, epk, "decrypt");
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytesOf(nonceText), additionalData: bound(statusId, voterId) }, aes, bytesOf(body));
    const value = JSON.parse(decoder.decode(plain)) as { c?: unknown };
    return Number.isInteger(value.c) && (value.c as number) >= 0 && (value.c as number) < options ? (value.c as number) : null;
  } catch {
    return null;
  }
}

// The voter's own copy of their pick, under the update's own key (32 bytes, base64): AES-256-GCM with a fresh nonce, as
// lib/e2e/secret.ts seals a value.
async function statusAes(statusKey: string, use: "encrypt" | "decrypt"): Promise<CryptoKey> {
  const raw = bytesOf(statusKey);
  if (raw.length !== 32) throw new Error("status-poll: the update's key is 32 bytes");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [use]);
}

export async function sealOwnVote(statusKey: string, choice: number): Promise<string> {
  const aes = await statusAes(statusKey, "encrypt");
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, encoder.encode(JSON.stringify({ c: choice })));
  return `${b64url(nonce)}.${b64url(new Uint8Array(cipher))}`;
}

export async function openOwnVote(statusKey: string, sealed: string, options: number): Promise<number | null> {
  try {
    const [nonce, body, ...rest] = sealed.split(".");
    if (!nonce || !body || rest.length) return null;
    const aes = await statusAes(statusKey, "decrypt");
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytesOf(nonce) }, aes, bytesOf(body));
    const c = (JSON.parse(decoder.decode(plain)) as { c?: unknown }).c;
    return Number.isInteger(c) && (c as number) >= 0 && (c as number) < options ? (c as number) : null;
  } catch {
    return null;
  }
}
