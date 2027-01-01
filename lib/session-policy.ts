// How long a signed-in session lasts, and what ties an account to a SIM. India's rules for app-based communication services
// (DoT: direction of 28 Nov 2025; PIB releases 2348099 and 2348812 of 10 and 12 Dec 2026): from 1 January 2027 a new account
// with an Indian number is made only with its SIM in the phone; the SIM is looked for again at least once in 24 hours; an
// account that was there before is helped first, then limited. A browser may stay linked to the phone that holds the SIM: the
// six-hour sign-out of the first direction was dropped (Rajya Sabha, 2 April 2026) for one that goes by risk, so here a
// browser ends when the phone it was linked from has lost its SIM. Notes: claude/parley-legal-2027-01-02.md in the Project.
// Kept free of server imports, so the unit test (e2e/sim-binding-unit.mjs) can read it directly.

export const HOUR_MS = 60 * 60 * 1000;

// A browser of an account tied to an Indian number lasts as any other browser does, as long as the phone it was linked from
// goes on finding its SIM (simLapsed). The Parley app's session lasts 90 days from when it was last used, so a phone in use
// stays signed in (and keeps getting its alerts), as WhatsApp's does.
export const WEB_SESSION_MS = 30 * 24 * HOUR_MS;
export const APP_SESSION_MS = 90 * 24 * HOUR_MS;
// Any other browser or computer: 30 days from its last use, then it signs in again, as WhatsApp's linked devices do.
export const BROWSER_SESSION_MS = 30 * 24 * HOUR_MS;
// The most devices one account is signed in on at once. Signing in on one more signs out the one used longest ago.
export const MAX_DEVICES = 5;

// The Parley app's WebView user agent carries this mark (capacitor.config.ts, android.appendUserAgent). Anything without it
// is a browser.
export const APP_MARK = "ParleyApp";

// "web": a browser's, for an account tied to an Indian number (it follows the phone's SIM); "browser": any other account's browser;
// "app": the Parley app's.
export type SessionKind = "web" | "browser" | "app";

export function sessionKindOf(userAgent: string): SessionKind {
  return userAgent.includes(APP_MARK) ? "app" : "web";
}

export function sessionLifetimeMs(kind: SessionKind): number {
  return kind === "web" ? WEB_SESSION_MS : kind === "browser" ? BROWSER_SESSION_MS : APP_SESSION_MS;
}

// Whether a session has run past its lifetime, counted from `lastSeen`, its latest use, when that is known.
export function sessionEnded(kind: SessionKind, createdAt: number, now: number = Date.now(), lastSeen?: number | null): boolean {
  const from = Math.max(createdAt, Number(lastSeen ?? createdAt));
  return now - from > sessionLifetimeMs(kind);
}

// An Indian mobile number as Parley stores it: the country code 91, then ten digits starting 6 to 9. Only these accounts are
// tied to a SIM; a number from another country, or no number, is not.
export function isIndianMobile(stored: string | null | undefined): boolean {
  return !!stored && /^91[6-9]\d{9}$/.test(stored);
}

// The SIM is looked for when the app opens and comes back, and never less often than this.
export const SIM_CHECK_MS = 24 * HOUR_MS;

// A SIM tied to an account may be out of the phone for this long before the app covers itself (components/parley/sim-gate.tsx,
// and SimCheck.kt in the Android app). The app says so from the first look: three days to put it back, on a trip or while a
// new SIM comes, before anything is closed.
export const SIM_GRACE_MS = 3 * 24 * HOUR_MS;

// Whether the phone an account's browsers are linked from has lost its SIM: it said so, and the grace is over. `missing` is
// when it first said so, null while the SIM is there (or was never tied: an account from before the rule is not signed out).
export function simLapsed(missing: number | null | undefined, now: number = Date.now()): boolean {
  return !!missing && now - Number(missing) >= SIM_GRACE_MS;
}

// Whether a new account with this number may be made here: with an Indian mobile, only in the Parley app, with the SIM named.
// `off` is for a server whose owner has turned the rule off (SIM_BINDING=off).
export function simNeeded(kind: SessionKind, stored: string | null | undefined, sim: unknown, off = false): boolean {
  return !off && isIndianMobile(stored) && (kind !== "app" || !validSimId(sim));
}

// Whether the time a tied SIM went missing has run out its grace. `since` is when the app first saw the SIM absent.
export function simGraceOver(since: number, now: number = Date.now()): boolean {
  return now - since >= SIM_GRACE_MS;
}

// Whether a sign-in in a browser is refused: an account with an Indian number signs in to a browser only by a link from the
// Parley app on its own phone (the QR re-link), not with a password (lib/session-policy.ts, auth.linkFromApp). Apps keep their
// password sign-in, since their SIM is checked where it is in the phone.
export function needsAppLink(kind: SessionKind, stored: string | null | undefined): boolean {
  return kind === "web" && isIndianMobile(stored);
}

// One SIM or eSIM as the Android app reports it (android/.../ParleySimPlugin.java). `id` is the Android subscription id, which
// stays the same for one SIM or eSIM profile on this phone.
export interface SimReport {
  id: string;
  slot: number;
  embedded: boolean;
  carrier: string;
}

// Whether the SIM a session is tied to is among those the phone reports now.
export function simReported(sim: string, reported: SimReport[]): boolean {
  return reported.some((s) => s.id === sim);
}

// A SIM id as the app sends it: digits only, and short enough to be a subscription id.
export function validSimId(sim: unknown): sim is string {
  return typeof sim === "string" && /^\d{1,10}$/.test(sim);
}
