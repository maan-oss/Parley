import { all, one, run, tx } from "./pg";
import { emit } from "./bus";
import { applyOps, readDoc } from "./docs";
import { userFor } from "./accounts";
import { removeMedia } from "./uploads";
import { contactListOf, isContact, listedBy } from "./contacts";
import { STATUS_BACKGROUNDS, isStatusFont } from "../look";
import { SINGLE_EMOJI, STATUS_TTL, STATUS_VIDEO_MAX_SECONDS, THUMB_MAX_CHARS, THUMB_PATTERN, isLive } from "../status";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import type { Op } from "../ops";
import type { Settings, Status, StatusAudience, StatusMeta, StatusQuote, User } from "../types";

// Status updates. The statuses table is the one true list; each person's saved copy gets the updates they
// may see as ops, like everything else. Who may see an update is decided here, by statusVisibleTo, and
// nowhere else: posting, privacy changes, blocking, the projection a reload gets, and the media route
// all ask it. Someone who may not see an update never receives it, not even its id.

// Refusals carry a code (errors.status.*), so each person reads them in their own language.
type Result = { ok: true } | Failure;
const ok: Result = { ok: true };

interface StatusRow {
  id: string;
  user_id: string;
  kind: Status["kind"];
  body: string;
  bg: string;
  meta: string;
  media: string | null;
  poster: string | null;
  created_at: number;
}

interface StatusRule {
  audience: StatusAudience;
  except: Set<string>;
  only: Set<string>;
}

// The owner's choice, read from their saved settings. Accounts from before the choice existed share with all contacts.
export async function statusRule(owner: string): Promise<StatusRule> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [owner]);
  const s = (row ? (JSON.parse(row.json) as { settings?: Partial<Settings> | null }).settings ?? {} : {}) as Partial<Settings>;
  const audience: StatusAudience = s.statusAudience === "except" || s.statusAudience === "only" ? s.statusAudience : "contacts";
  return { audience, except: new Set(s.statusExcept ?? []), only: new Set(s.statusOnly ?? []) };
}

async function blockedEitherWay(a: string, b: string): Promise<boolean> {
  return (await one("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", [a, b, b, a])) !== undefined;
}

// Whether this viewer may see the owner's updates: they must be on the owner's contact list
// (lib/server/contacts.ts), allowed by the owner's choice, and neither may have blocked the other.
async function statusVisibleTo(owner: string, viewer: string, known?: StatusRule): Promise<boolean> {
  if (owner === viewer) return true;
  const rule = known ?? (await statusRule(owner));
  if (rule.audience === "except" && rule.except.has(viewer)) return false;
  if (rule.audience === "only" && !rule.only.has(viewer)) return false;
  if (await blockedEitherWay(owner, viewer)) return false;
  return await isContact(owner, viewer);
}

// Everyone who may see this owner's updates right now.
async function audienceOf(owner: string): Promise<string[]> {
  const rule = await statusRule(owner);
  const out: string[] = [];
  for (const c of await contactListOf(owner)) if (await statusVisibleTo(owner, c, rule)) out.push(c);
  return out;
}

// Writes ops into one person's saved copy and pushes them to their open tabs.
async function deliver(userId: string, ops: Op[], exceptClientId?: string) {
  if (ops.length === 0) return;
  await applyOps(userId, ops);
  emit(userId, { type: "ops", ops }, exceptClientId);
}

// A viewer who doesn't have the owner on screen yet gets their profile along with the update.
async function profileOps(viewer: string, owner: string): Promise<Op[]> {
  if ((await readDoc(viewer))?.users[owner]) return [];
  const u = await userFor(viewer, owner);
  return u ? [{ type: "upsertUsers", users: [u] }] : [];
}

async function statusRow(id: string): Promise<StatusRow | undefined> {
  return await one<StatusRow>("SELECT * FROM statuses WHERE id = ?", [id]);
}

async function liveRowsOf(owner: string, now = Date.now()): Promise<StatusRow[]> {
  return await all<StatusRow>("SELECT * FROM statuses WHERE user_id = ? AND created_at > ? ORDER BY created_at", [owner, now - STATUS_TTL]);
}

const rowLive = (row: StatusRow, now = Date.now()) => isLive({ createdAt: row.created_at }, now);

function parseMeta(raw: string): StatusMeta | undefined {
  try {
    const m = JSON.parse(raw) as StatusMeta;
    return m && typeof m === "object" && Object.keys(m).length ? { ...m } : undefined;
  } catch {
    return undefined;
  }
}

// One update as this viewer sees it. The owner's copy carries who viewed it and who reacted; anyone
// else's carries only whether they've seen it and their own reaction. Every object is built fresh, so
// it can be passed from the server to the browser.
async function toStatus(viewer: string, row: StatusRow): Promise<Status> {
  const s: Status = { id: row.id, userId: row.user_id, kind: row.kind, body: row.body, bg: row.bg, createdAt: row.created_at, viewed: false };
  const meta = parseMeta(row.meta);
  if (meta) s.meta = meta;
  if (row.user_id === viewer) {
    s.viewed = true;
    const views = await all<{ viewer_id: string; at: number }>("SELECT viewer_id, at FROM status_views WHERE status_id = ? ORDER BY at", [row.id]);
    const reactions = await all<{ user_id: string; emoji: string; at: number }>("SELECT user_id, emoji, at FROM status_reactions WHERE status_id = ? ORDER BY at", [row.id]);
    s.viewers = views.map((v) => ({ id: v.viewer_id, at: v.at }));
    s.reactions = reactions.map((r) => ({ id: r.user_id, emoji: r.emoji, at: r.at }));
  } else {
    s.viewed = (await one("SELECT 1 FROM status_views WHERE status_id = ? AND viewer_id = ?", [row.id, viewer])) !== undefined;
    const mine = await one<{ emoji: string }>("SELECT emoji FROM status_reactions WHERE status_id = ? AND user_id = ?", [row.id, viewer]);
    if (mine) s.myReaction = mine.emoji;
  }
  return s;
}

// Every live update this person may see, their own first-hand, for a fresh copy (lib/server/projection.ts).
export async function statusesFor(viewer: string): Promise<Status[]> {
  const now = Date.now();
  const out: Status[] = [];
  for (const owner of new Set([viewer, ...(await listedBy(viewer))])) {
    if (owner !== viewer && !(await statusVisibleTo(owner, viewer))) continue;
    for (const row of await liveRowsOf(owner, now)) out.push(await toStatus(viewer, row));
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

// The people this person can pick for "My contacts except…" and "Only share with…": their contact list.
export async function statusContactsFor(viewer: string): Promise<User[]> {
  const users: User[] = [];
  for (const id of await contactListOf(viewer)) {
    const u = await userFor(viewer, id);
    if (u) users.push(u);
  }
  return users.sort((a, b) => a.name.localeCompare(b.name));
}

// ----- Posting -----

const MEDIA_SRC = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// The media id behind a file the actor uploaded, if its type fits.
async function ownMedia(actor: string, src: unknown, type: RegExp): Promise<string | null> {
  const id = typeof src === "string" ? MEDIA_SRC.exec(src)?.[1] : undefined;
  if (!id) return null;
  const row = await one<{ owner_id: string; mime: string }>("SELECT owner_id, mime FROM media WHERE id = ?", [id]);
  return row && row.owner_id === actor && type.test(row.mime) ? id : null;
}

const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

function cleanMeta(meta: StatusMeta | undefined): StatusMeta {
  const out: StatusMeta = {};
  if (!meta || typeof meta !== "object") return out;
  if (typeof meta.caption === "string" && meta.caption.trim()) out.caption = meta.caption.trim().slice(0, 700);
  if (finite(meta.w) && finite(meta.h) && meta.w > 0 && meta.h > 0) {
    out.w = Math.min(10_000, Math.round(meta.w));
    out.h = Math.min(10_000, Math.round(meta.h));
  }
  if (typeof meta.thumb === "string" && meta.thumb.length <= THUMB_MAX_CHARS && THUMB_PATTERN.test(meta.thumb)) out.thumb = meta.thumb;
  if (isStatusFont(meta.font) && meta.font !== "sans") out.font = meta.font;
  return out;
}

export async function postStatus(actor: string, s: Status, clientId: string): Promise<Result> {
  if (!s || typeof s.id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(s.id)) return failure("status.cantShare");
  if (s.kind !== "text" && s.kind !== "photo" && s.kind !== "video") return failure("status.kindUnsupported");
  // The check for an update with this id, the media checks and the insert are one write, so a repeated post can't insert twice.
  return tx<Result>(async () => {
    const existing = await statusRow(s.id);
    if (existing) return existing.user_id === actor ? ok : failure("status.cantShare");
    const meta = cleanMeta(s.meta);
    let body = typeof s.body === "string" ? s.body : "";
    let media: string | null = null;
    let poster: string | null = null;
    if (s.kind === "text") {
      body = body.trim();
      if (!body) return failure("status.empty");
      if (body.length > 700) return failure("status.tooLong");
    } else if (s.kind === "photo") {
      media = await ownMedia(actor, body, /^image\//);
      if (!media) return failure("media.photoNotUploaded");
    } else {
      media = await ownMedia(actor, body, /^video\/(mp4|webm|quicktime)$/);
      if (!media) return failure("media.videoNotUploaded");
      poster = await ownMedia(actor, s.meta?.poster, /^image\/jpeg$/);
      if (!poster) return failure("media.posterNotUploaded");
      const duration = s.meta?.duration;
      if (!finite(duration) || duration <= 0) return failure("media.videoLengthUnreadable");
      if (duration > STATUS_VIDEO_MAX_SECONDS + 0.5) return failure("status.videoTooLong", { count: STATUS_VIDEO_MAX_SECONDS });
      meta.poster = `/media/${poster}`;
      meta.duration = Math.round(duration * 10) / 10;
    }
    const bg = typeof s.bg === "string" && STATUS_BACKGROUNDS[s.bg] ? s.bg : "dusk";
    const now = Date.now();
    await run("INSERT INTO statuses (id, user_id, kind, body, bg, meta, media, poster, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", [s.id, actor, s.kind, body, bg, JSON.stringify(meta), media, poster, now]);
    const row = (await statusRow(s.id))!;
    await deliver(actor, [{ type: "addStatus", status: await toStatus(actor, row) }], clientId);
    for (const c of await audienceOf(actor)) await deliver(c, [...(await profileOps(c, actor)), { type: "addStatus", status: await toStatus(c, row) }]);
    return ok;
  });
}

// ----- Deleting and expiry -----

// A gone update's photo, clip and still frame go too, unless something else still shows them.
async function dropMedia(row: Pick<StatusRow, "media" | "poster">) {
  for (const id of [row.media, row.poster]) {
    if (!id) continue;
    const used = await one("SELECT 1 FROM users WHERE photo = ? OR banner = ? UNION ALL SELECT 1 FROM chats WHERE photo = ? UNION ALL SELECT 1 FROM statuses WHERE media = ? OR poster = ? LIMIT 1", [id, id, id, id, id]);
    if (!used) await removeMedia(id);
  }
}

// The owner deletes an update. It leaves every screen that has it, at once.
export async function deleteStatus(actor: string, id: string, clientId: string): Promise<Result> {
  // Reading the update, checking its owner and removing it with its files are one write.
  return tx<Result>(async () => {
    const row = typeof id === "string" ? await statusRow(id) : undefined;
    if (!row) {
      // Already gone (deleted on another device, or expired): every tab of the actor drops it.
      await deliver(actor, [{ type: "removeStatus", id }], clientId);
      return ok;
    }
    if (row.user_id !== actor) return failure("status.deleteOwnOnly");
    const viewers = (await all<{ viewer_id: string }>("SELECT viewer_id FROM status_views WHERE status_id = ?", [row.id])).map((v) => v.viewer_id);
    const reach = new Set([...(await audienceOf(actor)), ...viewers]);
    await run("DELETE FROM statuses WHERE id = ?", [row.id]);
    await dropMedia(row);
    await deliver(actor, [{ type: "removeStatus", id: row.id }], clientId);
    for (const c of reach) await deliver(c, [{ type: "removeStatus", id: row.id }]);
    return ok;
  });
}

// Updates more than a day old leave the database, with their files. Saved copies drop them on read
// (lib/server/docs.ts) and screens stop showing them on the minute (lib/status.ts).
export async function sweepStatuses(now = Date.now()) {
  await tx(async () => {
    const old = await all<StatusRow>("SELECT * FROM statuses WHERE created_at <= ?", [now - STATUS_TTL]);
    for (const row of old) {
      await run("DELETE FROM statuses WHERE id = ?", [row.id]);
      await dropMedia(row);
    }
  });
}

// ----- Views and reactions -----

// Records that the actor has seen an update, once. Returns the ops that tell the owner.
async function recordView(actor: string, row: StatusRow): Promise<Op[]> {
  const at = Date.now();
  // One statement: the view is inserted only the first time, and `changes` says whether it was.
  const res = await run("INSERT INTO status_views (status_id, viewer_id, at) VALUES (?, ?, ?) ON CONFLICT (status_id, viewer_id) DO NOTHING", [row.id, actor, at]);
  if (Number(res.changes) === 0) return [];
  return [...(await profileOps(row.user_id, actor)), { type: "statusView", statusId: row.id, viewer: actor, at }];
}

export async function viewStatus(actor: string, id: string, clientId: string): Promise<Result> {
  // Marking the view and telling the owner are one write, so a view can't be recorded for an update removed in between.
  return tx<Result>(async () => {
    await deliver(actor, [{ type: "viewStatus", id }], clientId);
    const row = typeof id === "string" ? await statusRow(id) : undefined;
    if (!row || row.user_id === actor || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor))) return ok;
    await deliver(row.user_id, await recordView(actor, row));
    return ok;
  });
}

// One reaction per person per update; a new pick replaces the old one. The owner sees it with the viewers.
export async function reactToStatus(actor: string, statusId: string, emoji: string, clientId: string): Promise<Result> {
  if (typeof emoji !== "string" || emoji.length > 32 || !SINGLE_EMOJI.test(emoji)) return failure("status.pickEmoji");
  // Checking that the update is still there and may be reacted to, and recording the reaction, are one write.
  return tx<Result>(async () => {
    const row = typeof statusId === "string" ? await statusRow(statusId) : undefined;
    if (!row || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor))) return failure("status.gone");
    if (row.user_id === actor) return failure("status.reactOwn");
    const at = Date.now();
    await run("INSERT INTO status_reactions (status_id, user_id, emoji, at) VALUES (?, ?, ?, ?) ON CONFLICT(status_id, user_id) DO UPDATE SET emoji = excluded.emoji, at = excluded.at", [row.id, actor, emoji, at]);
    const op: Op = { type: "statusReact", statusId: row.id, userId: actor, emoji, at };
    await deliver(actor, [op], clientId);
    await deliver(row.user_id, [...(await recordView(actor, row)), op]);
    return ok;
  });
}

// ----- Replies -----

// What a reply to an update shows of it. The server builds it, so a quote can't be made up, and only
// someone who may see the update can reply to it.
export async function statusQuote(actor: string, statusId: unknown): Promise<StatusQuote | { error: ErrorCode }> {
  const row = typeof statusId === "string" ? await statusRow(statusId) : undefined;
  if (!row || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor))) return { error: "status.gone" };
  if (row.user_id === actor) return { error: "status.replyOwn" };
  const meta = parseMeta(row.meta) ?? {};
  const quote: StatusQuote = { id: row.id, ownerId: row.user_id, kind: row.kind, text: row.kind === "text" ? row.body : (meta.caption ?? ""), bg: row.bg };
  if (meta.thumb) quote.thumb = meta.thumb;
  return quote;
}

// ----- Privacy -----

const AUDIENCES: StatusAudience[] = ["contacts", "except", "only"];

export function statusSettingsProblem(patch: Partial<Settings>): ErrorCode | null {
  if (patch.statusAudience !== undefined && !AUDIENCES.includes(patch.statusAudience)) return "settings.statusAudienceUnavailable";
  for (const key of ["statusExcept", "statusOnly"] as const) {
    const list = patch[key];
    if (list === undefined) continue;
    if (!Array.isArray(list) || list.length > 2000 || list.some((id) => typeof id !== "string" || id.length > 80)) return "settings.statusListInvalid";
  }
  return null;
}

export const STATUS_SETTING_KEYS = ["statusAudience", "statusExcept", "statusOnly"] as const;

// Gives or takes away the owner's live updates for one viewer, when whether they may see them has changed.
async function resync(owner: string, viewer: string, was: boolean, now: boolean) {
  if (was === now) return;
  const live = await liveRowsOf(owner);
  if (live.length === 0) return;
  if (now) {
    const ops: Op[] = await profileOps(viewer, owner);
    for (const row of live) ops.push({ type: "addStatus", status: await toStatus(viewer, row) });
    await deliver(viewer, ops);
  } else {
    await deliver(viewer, live.map((row): Op => ({ type: "removeStatus", id: row.id })));
  }
}

// After the owner changes who sees their status, updates already shared follow the new choice too.
export async function statusAudienceChanged(owner: string, before: StatusRule) {
  if ((await liveRowsOf(owner)).length === 0) return;
  const after = await statusRule(owner);
  for (const c of await contactListOf(owner)) {
    const was = await statusVisibleTo(owner, c, before);
    await resync(owner, c, was, await statusVisibleTo(owner, c, after));
  }
}

// Before a change that can make two people contacts or not (a block, a new chat), note who could see
// whose updates; statusPairChanged then brings both sides' screens in line.
export async function statusPairBefore(a: string, b: string) {
  return { ab: await statusVisibleTo(a, b), ba: await statusVisibleTo(b, a) };
}

export async function statusPairChanged(a: string, b: string, before: { ab: boolean; ba: boolean }) {
  await resync(a, b, before.ab, await statusVisibleTo(a, b));
  await resync(b, a, before.ba, await statusVisibleTo(b, a));
}

// ----- Files -----

// Null when the file isn't part of a status update. Otherwise whether this viewer may have it: the owner
// always, anyone else only while the update is live and they may see it.
export async function statusMediaAllowed(viewer: string, mediaId: string): Promise<boolean | null> {
  const row = await one<{ user_id: string; created_at: number }>("SELECT user_id, created_at FROM statuses WHERE media = ? OR poster = ? LIMIT 1", [mediaId, mediaId]);
  if (!row) return null;
  if (row.user_id === viewer) return true;
  return isLive({ createdAt: row.created_at }) && (await statusVisibleTo(row.user_id, viewer));
}
