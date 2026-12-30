// Shagun: a gift of money sent from an invite, in an envelope (components/parley/plan-gift.tsx). The money goes from the guest's bank to
// the host's, outside Parley: an invite only carries where to send it (PlanBody.gifts), and an envelope only says what was sent. Each
// envelope is sealed with the plan's key, as an answer is, and the server hands it to two people alone: whoever sent it, and the
// plan's maker (lib/server/plans.ts readPlan). Other guests are never given it, and the server can't open it.
import { isCurrency, minorDigits } from "./money";

// NPCI doesn't let a link or a button in another app start a payment to a person's own UPI ID ("intent" payments, UPI Consolidated Circular
// 7.9), and holds a QR code picked from the gallery to ₹2,000. What works for any amount: scanning the code with a camera, or typing
// (pasting) the UPI ID in the UPI app. So those two are what Parley offers.
export const UPI_ID = /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$/;
export const GIFT_WORDS = 160;
export const GIFT_NAME = 60;
export const GIFT_CENTS_MAX = 1_000_000_000;
export const GIFT_SEALED_MAX = 2_400;
// How many envelopes one guest can send on a plan, and how many a plan holds (its maker's cash ones among them).
export const GIFTS_EACH = 12;
export const GIFTS_MAX = 2_000;
// A plan that takes gifts is kept a year after its day, so its maker can look back at who gave what.
export const GIFTS_KEEP_MS = 365 * 86_400_000;

// Where gifts go: a UPI ID with the name its bank shows, and details for guests who can't pay by UPI.
export interface PlanGifts {
  upi?: string;
  name?: string;
  other?: string;
}

// `stage`: the colour of the screen it is given and opened on, deep enough for white words.
export const ENVELOPES = [
  { id: "red", colour: "#a51212", stage: "#a51212", ink: "#ffe3a3" },
  { id: "marigold", colour: "#e3a510", stage: "#9a5a08", ink: "#5a2a00" },
  { id: "lotus", colour: "#0a4a25", stage: "#0a4a25", ink: "#ffe3a3" },
  { id: "peacock", colour: "#0a2250", stage: "#123070", ink: "#ffe3a3" },
  { id: "rose", colour: "#d9a9a1", stage: "#8c4c56", ink: "#5a2430" },
  { id: "ivory", colour: "#eadfc8", stage: "#775d36", ink: "#5a4216" },
] as const;

export interface Gift {
  name: string;
  cents: number;
  cur: string;
  env: number;
  words?: string;
  // Given by hand, and written in by the plan's maker.
  cash?: true;
}
// What its maker does with it: opened, seen in their bank, and a note back to whoever sent it.
export interface GiftReply {
  opened?: true;
  got?: true;
  thanks?: string;
}
export interface GiftKept extends Gift {
  id: string;
  who: string;
  at: number;
  reply: GiftReply;
}

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) || undefined : undefined);

export function giftsFrom(value: unknown): PlanGifts | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const typed = line(v.upi, 100);
  const upi = typed && UPI_ID.test(typed) ? typed : undefined;
  const name = line(v.name, GIFT_NAME);
  const other = typeof v.other === "string" ? v.other.trim().slice(0, 200) || undefined : undefined;
  return upi || other ? { ...(upi ? { upi } : {}), ...(name ? { name } : {}), ...(other ? { other } : {}) } : undefined;
}

export function giftFrom(value: unknown): Gift | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const name = line(v.name, GIFT_NAME);
  if (!name || !Number.isSafeInteger(v.cents) || (v.cents as number) <= 0 || (v.cents as number) > GIFT_CENTS_MAX || !isCurrency(v.cur)) return null;
  const words = line(v.words, GIFT_WORDS);
  return { name, cents: v.cents as number, cur: v.cur, env: Number.isInteger(v.env) && (v.env as number) >= 0 && (v.env as number) < ENVELOPES.length ? (v.env as number) : 0, ...(words ? { words } : {}), ...(v.cash === true ? { cash: true } : {}) };
}

export function giftReplyFrom(value: unknown): GiftReply {
  const v = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const thanks = line(v.thanks, GIFT_WORDS);
  return { ...(v.opened === true ? { opened: true } : {}), ...(v.got === true ? { got: true } : {}), ...(thanks ? { thanks } : {}) };
}

// Amounts to pick from, in whole units: in rupees with the one over that a gift is given with (101, 501), round numbers elsewhere.
export function giftAmounts(cur: string): number[] {
  if (cur === "INR") return [51, 101, 251, 501, 1100, 2100, 5100, 11000];
  const by = minorDigits(cur) === 0 ? 100 : 1;
  return [20, 50, 100, 150, 200, 300, 500].map((n) => n * by);
}

// The code a UPI app reads. Without an amount, whoever scans it types their own (the card at the venue).
export function upiCode(gifts: PlanGifts, cents?: number): string | null {
  if (!gifts.upi) return null;
  const q = [`pa=${gifts.upi}`, `pn=${encodeURIComponent((gifts.name ?? "").slice(0, 40) || gifts.upi)}`, ...(cents ? [`am=${(cents / 100).toFixed(2)}`] : []), "cu=INR"];
  return `upi://pay?${q.join("&")}`;
}

// What was given altogether, each currency on its own, the largest count first.
export function giftTotals(list: readonly Gift[]): { cur: string; cents: number; cash: number; n: number }[] {
  const by = new Map<string, { cur: string; cents: number; cash: number; n: number }>();
  for (const g of list) {
    const t = by.get(g.cur) ?? { cur: g.cur, cents: 0, cash: 0, n: 0 };
    t.cents += g.cents;
    if (g.cash) t.cash += g.cents;
    t.n++;
    by.set(g.cur, t);
  }
  return [...by.values()].sort((a, b) => b.n - a.n);
}

// The book as a spreadsheet file. A cell that a spreadsheet would run as a formula is kept as words.
export function giftSheet(list: readonly GiftKept[], heads: readonly string[], said: (g: GiftKept) => string, day: (at: number) => string): string {
  const cell = (s: string) => {
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const rows = list.map((g) => [g.name, (g.cents / 10 ** minorDigits(g.cur)).toFixed(minorDigits(g.cur)), g.cur, said(g), g.words ?? "", day(g.at)]);
  return "\uFEFF" + [heads, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
