// Passkeys: a person can add passkeys (WebAuthn credentials kept by their device or password manager) and sign in with
// one instead of the password. The server keeps only each credential's public key and a counter, never a secret.
// Every challenge is kept for a few minutes and can be used once. Each check asks for the person's own verification
// (fingerprint, face or screen lock), so a passkey counts as a strong sign-in on its own.
import { headers } from "next/headers";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { all, one, run } from "./pg";
import { userRow } from "./accounts";

const CHALLENGE_MS = 5 * 60_000;
export const MAX_PASSKEYS = 10;
const NAME_MAX = 40;

export interface PasskeyInfo {
  id: string;
  name: string;
  createdAt: number;
  lastUsedAt: number | null;
}

// The Parley app's own origin as Android names it to a passkey ("android:apk-key-hash:" and the signing certificate's
// SHA-256), one for each key the app is signed with (PARLEY_ANDROID_CERT_SHA256, as /.well-known/assetlinks.json lists
// them). The app's web view asks Android for the passkey as the app, so a passkey made or used there can carry this origin
// rather than the site's.
function appOrigins(): string[] {
  return (process.env.PARLEY_ANDROID_CERT_SHA256 ?? "")
    .split(",")
    .map((p) => p.trim().toUpperCase())
    .filter((p) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(p))
    .map((p) => `android:apk-key-hash:${Buffer.from(p.replace(/:/g, ""), "hex").toString("base64url")}`);
}

// Where this server is, as a passkey sees it: the host the browser is on, and the origins it may come from (the site's,
// and the Android app's). The address set for the server (PARLEY_PUBLIC_URL) is used when there is one, as invitation
// links use it, so no request header changes it.
async function relyingParty(): Promise<{ rpID: string; origin: string[] }> {
  const configured = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (configured && /^https?:\/\/[A-Za-z0-9.\-:[\]]+$/.test(configured)) {
    const url = new URL(configured);
    return { rpID: url.hostname, origin: [url.origin, ...appOrigins()] };
  }
  const h = await headers();
  const raw = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost").split(",")[0].trim();
  const host = /^[A-Za-z0-9.\-:[\]]+$/.test(raw) ? raw : "localhost";
  const local = /^(localhost|127\.|\[::1\])/.test(host);
  const proto = (h.get("x-forwarded-proto") ?? (local ? "http" : "https")).split(",")[0].trim() === "http" ? "http" : "https";
  return { rpID: host.replace(/:\d+$/, ""), origin: [`${proto}://${host}`, ...appOrigins()] };
}

async function issueChallenge(challenge: string, purpose: "register" | "login", userId: string | null): Promise<void> {
  await run("DELETE FROM webauthn_challenges WHERE expires_at < ?", [Date.now()]);
  await run("INSERT INTO webauthn_challenges (challenge, purpose, user_id, expires_at) VALUES (?, ?, ?, ?)", [challenge, purpose, userId, Date.now() + CHALLENGE_MS]);
}

// Takes a challenge out of the store, so it can't be used twice. True only when it was issued for this purpose and person.
// One statement removes the challenge and returns it, so two checks of the same challenge can't both take it.
async function takeChallenge(challenge: string, purpose: "register" | "login", userId: string | null): Promise<boolean> {
  const row = await one<{ purpose: string; user_id: string | null; expires_at: number }>(
    "DELETE FROM webauthn_challenges WHERE challenge = ? RETURNING purpose, user_id, expires_at",
    [challenge],
  );
  if (!row) return false;
  return row.purpose === purpose && row.user_id === userId && row.expires_at > Date.now();
}

export async function passkeysOf(userId: string): Promise<PasskeyInfo[]> {
  const rows = await all<{ id: string; name: string; created_at: number; last_used_at: number | null }>(
    "SELECT id, name, created_at, last_used_at FROM passkeys WHERE user_id = ? ORDER BY created_at",
    [userId],
  );
  return rows.map((r) => ({ id: r.id, name: r.name, createdAt: r.created_at, lastUsedAt: r.last_used_at }));
}

export async function beginRegistration(userId: string): Promise<PublicKeyCredentialCreationOptionsJSON | "limit" | null> {
  const user = await userRow(userId);
  if (!user) return null;
  const existing = await all<{ id: string; transports: string }>("SELECT id, transports FROM passkeys WHERE user_id = ?", [userId]);
  if (existing.length >= MAX_PASSKEYS) return "limit";
  const rp = await relyingParty();
  const options = await generateRegistrationOptions({
    rpName: "Parley",
    rpID: rp.rpID,
    userName: user.handle,
    userDisplayName: user.name,
    userID: new TextEncoder().encode(userId),
    attestationType: "none",
    excludeCredentials: existing.map((c) => ({ id: c.id, transports: JSON.parse(c.transports) as string[] })),
    // A resident key lets the passkey sign the person in without a username; the check asks for their own verification.
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await issueChallenge(options.challenge, "register", userId);
  return options;
}

export async function finishRegistration(userId: string, response: RegistrationResponseJSON, name: string): Promise<PasskeyInfo | null> {
  const rp = await relyingParty();
  let verified;
  try {
    verified = await verifyRegistrationResponse({
      response,
      expectedChallenge: (challenge) => takeChallenge(challenge, "register", userId),
      expectedOrigin: rp.origin,
      expectedRPID: rp.rpID,
      requireUserVerification: true,
    });
  } catch {
    return null;
  }
  if (!verified.verified || !verified.registrationInfo) return null;
  const { credential } = verified.registrationInfo;
  const label = name.trim().slice(0, NAME_MAX) || "Passkey";
  const now = Date.now();
  try {
    await run("INSERT INTO passkeys (id, user_id, public_key, counter, transports, name, created_at, last_used_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)", [
      credential.id,
      userId,
      Buffer.from(credential.publicKey).toString("base64url"),
      credential.counter,
      JSON.stringify(credential.transports ?? []),
      label,
      now,
    ]);
  } catch {
    // The same passkey added twice: the unique id refuses it, and the first copy stands.
    return null;
  }
  return { id: credential.id, name: label, createdAt: now, lastUsedAt: null };
}

export async function removePasskey(userId: string, id: string): Promise<boolean> {
  return (await run("DELETE FROM passkeys WHERE id = ? AND user_id = ?", [id, userId])).changes > 0;
}

export async function beginSignIn(): Promise<PublicKeyCredentialRequestOptionsJSON> {
  const rp = await relyingParty();
  const options = await generateAuthenticationOptions({ rpID: rp.rpID, userVerification: "required" });
  await issueChallenge(options.challenge, "login", null);
  return options;
}

// The person a passkey belongs to, once the browser has proved the passkey and the person's verification.
export async function finishSignIn(response: AuthenticationResponseJSON): Promise<string | null> {
  const row = await one<{ user_id: string; public_key: string; counter: number; transports: string }>(
    "SELECT user_id, public_key, counter, transports FROM passkeys WHERE id = ?",
    [response.id],
  );
  if (!row) return null;
  const rp = await relyingParty();
  let verified;
  try {
    verified = await verifyAuthenticationResponse({
      response,
      expectedChallenge: (challenge) => takeChallenge(challenge, "login", null),
      expectedOrigin: rp.origin,
      expectedRPID: rp.rpID,
      credential: {
        id: response.id,
        publicKey: new Uint8Array(Buffer.from(row.public_key, "base64url")),
        counter: row.counter,
        transports: JSON.parse(row.transports) as string[],
      },
      requireUserVerification: true,
    });
  } catch {
    return null;
  }
  if (!verified.verified) return null;
  await run("UPDATE passkeys SET counter = ?, last_used_at = ? WHERE id = ?", [verified.authenticationInfo.newCounter, Date.now(), response.id]);
  return row.user_id;
}
