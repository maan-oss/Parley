// Cards and gifts: an envelope sent from an invite (components/parley/plan-gift.tsx), with a note, a drawing, and money if its sender likes.
// Money goes from the guest's bank to the host's, outside Parley: an invite only carries how its host is paid (PlanBody.gifts), and an
// envelope only says what was sent. Each envelope is sealed with the plan's key, as an answer is, and the server hands it to two people
// alone: whoever sent it, and the plan's maker (lib/server/plans.ts readPlan).
import { isCurrency, minorDigits } from "./money";
import { LETTERINGS, LETTER_INKS, LETTER_SETS, LINERS, SEALS, STAMPS, type LetterLook } from "./letter-art";

// NPCI doesn't let a link or a button in another app start a payment to a person's own UPI ID ("intent" payments, UPI Consolidated Circular
// 7.9), and holds a QR code picked from the gallery to ₹2,000. What works for any amount: scanning the code with a camera, or pasting the
// ID in the UPI app. So those two are what Parley offers for one.
export const UPI_ID = /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$/;
export const GIFT_WORDS = 240;
export const GIFT_THANKS = 160;
export const GIFT_NAME = 60;
export const GIFT_CENTS_MAX = 100_000_000_000;
export const GIFT_SEALED_MAX = 9_000;
export const GIFT_DRAWING_MAX = 4_200;
// How many envelopes one guest can send on a plan, and how many a plan holds (its maker's cash ones among them).
export const GIFTS_EACH = 12;
export const GIFTS_MAX = 2_000;
// A plan that takes them is kept a year after its day, so its maker can look back at who gave what.
export const GIFTS_KEEP_MS = 365 * 86_400_000;
export const GIFT_WAYS = 3;
export const GIFT_AIMS = 4;

// How a plan's maker is paid: up to three ways (a link, a UPI ID, a PayID, their bank's details), as whom, in what; and what gifts go
// towards, for guests to choose from. With no way to be paid, guests send notes alone.
export interface PlanGifts {
  ways?: string[];
  name?: string;
  cur?: string;
  aims?: string[];
}

export interface Gift {
  name: string;
  // 0: a note alone.
  cents: number;
  cur: string;
  words?: string;
  look: LetterLook;
  aim?: string;
  // What was drawn on the card (lib/letter-drawing.ts).
  drawing?: string;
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
const lines = (v: unknown, n: number, max: number) => (Array.isArray(v) ? [...new Set(v.map((x) => line(x, max)).filter((x): x is string => !!x))].slice(0, n) : []);

export function giftsFrom(value: unknown): PlanGifts | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const ways = lines(v.ways, GIFT_WAYS, 200);
  const aims = lines(v.aims, GIFT_AIMS, 40);
  const name = line(v.name, GIFT_NAME);
  return { ...(ways.length ? { ways } : {}), ...(name ? { name } : {}), ...(isCurrency(v.cur) ? { cur: v.cur } : {}), ...(aims.length ? { aims } : {}) };
}

const HEX = /^#[0-9a-f]{6}$/i;
export function lookFrom(value: unknown): LetterLook {
  const v = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const d = LETTER_SETS[0];
  const hex = (x: unknown, or: string) => (typeof x === "string" && HEX.test(x) ? x.toLowerCase() : or);
  const of = (x: unknown, all: readonly string[], or: string) => (typeof x === "string" && all.includes(x) ? x : or);
  return {
    paper: hex(v.paper, d.paper),
    liner: of(v.liner, LINERS, d.liner),
    stamp: of(v.stamp, STAMPS, d.stamp),
    seal: of(v.seal, Object.keys(SEALS), "initial"),
    wax: hex(v.wax, d.wax),
    font: (LETTERINGS as readonly number[]).includes(v.font as number) ? (v.font as number) : d.font,
    ink: of(v.ink, Object.keys(LETTER_INKS), "ink"),
  };
}

export function giftFrom(value: unknown): Gift | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const name = line(v.name, GIFT_NAME);
  if (!name || !Number.isSafeInteger(v.cents) || (v.cents as number) < 0 || (v.cents as number) > GIFT_CENTS_MAX || !isCurrency(v.cur)) return null;
  const words = typeof v.words === "string" ? v.words.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, GIFT_WORDS) || undefined : undefined;
  const aim = line(v.aim, 40);
  const drawing = typeof v.drawing === "string" && v.drawing.length <= GIFT_DRAWING_MAX && /^[0-9a-z;:,]+$/.test(v.drawing) ? v.drawing : undefined;
  return { name, cents: v.cents as number, cur: v.cur, look: lookFrom(v.look), ...(words ? { words } : {}), ...(aim ? { aim } : {}), ...(drawing ? { drawing } : {}), ...(v.cash === true ? { cash: true } : {}) };
}

export function giftReplyFrom(value: unknown): GiftReply {
  const v = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const thanks = line(v.thanks, GIFT_THANKS);
  return { ...(v.opened === true ? { opened: true } : {}), ...(v.got === true ? { got: true } : {}), ...(thanks ? { thanks } : {}) };
}

// How many of a currency make about a dollar's worth of gift, where one of it is worth far less.
const GIFT_SCALE: Record<string, number> = { KRW: 1000, VND: 10000, IDR: 5000, CLP: 500, COP: 2000, PYG: 5000, UGX: 2000, TZS: 1000, ISK: 100, XAF: 200, XOF: 200, NGN: 500, HUF: 200, LKR: 100, PKR: 100, NPR: 50, BDT: 50, KES: 50, RUB: 50, PHP: 20, THB: 20, TRY: 20, EGP: 20, MXN: 10, CZK: 20, TWD: 20, SEK: 10, NOK: 10, DKK: 10, ZAR: 10, HKD: 10, CNY: 5, UAH: 20, PLN: 5, AED: 5, QAR: 5, SAR: 5 };
// Amounts to pick from, in whole units. A gift in rupees is given with one over, never a round number; elsewhere round ones.
export function giftAmounts(cur: string): number[] {
  if (cur === "INR") return [101, 251, 501, 1100, 2100, 5100];
  if (cur === "JPY") return [3000, 5000, 10000, 20000, 30000, 50000];
  const by = GIFT_SCALE[cur] ?? (minorDigits(cur) === 0 ? 1000 : 1);
  return [20, 50, 100, 150, 200, 300].map((n) => n * by);
}

export const upiOf = (gifts: PlanGifts): string | undefined => (gifts.cur === "INR" ? gifts.ways?.find((w) => UPI_ID.test(w)) : undefined);
// The code a UPI app reads. Without an amount, whoever scans it types their own (the card at the venue).
export function upiCode(gifts: PlanGifts, cents?: number): string | null {
  const upi = upiOf(gifts);
  if (!upi) return null;
  const q = [`pa=${upi}`, `pn=${encodeURIComponent((gifts.name ?? "").slice(0, 40) || upi)}`, ...(cents ? [`am=${(cents / 100).toFixed(2)}`] : []), "cu=INR"];
  return `upi://pay?${q.join("&")}`;
}

// What was given altogether, each currency on its own, the largest count first.
export function giftTotals(list: readonly Gift[]): { cur: string; cents: number; cash: number; n: number }[] {
  const by = new Map<string, { cur: string; cents: number; cash: number; n: number }>();
  for (const g of list) {
    if (!g.cents) continue;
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
  const rows = list.map((g) => [g.name, g.cents ? (g.cents / 10 ** minorDigits(g.cur)).toFixed(minorDigits(g.cur)) : "", g.cents ? g.cur : "", said(g), g.words ?? "", g.aim ?? "", day(g.at)]);
  return "\uFEFF" + [heads, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
