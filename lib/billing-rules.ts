// Parley Plus: the rules the server and the app share. No secrets and no Stripe calls here (those are lib/server/billing.ts).
// These say what a subscription grants at a given time, which chat looks are Plus looks, and how a price is shown.

// The chat looks that need Plus (lib/look.ts lists them). A look named plus-... is never given to an account without Plus.
export const PLUS_WALLPAPER_PREFIX = "plus-";

// A payment that fails keeps Plus for this long after the period ends, so a card that is fixed in time keeps working.
export const PAST_DUE_GRACE_MS = 7 * 86_400_000;

// The two ways to have Plus: a monthly subscription, or a one-time payment that keeps it for good. (The type keeps the name
// "Interval" because it was first the billing period; "once" is a payment, not a period.)
export const INTERVALS = ["monthly", "once"] as const;
export type Interval = (typeof INTERVALS)[number];

export function isInterval(value: unknown): value is Interval {
  return value === "monthly" || value === "once";
}

// A one-time payment keeps Plus until this moment, which is far enough away to be forever. Stored like any period end.
export const FOREVER_MS = Date.UTC(9999, 11, 31);

export function isPlusWallpaper(id: unknown): boolean {
  return typeof id === "string" && id.startsWith(PLUS_WALLPAPER_PREFIX);
}

// Plus's app colours and browser icons. Each is a closed list: the server refuses any other id, and the page reads the
// colours from app/globals.css by id, so no colour value ever comes from stored data. "ink" and "default" are the
// everyone-has-it choices; the rest need Plus to choose (a lapsed account keeps the one it has).
export const DEFAULT_APP_THEME = "ink";
// Eighteen, as WhatsApp Plus has: the first five are the sets Plus began with, kept under their ids so a choice already made
// still holds. The order is the order of the picker's grid (components/parley/plus-pages.tsx), hue by hue.
export const PLUS_APP_THEMES = ["ocean", "navy", "dusk", "lavender", "tide", "emerald", "fern", "olive", "lemon", "gold", "sand", "cocoa", "ember", "coral", "crimson", "wine", "rose", "graphite"] as const;
export type PlusAppTheme = (typeof PLUS_APP_THEMES)[number];
export const DEFAULT_APP_ICON = "default";
// Fourteen, as WhatsApp Plus has: the mark on a painted background each (scripts/plus-icons.mjs). The five Plus began with
// are kept under their ids.
export const PLUS_APP_ICONS = ["gloss", "glitter", "clay", "neon", "nebula", "candy", "velvet", "sunset", "outline", "mono", "tide", "ember", "dusk", "rose"] as const;
export type PlusAppIcon = (typeof PLUS_APP_ICONS)[number];
// Fern's icon was one of the five. It is no longer offered, but an account that chose it keeps it.
const KEPT_APP_ICONS = ["fern"] as const;

// A colour of the person's own (Plus): "c-" and six hex digits. Only that shape is ever stored or drawn: the page works its
// tones out from the digits (lib/plus-look.ts), so nothing else from stored data reaches a style.
export const CUSTOM_THEME = /^c-[0-9a-f]{6}$/;
export function isCustomAppTheme(id: unknown): boolean {
  return typeof id === "string" && CUSTOM_THEME.test(id);
}
export function isAppTheme(id: unknown): id is string {
  return id === DEFAULT_APP_THEME || (typeof id === "string" && (PLUS_APP_THEMES as readonly string[]).includes(id)) || isCustomAppTheme(id);
}
export function isAppIcon(id: unknown): id is string {
  return id === DEFAULT_APP_ICON || (typeof id === "string" && ((PLUS_APP_ICONS as readonly string[]).includes(id) || (KEPT_APP_ICONS as readonly string[]).includes(id)));
}
// Whether a choice is one of Plus's (anything but the default).
// Complete looks (Settings, Parley Plus): each makes the whole app over at once, its surfaces tinted (app/globals.css,
// data-plus-look) and its colours, wallpaper, bubbles, icon and ringtone set together (components/parley/plus.tsx). "" is none,
// Parley's own cream. Anything else needs Plus to choose.
export const PLUS_LOOKS = ["dawn", "tide", "ember", "fern", "dusk", "rose"] as const;
export type PlusLook = (typeof PLUS_LOOKS)[number];
export const NO_LOOK = "";
export function isPlusLook(id: unknown): id is PlusLook {
  return typeof id === "string" && (PLUS_LOOKS as readonly string[]).includes(id);
}
export function isLookChoice(id: unknown): id is string {
  return id === NO_LOOK || isPlusLook(id);
}
export function isPremiumLook(id: unknown): boolean {
  return isPlusLook(id);
}
export function isPremiumAppTheme(id: unknown): boolean {
  return isAppTheme(id) && id !== DEFAULT_APP_THEME;
}
export function isPremiumAppIcon(id: unknown): boolean {
  return isAppIcon(id) && id !== DEFAULT_APP_ICON;
}

// How a chat's header looks (the chat screen only). "classic" is the bar everyone has; "portrait" (the person's picture large in
// the middle, their name on a pill under it, round glass keys either side) needs Plus to choose. A lapsed account keeps it.
export const DEFAULT_CHAT_STYLE = "classic";
export const CHAT_STYLES = ["classic", "portrait"] as const;
export type ChatStyle = (typeof CHAT_STYLES)[number];
export function isChatStyle(id: unknown): id is ChatStyle {
  return typeof id === "string" && (CHAT_STYLES as readonly string[]).includes(id);
}
export function isPremiumChatStyle(id: unknown): boolean {
  return isChatStyle(id) && id !== DEFAULT_CHAT_STYLE;
}

// Pinned chats, as WhatsApp has them: three at the top of the list for everyone, twenty with Plus. An account that already had
// more pinned keeps them; only a new pin past the limit is refused (lib/server/engine.ts, "chat").
export const FREE_PINNED_CHATS = 3;
export const PLUS_PINNED_CHATS = 20;
export function pinnedChatLimit(plus: boolean): number {
  return plus ? PLUS_PINNED_CHATS : FREE_PINNED_CHATS;
}

export type SubscriptionFacts ={ status: string; periodEnd: number; cancelAtEnd: boolean };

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
    // A whole amount shows without its cents (₹99, not ₹99.00); one with cents keeps them all (₹99.50).
    const digits = Number.isInteger(major) ? 0 : minorDigits(currency);
    return new Intl.NumberFormat(locale, { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: digits, maximumFractionDigits: minorDigits(currency) }).format(major);
  } catch {
    return `${major} ${currency.toUpperCase()}`;
  }
}
