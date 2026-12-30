import { randomBytes } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { sha256, takeTurn } from "./security";
import { deleteBlob, putBlob, readBlob } from "./blobs";
import { accountLanguage } from "./language";
import { sendNative } from "./native-push";
import { pushToBrowsers, pushToUser, subscriptionOk, type PushSubscriptionInput } from "./push";
import { loadLanguage, parseLang, t } from "../i18n";
import { planLookFrom, type PlanLook } from "../plans";
import {
  PLAN_ANSWER_MAX,
  PLAN_BODY_MAX,
  PLAN_ID_RE,
  PLAN_KEEP_MAX_MS,
  PLAN_NOTE_MAX,
  PLAN_NOTES_PER_DAY,
  PLAN_PEOPLE_MAX,
  PLAN_MIDDLE_BYTES,
  PLAN_PHOTO_BYTES,
  PLAN_BYTES_PER_MAKER,
  PLAN_OWN_PHOTOS,
  PLAN_PHOTOS_EACH,
  PLAN_PHOTOS_MAX,
  PLAN_THUMB_BYTES,
  PLAN_WATCHERS_MAX,
} from "../plan-rules";
import { GIFTS_EACH, GIFTS_MAX, GIFT_SEALED_MAX } from "../plan-gifts";

// Plans: a plan anyone with its link can open and answer (app/plan/[id], components/parley/plan-page.tsx). The plan itself and
// each answer are sealed in the browser with the plan's key, which travels only in the link after the "#" and so never
// reaches the server. What is kept here is who made it, when it runs out, and text this server can't read.
//
// Someone signed in answers as their account; someone without one (a guest) as a hash of a random token their browser keeps,
// so only that browser can change their answer. A guest's name is in their sealed answer, like everything else they say.

export interface PlanRow {
  id: string;
  creator_id: string;
  body: string;
  version: number;
  updated_at: number;
  expires_at: number;
  cancelled_at: number | null;
  approve: boolean;
  look?: string | null;
}

export interface PlanView {
  id: string;
  version: number;
  body: string;
  cancelled: boolean;
  creator: { id: string; name: string; hue: number };
  // `waiting`: not let in yet by its maker, on a plan that approves its guests. Only the maker and that person are sent it.
  answers: { who: string; sealed: string; at: number; waiting?: true }[];
  approve?: true;
  // Its photos, oldest first: who added each, and when.
  // `meta`: what only its key can read (when it was taken).
  photos: { id: string; who: string; at: number; meta?: string }[];
  // Gifts sent from it, sealed: all of them for its maker, and for anyone else only their own.
  gifts: { id: string; who: string; at: number; sealed: string; reply?: string }[];
  // The one asking, as the answers name them: their account, when they are signed in.
  me: { id: string; name: string } | null;
}

export type PlanResult<T> = { ok: true; value: T } | { ok: false; status: number; code: "gone" | "full" | "forbidden" | "badRequest" };

const fail = <T>(status: number, code: "gone" | "full" | "forbidden" | "badRequest"): PlanResult<T> => ({ ok: false, status, code });

// A guest's name in the answers: "g_" and a hash of the token only their browser has.
export function guestResponder(token: unknown): string | null {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{32,64}$/.test(token)) return null;
  return `g_${sha256(token).slice(0, 32)}`;
}

function sealedOk(text: unknown, max: number): text is string {
  return typeof text === "string" && text.length > 0 && text.length <= max && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(text);
}

// How long a plan is kept: until a month after its last time, as its maker's browser says, and never more than a year and a
// bit from now. A plan still finding a time says its latest option.
function keepUntil(expiresAt: unknown, now: number): number | null {
  if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt)) return null;
  if (expiresAt < now + 60 * 60_000) return null;
  return Math.min(expiresAt, now + PLAN_KEEP_MAX_MS);
}

async function live(id: string): Promise<PlanRow | undefined> {
  if (!PLAN_ID_RE.test(id)) return undefined;
  const row = await one<PlanRow>("SELECT id, creator_id, body, version, updated_at, expires_at, cancelled_at, approve, look FROM plans WHERE id = ?", [id]);
  if (!row || Number(row.expires_at) < Date.now()) return undefined;
  return row;
}

// Its link's picture drawn now, as it is made or changed, so the first app the link is pasted into has it at once.
function warmCard(id: string) {
  void (async () => {
    const card = await planCardOf(id);
    if (!card) return;
    const [{ planCardFor }, { planWords }] = await Promise.all([import("../og-plan"), import("../og-plan-words")]);
    await planCardFor(id, card.look, card.host, card.hue, await planWords(card.host));
  })().catch(() => {});
}

// A plan's look for its link's card (lib/plans.ts PlanLook), as JSON for its column; null when there is none.
function lookText(look: unknown): string | null {
  const l = planLookFrom(look);
  return l && Object.keys(l).length ? JSON.stringify(l) : null;
}

export async function createPlan(userId: string, body: unknown, expiresAt: unknown, look?: unknown, approve?: unknown): Promise<PlanResult<{ id: string }>> {
  const now = Date.now();
  const until = keepUntil(expiresAt, now);
  if (!sealedOk(body, PLAN_BODY_MAX) || until === null) return fail(400, "badRequest");
  const id = randomBytes(16).toString("base64url");
  await run("INSERT INTO plans (id, creator_id, body, version, created_at, updated_at, expires_at, look, approve) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?)", [id, userId, body, now, now, until, lookText(look), approve === true]);
  warmCard(id);
  return { ok: true, value: { id } };
}

// Its maker changes it (a time picked, a place added) or calls it off. Each change moves its version on, so every open page
// sees it at its next look.
// What a plan's link shows in another app (app/plan/[id]): its look, and its host's name and colour (which the server has
// anyway). Null for a plan that is gone or called off.
export async function planCardOf(id: string): Promise<{ look: PlanLook; host: string; hue: number } | null> {
  const row = await one<{ look: string | null; name: string; hue: number; cancelled_at: number | null; expires_at: number }>(
    "SELECT p.look, u.name, u.hue, p.cancelled_at, p.expires_at FROM plans p JOIN users u ON u.id = p.creator_id WHERE p.id = ?",
    [id],
  );
  if (!row || row.cancelled_at !== null || Number(row.expires_at) < Date.now()) return null;
  let look: PlanLook = {};
  try {
    look = planLookFrom(row.look ? JSON.parse(row.look) : {}) ?? {};
  } catch {
    // No look: the card shows the host alone.
  }
  return { look, host: row.name, hue: Number(row.hue) };
}

export async function updatePlan(userId: string, id: string, body: unknown, expiresAt: unknown, look?: unknown, approve?: unknown): Promise<PlanResult<{ version: number }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  if (row.cancelled_at) return fail(410, "gone");
  const now = Date.now();
  const until = keepUntil(expiresAt, now);
  if (!sealedOk(body, PLAN_BODY_MAX) || until === null) return fail(400, "badRequest");
  // (An app from before looks keeps the look the plan had.)
  const out =
    look === undefined
      ? await one<{ version: number }>("UPDATE plans SET body = ?, expires_at = ?, updated_at = ?, version = version + 1 WHERE id = ? RETURNING version", [body, until, now, id])
      : await one<{ version: number }>("UPDATE plans SET body = ?, expires_at = ?, updated_at = ?, look = ?, version = version + 1 WHERE id = ? RETURNING version", [body, until, now, lookText(look), id]);
  if (look !== undefined) {
    warmCard(id);
    // A picture given up goes.
    if (row.look?.includes('"pic"') && !planLookFrom(look)?.pic) void deleteBlob(cardKey(id)).catch(() => undefined);
  }
  // (An app from before approving leaves it as it was.) Turned off, everyone waiting is let in.
  if (typeof approve === "boolean" && approve !== row.approve) {
    await run("UPDATE plans SET approve = ? WHERE id = ?", [approve, id]);
    if (!approve) await run("UPDATE plan_answers SET waiting = false WHERE plan_id = ?", [id]);
  }
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

export async function cancelPlan(userId: string, id: string): Promise<PlanResult<{ version: number }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  const now = Date.now();
  // Kept a week once it's off, so people who open the link then see that it was called off rather than nothing.
  const out = await one<{ version: number }>("UPDATE plans SET cancelled_at = COALESCE(cancelled_at, ?), expires_at = LEAST(expires_at, ?), updated_at = ?, version = version + 1 WHERE id = ? RETURNING version", [now, now + 7 * 86_400_000, now, id]);
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

// An answer, or (sealed null) taking one back. A plan takes so many people at most; someone already in it can always change
// their answer.
export async function answerPlan(id: string, responder: string, userId: string | null, sealed: unknown): Promise<PlanResult<{ version: number }>> {
  if (sealed !== null && !sealedOk(sealed, PLAN_ANSWER_MAX)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.cancelled_at) return fail(410, "gone");
  const now = Date.now();
  return tx(async () => {
    // The plan's row first, locked, so two answers at once count against the limit one after the other.
    await one("SELECT id FROM plans WHERE id = ? FOR UPDATE", [id]);
    if (sealed === null) {
      await run("DELETE FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, responder]);
    } else {
      const there = await one("SELECT 1 FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, responder]);
      if (!there) {
        const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_answers WHERE plan_id = ?", [id]);
        if (Number(count?.n ?? 0) >= PLAN_PEOPLE_MAX) return fail<{ version: number }>(409, "full");
      }
      await run(
        `INSERT INTO plan_answers (plan_id, responder, user_id, sealed, at, waiting) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (plan_id, responder) DO UPDATE SET sealed = EXCLUDED.sealed, at = EXCLUDED.at`,
        [id, responder, userId, sealed, now, row.approve && responder !== row.creator_id],
      );
    }
    const out = await one<{ version: number }>("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ? RETURNING version", [now, id]);
    return { ok: true as const, value: { version: Number(out?.version ?? 0) } };
  });
}

// Its maker lets someone in who was waiting.
export async function letIn(userId: string, id: string, who: unknown): Promise<PlanResult<{ version: number }>> {
  if (typeof who !== "string" || !who || who.length > 80) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  await run("UPDATE plan_answers SET waiting = false WHERE plan_id = ? AND responder = ?", [id, who]);
  const out = await one<{ version: number }>("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ? RETURNING version", [Date.now(), id]);
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

// Its maker takes someone's answer off the plan: a name nobody knows, or someone who isn't coming after all. Never their own.
// The photos that person added stay, each removable on its own.
export async function removeAnswer(userId: string, id: string, who: unknown): Promise<PlanResult<{ version: number }>> {
  if (typeof who !== "string" || !who || who.length > 80) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId || who === userId) return fail(403, "forbidden");
  await run("DELETE FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, who]);
  const out = await one<{ version: number }>("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ? RETURNING version", [Date.now(), id]);
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

// The plan's version alone, for a page asking whether anything changed (an ETag of it answers 304).
export async function planVersion(id: string): Promise<number | null> {
  const row = await live(id);
  return row ? Number(row.version) : null;
}

// `guest`: who a page with no account answers as, so it is sent its own answer while that waits.
export async function readPlan(id: string, viewerId: string | null, guest: string | null = null): Promise<PlanView | null> {
  const row = await live(id);
  if (!row) return null;
  const creator = await one<{ id: string; name: string; hue: number }>("SELECT id, name, hue FROM users WHERE id = ?", [row.creator_id]);
  if (!creator) return null;
  const answers = await all<{ responder: string; sealed: string; at: number; waiting: boolean }>("SELECT responder, sealed, at, waiting FROM plan_answers WHERE plan_id = ? ORDER BY at", [id]);
  const photos = await all<{ id: string; responder: string; at: number; meta: string | null }>("SELECT id, responder, at, meta FROM plan_photos WHERE plan_id = ? ORDER BY at, id", [id]);
  const asker = viewerId ?? guest;
  const gifts = !asker ? [] : asker === row.creator_id
    ? await all<GiftRow>("SELECT id, responder, at, sealed, reply FROM plan_gifts WHERE plan_id = ? ORDER BY at, id", [id])
    : await all<GiftRow>("SELECT id, responder, at, sealed, reply FROM plan_gifts WHERE plan_id = ? AND responder = ? ORDER BY at, id", [id, asker]);
  const me = viewerId ? await one<{ id: string; name: string }>("SELECT id, name FROM users WHERE id = ?", [viewerId]) : undefined;
  return {
    id: row.id,
    version: Number(row.version),
    body: row.body,
    cancelled: row.cancelled_at !== null,
    creator: { id: creator.id, name: creator.name, hue: Number(creator.hue) },
    answers: answers
      .filter((a) => !a.waiting || viewerId === row.creator_id || a.responder === (viewerId ?? guest))
      .map((a) => ({ who: a.responder, sealed: a.sealed, at: Number(a.at), ...(a.waiting ? { waiting: true as const } : {}) })),
    ...(row.approve ? { approve: true as const } : {}),
    photos: photos.map((p) => ({ id: p.id, who: p.responder, at: Number(p.at), ...(p.meta ? { meta: p.meta } : {}) })),
    gifts: gifts.map((g) => ({ id: g.id, who: g.responder, at: Number(g.at), sealed: g.sealed, ...(g.reply ? { reply: g.reply } : {}) })),
    me: me ? { id: me.id, name: me.name } : null,
  };
}

// The picture a plan's maker chose for its link in other apps: kept as it is (it is there to be seen by whoever is sent the link), made the
// card's size here, with nothing of the file it came from but the picture.
const cardKey = (id: string) => `pc${id}`;
export async function setPlanCardPicture(userId: string, id: string, bytes: Uint8Array): Promise<PlanResult<{ at: number }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  if (row.cancelled_at) return fail(410, "gone");
  const { framed } = await import("../og-plan");
  const picture = await framed(Buffer.from(bytes));
  if (!picture) return fail(400, "badRequest");
  await putBlob(cardKey(id), new Uint8Array(picture));
  return { ok: true, value: { at: Date.now() } };
}
export async function planCardPicture(id: string): Promise<Buffer | null> {
  const b = PLAN_ID_RE.test(id) ? await readBlob(cardKey(id)).catch(() => null) : null;
  return b ? Buffer.from(b) : null;
}
export async function planMakerIs(id: string, userId: string): Promise<boolean> {
  return (await live(id))?.creator_id === userId;
}
export async function accountCard(userId: string): Promise<{ name: string; hue: number } | null> {
  const u = await one<{ name: string; hue: number }>("SELECT name, hue FROM users WHERE id = ?", [userId]);
  return u ? { name: u.name, hue: Number(u.hue) } : null;
}

// For a link's preview (app/plan/[id]): only who made it, never what it is.
export async function planHost(id: string): Promise<{ name: string; userId: string; cancelled: boolean } | null> {
  const row = await live(id);
  if (!row) return null;
  const creator = await one<{ name: string }>("SELECT name FROM users WHERE id = ?", [row.creator_id]);
  return creator ? { name: creator.name, userId: row.creator_id, cancelled: row.cancelled_at !== null } : null;
}

// Plans past their time go, with their answers, the browsers that asked to hear about them, and their photos (scheduler.ts,
// every ten minutes). A photo's bytes go first, so none is left behind without its row.
export async function sweepPlans(): Promise<void> {
  const now = Date.now();
  const photos = await all<{ id: string }>("SELECT ph.id FROM plan_photos ph JOIN plans p ON p.id = ph.plan_id WHERE p.expires_at < ? LIMIT 2000", [now]);
  for (const p of photos) await dropPhotoBytes(p.id);
  const pictured = await all<{ id: string }>("SELECT id FROM plans WHERE expires_at < ? AND look LIKE '%\"pic\"%' LIMIT 2000", [now]);
  for (const p of pictured) await deleteBlob(cardKey(p.id)).catch(() => undefined);
  await run("DELETE FROM plans WHERE expires_at < ?", [now]);
}

// ----- Gifts (lib/plan-gifts.ts) -----

type GiftRow = { id: string; responder: string; at: number; sealed: string; reply: string | null };
const GIFT_ID = /^[A-Za-z0-9_-]{16}$/;

// An envelope sent. `note`: a line for the plan's maker, sealed by whoever gave it, shown as an alert by a device that has the plan's key.
export async function giveGift(id: string, who: string, userId: string | null, sealed: unknown, note: unknown): Promise<PlanResult<{ id: string }>> {
  if (!sealedOk(sealed, GIFT_SEALED_MAX)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  const own = who === row.creator_id;
  if (row.cancelled_at && !own) return fail(410, "gone");
  const gift = randomBytes(12).toString("base64url");
  const out = await tx(async () => {
    await one("SELECT id FROM plans WHERE id = ? FOR UPDATE", [id]);
    const held = await one<{ n: number; mine: number }>("SELECT COUNT(*) AS n, COUNT(*) FILTER (WHERE responder = ?) AS mine FROM plan_gifts WHERE plan_id = ?", [who, id]);
    if (Number(held?.n ?? 0) >= GIFTS_MAX || (!own && Number(held?.mine ?? 0) >= GIFTS_EACH)) return fail<{ id: string }>(409, "full");
    await run("INSERT INTO plan_gifts (plan_id, id, responder, user_id, sealed, at) VALUES (?, ?, ?, ?, ?, ?)", [id, gift, who, userId, sealed, Date.now()]);
    await run("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ?", [Date.now(), id]);
    return { ok: true as const, value: { id: gift } };
  });
  if (out.ok && !own) {
    void (async () => {
      const lang = parseLang(await accountLanguage(row.creator_id));
      await loadLanguage(lang);
      await pushToUser(row.creator_id, { title: t(lang, "chats.plan.giftEnvelope"), body: t(lang, "chats.plan.giftCame"), tag: `gift-${id}`, url: "/chats", ...(noteOk(note) ? { plan: id, planNote: note } : {}) });
    })().catch((err) => console.error("gift alert failed", err));
  }
  return out;
}

// Its maker opens it, ticks it as received, or writes back: sealed, and read by whoever gave it too.
export async function replyGift(userId: string, id: string, gift: unknown, reply: unknown): Promise<PlanResult<{ ok: true }>> {
  if (typeof gift !== "string" || !GIFT_ID.test(gift) || !sealedOk(reply, GIFT_SEALED_MAX)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  const there = await one("UPDATE plan_gifts SET reply = ? WHERE plan_id = ? AND id = ? RETURNING id", [reply, id, gift]);
  if (!there) return fail(404, "gone");
  await run("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ?", [Date.now(), id]);
  return { ok: true, value: { ok: true } };
}

export async function removeGift(id: string, who: string, gift: unknown): Promise<PlanResult<{ ok: true }>> {
  if (typeof gift !== "string" || !GIFT_ID.test(gift)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  const there = await one<{ responder: string }>("SELECT responder FROM plan_gifts WHERE plan_id = ? AND id = ?", [id, gift]);
  if (!there) return { ok: true, value: { ok: true } };
  if (there.responder !== who && row.creator_id !== who) return fail(403, "forbidden");
  await run("DELETE FROM plan_gifts WHERE plan_id = ? AND id = ?", [id, gift]);
  await run("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ?", [Date.now(), id]);
  return { ok: true, value: { ok: true } };
}

// ----- Hearing about a plan -----
//
// A browser on a plan's page can ask to be told when its maker posts an update, changes the time or calls it off, whether or
// not it has an account: its push subscription is kept for that plan. Only someone who has answered may ask. What they are
// told is sealed by the maker's browser with the plan's key (the service worker opens it with the key the page left it,
// public/sw-core.js); the words the server adds are only for a browser that can't.

export async function watchPlan(id: string, responder: string, sub: PushSubscriptionInput, lang: unknown): Promise<PlanResult<{ ok: true }>> {
  if (!subscriptionOk(sub)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  const answered = responder === row.creator_id || !!(await one("SELECT 1 FROM plan_answers WHERE plan_id = ? AND responder = ? AND NOT waiting", [id, responder]));
  if (!answered) return fail(403, "forbidden");
  const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_watchers WHERE plan_id = ?", [id]);
  const there = await one("SELECT 1 FROM plan_watchers WHERE plan_id = ? AND endpoint = ?", [id, sub.endpoint]);
  if (!there && Number(count?.n ?? 0) >= PLAN_WATCHERS_MAX) return fail(409, "full");
  await run(
    `INSERT INTO plan_watchers (plan_id, endpoint, responder, p256dh, auth, lang, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (plan_id, endpoint) DO UPDATE SET responder = EXCLUDED.responder, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, lang = EXCLUDED.lang`,
    [id, sub.endpoint, responder, sub.p256dh, sub.auth, parseLang(lang), Date.now()],
  );
  return { ok: true, value: { ok: true } };
}

// The Parley app on a phone asks the same way, without a browser's subscription: its account's phones are told (native-push.ts), each
// sealed for that install, and the app opens the note with the plan's key it kept.
const PHONE = "phone:";
const PHONE_NOTE_MAX = 2000;
export async function watchPlanOnPhone(id: string, userId: string): Promise<PlanResult<{ ok: true }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (userId !== row.creator_id && !(await one("SELECT 1 FROM plan_answers WHERE plan_id = ? AND responder = ? AND NOT waiting", [id, userId]))) return fail(403, "forbidden");
  const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_watchers WHERE plan_id = ? AND endpoint <> ?", [id, PHONE + userId]);
  if (Number(count?.n ?? 0) >= PLAN_WATCHERS_MAX) return fail(409, "full");
  await run("INSERT INTO plan_watchers (plan_id, endpoint, responder, p256dh, auth, lang, created_at) VALUES (?, ?, ?, '', '', ?, ?) ON CONFLICT (plan_id, endpoint) DO NOTHING", [id, PHONE + userId, userId, await accountLanguage(userId), Date.now()]);
  return { ok: true, value: { ok: true } };
}
export const unwatchPlanOnPhone = (id: string, userId: string): Promise<void> => unwatchPlan(id, PHONE + userId);

export async function unwatchPlan(id: string, endpoint: unknown): Promise<void> {
  if (typeof endpoint !== "string" || !PLAN_ID_RE.test(id)) return;
  await run("DELETE FROM plan_watchers WHERE plan_id = ? AND endpoint = ?", [id, endpoint]);
}

function noteOk(note: unknown): note is string {
  return typeof note === "string" && note.length > 0 && note.length <= PLAN_NOTE_MAX && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(note);
}

// Tells the browsers watching a plan what its maker just did (`note`, sealed by them), all but the maker's own. A plan sends
// so many a day at most.
export async function notePlan(id: string, makerId: string, note: unknown): Promise<void> {
  if (!noteOk(note) || !takeTurn(`plan:note:${id}`, PLAN_NOTES_PER_DAY, 86_400_000)) return;
  const row = await one<{ creator_id: string }>("SELECT creator_id FROM plans WHERE id = ?", [id]);
  if (!row || row.creator_id !== makerId) return;
  const maker = await one<{ name: string }>("SELECT name FROM users WHERE id = ?", [makerId]);
  const subs = await all<{ endpoint: string; p256dh: string; auth: string; lang: string }>("SELECT endpoint, p256dh, auth, lang FROM plan_watchers WHERE plan_id = ? AND responder <> ?", [id, makerId]);
  const byLang = new Map<string, typeof subs>();
  for (const s of subs) byLang.set(s.lang, [...(byLang.get(s.lang) ?? []), s]);
  const forget = (endpoint: string) => run("DELETE FROM plan_watchers WHERE plan_id = ? AND endpoint = ?", [id, endpoint]).then(() => undefined);
  for (const [code, list] of byLang) {
    const lang = parseLang(code);
    await loadLanguage(lang);
    // The plain words, for a browser that can't open the note (the page's key was cleared).
    const payload = { title: t(lang, "chats.plan.notifyTitle", { name: maker?.name ?? "Parley" }), body: t(lang, "chats.plan.notifyBody"), tag: `plan-${id}`, url: `/plan/${id}`, plan: id, planNote: note };
    await pushToBrowsers(list.filter((s) => !s.endpoint.startsWith(PHONE)), payload, forget);
    // A phone's alert has room for so much: a long note goes as the plain words, and the plan itself says the rest.
    const { planNote, ...plain } = payload;
    for (const s of list) if (s.endpoint.startsWith(PHONE)) void sendNative(s.endpoint.slice(PHONE.length), note.length <= PHONE_NOTE_MAX ? { ...plain, planNote } : plain);
  }
}

// ----- Photos -----
//
// Anyone who has answered a plan can add photos to it, sealed in their browser with the plan's key: the photo and a small
// copy of it for the grid, as one upload (the small copy's length first), and between them, from newer apps, a middling copy: enough to
// find a face in, a tenth of the photo to fetch ("Photos of me" looks through a whole album). Each comes off as the plan goes.

const photoKeys = (photoId: string) => [`pp${photoId}`, `pt${photoId}`, `pm${photoId}`] as const;
async function dropPhotoBytes(photoId: string): Promise<void> {
  for (const key of photoKeys(photoId)) await deleteBlob(key).catch(() => undefined);
}

export async function addPlanPhoto(id: string, responder: string, thumb: Uint8Array, photo: Uint8Array, middle: Uint8Array | null = null, meta: string | null = null): Promise<PlanResult<{ id: string }>> {
  if (middle && (middle.byteLength < 32 || middle.byteLength > PLAN_MIDDLE_BYTES)) return fail(400, "badRequest");
  if (meta && (meta.length > 200 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(meta))) return fail(400, "badRequest");
  if (thumb.byteLength < 32 || thumb.byteLength > PLAN_THUMB_BYTES || photo.byteLength < 32 || photo.byteLength > PLAN_PHOTO_BYTES) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.cancelled_at) return fail(410, "gone");
  const answered = responder === row.creator_id || !!(await one("SELECT 1 FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, responder]));
  if (!answered) return fail(403, "forbidden");
  const photoId = randomBytes(12).toString("base64url");
  // Counted and kept as one step, so two at once can't both take the last place.
  const placed = await tx(async () => {
    await one("SELECT id FROM plans WHERE id = ? FOR UPDATE", [id]);
    const total = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_photos WHERE plan_id = ?", [id]);
    const mine = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_photos WHERE plan_id = ? AND responder = ?", [id, responder]);
    // Its maker's own pictures for the plan (its background, map and the like) are photos too, and have room of their own.
    const own = responder === row.creator_id ? PLAN_OWN_PHOTOS : 0;
    if (Number(total?.n ?? 0) >= PLAN_PHOTOS_MAX + PLAN_OWN_PHOTOS || Number(mine?.n ?? 0) >= PLAN_PHOTOS_EACH + own) return false;
    const held = await one<{ n: number }>("SELECT COALESCE(SUM(p.bytes), 0) AS n FROM plan_photos p JOIN plans q ON q.id = p.plan_id WHERE q.creator_id = ?", [row.creator_id]);
    const bytes = thumb.byteLength + photo.byteLength + (middle?.byteLength ?? 0);
    if (Number(held?.n ?? 0) + bytes > PLAN_BYTES_PER_MAKER) return false;
    await run("INSERT INTO plan_photos (plan_id, id, responder, bytes, at, meta) VALUES (?, ?, ?, ?, ?, ?)", [id, photoId, responder, bytes, Date.now(), meta]);
    await run("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ?", [Date.now(), id]);
    return true;
  });
  if (!placed) return fail(409, "full");
  const [full, small, mid] = photoKeys(photoId);
  try {
    await putBlob(small, thumb);
    if (middle) await putBlob(mid, middle);
    await putBlob(full, photo);
  } catch (err) {
    await run("DELETE FROM plan_photos WHERE plan_id = ? AND id = ?", [id, photoId]);
    await dropPhotoBytes(photoId);
    throw err;
  }
  return { ok: true, value: { id: photoId } };
}

// A photo's sealed bytes (`small`: the grid's copy), for anyone with the link (only the key opens them).
// `middle` falls back to the photo itself for one added before there were such copies.
export async function planPhotoBytes(id: string, photoId: string, size: "small" | "middle" | "full"): Promise<Uint8Array | null> {
  if (!/^[A-Za-z0-9_-]{16}$/.test(photoId)) return null;
  const row = await live(id);
  if (!row) return null;
  const there = await one("SELECT 1 FROM plan_photos WHERE plan_id = ? AND id = ?", [id, photoId]);
  if (!there) return null;
  const [full, thumb, mid] = photoKeys(photoId);
  if (size === "middle") return (await readBlob(mid)) ?? readBlob(full);
  return readBlob(size === "small" ? thumb : full);
}

// Taken off by whoever added it, or by the plan's maker.
export async function removePlanPhoto(id: string, photoId: string, responder: string): Promise<PlanResult<{ ok: true }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  const photo = await one<{ responder: string }>("SELECT responder FROM plan_photos WHERE plan_id = ? AND id = ?", [id, photoId]);
  if (!photo) return fail(404, "gone");
  if (photo.responder !== responder && row.creator_id !== responder) return fail(403, "forbidden");
  await run("DELETE FROM plan_photos WHERE plan_id = ? AND id = ?", [id, photoId]);
  await run("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ?", [Date.now(), id]);
  await dropPhotoBytes(photoId);
  return { ok: true, value: { ok: true } };
}
