// Parley Plus: the rules the server and the app share. No secrets and no Stripe calls here (those are lib/server/billing.ts).
// These say what a subscription grants at a given time, which chat looks are Plus looks, and how a price is shown.

// The chat looks that need Plus (lib/look.ts lists them). A look named plus-... is never given to an account without Plus.
export const PLUS_WALLPAPER_PREFIX = "plus-";

// A payment that fails keeps Plus for this long after the period ends, so a card that is fixed in time keeps working.
export const PAST_DUE_GRACE_MS = 7 * 86_400_000;

export const INTERVALS = ["monthly", "yearly"] as const;
export type Interval = (typeof INTERVALS)[number];

export function isInterval(value: unknown): value is Interval {
  return value === "monthly" || value === "yearly";
}

export function isPlusWallpaper(id: unknown): boolean {
  return typeof id === "string" && id.startsWith(PLUS_WALLPAPER_PREFIX);
}

export type SubscriptionFacts = { status: string; periodEnd: number; cancelAtEnd: boolean };

// Whether a subscription gives Plus at `now` (milliseconds). A cancellation keeps Plus until the period ends (it is still
// active until then), and a trial until its end. An active subscription that isn't ending, and one past due, get
// PAST_DUE_GRACE_MS past the period end: a renewal that Stripe has taken but whose webhook is late, or a payment being fixed,
// must not drop someone who paid. Anything else (canceled, unpaid, incomplete, paused) gives nothing.
export function grantsPlus(s: SubscriptionFacts, now: number): boolean {
  if (!Number.isFinite(s.periodEnd) || s.periodEnd <= 0) return false;
  if (s.status === "active") return now < (s.cancelAtEnd ? s.periodEnd : s.periodEnd + PAST_DUE_GRACE_MS);
  if (s.status === "trialing") return now < s.periodEnd;
  if (s.status === "past_due") return now < s.periodEnd + PAST_DUE_GRACE_MS;
  return false;
}

// Stripe amounts are in the smallest unit of the currency: cents for dollars, but whole yen, and thousandths for dinars.
const ZERO_DECIMAL = new Set(["BIF", "CLP", "DJF", "GNF", "JPY", "KMF", "KRW", "MGA", "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF"]);
const THREE_DECIMAL = new Set(["BHD", "JOD", "KWD", "OMR", "TND"]);

export function minorDigits(currency: string): number {
  const code = currency.toUpperCase();
  if (ZERO_DECIMAL.has(code)) return 0;
  if (THREE_DECIMAL.has(code)) return 3;
  return 2;
}

// A price as the app shows it, in the person's language. The amount is in the currency's smallest unit (Stripe's form).
export function formatPrice(amount: number, currency: string, locale: string): string {
  const major = amount / 10 ** minorDigits(currency);
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase() }).format(major);
  } catch {
    return `${major} ${currency.toUpperCase()}`;
  }
}

// How much less a year costs than twelve months, as a whole percent. Zero when the prices can't be compared.
export function yearlySavingPercent(monthly: { amount: number; currency: string }, yearly: { amount: number; currency: string }): number {
  if (monthly.currency.toUpperCase() !== yearly.currency.toUpperCase()) return 0;
  if (!(monthly.amount > 0) || !(yearly.amount > 0)) return 0;
  const pct = Math.round(100 * (1 - yearly.amount / (12 * monthly.amount)));
  return Math.max(0, Math.min(90, pct));
}
