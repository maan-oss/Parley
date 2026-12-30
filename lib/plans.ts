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

import { GIFTS_KEEP_MS, giftFrom, giftReplyFrom, giftsFrom, type Gift, type GiftReply, type PlanGifts } from "./plan-gifts";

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
  // Where it is, as found in a search: its name, the rest of its address, what kind of place it is, and its position. `place`
  // still carries the words (for an older app, a calendar, the card in a chat).
  where?: PlanPlace;
  // Its maker's own profile photo (small), as one of the plan's photos (by id): people with the link see who is hosting. Only
  // put there when its maker shows their photo to everyone.
  hostPhoto?: string;
  // The colour taken from its own photo (for the link's card, PlanLook), and whether its name and time show in link previews.
  tint?: string;
  preview?: boolean;
  // Its maker lets each guest in before they show and can add photos. The server holds to it (lib/server/plans.ts), so what a page
  // goes by is what the server says (plan-live.ts), not this copy.
  approve?: boolean;
  // How the invite moves and opens (lib/invite-scenes.ts): what falls or flies in front of it, how it is closed until it is tapped, the
  // colour of those things and how much of them there is (0 a little, 1, 2 a lot). Left out, each is the background's own.
  fx?: string;
  open?: string;
  shade?: string;
  much?: number;
  // What plays once it is opened: one of Parley's tunes, "own" (a song of its maker's: `song`), or "none". Left out, the background's own.
  tune?: string;
  // The part of a song its maker picked, sealed as one of the plan's photos (by id), with its name.
  song?: { id: string; name: string };
  // The line on the closed invite, in place of "Maan invited you", and the letters on an envelope's wax.
  hello?: string;
  wax?: string;
  // What its name is written in (PLAN_INKS): 0 white, 1 gold, 2 rose, 3 cream.
  ink?: number;
  // Whether the time left until it is shown going down (it is, unless its maker turned that off).
  count?: boolean;
  // Its link's picture in other apps: how it is laid out, a line of its maker's own, and whether it has a picture of its own (the time that
  // was put there; the picture itself is public, kept by the server: app/api/plans/[id]/card).
  card?: PlanCardLook;
  // Where a gift of money is sent, when its maker takes them (lib/plan-gifts.ts).
  gifts?: PlanGifts;
  // What its maker has told everyone since, oldest first (the newest PLAN_NEWS_MAX).
  news?: PlanNews[];
}

export interface PlanCardLook {
  style?: number;
  line?: string;
  pic?: number;
}
export const PLAN_CARD_STYLES = 3;
export const PLAN_CARD_LINE = 90;
export const PLAN_HELLO_CHARS = 60;
export const PLAN_INKS = 4;

export interface PlanLink {
  url: string;
  label?: string;
  // The page's own card (its title, site and picture), read once by its maker when the link was added. The picture is one of
  // the plan's photos (by id), sealed like them, so only people with the plan's key see it.
  preview?: { title?: string; site?: string; photo?: string };
}

// What kind of place a plan is at, for the small picture beside it (plan-place.tsx): chosen from a search, or "pin" for
// words its maker simply typed.
export const PLACE_KINDS = ["pin", "house", "city", "stadium", "drinks", "food", "play", "show", "park", "water", "hotel", "shop", "school", "worship", "plane", "train", "sight", "gym"] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];
export interface PlanPlace {
  name: string;
  // The rest of where it is (street, suburb, city), on a line of its own.
  detail?: string;
  kind: PlaceKind;
  lat?: number;
  lon?: number;
  // A small map of where it is, as one of the plan's sealed photos (drawn once by its maker's app: plan-map.ts).
  map?: string;
}

export const PLAN_FONTS = 12;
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
  // Anything to say about it.
  note?: string;
  // Who it is split with, besides whoever paid it (as the answers name them). Left out, it is split between everyone going.
  with?: string[];
}

export const PLAN_COST_NOTE_CHARS = 160;
export const PLAN_COST_WITH_MAX = 40;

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

const photoId = (value: unknown): string | undefined => (typeof value === "string" && /^[A-Za-z0-9_-]{16}$/.test(value) ? value : undefined);

function previewFrom(value: unknown): PlanLink["preview"] {
  if (!value || typeof value !== "object") return undefined;
  const p = value as Record<string, unknown>;
  const title = text(p.title, 140)?.replace(/\s+/g, " ");
  const site = text(p.site, 60)?.replace(/\s+/g, " ");
  const photo = photoId(p.photo);
  return title || photo ? { ...(title ? { title } : {}), ...(site ? { site } : {}), ...(photo ? { photo } : {}) } : undefined;
}

function placeFrom(value: unknown): PlanPlace | undefined {
  if (!value || typeof value !== "object") return undefined;
  const p = value as Record<string, unknown>;
  const name = text(p.name, PLACE_MAX)?.replace(/\s+/g, " ");
  if (!name) return undefined;
  const detail = text(p.detail, PLACE_MAX)?.replace(/\s+/g, " ");
  const kind = (PLACE_KINDS as readonly string[]).includes(p.kind as string) ? (p.kind as PlaceKind) : "pin";
  const lat = typeof p.lat === "number" && Math.abs(p.lat) <= 90 ? p.lat : undefined;
  const lon = typeof p.lon === "number" && Math.abs(p.lon) <= 180 ? p.lon : undefined;
  const map = lat !== undefined && lon !== undefined ? photoId(p.map) : undefined;
  return { name, ...(detail ? { detail } : {}), kind, ...(lat !== undefined && lon !== undefined ? { lat, lon } : {}), ...(map ? { map } : {}) };
}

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
        .map((l) => ({ url: typeof l.url === "string" ? l.url.trim().slice(0, 600) : "", label: text(l.label, 60)?.replace(/\s+/g, " "), preview: previewFrom(l.preview) }))
        .filter((l) => /^https:\/\/[^\s/$.?#][^\s]*$/i.test(l.url))
        .map((l) => ({ url: l.url, ...(l.label ? { label: l.label } : {}), ...(l.preview ? { preview: l.preview } : {}) }))
        .slice(0, PLAN_LINKS_MAX)
    : [];
  const photo = photoId(v.photo);
  const hostPhoto = photoId(v.hostPhoto);
  const tint = typeof v.tint === "string" && /^#[0-9a-f]{6}$/i.test(v.tint) ? v.tint.toLowerCase() : undefined;
  const where = placeFrom(v.where);
  const news = Array.isArray(v.news)
    ? v.news
        .map((n) => (n && typeof n === "object" ? (n as Record<string, unknown>) : {}))
        .map((n) => ({ at: typeof n.at === "number" && Number.isFinite(n.at) ? n.at : 0, text: text(n.text, PLAN_NEWS_CHARS) }))
        .filter((n): n is PlanNews => n.at > 0 && !!n.text)
        .slice(-PLAN_NEWS_MAX)
    : [];
  const gifts = giftsFrom(v.gifts);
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
    ...(gifts ? { gifts } : {}),
    ...(news.length ? { news } : {}),
    ...(font ? { font } : {}),
    ...(links.length ? { links } : {}),
    ...(photo ? { photo } : {}),
    ...(where ? { where } : {}),
    ...(hostPhoto ? { hostPhoto } : {}),
    ...(tint ? { tint } : {}),
    ...(v.preview === true ? { preview: true } : {}),
    ...(v.approve === true ? { approve: true } : {}),
    ...looksFrom(v),
  };
}

const word = (value: unknown) => (typeof value === "string" && /^[a-z]{2,12}$/.test(value) ? value : undefined);
function looksFrom(v: Record<string, unknown>): Partial<PlanBody> {
  const fx = word(v.fx);
  const open = word(v.open);
  const tune = word(v.tune);
  const shade = typeof v.shade === "string" && /^#[0-9a-f]{6}$/i.test(v.shade) ? v.shade.toLowerCase() : undefined;
  const s = v.song && typeof v.song === "object" ? (v.song as Record<string, unknown>) : null;
  const song = s && photoId(s.id) ? { id: photoId(s.id) as string, name: text(s.name, 80)?.replace(/\s+/g, " ") ?? "" } : undefined;
  const hello = text(v.hello, PLAN_HELLO_CHARS)?.replace(/\s+/g, " ");
  const wax = text(v.wax, 4)?.replace(/\s+/g, "");
  const ink = Number.isInteger(v.ink) && (v.ink as number) > 0 && (v.ink as number) < PLAN_INKS ? (v.ink as number) : undefined;
  const card = cardFrom(v.card);
  return {
    ...(fx ? { fx } : {}),
    ...(open ? { open } : {}),
    ...(shade ? { shade } : {}),
    ...(v.much === 0 || v.much === 2 ? { much: v.much } : {}),
    ...(tune ? { tune } : {}),
    ...(song ? { song } : {}),
    ...(hello ? { hello } : {}),
    ...(wax ? { wax } : {}),
    ...(ink ? { ink } : {}),
    ...(v.count === false ? { count: false } : {}),
    ...(card ? { card } : {}),
  };
}
function cardFrom(value: unknown): PlanCardLook | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const style = Number.isInteger(v.style) && (v.style as number) > 0 && (v.style as number) < PLAN_CARD_STYLES ? (v.style as number) : undefined;
  const line = text(v.line, PLAN_CARD_LINE)?.replace(/\s+/g, " ");
  const pic = typeof v.pic === "number" && Number.isSafeInteger(v.pic) && v.pic > 0 ? v.pic : undefined;
  return style || line || pic ? { ...(style ? { style } : {}), ...(line ? { line } : {}), ...(pic ? { pic } : {}) } : undefined;
}

// The plan's photos that are part of the plan itself (its background, its host's face, its song, its links' pictures), not the album.
export function planOwnPhotos(plan: PlanBody): Set<string> {
  const out = new Set<string>();
  if (plan.photo) out.add(plan.photo);
  if (plan.song) out.add(plan.song.id);
  if (plan.hostPhoto) out.add(plan.hostPhoto);
  if (plan.where?.map) out.add(plan.where.map);
  for (const l of plan.links ?? []) if (l.preview?.photo) out.add(l.preview.photo);
  return out;
}

// A link to the place in a maps app: its position when it was found in a search, otherwise its words.
// What a plan's link shows in another app (WhatsApp, Messages, a feed), kept by the server in the clear, so it is only
// what its maker lets out: the background it wears (a stock one, by number), the colour taken from its own photo, and its
// name and first time only when they turned on "Show the name in link previews" (PlanBody.preview). Never its own photo,
// its place, its words or who is coming. The rest is how the picture is drawn (its style, its name's face and ink, what falls over it),
// a line its maker wrote for it, and when they put a picture of their own there.
export interface PlanLook extends PlanCardLook {
  font?: number;
  ink?: number;
  fx?: string;
  shade?: string;
  cover?: number;
  tint?: string;
  title?: string;
  when?: number;
  tz?: string;
}

// A colour as #rrggbb, from that or the hsl() the app takes from a photo (plan-parts.tsx tintFromImage); undefined otherwise.
export function colourHex(c: string | null | undefined): string | undefined {
  if (!c) return undefined;
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  const m = /^hsl\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*\)$/i.exec(c);
  if (!m) return undefined;
  const h = Number(m[1]) % 360, s = Number(m[2]) / 100, l = Number(m[3]) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
}

export function planLookOf(plan: PlanBody): PlanLook {
  const look: PlanLook = {};
  if (!plan.photo) look.cover = plan.cover;
  const tint = colourHex(plan.tint);
  if (tint) look.tint = tint;
  Object.assign(look, styleLook(plan));
  if (plan.preview) {
    look.title = plan.title.slice(0, 80);
    const at = plan.fixed !== null ? plan.times[plan.fixed] : plan.times.length === 1 ? plan.times[0] : undefined;
    if (at) look.when = at.start;
    if (plan.tz) look.tz = plan.tz;
  }
  return look;
}

// How the picture is drawn: only styles, and what its maker wrote or put there to be seen by anyone.
function styleLook(p: Pick<PlanBody, "font" | "ink" | "fx" | "shade" | "card">): Partial<PlanLook> {
  const font = p.font && p.font > 0 && p.font < PLAN_FONTS ? p.font : undefined;
  return { ...(font ? { font } : {}), ...(p.ink ? { ink: p.ink } : {}), ...(p.fx ? { fx: p.fx } : {}), ...(p.shade ? { shade: p.shade } : {}), ...(p.card ?? {}) };
}

// A look as the server takes it: anything else is left out.
export function planLookFrom(value: unknown): PlanLook | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const look: PlanLook = {};
  if (Number.isInteger(v.cover) && (v.cover as number) >= 0 && (v.cover as number) < PLAN_COVERS) look.cover = v.cover as number;
  if (typeof v.tint === "string" && /^#[0-9a-f]{6}$/i.test(v.tint)) look.tint = v.tint.toLowerCase();
  Object.assign(look, styleLook({ ...looksFrom(v), font: Number.isInteger(v.font) ? (v.font as number) : undefined, card: cardFrom(v) }));
  const title = text(v.title, 80)?.replace(/\s+/g, " ");
  if (title) look.title = title;
  if (typeof v.when === "number" && Number.isFinite(v.when) && v.when > 0) look.when = Math.round(v.when);
  if (typeof v.tz === "string" && v.tz.length <= 64 && /^[A-Za-z0-9_/+-]+$/.test(v.tz)) look.tz = v.tz;
  return look;
}

export function placeMapsUrl(plan: Pick<PlanBody, "place" | "where">): string | null {
  const w = plan.where;
  if (w && typeof w.lat === "number" && typeof w.lon === "number") return `https://maps.google.com/?q=${encodeURIComponent([w.name, w.detail].filter(Boolean).join(", "))}&ll=${w.lat},${w.lon}`;
  const words = w ? [w.name, w.detail].filter(Boolean).join(", ") : plan.place;
  return words ? `https://maps.google.com/?q=${encodeURIComponent(words)}` : null;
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
        .map((c) => {
          const note = text(c.note, PLAN_COST_NOTE_CHARS)?.replace(/\s+/g, " ");
          const withIds = Array.isArray(c.with) ? [...new Set((c.with as unknown[]).filter((w): w is string => typeof w === "string" && RESPONDER.test(w)))].slice(0, PLAN_COST_WITH_MAX) : undefined;
          return { what: text(c.what, PLAN_COST_CHARS)?.replace(/\s+/g, " "), cents: cents(c.cents), ...(note ? { note } : {}), ...(withIds ? { with: withIds } : {}) };
        })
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

// When a plan may go: a month after the end of its last time, or a year when it takes gifts.
export function planKeepUntil(plan: PlanBody): number {
  const last = Math.max(...plan.times.map((t) => t.end ?? t.start + 60 * 60_000));
  return last + (plan.gifts ? GIFTS_KEEP_MS : PLAN_KEEP_AFTER_MS);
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
export const sealGift = (key: string, gift: Gift) => seal(key, gift);
export const sealGiftReply = (key: string, reply: GiftReply) => seal(key, reply);
export const openGift = async (key: string, sealed: string): Promise<Gift | null> => giftFrom(await open(key, sealed));
export const openGiftReply = async (key: string, sealed: string): Promise<GiftReply> => giftReplyFrom(await open(key, sealed));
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

// What goes with a photo that only the plan's key opens: when it was taken.
export const sealPhotoMeta = (key: string, taken: number): Promise<string> => seal(key, { t: Math.round(taken) });
export async function openPhotoMeta(key: string, sealed: string): Promise<{ taken?: number }> {
  const m = (await open(key, sealed)) as { t?: unknown } | null;
  return typeof m?.t === "number" && Number.isFinite(m.t) ? { taken: m.t } : {};
}
// When a photo is from, for the album: when it was taken, unless that can't be so (a wrong clock, or an old photo that would stretch
// the trip over years), and then when it was added.
export const photoTime = (added: number, taken?: number): number => (taken && taken < added + 3_600_000 && taken > added - 60 * 86_400_000 ? Math.min(taken, added) : added);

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
