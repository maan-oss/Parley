// Proving a phone number by text message in the browser (lib/server/phone-proof.ts has the server's half). Firebase sends the
// code and checks it; what comes back is its signed token, which sign-up hands to the server. Firebase is loaded only here,
// when a number is being proved, so no other page carries it. Browser-side only.
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

export interface PhoneProofWeb {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
}

// The number as Firebase wants it (+61412345678), read in the browser's region when typed without a country code.
export function e164Of(typed: string, region: string | null | undefined): string | null {
  const parsed = parsePhoneNumberFromString(typed.trim(), (region ?? undefined) as CountryCode | undefined);
  return parsed?.isValid() ? parsed.number : null;
}

// A whole number as it is read out (+61 412 345 678), kept on one line and left to right in any language.
export function shownNumber(e164: string): string {
  const spaced = parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
  return `\u2066${spaced.replace(/ /g, "\u00a0")}\u2069`;
}

export type SmsTrouble = "wrong" | "send";

// Firebase's reasons, as the two things a person can do about them: type the code again, or send a new one later.
export function smsTrouble(e: unknown): SmsTrouble {
  const code = (e as { code?: string } | null)?.code ?? "";
  return code === "auth/invalid-verification-code" || code === "auth/missing-verification-code" ? "wrong" : "send";
}

export interface SentCode {
  // The code typed in: Firebase's token for the number, or throws (smsTrouble says why).
  confirm(code: string): Promise<string>;
}

// Sends the code to `e164`. The check that a person is asking runs invisibly on `anchor` (an element id), as Firebase needs.
export async function sendCode(web: PhoneProofWeb, e164: string, anchor: string, lang: string): Promise<SentCode> {
  const [{ initializeApp, getApps }, auth] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps().find((a) => a.name === "parley-phone") ?? initializeApp(web, "parley-phone");
  const fa = auth.getAuth(app);
  fa.languageCode = lang;
  const verifier = new auth.RecaptchaVerifier(fa, anchor, { size: "invisible" });
  try {
    const result = await auth.signInWithPhoneNumber(fa, e164, verifier);
    return {
      async confirm(code: string) {
        const cred = await result.confirm(code.replace(/\D/g, ""));
        const token = await cred.user.getIdToken();
        // Firebase keeps no session of ours: the token is all that is needed, once.
        void auth.signOut(fa).catch(() => {});
        return token;
      },
    };
  } finally {
    verifier.clear();
  }
}

// Sign in with Google or Apple in the browser: the provider's own window, then Firebase's token for that account (the server
// reads who it is: identityFromProof). Null when the window was closed.
export async function providerProof(web: PhoneProofWeb, provider: "google" | "apple", lang: string): Promise<string | null> {
  const [{ initializeApp, getApps }, auth] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps().find((a) => a.name === "parley-phone") ?? initializeApp(web, "parley-phone");
  const fa = auth.getAuth(app);
  fa.languageCode = lang;
  const way = provider === "google" ? new auth.GoogleAuthProvider() : new auth.OAuthProvider("apple.com");
  if (provider === "apple") (way as InstanceType<typeof auth.OAuthProvider>).addScope("name");
  try {
    const cred = await auth.signInWithPopup(fa, way);
    const token = await cred.user.getIdToken();
    void auth.signOut(fa).catch(() => {});
    return token;
  } catch (e) {
    const code = (e as { code?: string } | null)?.code ?? "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
    throw e;
  }
}
