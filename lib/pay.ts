// UPI payment cards (Attach → Payment). Parley never touches money: a card is a sealed message that says who should pay whom,
// how much and for what, and its Pay with UPI button opens the payer's own UPI app on NPCI's standard link (upi://pay). The
// app does the paying. What people then say on the card ("I've paid", "Received") are their own words, sealed under the
// card's key (lib/e2e/pay.ts), and nothing here can check them against a bank.
//
// No runtime imports: this file is also run on its own by the unit checks (e2e/upi-rules.mjs).

// The most one person-to-person UPI payment may be: ₹1,00,000, in paise. Each share of a split is one payment.
export const MAX_SHARE_PAISE = 100_000_00;
// UPI's smallest payment, ₹1.
export const MIN_SHARE_PAISE = 100;
// A note travels as the link's tn. Some UPI apps cut a longer one short, so the card keeps to 50 characters.
export const NOTE_MAX = 50;
// The name the payer's UPI app shows (the link's pn).
export const NAME_MAX = 50;
// A UPI transaction reference (UTR) is 12 digits; some apps show a longer id, so up to 35 characters are kept.
export const UTR_MAX = 35;
// The most people one split asks.
export const MAX_SPLIT = 64;

// ----- UPI IDs -----

// A UPI ID (a VPA): a handle, an @, and the provider's handle ("ada.l@okaxis", "9876543210@ybl"). The handle takes letters,
// digits, dots, hyphens and underscores; the provider starts with a letter.
const VPA = /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9.-]{1,63}$/;

// A UPI ID as it is kept: no spaces, lower case (UPI IDs don't depend on case).
export function normalizeVpa(text: string): string {
  return text.trim().replace(/\s+/g, "").toLowerCase();
}

export function isVpa(text: unknown): text is string {
  return typeof text === "string" && text.length <= 320 && VPA.test(text);
}

// A name or a note as it may go into a link: no control characters, single spaces, cut to `max`.
export function cleanText(text: unknown, max: number): string {
  if (typeof text !== "string") return "";
  return text
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

// ----- Amounts (always whole paise) -----

// The paise in what was typed: digits (grouping commas and spaces allowed), a dot and up to two decimals. Null when it
// isn't an amount.
export function parseRupees(text: string): number | null {
  const clean = text.replace(/[,\s₹]/g, "");
  if (!/^\d{1,9}(\.\d{0,2})?$/.test(clean)) return null;
  const [whole, frac = ""] = clean.split(".");
  return Number(whole) * 100 + Number(`${frac}00`.slice(0, 2));
}

// Indian grouping of a run of digits: the last three, then pairs ("1234567" → "12,34,567").
export function indianGrouping(digits: string): string {
  if (digits.length <= 3) return digits;
  const last = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const pairs: string[] = [];
  while (rest.length > 2) {
    pairs.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) pairs.unshift(rest);
  return `${pairs.join(",")},${last}`;
}

// What the amount field shows as it is typed: the rupees with Indian grouping and the decimals as typed, at most two.
// "100000.5" → "1,00,000.5". Anything else typed is dropped. Up to 99,99,999 rupees.
export function groupTyped(text: string): string {
  const clean = text.replace(/[^\d.]/g, "");
  const dot = clean.indexOf(".");
  const whole = (dot < 0 ? clean : clean.slice(0, dot)).replace(/^0+(?=\d)/, "").slice(0, 7);
  if (dot < 0) return whole ? indianGrouping(whole) : "";
  const frac = clean.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  return `${whole ? indianGrouping(whole) : "0"}.${frac}`;
}

// The amount field's text for an amount (for a split's shares): "1,00,000", or "250.50" when it has paise.
export function typedOf(paise: number): string {
  const whole = indianGrouping(String(Math.floor(paise / 100)));
  const rest = paise % 100;
  return rest ? `${whole}.${String(rest).padStart(2, "0")}` : whole;
}

// The languages written in India. A rupee amount in them is grouped the Indian way (1,00,000), with the digits every
// payment app uses (0–9). Other languages follow the person's own locale.
export const INDIAN_LANGS: readonly string[] = ["hi", "gu", "bn", "kn", "ml", "mr", "pa", "ta", "te", "ur"];

// The locale rupee amounts are written in. `uiLocale` is the language's own locale (lib/i18n/languages.ts), and `browser` the
// device's (navigator.language): an English reader on an Indian phone (en-IN) sees 1,00,000, one in Australia 100,000.
export function moneyLocale(lang: string, uiLocale: string, browser?: string): string {
  if (INDIAN_LANGS.includes(lang)) return `${uiLocale.split("-")[0]}-IN-u-nu-latn`;
  if (browser && browser.split("-")[0].toLowerCase() === uiLocale.split("-")[0].toLowerCase()) {
    try {
      return Intl.NumberFormat.supportedLocalesOf([browser]).length ? browser : uiLocale;
    } catch {
      return uiLocale;
    }
  }
  return uiLocale;
}

const formats = new Map<string, Intl.NumberFormat>();
// "₹250", "₹1,00,000", "₹250.50": paise only when there are some.
export function formatRupees(paise: number, locale: string): string {
  const whole = paise % 100 === 0;
  const id = `${locale}|${whole}`;
  let f = formats.get(id);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: "currency", currency: "INR", minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
    formats.set(id, f);
  }
  return f.format(paise / 100);
}

// ----- The UPI link -----

// A value in the link, percent-encoded as RFC 3986 asks (a space is %20, never +). The @ of a UPI ID stays as it is, which
// a query may carry and every UPI app reads.
function encode(value: string): string {
  return encodeURIComponent(value)
    .replace(/%40/g, "@")
    .replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

// An amount as UPI writes it: rupees with two decimals ("250.00").
export function upiAmount(paise: number): string {
  return `${Math.floor(paise / 100)}.${String(paise % 100).padStart(2, "0")}`;
}

export interface UpiTarget {
  vpa: string;
  name: string;
  // Missing on your own UPI QR code (Settings → Payments): whoever scans it types the amount.
  amount?: number;
  note?: string;
}

// NPCI's UPI linking specification: pa (the payee's UPI ID) and pn (the payee's name) are needed; am fixes the amount, so the
// payer's app doesn't let it be changed; tn is the note; cu is the currency, INR only. A person-to-person payment has no
// merchant code (mc), reference (tr) or signature. The same text is the UPI QR code.
export function upiLink(target: UpiTarget): string {
  const name = cleanText(target.name, NAME_MAX) || target.vpa;
  const note = cleanText(target.note, NOTE_MAX);
  const parts = [`pa=${encode(target.vpa)}`, `pn=${encode(name)}`];
  if (target.amount !== undefined) parts.push(`am=${upiAmount(target.amount)}`);
  if (note) parts.push(`tn=${encode(note)}`);
  parts.push("cu=INR");
  return `upi://pay?${parts.join("&")}`;
}

// ----- Cards -----

export type PayKind = "request" | "send";

// One person's part of a split: who and how much.
export interface PayShare {
  id: string;
  amount: number;
}

// What a payment card says, sealed in its message (meta.pay).
//   request: the sender asks to be paid. vpa and name are the sender's own. In a group, split lists who pays what.
//   send: the sender wants to pay `to`. vpa and name are to's when the sender had them (from a card `to` sent); without them
//   the card asks `to` for their UPI ID, which they give on the card itself.
export interface PayCard {
  v: 1;
  type: PayKind;
  amount: number;
  note?: string;
  vpa?: string;
  name?: string;
  to?: string;
  split?: PayShare[];
}

// One person's own word on a card, sealed under the card's key: their whole entry, which replaces the last one they sent.
// Each field counts only from the person it belongs to (payView): a payer says paid or declined, the person paid says got,
// missed (not received), or answers with their UPI ID, and whoever made the card can cancel it. Times are ms.
export interface PayEntry {
  v: 1;
  at: number;
  paid?: number;
  utr?: string;
  declined?: number;
  cancelled?: number;
  got?: Record<string, number>;
  missed?: Record<string, number>;
  vpa?: string;
  name?: string;
}

const isAmount = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= MIN_SHARE_PAISE && n <= MAX_SHARE_PAISE * MAX_SPLIT;
const isTime = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;
const isId = (s: unknown): s is string => typeof s === "string" && s.length > 0 && s.length <= 128;

// A card as it was opened, checked: a card that doesn't read as one (a payee that isn't a UPI ID, a share out of UPI's limits)
// is not drawn as a payment at all.
export function readCard(value: unknown): PayCard | null {
  if (!value || typeof value !== "object") return null;
  const c = value as Record<string, unknown>;
  if (c.v !== 1 || (c.type !== "request" && c.type !== "send") || !isAmount(c.amount)) return null;
  const card: PayCard = { v: 1, type: c.type, amount: c.amount };
  const note = cleanText(c.note, NOTE_MAX);
  if (note) card.note = note;
  if (c.vpa !== undefined) {
    if (!isVpa(c.vpa)) return null;
    card.vpa = c.vpa;
    card.name = cleanText(c.name, NAME_MAX);
  }
  if (c.type === "request" && !card.vpa) return null;
  if (c.type === "send") {
    if (!isId(c.to)) return null;
    card.to = c.to;
    if (c.amount > MAX_SHARE_PAISE) return null;
  }
  if (c.split !== undefined) {
    if (c.type !== "request" || !Array.isArray(c.split) || c.split.length === 0 || c.split.length > MAX_SPLIT) return null;
    const seen = new Set<string>();
    const split: PayShare[] = [];
    for (const s of c.split as unknown[]) {
      const share = s as Record<string, unknown> | null;
      if (!share || !isId(share.id) || seen.has(share.id) || typeof share.amount !== "number" || !Number.isInteger(share.amount)) return null;
      if (share.amount < MIN_SHARE_PAISE || share.amount > MAX_SHARE_PAISE) return null;
      seen.add(share.id);
      split.push({ id: share.id, amount: share.amount });
    }
    if (split.reduce((n, s) => n + s.amount, 0) !== c.amount) return null;
    card.split = split;
  } else if (c.amount > MAX_SHARE_PAISE) {
    return null;
  }
  return card;
}

function times(value: unknown): Record<string, number> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const out: Record<string, number> = {};
  for (const [id, at] of Object.entries(value as Record<string, unknown>).slice(0, MAX_SPLIT)) if (isId(id) && isTime(at)) out[id] = at;
  return Object.keys(out).length ? out : undefined;
}

// An entry as it was opened, keeping only fields of the right shape.
export function readEntry(value: unknown): PayEntry | null {
  if (!value || typeof value !== "object") return null;
  const e = value as Record<string, unknown>;
  if (e.v !== 1 || !isTime(e.at)) return null;
  const out: PayEntry = { v: 1, at: e.at };
  if (isTime(e.paid)) out.paid = e.paid;
  const utr = cleanText(e.utr, UTR_MAX);
  if (out.paid && utr) out.utr = utr;
  if (isTime(e.declined)) out.declined = e.declined;
  if (isTime(e.cancelled)) out.cancelled = e.cancelled;
  const got = times(e.got);
  if (got) out.got = got;
  const missed = times(e.missed);
  if (missed) out.missed = missed;
  if (isVpa(e.vpa)) {
    out.vpa = e.vpa;
    out.name = cleanText(e.name, NAME_MAX);
  }
  return out;
}

// Where one payer stands: still to pay, says they've paid, the person paid has it, the person paid says it hasn't arrived,
// or the payer (on a request) or the person paid (on a send) said no.
export type PayerState = "due" | "paid" | "received" | "missing" | "declined";

export interface PayerRow {
  id: string;
  amount: number;
  state: PayerState;
  paidAt?: number;
  utr?: string;
  // When the person paid confirmed it, or said it hadn't arrived.
  answeredAt?: number;
}

export interface PayView {
  type: PayKind;
  // Who is paid, and where: their UPI ID and name. A send card waiting for the payee's UPI ID has none yet.
  payee: string;
  vpa?: string;
  name?: string;
  rows: PayerRow[];
  // When whoever made the card cancelled it.
  cancelled: number | null;
  total: number;
  received: number;
  split: boolean;
}

// The card as everyone in the chat sees it, from the card and each person's own entry. Only the right person's word counts for
// each thing: the payer's for paid, the payee's for received, the maker's for cancelled. `members` are the chat's members, for
// a request with no split (a one-to-one chat: the other person pays).
export function payView(card: PayCard, senderId: string, members: readonly string[], entries: Record<string, PayEntry>): PayView {
  const payee = card.type === "request" ? senderId : (card.to as string);
  const payeeEntry = entries[payee];
  const payers: PayShare[] =
    card.type === "send"
      ? [{ id: senderId, amount: card.amount }]
      : (card.split ?? members.filter((id) => id !== senderId).map((id) => ({ id, amount: card.amount })));
  const rows = payers.map(({ id, amount }): PayerRow => {
    const own = entries[id];
    const got = payeeEntry?.got?.[id];
    const missed = payeeEntry?.missed?.[id];
    const row: PayerRow = { id, amount, state: "due" };
    if (own?.paid) {
      row.paidAt = own.paid;
      if (own.utr) row.utr = own.utr;
    }
    if (got && (!missed || got > missed)) return { ...row, state: "received", answeredAt: got };
    if (own?.paid) return missed && missed >= own.paid ? { ...row, state: "missing", answeredAt: missed } : { ...row, state: "paid" };
    const declined = card.type === "request" ? own?.declined : payeeEntry?.declined;
    if (declined) return { ...row, state: "declined", answeredAt: declined };
    return row;
  });
  const maker = entries[senderId];
  let vpa = card.vpa;
  let name = card.name;
  if (card.type === "send" && !vpa && payeeEntry?.vpa) {
    vpa = payeeEntry.vpa;
    name = payeeEntry.name;
  }
  return {
    type: card.type,
    payee,
    vpa,
    name,
    rows,
    cancelled: maker?.cancelled ?? null,
    total: rows.reduce((n, r) => n + r.amount, 0),
    received: rows.reduce((n, r) => (r.state === "received" ? n + r.amount : n), 0),
    split: !!card.split,
  };
}

// Every row settled: received, or declined.
export function settled(view: PayView): boolean {
  return view.rows.every((r) => r.state === "received" || r.state === "declined");
}

// Splits a total between people. Equal shares are whole paise; the paise left over go one each to the first people. With
// `withMe`, the person asking keeps one share themselves, and the left-over paise are theirs, so everyone asked pays the same.
export function splitEvenly(total: number, ids: readonly string[], withMe: boolean): PayShare[] {
  const n = ids.length + (withMe ? 1 : 0);
  if (n === 0 || ids.length === 0) return [];
  const each = Math.floor(total / n);
  const over = withMe ? 0 : total - each * n;
  return ids.map((id, i) => ({ id, amount: each + (i < over ? 1 : 0) }));
}

// Whether a share fits UPI's limits for one payment.
export function shareFits(paise: number): boolean {
  return Number.isInteger(paise) && paise >= MIN_SHARE_PAISE && paise <= MAX_SHARE_PAISE;
}
