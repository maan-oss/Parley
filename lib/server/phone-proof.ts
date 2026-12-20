import "server-only";
import { X509Certificate, createPublicKey, verify } from "node:crypto";

// Proving a phone number at sign-up, as Signal does: the number is checked by a text message and then kept hidden. People
// still find each other by username; the number is never shown, and is found by only for those who turn that on.
//
// The text message is sent by Firebase Authentication (project PHONE_PROOF_PROJECT), from the browser or the Android app.
// What comes back here is Firebase's signed ID token, which says which number answered the code. It is checked with
// Google's published certificates and Node's own crypto: no key of ours is involved, and nothing is installed.
//
// Off until PHONE_PROOF_PROJECT is set: sign-up then works as before (a number is optional outside India).

const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

export interface PhoneProofConfig {
  required: boolean;
  // The browser's Firebase settings (public by design: they name the project, they grant nothing).
  web: { apiKey: string; authDomain: string; projectId: string; appId: string } | null;
}

export function phoneProofProject(): string | null {
  const id = process.env.PHONE_PROOF_PROJECT?.trim();
  return id && /^[a-z0-9-]{4,40}$/.test(id) ? id : null;
}

export function phoneProofConfig(): PhoneProofConfig {
  const projectId = phoneProofProject();
  if (!projectId) return { required: false, web: null };
  const apiKey = process.env.PHONE_PROOF_WEB_API_KEY?.trim() ?? "";
  const appId = process.env.PHONE_PROOF_WEB_APP_ID?.trim() ?? "";
  const authDomain = process.env.PHONE_PROOF_AUTH_DOMAIN?.trim() || `${projectId}.firebaseapp.com`;
  return { required: true, web: apiKey && appId ? { apiKey, authDomain, projectId, appId } : null };
}

// A token as the apps send it: three base64url parts. The Android app sends it in sign-up's phone field (the engine's own
// field), so a value of this shape there is a proof, not a typed number.
export function looksLikeProof(value: unknown): value is string {
  return typeof value === "string" && value.length > 100 && value.length < 4096 && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(value);
}

let certs: { until: number; keys: Map<string, ReturnType<typeof createPublicKey>> } | null = null;

async function signingKeys(): Promise<Map<string, ReturnType<typeof createPublicKey>>> {
  if (certs && certs.until > Date.now()) return certs.keys;
  const res = await fetch(CERTS_URL, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`certs ${res.status}`);
  const body = (await res.json()) as Record<string, string>;
  const keys = new Map<string, ReturnType<typeof createPublicKey>>();
  for (const [kid, pem] of Object.entries(body)) keys.set(kid, new X509Certificate(pem).publicKey);
  // Kept as long as Google says (Cache-Control max-age), at most a day.
  const age = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  certs = { until: Date.now() + Math.min(age, 86_400) * 1000, keys };
  return keys;
}

const part = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Record<string, unknown>;

// The number a Firebase ID token proves, as international digits (61412345678), or null when the token isn't a valid,
// fresh proof of a phone number for our project.
export async function phoneFromProof(token: string): Promise<string | null> {
  const project = phoneProofProject();
  if (!project || !looksLikeProof(token)) return null;
  const [h, p, s] = token.split(".");
  try {
    const header = part(h);
    const claims = part(p);
    if (header.alg !== "RS256" || typeof header.kid !== "string") return null;
    const now = Math.floor(Date.now() / 1000);
    if (claims.aud !== project || claims.iss !== `https://securetoken.google.com/${project}`) return null;
    if (typeof claims.exp !== "number" || claims.exp < now - 30) return null;
    if (typeof claims.iat !== "number" || claims.iat > now + 300) return null;
    // Proved in the last half hour: a token from a sign-up abandoned days ago doesn't open a new account.
    if (typeof claims.auth_time !== "number" || claims.auth_time < now - 1800) return null;
    if (typeof claims.sub !== "string" || !claims.sub) return null;
    const firebase = claims.firebase as { sign_in_provider?: unknown } | undefined;
    if (firebase?.sign_in_provider !== "phone") return null;
    const phone = claims.phone_number;
    if (typeof phone !== "string" || !/^\+[1-9]\d{5,14}$/.test(phone)) return null;
    const key = (await signingKeys()).get(header.kid);
    if (!key) return null;
    const ok = verify("RSA-SHA256", Buffer.from(`${h}.${p}`), key, Buffer.from(s, "base64url"));
    return ok ? phone.slice(1) : null;
  } catch {
    return null;
  }
}
