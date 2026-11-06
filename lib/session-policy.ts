// How long a signed-in session lasts, and what ties an account to a SIM. India's rules for app-based communication services
// (DoT direction of 28 Nov 2025, as reported) say that a web or desktop instance must sign out at least every six hours
// ("not later than 6 hours"), with a re-link by QR code, and that an account stays linked to the SIM in the device it was
// registered on. Kept free of server imports, so the unit test (e2e/sim-binding-unit.mjs) can read it directly.

export const HOUR_MS = 60 * 60 * 1000;

// A browser or desktop session ends six hours after it began; the Parley app keeps the 90 days it always had.
export const WEB_SESSION_MS = 6 * HOUR_MS;
export const APP_SESSION_MS = 90 * 24 * HOUR_MS;

// The Parley app's WebView user agent carries this mark (capacitor.config.ts, android.appendUserAgent). Anything without it
// is a browser.
export const APP_MARK = "ParleyApp";

export type SessionKind = "web" | "app";

export function sessionKindOf(userAgent: string): SessionKind {
  return userAgent.includes(APP_MARK) ? "app" : "web";
}

export function sessionLifetimeMs(kind: SessionKind): number {
  return kind === "app" ? APP_SESSION_MS : WEB_SESSION_MS;
}

// Whether a session has run past its lifetime. The check is absolute: a busy session still ends at the limit.
export function sessionEnded(kind: SessionKind, createdAt: number, now: number = Date.now()): boolean {
  return now - createdAt > sessionLifetimeMs(kind);
}

// An Indian mobile number as Parley stores it: the country code 91, then ten digits starting 6 to 9. Only these accounts are
// tied to a SIM; a number from another country, or no number, is not.
export function isIndianMobile(stored: string | null | undefined): boolean {
  return !!stored && /^91[6-9]\d{9}$/.test(stored);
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
