// The way in when the face can't be seen (dark, a mask, no camera): the device's own lock, so there is no other passcode to
// learn. In the Parley apps that is the phone's fingerprint, face or screen lock (@aparajita/capacitor-biometric-auth, with the
// screen lock allowed). In a browser it is the computer's or phone's own lock through a passkey made for this alone (Windows
// Hello, Touch ID, the phone's screen lock), checked here: the passkey's public key is kept with the app lock, and each answer is
// checked against it, its challenge and the "user verified" flag. Where there is neither, the app lock falls back to a PIN.
import { askingDevice } from "../device-ask";
import { isNativeShell } from "../native/files";

export type DeviceLockKind = "native" | "passkey";
export interface PasskeyLock {
  id: string;
  key: string;
  alg: number;
}

function b64(bytes: ArrayBuffer | Uint8Array): string {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of u) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(text: string): Uint8Array<ArrayBuffer> {
  const s = atob(text);
  const out = new Uint8Array(new ArrayBuffer(s.length));
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
const b64url = (bytes: ArrayBuffer | Uint8Array) => b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Which device lock this device has, or null for none.
export async function deviceLockKind(): Promise<DeviceLockKind | null> {
  if (await isNativeShell()) {
    try {
      const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
      const b = await BiometricAuth.checkBiometry();
      return b.isAvailable || b.deviceIsSecure ? "native" : null;
    } catch {
      return null;
    }
  }
  try {
    if (typeof PublicKeyCredential === "undefined" || !window.isSecureContext) return null;
    return (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) ? "passkey" : null;
  } catch {
    return null;
  }
}

async function askNative(reason: string): Promise<boolean> {
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    await BiometricAuth.authenticate({ reason, androidTitle: reason, allowDeviceCredential: true });
    return true;
  } catch {
    return false;
  }
}

// Makes the passkey that stands for this device's lock. Null when it was cancelled or refused.
export async function makePasskeyLock(label: string): Promise<PasskeyLock | null> {
  return askingDevice(() => makePasskey(label));
}
async function makePasskey(label: string): Promise<PasskeyLock | null> {
  try {
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        rp: { name: "Parley", id: location.hostname },
        user: { id: crypto.getRandomValues(new Uint8Array(16)), name: label, displayName: label },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 },
        ],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged", requireResidentKey: false },
        attestation: "none",
        timeout: 90_000,
      },
    })) as PublicKeyCredential | null;
    if (!cred) return null;
    const res = cred.response as AuthenticatorAttestationResponse;
    const spki = res.getPublicKey?.();
    const alg = res.getPublicKeyAlgorithm?.();
    if (!spki || (alg !== -7 && alg !== -257)) return null;
    return { id: b64(cred.rawId), key: b64(spki), alg };
  } catch {
    return null;
  }
}

// An ES256 signature comes DER-encoded; Web Crypto wants r and s side by side, 32 bytes each.
function derToRaw(der: Uint8Array): Uint8Array<ArrayBuffer> | null {
  if (der[0] !== 0x30) return null;
  let i = 2;
  if (der[1] & 0x80) i = 2 + (der[1] & 0x7f);
  const part = (): Uint8Array | null => {
    if (der[i] !== 0x02) return null;
    const len = der[i + 1];
    let v = der.slice(i + 2, i + 2 + len);
    i += 2 + len;
    while (v.length > 32 && v[0] === 0) v = v.slice(1);
    if (v.length > 32) return null;
    const out = new Uint8Array(32);
    out.set(v, 32 - v.length);
    return out;
  };
  const r = part();
  const s = part();
  if (!r || !s) return null;
  const out = new Uint8Array(new ArrayBuffer(64));
  out.set(r, 0);
  out.set(s, 32);
  return out;
}

async function askPasskey(lock: PasskeyLock): Promise<boolean> {
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const got = (await navigator.credentials.get({
      publicKey: { challenge, rpId: location.hostname, allowCredentials: [{ type: "public-key", id: unb64(lock.id) }], userVerification: "required", timeout: 90_000 },
    })) as PublicKeyCredential | null;
    if (!got || b64(got.rawId) !== lock.id) return false;
    const res = got.response as AuthenticatorAssertionResponse;
    const client = JSON.parse(new TextDecoder().decode(res.clientDataJSON)) as { type?: string; challenge?: string; origin?: string };
    if (client.type !== "webauthn.get" || client.challenge !== b64url(challenge) || client.origin !== location.origin) return false;
    const auth = new Uint8Array(res.authenticatorData);
    // The flags byte: user present (1) and user verified (4) must both be set.
    if (auth.length < 37 || (auth[32] & 0x05) !== 0x05) return false;
    const rpHash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(location.hostname)));
    if (!rpHash.every((b, i) => b === auth[i])) return false;
    const clientHash = new Uint8Array(await crypto.subtle.digest("SHA-256", res.clientDataJSON));
    const signed = new Uint8Array(auth.length + clientHash.length);
    signed.set(auth, 0);
    signed.set(clientHash, auth.length);
    const sig = new Uint8Array(res.signature);
    if (lock.alg === -7) {
      const key = await crypto.subtle.importKey("spki", unb64(lock.key), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      const raw = derToRaw(sig);
      return !!raw && (await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, raw, signed));
    }
    const key = await crypto.subtle.importKey("spki", unb64(lock.key), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, signed);
  } catch {
    return false;
  }
}

// Asks for the device's lock. True only when the device says it was the person.
export async function askDeviceLock(passkey: PasskeyLock | undefined, reason: string): Promise<boolean> {
  return askingDevice(async () => {
    if (await isNativeShell()) return askNative(reason);
    return passkey ? askPasskey(passkey) : false;
  });
}

// What the device's lock is called, for the buttons: "Windows Hello", "Touch ID", "screen lock".
export function deviceLockName(): "windows" | "mac" | "phone" {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  if (/Windows/.test(ua)) return "windows";
  if (/Macintosh/.test(ua) && !/Mobile/.test(ua)) return "mac";
  return "phone";
}
