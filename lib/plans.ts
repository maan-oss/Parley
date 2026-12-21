// Plans: a plan made in Parley that anyone with its link can open in a browser and answer, without an account or an app
// (lib/server/plans.ts keeps them; components/parley/plan-page.tsx shows one). The plan and every answer are sealed here, in the
// browser, with a key that is only in the link, after the "#": a browser never sends that part of an address to a server, so
// Parley's server keeps text it can't read, as it does a chat's messages.

import {
  PLAN_ASKS_MAX,
  PLAN_BRING_MAX,
  PLAN_CENTS_MAX,
  PLAN_COSTS_MAX,
  PLAN_COST_CHARS,
  PLAN_COVERS,
  PLAN_ID_RE as ID_RE,
  PLAN_KEEP_AFTER_MS,
  PLAN_NEWS_CHARS,
  PLAN_NEWS_MAX,
  PLAN_PAY_CHARS,
  PLAN_PLUS_MAX,
  PLAN_SETTLED_MAX,
  PLAN_SPOTS_MAX,
  PLAN_TIMES_MAX,
} from "./plan-rules";

export * from "./plan-rules";

const TITLE_MAX = 120;
const DETAILS_MAX = 1000;
const PLACE_MAX = 160;
const ITEM_MAX = 60;
const NAME_MAX = 40;
export const PLAN_ASK_CHARS = 80;
export const PLAN_REPLY_CHARS = 160;

export interface PlanTime {
  start: number;
  end?: number;
}

export interface PlanBody {
  v: 1;
  title: string;
  details?: string;
  place?: string;
  // The time zone of the person who made it, so someone elsewhere also sees the time where they are.
  tz?: string;
  // One time, or two to five to choose between.
  times: PlanTime[];
  // The time it's on: the only one, or the one its maker picked. Null while people are still saying which work.
  fixed: number | null;
  bring: string[];
  cover: number;
  // People say how many others they're bringing along (PlanAnswer.plus).
  party?: boolean;
  // At most this many people going, the ones brought along counted.
  spots?: number;
  // Questions everyone is asked (a line each: "Any food allergies?"), answered in PlanAnswer.replies.
  asks?: string[];
  // The currency its costs are in (PlanAnswer.paid), as an ISO code: its maker's, and theirs to change.
  currency?: string;
  // The style its name is set in on its cover (PLAN_FONTS: 0 the app's own, 1 an elegant serif, 2 heavy, 3 typewriter).
  font?: number;
  // Links for everyone going (a playlist, tickets, a registry), each with what it is.
  links?: PlanLink[];
  // A photo of its maker's own as its background, in place of the cover: one of the plan's photos (by id), sealed like them.
  photo?: string;
  // What its maker has told everyone since, oldest first (the newest PLAN_NEWS_MAX).
  news?: PlanNews[];
}

export interface PlanLink {
  url: string;
  label?: string;
}

export const PLAN_FONTS = 4;
export const PLAN_NOTE_CHARS = 160;
export const PLAN_LINKS_MAX = 4;

export interface PlanNews {
  at: number;
  text: string;
}

// A cost someone paid for the plan, split between everyone going: what it was, and how much, in the currency's smallest unit.
export interface PlanCost {
  what: string;
  cents: number;
}

// A payment someone made to settle up: to whom (as the answers name them), and how much.
export interface PlanSettled {
  to: string;
  cents: number;
}

export type PlanChoice = "yes" | "maybe" | "no";

export interface PlanAnswer {
  name: string;
  choice: PlanChoice | null;
  // The times (by their place in the plan) that work for this person, while it's finding one.
  can: number[];
  // The things (by their place in the list) this person is bringing.
  bring: number[];
  // How many others are coming with them, when the plan asks (PlanBody.party).
  plus?: number;
  // Their answers to the plan's questions, by the questions' places ("" for one not answered).
  replies?: string[];
  // What they paid for the plan (lib/plan-costs.ts splits it), what they have paid others back, and how others pay them: a
  // PayID, a UPI ID, a payment link, their bank's details.
  paid?: PlanCost[];
  settled?: PlanSettled[];
  payTo?: string;
  // A few words for the host and everyone going, given with the reply.
  note?: string;
}

// How many people one answer stands for: the person, and whoever they bring.
export const headsOf = (answer: PlanAnswer): number => 1 + (answer.plus ?? 0);

const text = (value: unknown, max: number): string | undefined => {
  if (typeof value !== "string") return undefined;
  const out = value.replace(/\r\n?/g, "\n").trim().slice(0, max);
  return out || undefined;
};

const indexes = (value: unknown, under: number): number[] =>
  Array.isArray(value) ? [...new Set(value.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < under))].sort((a, b) => a - b) : [];

// A plan as opened, kept to its shape: anything that isn't is left out, and a plan with no name or no time is no plan.
export function planFrom(value: unknown): PlanBody | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const title = text(v.title, TITLE_MAX);
  const times = Array.isArray(v.times)
    ? v.times
        .slice(0, PLAN_TIMES_MAX)
        .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
        .filter((x) => typeof x.start === "number" && Number.isFinite(x.start))
        .map((x) => ({ start: x.start as number, ...(typeof x.end === "number" && Number.isFinite(x.end) && x.end > (x.start as number) ? { end: x.end } : {}) }))
    : [];
  if (!title || times.length === 0) return null;
  const fixed = times.length === 1 ? 0 : Number.isInteger(v.fixed) && (v.fixed as number) >= 0 && (v.fixed as number) < times.length ? (v.fixed as number) : null;
  const bring = Array.isArray(v.bring) ? v.bring.map((b) => text(b, ITEM_MAX)).filter((b): b is string => !!b).slice(0, PLAN_BRING_MAX) : [];
  const cover = Number.isInteger(v.cover) && (v.cover as number) >= 0 && (v.cover as number) < PLAN_COVERS ? (v.cover as number) : 0;
  const tz = typeof v.tz === "string" && /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$/.test(v.tz) ? v.tz : undefined;
  const spots = Number.isInteger(v.spots) && (v.spots as number) >= 2 && (v.spots as number) <= PLAN_SPOTS_MAX ? (v.spots as number) : undefined;
  const asks = Array.isArray(v.asks) ? v.asks.map((a) => text(a, PLAN_ASK_CHARS)?.replace(/\s+/g, " ")).filter((a): a is string => !!a).slice(0, PLAN_ASKS_MAX) : [];
  const currency = typeof v.currency === "string" && /^[A-Z]{3}$/.test(v.currency) ? v.currency : undefined;
  const font = Number.isInteger(v.font) && (v.font as number) > 0 && (v.font as number) < PLAN_FONTS ? (v.font as number) : undefined;
  const links = Array.isArray(v.links)
    ? v.links
        .map((l) => (l && typeof l === "object" ? (l as Record<string, unknown>) : {}))
        .map((l) => ({ url: typeof l.url === "string" ? l.url.trim().slice(0, 600) : "", label: text(l.label, 60)?.replace(/\s+/g, " ") }))
        .filter((l) => /^https:\/\/[^\s/$.?#][^\s]*$/i.test(l.url))
        .map((l) => (l.label ? l : { url: l.url }))
        .slice(0, PLAN_LINKS_MAX)
    : [];
  const photo = typeof v.photo === "string" && /^[A-Za-z0-9_-]{16}$/.test(v.photo) ? v.photo : undefined;
  const news = Array.isArray(v.news)
    ? v.news
        .map((n) => (n && typeof n === "object" ? (n as Record<string, unknown>) : {}))
        .map((n) => ({ at: typeof n.at === "number" && Number.isFinite(n.at) ? n.at : 0, text: text(n.text, PLAN_NEWS_CHARS) }))
        .filter((n): n is PlanNews => n.at > 0 && !!n.text)
        .slice(-PLAN_NEWS_MAX)
    : [];
  return {
    v: 1,
    title,
    details: text(v.details, DETAILS_MAX),
    place: text(v.place, PLACE_MAX),
    tz,
    times,
    fixed,
    bring,
    cover,
    ...(v.party === true ? { party: true } : {}),
    ...(spots ? { spots } : {}),
    ...(asks.length ? { asks } : {}),
    ...(currency ? { currency } : {}),
    ...(news.length ? { news } : {}),
    ...(font ? { font } : {}),
    ...(links.length ? { links } : {}),
    ...(photo ? { photo } : {}),
  };
}

const cents = (value: unknown): number | null => (Number.isInteger(value) && (value as number) > 0 && (value as number) <= PLAN_CENTS_MAX ? (value as number) : null);
const RESPONDER = /^[A-Za-z0-9_-]{1,64}$/;

export function answerFrom(value: unknown, plan: PlanBody): PlanAnswer | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const name = text(v.name, NAME_MAX)?.replace(/\s+/g, " ");
  if (!name) return null;
  const choice = v.choice === "yes" || v.choice === "maybe" || v.choice === "no" ? v.choice : null;
  const plus = plan.party && Number.isInteger(v.plus) && (v.plus as number) > 0 ? Math.min(v.plus as number, PLAN_PLUS_MAX) : 0;
  const asked = plan.asks?.length ?? 0;
  const given = Array.isArray(v.replies) ? (v.replies as unknown[]) : [];
  const replies = Array.from({ length: asked }, (_, i) => text(given[i], PLAN_REPLY_CHARS) ?? "");
  const paid = Array.isArray(v.paid)
    ? v.paid
        .map((c) => (c && typeof c === "object" ? (c as Record<string, unknown>) : {}))
        .map((c) => ({ what: text(c.what, PLAN_COST_CHARS)?.replace(/\s+/g, " "), cents: cents(c.cents) }))
        .filter((c): c is PlanCost => !!c.what && c.cents !== null)
        .slice(0, PLAN_COSTS_MAX)
    : [];
  const settled = Array.isArray(v.settled)
    ? v.settled
        .map((c) => (c && typeof c === "object" ? (c as Record<string, unknown>) : {}))
        .map((c) => ({ to: typeof c.to === "string" && RESPONDER.test(c.to) ? c.to : "", cents: cents(c.cents) }))
        .filter((c): c is PlanSettled => !!c.to && c.cents !== null)
        .slice(0, PLAN_SETTLED_MAX)
    : [];
  const payTo = text(v.payTo, PLAN_PAY_CHARS)?.replace(/\s+/g, " ");
  const note = text(v.note, PLAN_NOTE_CHARS)?.replace(/\s+/g, " ");
  return {
    name,
    choice,
    can: indexes(v.can, plan.times.length),
    bring: indexes(v.bring, plan.bring.length),
    ...(plus ? { plus } : {}),
    ...(replies.some(Boolean) ? { replies } : {}),
    ...(paid.length ? { paid } : {}),
    ...(settled.length ? { settled } : {}),
    ...(payTo ? { payTo } : {}),
    ...(note ? { note } : {}),
  };
}

// The time a plan is on, or null while it's still finding one.
export function planTime(plan: PlanBody): PlanTime | null {
  return plan.fixed === null ? null : (plan.times[plan.fixed] ?? null);
}

// When a plan may go: a month after the end of its last time.
export function planKeepUntil(plan: PlanBody): number {
  const last = Math.max(...plan.times.map((t) => t.end ?? t.start + 60 * 60_000));
  return last + PLAN_KEEP_AFTER_MS;
}

// ----- The key and the link -----

function base64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function newPlanKey(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(32)));
}

export function planLink(origin: string, id: string, key: string): string {
  return `${origin}/plan/${id}#k=${key}`;
}

export function planKeyFromHash(hash: string): string | null {
  const m = /(?:^#|&)k=([A-Za-z0-9_-]{43})(?:&|$)/.exec(hash);
  return m ? m[1] : null;
}

// Sealing, in the same "nonce.ciphertext" form as the rest of Parley's small sealed values (lib/e2e/secret.ts: AES-256-GCM, a
// fresh 12-byte nonce each time, both parts in base64url), written out here so a plan's page doesn't load the chat's crypto.
function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const standard = text.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(standard + "=".repeat((4 - (standard.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

const keys = new Map<string, Promise<CryptoKey>>();
function aes(key: string): Promise<CryptoKey> {
  let k = keys.get(key);
  if (!k) {
    k = crypto.subtle.importKey("raw", bytesOf(key), "AES-GCM", false, ["encrypt", "decrypt"]);
    keys.set(key, k);
  }
  return k;
}

async function seal(key: string, value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(key), new TextEncoder().encode(JSON.stringify(value))));
  return `${base64url(iv)}.${base64url(cipher)}`;
}

async function open(key: string, text: string): Promise<unknown> {
  try {
    const [iv, cipher, ...rest] = text.split(".");
    if (!iv || !cipher || rest.length) return null;
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytesOf(iv) }, await aes(key), bytesOf(cipher));
    return JSON.parse(new TextDecoder().decode(plain)) as unknown;
  } catch {
    return null;
  }
}

export const sealPlan = (key: string, plan: PlanBody) => seal(key, plan);
export const sealAnswer = (key: string, answer: PlanAnswer) => seal(key, answer);
// What the browsers watching a plan are told (an update, a new time, calling it off), as their service worker shows it.
export const sealNote = (key: string, note: { title: string; body: string }) => seal(key, { title: note.title.slice(0, 120), body: note.body.slice(0, 400) });

// A photo's bytes, sealed the same way: the 12-byte nonce, then the ciphertext.
export async function sealBytes(key: string, bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(key), bytes));
  const out = new Uint8Array(new ArrayBuffer(12 + cipher.byteLength));
  out.set(iv, 0);
  out.set(cipher, 12);
  return out;
}

export async function openBytes(key: string, sealed: Uint8Array<ArrayBuffer>): Promise<Uint8Array | null> {
  if (sealed.byteLength < 29) return null;
  try {
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.subarray(0, 12) }, await aes(key), sealed.subarray(12)));
  } catch {
    return null;
  }
}

export async function openPlan(key: string, sealed: string): Promise<PlanBody | null> {
  return planFrom(await open(key, sealed));
}

export async function openAnswer(key: string, sealed: string, plan: PlanBody): Promise<PlanAnswer | null> {
  return answerFrom(await open(key, sealed), plan);
}

export function isPlanId(id: string): boolean {
  return ID_RE.test(id);
}

// ----- Who is answering -----

const TOKEN_KEY = "parley.plan.guest";
const NAME_KEY = "parley.plan.name";

// This browser's guest token: made once, kept here, and sent only with this browser's own answers. The server keeps a hash.
export function guestToken(): string {
  try {
    const kept = localStorage.getItem(TOKEN_KEY);
    if (kept && /^[A-Za-z0-9_-]{43}$/.test(kept)) return kept;
    const made = base64url(crypto.getRandomValues(new Uint8Array(32)));
    localStorage.setItem(TOKEN_KEY, made);
    return made;
  } catch {
    // No storage (a private window that refuses it): a token for this page's life.
    return (window as Window & { __planToken?: string }).__planToken ??= base64url(crypto.getRandomValues(new Uint8Array(32)));
  }
}

// The guest token's name among the answers, as the server works it out (lib/server/plans.ts, guestResponder).
export async function guestResponderOf(token: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  let hex = "";
  for (const b of digest) hex += b.toString(16).padStart(2, "0");
  return `g_${hex.slice(0, 32)}`;
}

export function keptGuestName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

export function keepGuestName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // Asked again next time.
  }
}
