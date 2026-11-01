import { isTimeZone } from "./i18n/format";
import type { Id } from "./types";

// Business tools (Settings → Business tools): what a shop gets in Parley, free, with no ads and every chat still end-to-end
// encrypted. Shared by the browser and the server, which checks everything a browser sends against the same limits.
//
// Where each part lives:
// - The business profile (category, description, address, hours, website, email, greeting and away notes) and the catalogue
//   are public, like a profile's about line: the server keeps them (lib/server/business.ts) and shows them to anyone who can
//   see the person (User.business, and the catalogue on request).
// - The greeting and the away note are never sent as messages, so the server never writes into a sealed chat. The customer's
//   own app shows the greeting at the top of a new chat with the business, and the away note above the box while the business
//   is closed by its hours (worked out in its own time zone) or has turned on Away now.
// - Quick replies are the business's own, kept with its settings (Settings.quickReplies). A reply picked in the box is sent
//   like any message, sealed.
// - Labels are the business's own, kept with its saved copy the way chat folders are (State.labels).
// - A catalogue item sent into a chat is a card (meta.product) inside the sealed message, as a contact card is.

export const BUSINESS_CATEGORIES = [
  "shop",
  "food",
  "grocery",
  "clothing",
  "beauty",
  "health",
  "education",
  "professional",
  "home",
  "auto",
  "travel",
  "events",
  "tech",
  "other",
] as const;
export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export const DESCRIPTION_MAX = 512;
export const ADDRESS_MAX = 256;
export const WEBSITE_MAX = 256;
export const EMAIL_MAX = 128;
export const NOTE_MAX = 600;
export const MAX_ITEMS = 100;
export const ITEM_NAME_MAX = 80;
export const ITEM_DESCRIPTION_MAX = 600;
export const ITEM_PHOTOS = 3;
export const LINK_MAX = 500;
// Prices are whole numbers of the currency's smallest unit (paise, cents), up to a trillion of them.
export const PRICE_MAX = 1_000_000_000_000;
export const MAX_LABELS = 20;
export const LABEL_NAME_MAX = 25;
export const MAX_LABEL_CHATS = 2000;
export const MAX_QUICK_REPLIES = 50;
export const QUICK_SHORTCUT_MAX = 24;
export const QUICK_TEXT_MAX = 1000;
export const BUSINESS_ID = /^[A-Za-z0-9-]{8,64}$/;
// A quick reply's shortcut: one word of letters (with their vowel signs and accents, as Hindi and Arabic write them), digits,
// - and _, in any script, as typed after "/".
export const QUICK_SHORTCUT = /^[\p{L}\p{M}\p{N}_-]{1,24}$/u;
export const NOT_SHORTCUT = /[^\p{L}\p{M}\p{N}_-]/gu;

// One day's opening hours, in minutes after midnight on the business's clock. Open all day is 0 to 1440. A close at or
// before the open runs past midnight into the next day (a bar open 18:00 to 02:00).
export interface DayHours {
  open: number;
  close: number;
}

// A week of opening hours, Sunday first (as Date.getDay counts), in the business's own time zone. null: closed that day.
export interface BusinessHours {
  tz: string;
  days: (DayHours | null)[];
}

// The business profile as everyone sees it (User.business). The greeting and the away note are "" while they are off.
export interface BusinessCard {
  category: BusinessCategory;
  description: string;
  address: string;
  website: string;
  email: string;
  // null: no hours set, so the business never counts as closed by them.
  hours: BusinessHours | null;
  greeting: string;
  away: string;
  // The business turned on Away now: its away note shows whatever its hours say.
  awayNow: boolean;
  // How many items its catalogue has (the items themselves are fetched when the profile is opened).
  items: number;
}

// The business's own copy, with the notes it has written but turned off kept, so turning one back on brings it back.
export interface BusinessProfile {
  on: boolean;
  category: BusinessCategory;
  description: string;
  address: string;
  website: string;
  email: string;
  hours: BusinessHours | null;
  greeting: string;
  greetingOn: boolean;
  away: string;
  awayOn: boolean;
  awayNow: boolean;
}

// The fields a business may change, all at once or one at a time.
export type BusinessPatch = Partial<Omit<BusinessProfile, "on">>;

export interface CatalogueItem {
  id: string;
  name: string;
  // In the currency's smallest unit; null: no price shown ("Ask for price").
  price: number | null;
  currency: string;
  description: string;
  // Up to ITEM_PHOTOS /media/ paths, the first one the item's picture.
  photos: string[];
  // A web page for the item, or "".
  link: string;
}

// A catalogue item as a message carries it (meta.product): sealed with the message, so it reads the same however the
// catalogue changes later. `seller` is the business's id.
export interface ProductCard {
  id: string;
  seller: Id;
  name: string;
  price: number | null;
  currency: string;
  description?: string;
  photo?: string;
  link?: string;
}

// A label on chats (New customer, Paid…): a name, one of LABEL_COLORS, and the chats it is on.
export interface ChatLabel {
  id: Id;
  name: string;
  color: number;
  chatIds: Id[];
}

export interface QuickReply {
  id: Id;
  shortcut: string;
  text: string;
}

// The label colours: strong enough to read as a dot on white and on the dark theme's grey.
export const LABEL_COLORS = ["#1f9d63", "#2f6feb", "#d18f00", "#e0434a", "#7c5ce0", "#0f8577", "#d6457f", "#e5602a", "#64748b", "#0a8fc2"] as const;
export const labelColor = (index: number) => LABEL_COLORS[Math.abs(Math.trunc(index)) % LABEL_COLORS.length];

// The labels a new business starts with, as WhatsApp Business's are. Their names are written in the person's language when
// they are made, and are then the person's own words.
export const DEFAULT_LABELS = [
  { key: "newCustomer", color: 1 },
  { key: "newOrder", color: 2 },
  { key: "pendingPayment", color: 3 },
  { key: "paid", color: 0 },
  { key: "orderComplete", color: 4 },
] as const;

// The currencies a price can be in, by ISO code. The names come from the browser (Intl.DisplayNames).
export const CURRENCIES = [
  "INR", "USD", "EUR", "GBP", "AUD", "CAD", "NZD", "SGD", "AED", "SAR", "QAR", "KWD", "BHD", "OMR", "PKR", "BDT", "LKR", "NPR",
  "IDR", "MYR", "PHP", "THB", "VND", "JPY", "KRW", "CNY", "HKD", "TWD", "BRL", "MXN", "ARS", "COP", "CLP", "PEN", "NGN", "KES",
  "GHS", "ZAR", "EGP", "MAD", "TRY", "ILS", "RUB", "UAH", "PLN", "CZK", "HUF", "RON", "SEK", "NOK", "DKK", "CHF",
] as const;
const CURRENCY_SET: ReadonlySet<string> = new Set(CURRENCIES);
export const isCurrency = (code: unknown): code is string => typeof code === "string" && CURRENCY_SET.has(code);

const EURO = new Set(["AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"]);
const REGION_CURRENCY: Record<string, string> = {
  IN: "INR", US: "USD", GB: "GBP", AU: "AUD", CA: "CAD", NZ: "NZD", SG: "SGD", AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD", BH: "BHD",
  OM: "OMR", PK: "PKR", BD: "BDT", LK: "LKR", NP: "NPR", ID: "IDR", MY: "MYR", PH: "PHP", TH: "THB", VN: "VND", JP: "JPY", KR: "KRW",
  CN: "CNY", HK: "HKD", TW: "TWD", BR: "BRL", MX: "MXN", AR: "ARS", CO: "COP", CL: "CLP", PE: "PEN", NG: "NGN", KE: "KES", GH: "GHS",
  ZA: "ZAR", EG: "EGP", MA: "MAD", TR: "TRY", IL: "ILS", RU: "RUB", UA: "UAH", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", SE: "SEK",
  NO: "NOK", DK: "DKK", CH: "CHF",
};

// The currency a new item starts in: the one of the country the browser's language points at, else US dollars.
export function currencyForRegion(region: string | null): string {
  if (!region) return "USD";
  if (EURO.has(region)) return "EUR";
  return REGION_CURRENCY[region] ?? "USD";
}

// How many digits a currency's prices have after the point (2 for rupees and dollars, 0 for yen, 3 for dinars).
export function minorDigits(currency: string): number {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

// A price for people to read, in their own language's way: "₹1,299.00", "1.299,00 €".
export function formatPrice(price: number, currency: string, locale: string): string {
  const digits = minorDigits(currency);
  const value = price / 10 ** digits;
  try {
    // The narrow symbol (₹, $, €) reads as a price in any language; the plain one can turn into a code ("INR 40").
    return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(value) ? 0 : digits, maximumFractionDigits: digits }).format(value);
  } catch {
    return `${currency} ${value.toFixed(digits)}`;
  }
}

// What the price field shows for a saved price: the number alone, with the currency's digits after the point.
export function priceText(price: number | null, currency: string): string {
  if (price === null) return "";
  const digits = minorDigits(currency);
  const value = price / 10 ** digits;
  return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}

// The price someone typed, in the currency's smallest unit. "" is no price (null); anything that isn't a price is NaN.
// Either "." or "," may be the decimal point: the last one is, when it has no more digits after it than the currency uses,
// and the others group thousands ("1,299.50", "1.299,50", "1299").
export function parsePrice(text: string, currency: string): number | null {
  const raw = text.replace(/[\s  ']/g, "");
  if (!raw) return null;
  if (!/^\d[\d.,]*$/.test(raw)) return Number.NaN;
  const digits = minorDigits(currency);
  const last = Math.max(raw.lastIndexOf("."), raw.lastIndexOf(","));
  let whole = raw;
  let fraction = "";
  if (last >= 0) {
    const tail = raw.slice(last + 1);
    const marks = raw.match(/[.,]/g) ?? [];
    const decimal = tail.length > 0 && tail.length <= digits && (marks.length === 1 || raw[last] !== marks[0]);
    if (decimal) {
      whole = raw.slice(0, last);
      fraction = tail;
    }
  }
  whole = whole.replace(/[.,]/g, "");
  if (!/^\d+$/.test(whole) || (fraction && !/^\d+$/.test(fraction))) return Number.NaN;
  const minor = Number(whole) * 10 ** digits + (fraction ? Number(fraction.padEnd(digits, "0")) : 0);
  return Number.isSafeInteger(minor) && minor <= PRICE_MAX ? minor : Number.NaN;
}

// A web address as a business typed it, made whole: "shop.in" becomes "https://shop.in/". Only http and https are kept.
// "" stays "" (none); anything else that isn't a web address is null.
export function cleanUrl(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim();
  if (!text) return "";
  if (text.length > max) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") || url.username || url.password) return null;
    return url.href.length <= max ? url.href : null;
  } catch {
    return null;
  }
}

// An email address, roughly: something, an @, and a domain with a dot. "" is none; anything else that isn't one is null.
export function cleanEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim();
  if (!text) return "";
  return text.length <= EMAIL_MAX && /^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(text) ? text : null;
}

// Plain words from a field: lines kept (a description or an address may have several), each trimmed, at most `max`.
export function cleanText(raw: unknown, max: number, lines = true): string | null {
  if (typeof raw !== "string") return null;
  const text = lines ? raw.replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim() : raw.replace(/\s+/g, " ").trim();
  return text.length <= max ? text : null;
}

export const isCategory = (value: unknown): value is BusinessCategory => typeof value === "string" && (BUSINESS_CATEGORIES as readonly string[]).includes(value);

// A week of hours as it arrives from a browser, checked: a real time zone and seven days, each closed or a span of whole
// minutes. null when anything is off.
export function cleanHours(raw: unknown): BusinessHours | null {
  if (!raw || typeof raw !== "object") return null;
  const { tz, days } = raw as { tz?: unknown; days?: unknown };
  if (!isTimeZone(tz) || !Array.isArray(days) || days.length !== 7) return null;
  const out: (DayHours | null)[] = [];
  for (const d of days) {
    if (d === null) {
      out.push(null);
      continue;
    }
    const { open, close } = (d ?? {}) as { open?: unknown; close?: unknown };
    if (!Number.isInteger(open) || !Number.isInteger(close)) return null;
    const o = open as number;
    const c = close as number;
    if (o < 0 || o > 1439 || c < 1 || c > 1440 || o === c) return null;
    out.push({ open: o, close: c });
  }
  return { tz, days: out };
}

// ----- Open or closed, on the business's own clock -----

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const zoned = new Map<string, Intl.DateTimeFormat>();
function zonedFormat(tz: string): Intl.DateTimeFormat {
  let f = zoned.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    zoned.set(tz, f);
  }
  return f;
}

// The day of the week (Sunday 0) and the minute of the day it is at `at` in a time zone.
export function zonedClock(tz: string, at: number): { day: number; minutes: number } {
  try {
    const parts = zonedFormat(tz).formatToParts(at);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    return { day: Math.max(0, WEEKDAYS.indexOf(get("weekday"))), minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
  } catch {
    const d = new Date(at);
    return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
}

const allDay = (h: DayHours) => h.open === 0 && h.close === 1440;
const overnight = (h: DayHours) => !allDay(h) && h.close <= h.open;

// Whether the business is open at `at` by its hours: inside today's span, or inside the part of yesterday's span that runs
// past midnight.
export function openAt(hours: BusinessHours, at: number): boolean {
  const { day, minutes } = zonedClock(hours.tz, at);
  const today = hours.days[day];
  if (today && (allDay(today) || (overnight(today) ? minutes >= today.open : minutes >= today.open && minutes < today.close))) return true;
  const before = hours.days[(day + 6) % 7];
  return !!before && overnight(before) && minutes < before.close;
}

// When the business next opens after `at` (to the quarter hour), or null when its hours never open.
export function nextOpening(hours: BusinessHours, at: number): number | null {
  if (!hours.days.some(Boolean)) return null;
  const step = 15 * 60_000;
  let t = Math.ceil(at / step) * step;
  for (let i = 0; i < 8 * 96; i++, t += step) if (openAt(hours, t)) return t;
  return null;
}

// Whether a customer should see the business's away note now: it has one, and it has turned on Away now or is closed by its
// hours.
export function awayNow(card: Pick<BusinessCard, "away" | "awayNow" | "hours">, at: number): boolean {
  if (!card.away) return false;
  return card.awayNow || (!!card.hours && !openAt(card.hours, at));
}

// ----- Labels and quick replies, checked the same way on both sides -----

const LABEL_FILTER = "label:";
// The chat list's filter value for a label, like a folder's (lib/folders.ts).
export const labelFilter = (id: string) => `${LABEL_FILTER}${id}`;
export function labelOfFilter(filter: string, labels: ChatLabel[]): ChatLabel | undefined {
  return filter.startsWith(LABEL_FILTER) ? labels.find((l) => l.id === filter.slice(LABEL_FILTER.length)) : undefined;
}

// A label as it arrives from a browser, without the check that its chats are the person's own (the server does that).
export function cleanLabel(raw: unknown): ChatLabel | null {
  if (!raw || typeof raw !== "object") return null;
  const l = raw as Partial<ChatLabel>;
  const name = typeof l.name === "string" ? l.name.replace(/\s+/g, " ").trim() : "";
  if (typeof l.id !== "string" || !BUSINESS_ID.test(l.id) || !name || name.length > LABEL_NAME_MAX) return null;
  if (!Number.isInteger(l.color) || (l.color as number) < 0 || (l.color as number) >= LABEL_COLORS.length) return null;
  if (!Array.isArray(l.chatIds) || l.chatIds.length > MAX_LABEL_CHATS || l.chatIds.some((c) => typeof c !== "string" || c.length > 100)) return null;
  return { id: l.id, name, color: l.color as number, chatIds: [...new Set(l.chatIds as string[])] };
}

// The quick replies as they arrive in a settings change: at most MAX_QUICK_REPLIES, each with an id, a shortcut that no other
// reply has, and some words. null when anything is off.
export function cleanQuickReplies(raw: unknown): QuickReply[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_QUICK_REPLIES) return null;
  const ids = new Set<string>();
  const shortcuts = new Set<string>();
  const out: QuickReply[] = [];
  for (const r of raw) {
    const q = (r ?? {}) as Partial<QuickReply>;
    const shortcut = typeof q.shortcut === "string" ? q.shortcut.trim().replace(/^\//, "") : "";
    const text = cleanText(q.text, QUICK_TEXT_MAX);
    if (typeof q.id !== "string" || !BUSINESS_ID.test(q.id) || ids.has(q.id)) return null;
    if (!QUICK_SHORTCUT.test(shortcut) || shortcuts.has(shortcut.toLowerCase()) || !text) return null;
    ids.add(q.id);
    shortcuts.add(shortcut.toLowerCase());
    out.push({ id: q.id, shortcut, text });
  }
  return out;
}

// The quick replies that the words in the box ask for: "/" alone lists them all, "/th" those whose shortcut starts with "th".
// Anything else (a space, a second line, words before the "/") asks for none, so an ordinary message is never interrupted.
export function quickMatches(replies: QuickReply[], text: string): QuickReply[] {
  const match = /^\/([\p{L}\p{M}\p{N}_-]*)$/u.exec(text);
  if (!match) return [];
  const q = match[1].toLowerCase();
  return replies.filter((r) => r.shortcut.toLowerCase().startsWith(q)).slice(0, 30);
}

// A catalogue item as a card for a message.
export function productCardOf(item: CatalogueItem, seller: Id): ProductCard {
  return {
    id: item.id,
    seller,
    name: item.name,
    price: item.price,
    currency: item.currency,
    ...(item.description ? { description: item.description.slice(0, 280) } : {}),
    ...(item.photos[0] ? { photo: item.photos[0] } : {}),
    ...(item.link ? { link: item.link } : {}),
  };
}

// A card from a sealed message, checked before it is drawn: the sender's browser made it, so its shape is not trusted.
export function readProductCard(raw: unknown): ProductCard | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Partial<ProductCard>;
  if (typeof p.id !== "string" || typeof p.seller !== "string" || typeof p.name !== "string" || !p.name.trim()) return null;
  const price = typeof p.price === "number" && Number.isSafeInteger(p.price) && p.price >= 0 ? p.price : null;
  const photo = typeof p.photo === "string" && /^\/media\/[A-Za-z0-9_-]{8,64}$/.test(p.photo) ? p.photo : undefined;
  const link = typeof p.link === "string" ? cleanUrl(p.link, LINK_MAX) || undefined : undefined;
  return {
    id: p.id,
    seller: p.seller,
    name: p.name.slice(0, ITEM_NAME_MAX),
    price,
    currency: isCurrency(p.currency) ? p.currency : "USD",
    ...(typeof p.description === "string" && p.description ? { description: p.description.slice(0, ITEM_DESCRIPTION_MAX) } : {}),
    ...(photo ? { photo } : {}),
    ...(link ? { link } : {}),
  };
}
