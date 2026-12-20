// How long a signed-in session lasts, and what ties an account to a SIM. India's rules for app-based communication services
// (DoT direction of 28 Nov 2025, as reported) say that a web or desktop instance must sign out at least every six hours
// ("not later than 6 hours"), with a re-link by QR code, and that an account stays linked to the SIM in the device it was
// registered on. Kept free of server imports, so the unit test (e2e/sim-binding-unit.mjs) can read it directly.

export const HOUR_MS = 60 * 60 * 1000;

// A browser or desktop session of an account tied to an Indian number ends six hours after it began. Every other session (the
// Parley app's, and a browser's for any other account) lasts 90 days from when it was last used, so a device in use stays
// signed in (and keeps getting its alerts), as WhatsApp's does.
export const WEB_SESSION_MS = 6 * HOUR_MS;
export const APP_SESSION_MS = 90 * 24 * HOUR_MS;
// Any other browser or computer: 30 days from its last use, then it signs in again, as WhatsApp's linked devices do.
export const BROWSER_SESSION_MS = 30 * 24 * HOUR_MS;
// The most devices one account is signed in on at once. Signing in on one more signs out the one used longest ago.
export const MAX_DEVICES = 5;

// The Parley app's WebView user agent carries this mark (capacitor.config.ts, android.appendUserAgent). Anything without it
// is a browser.
export const APP_MARK = "ParleyApp";

// "web": a browser's, for an account tied to an Indian number (the six-hour rule); "browser": any other account's browser;
// "app": the Parley app's.
export type SessionKind = "web" | "browser" | "app";

export function sessionKindOf(userAgent: string): SessionKind {
  return userAgent.includes(APP_MARK) ? "app" : "web";
}

export function sessionLifetimeMs(kind: SessionKind): number {
  return kind === "web" ? WEB_SESSION_MS : kind === "browser" ? BROWSER_SESSION_MS : APP_SESSION_MS;
}

// Whether a session has run past its lifetime. A browser's check is absolute: a busy session still ends at six hours. An app's
// counts from `lastSeen`, its latest use, when that is known.
export function sessionEnded(kind: SessionKind, createdAt: number, now: number = Date.now(), lastSeen?: number | null): boolean {
  const from = kind === "web" ? createdAt : Math.max(createdAt, Number(lastSeen ?? createdAt));
  return now - from > sessionLifetimeMs(kind);
}

// An Indian mobile number as Parley stores it: the country code 91, then ten digits starting 6 to 9. Only these accounts are
// tied to a SIM; a number from another country, or no number, is not.
export function isIndianMobile(stored: string | null | undefined): boolean {
  return !!stored && /^91[6-9]\d{9}$/.test(stored);
}

// A SIM tied to an account may be out of the phone for this long before the app covers itself (components/parley/sim-gate.tsx).
// The hour lets a person move a SIM, reboot or swap phones without being shut out at once.
export const SIM_GRACE_MS = HOUR_MS;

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
