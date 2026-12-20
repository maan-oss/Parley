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

// Sign in with Google and Sign in with Apple go through the same Firebase project (oauth in app/actions.ts): Firebase does the
// provider's sign-in and hands back the same kind of signed token, which says which Google or Apple account it was.
export type SignInProvider = "google" | "apple";

export interface PhoneProofConfig {
  required: boolean;
  // The browser's Firebase settings (public by design: they name the project, they grant nothing).
  web: { apiKey: string; authDomain: string; projectId: string; appId: string } | null;
  // The other ways to make an account or sign in, turned on with SIGN_IN_PROVIDERS ("google,apple").
  providers: SignInProvider[];
}

// The Firebase project: FIREBASE_PROJECT, or PHONE_PROOF_PROJECT as it was first named.
export function firebaseProject(): string | null {
  const id = (process.env.FIREBASE_PROJECT ?? process.env.PHONE_PROOF_PROJECT)?.trim();
  return id && /^[a-z0-9-]{4,40}$/.test(id) ? id : null;
}

// Proving numbers is on when the project is set and PHONE_PROOF isn't "off" (it was on by the project alone at first).
export function phoneProofProject(): string | null {
  return process.env.PHONE_PROOF?.trim() === "off" ? null : firebaseProject();
}

export function signInProviders(): SignInProvider[] {
  if (!firebaseProject()) return [];
  const asked = (process.env.SIGN_IN_PROVIDERS ?? "").split(",").map((p) => p.trim().toLowerCase());
  return (["google", "apple"] as const).filter((p) => asked.includes(p));
}

export function phoneProofConfig(): PhoneProofConfig {
  const projectId = firebaseProject();
  if (!projectId) return { required: false, web: null, providers: [] };
  const apiKey = (process.env.FIREBASE_WEB_API_KEY ?? process.env.PHONE_PROOF_WEB_API_KEY)?.trim() ?? "";
  const appId = (process.env.FIREBASE_WEB_APP_ID ?? process.env.PHONE_PROOF_WEB_APP_ID)?.trim() ?? "";
  const authDomain = (process.env.FIREBASE_AUTH_DOMAIN ?? process.env.PHONE_PROOF_AUTH_DOMAIN)?.trim() || `${projectId}.firebaseapp.com`;
  return { required: !!phoneProofProject(), web: apiKey && appId ? { apiKey, authDomain, projectId, appId } : null, providers: signInProviders() };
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

// A Firebase ID token's claims when it is genuine, ours, unexpired and signed in within `freshSeconds`; else null.
export async function firebaseClaims(token: string, freshSeconds = 1800): Promise<Record<string, unknown> | null> {
  const project = firebaseProject();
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
    // Signed in moments ago: a token from a sign-up abandoned days ago doesn't open a new account.
    if (typeof claims.auth_time !== "number" || claims.auth_time < now - freshSeconds) return null;
    if (typeof claims.sub !== "string" || !claims.sub) return null;
    const key = (await signingKeys()).get(header.kid);
    if (!key) return null;
    return verify("RSA-SHA256", Buffer.from(`${h}.${p}`), key, Buffer.from(s, "base64url")) ? claims : null;
  } catch {
    return null;
  }
}

const providerOf = (claims: Record<string, unknown>) => (claims.firebase as { sign_in_provider?: unknown } | undefined)?.sign_in_provider;

// The number a Firebase ID token proves, as international digits (61412345678), or null when the token isn't a valid,
// fresh proof of a phone number for our project.
export async function phoneFromProof(token: string): Promise<string | null> {
  if (!phoneProofProject()) return null;
  const claims = await firebaseClaims(token);
  if (!claims || providerOf(claims) !== "phone") return null;
  const phone = claims.phone_number;
  return typeof phone === "string" && /^\+[1-9]\d{5,14}$/.test(phone) ? phone.slice(1) : null;
}

// Who a Google or Apple sign-in token says this is: the provider, the account's own id at that provider (which stays the
// same however the person signs in), and the name it gives, if any. Null for anything else.
export async function identityFromProof(token: string): Promise<{ provider: SignInProvider; subject: string; name: string } | null> {
  const claims = await firebaseClaims(token, 3600);
  if (!claims) return null;
  const via = providerOf(claims);
  const provider: SignInProvider | null = via === "google.com" ? "google" : via === "apple.com" ? "apple" : null;
  if (!provider || !signInProviders().includes(provider)) return null;
  const ids = (claims.firebase as { identities?: Record<string, unknown> } | undefined)?.identities?.[via as string];
  const subject = Array.isArray(ids) && typeof ids[0] === "string" ? ids[0] : String(claims.sub);
  const name = typeof claims.name === "string" ? claims.name.slice(0, 40) : "";
  return { provider, subject, name };
}
