import { all, one, run, tx } from "./pg";
import { emit } from "./bus";
import { applyOps, readDoc } from "./docs";
import { userFor, usersFor } from "./accounts";
import { removeMedia, mediaUnusable } from "./uploads";
import { listedBy, contactListOf } from "./contacts";
import { isViewOnceMedia } from "./view-once";
import { checkEnvelope, envelopeFor } from "./e2e";
import { audienceOf, statusOwnersVisibleTo, statusRule, statusVisibleTo, type StatusRule } from "./status-audience";
import { MAX_ENVELOPE_CHARS } from "../e2e/envelope";
import { SINGLE_EMOJI, STATUS_TTL, isLive } from "../status";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import type { Op } from "../ops";
import type { SettingsPatch, Status, StatusMeta, User } from "../types";

// Status updates. The statuses table is the one true list; each person's saved copy gets the updates they
// may see as ops, like everything else. Who may see an update is decided in lib/server/status-audience.ts, and
// asked for here: posting, privacy changes, blocking, the projection a reload gets, and the media route all ask it.
// Someone who may not see an update never receives it, not even its id.
//
// An update is sent sealed (lib/e2e/flow.ts): its words, look and picture are one ciphertext under the update's own key,
// and that key comes in an envelope for each person who may see it. The server keeps that envelope trimmed to the
// person's devices, and never reads the content. Its kind, times, files, who may see it, and the views and reactions
// are plain. Updates from before this, which were sent in the clear, have no cipher and are read as they were.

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
  // The sealed content of an encrypted update (null for one sent in the clear).
  cipher: string | null;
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
// else's carries only whether they've seen it and their own reaction. For an encrypted update, the viewer's
// envelope comes with it (their copy of the key), and nothing else about its content is in the clear.
// Every object is built fresh, so it can be passed from the server to the browser.
async function toStatus(viewer: string, row: StatusRow): Promise<Status> {
  return (await toStatuses(viewer, [row]))[0];
}

// toStatus for many updates at once: at most four queries, however many there are.
async function toStatuses(viewer: string, rows: StatusRow[]): Promise<Status[]> {
  const ids = (pick: (r: StatusRow) => boolean) => rows.filter(pick).map((r) => r.id);
  const sealed = ids((r) => r.cipher !== null);
  const own = ids((r) => r.user_id === viewer);
  const theirs = ids((r) => r.user_id !== viewer);
  const none = Promise.resolve([]);
  const [envelopes, views, reactions, seen, mine] = await Promise.all([
    sealed.length ? all<{ status_id: string; envelope: string }>("SELECT status_id, envelope FROM status_envelopes WHERE user_id = ? AND status_id = ANY(?::text[])", [viewer, sealed]) : none,
    own.length ? all<{ status_id: string; viewer_id: string; at: number }>("SELECT status_id, viewer_id, at FROM status_views WHERE status_id = ANY(?::text[]) ORDER BY at", [own]) : none,
    own.length ? all<{ status_id: string; user_id: string; emoji: string; at: number }>("SELECT status_id, user_id, emoji, at FROM status_reactions WHERE status_id = ANY(?::text[]) ORDER BY at", [own]) : none,
    theirs.length ? all<{ status_id: string }>("SELECT status_id FROM status_views WHERE viewer_id = ? AND status_id = ANY(?::text[])", [viewer, theirs]) : none,
    theirs.length ? all<{ status_id: string; emoji: string }>("SELECT status_id, emoji FROM status_reactions WHERE user_id = ? AND status_id = ANY(?::text[])", [viewer, theirs]) : none,
  ]);
  const envelopeOf = new Map(envelopes.map((e) => [e.status_id, e.envelope]));
  const seenIds = new Set(seen.map((v) => v.status_id));
  const myReaction = new Map<string, string>();
  for (const r of mine) if (!myReaction.has(r.status_id)) myReaction.set(r.status_id, r.emoji);
  return rows.map((row) => {
    const s: Status = { id: row.id, userId: row.user_id, kind: row.kind, body: row.body, bg: row.bg, createdAt: row.created_at, viewed: false };
    if (row.cipher !== null) {
      s.body = "";
      s.bg = "";
      s.cipher = row.cipher;
      const kept = envelopeOf.get(row.id);
      if (kept !== undefined) s.envelope = kept;
    } else {
      const meta = parseMeta(row.meta);
      if (meta) s.meta = meta;
    }
    if (row.user_id === viewer) {
      s.viewed = true;
      s.viewers = views.filter((v) => v.status_id === row.id).map((v) => ({ id: v.viewer_id, at: v.at }));
      s.reactions = reactions.filter((r) => r.status_id === row.id).map((r) => ({ id: r.user_id, emoji: r.emoji, at: r.at }));
    } else {
      s.viewed = seenIds.has(row.id);
      const emoji = myReaction.get(row.id);
      if (emoji !== undefined) s.myReaction = emoji;
    }
    return s;
  });
}

// An encrypted update reaches a person only with a key in their envelope, which is kept when the update is posted for each
// person who may see it then (postStatus).
const keyless = (viewer: string, s: Status) => s.cipher !== undefined && s.envelope === undefined && s.userId !== viewer;

// The update as this person is given it, or null when they can't have it.
async function deliverable(viewer: string, row: StatusRow): Promise<Status | null> {
  const s = await toStatus(viewer, row);
  return keyless(viewer, s) ? null : s;
}

// Every live update this person may see, their own first-hand, for a fresh copy (lib/server/projection.ts). The live updates of
// everyone who lists this person are read in one query; only the few owners who have one are then checked for whether this person
// may see them.
export async function statusesFor(viewer: string): Promise<Status[]> {
  const now = Date.now();
  const owners = [...new Set([viewer, ...(await listedBy(viewer))])];
  const rows = await all<StatusRow>("SELECT * FROM statuses WHERE user_id = ANY(?::text[]) AND created_at > ? ORDER BY created_at", [owners, now - STATUS_TTL]);
  const byOwner = new Map<string, StatusRow[]>();
  for (const row of rows) byOwner.set(row.user_id, [...(byOwner.get(row.user_id) ?? []), row]);
  const posting = owners.filter((o) => byOwner.has(o));
  // Everyone in `owners` lists the viewer as a contact, which is the first half of statusVisibleTo.
  const allowed = await statusOwnersVisibleTo(posting, viewer);
  const kept = posting.filter((o) => allowed.has(o)).flatMap((o) => byOwner.get(o)!);
  const out = (await toStatuses(viewer, kept)).filter((s) => !keyless(viewer, s));
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

// The people this person can pick for "My contacts except…" and "Only share with…": their contact list.
export async function statusContactsFor(viewer: string): Promise<User[]> {
  const users = await usersFor(viewer, await contactListOf(viewer));
  return users.sort((a, b) => a.name.localeCompare(b.name));
}

// ----- Posting -----

const MEDIA_SRC = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

// The most a sealed update may hold: its words, look and small preview, sealed. Anything bigger is refused.
const MAX_STATUS_CIPHER_CHARS = 200_000;

// A file of the actor's that is finished, for an update. An update's files are encrypted, so their type isn't known here.
async function ownedFile(actor: string, src: unknown): Promise<string | null> {
  const id = typeof src === "string" ? MEDIA_SRC.exec(src)?.[1] : undefined;
  if (!id) return null;
  const row = await one<{ owner_id: string }>("SELECT owner_id FROM media WHERE id = ?", [id]);
  if (!row || row.owner_id !== actor) return null;
  if (await isViewOnceMedia(id)) return null;
  return (await mediaUnusable(id, false)) ? null : id;
}

// Whether an envelope holds a key for at least one device. A person without one is given no copy.
function hasEntries(envelope: string): boolean {
  return Object.keys((JSON.parse(envelope) as { c: Record<string, unknown> }).c).length > 0;
}

async function storeKey(statusId: string, userId: string, envelope: string) {
  await run("INSERT INTO status_envelopes (status_id, user_id, envelope) VALUES (?, ?, ?)", [statusId, userId, envelope]);
}

// Posts an update, sealed by the browser. Its envelope is checked as a message's is (it comes from one of the poster's devices),
// its files must be the poster's and finished, and each person who may see the update keeps their own trimmed copy of the key.
// A plain update is refused: nothing the server could read is kept for a new one.
export async function postStatus(actor: string, s: Status, clientId: string): Promise<Result> {
  if (!s || typeof s.id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(s.id)) return failure("status.cantShare");
  if (s.kind !== "text" && s.kind !== "photo" && s.kind !== "video") return failure("status.kindUnsupported");
  if (typeof s.cipher !== "string" || s.cipher.length === 0 || s.cipher.length > MAX_STATUS_CIPHER_CHARS) return failure("e2e.badEnvelope");
  if (typeof s.envelope !== "string") return failure("e2e.badEnvelope");
  // Empty is allowed: an update with nobody else to see it still keeps the poster's own copy.
  const sent = await checkEnvelope(actor, s.envelope, MAX_ENVELOPE_CHARS, true);
  if (!sent.ok) return failure(sent.code);
  let media: string | null = null;
  let poster: string | null = null;
  if (s.kind !== "text") {
    media = await ownedFile(actor, s.meta?.src);
    if (!media) return failure(s.kind === "photo" ? "media.photoNotUploaded" : "media.videoNotUploaded");
  }
  if (s.kind === "video") {
    poster = await ownedFile(actor, s.meta?.poster);
    if (!poster) return failure("media.posterNotUploaded");
  }
  // The check for an update with this id, and the insert, are one write, so a repeated post can't insert twice.
  return tx<Result>(async () => {
    const existing = await statusRow(s.id);
    if (existing) return existing.user_id === actor ? ok : failure("status.cantShare");
    await run("INSERT INTO statuses (id, user_id, kind, body, bg, meta, media, poster, created_at, cipher) VALUES (?, ?, ?, '', '', '{}', ?, ?, ?, ?)", [s.id, actor, s.kind, media, poster, Date.now(), s.cipher]);
    const row = (await statusRow(s.id))!;
    await storeKey(s.id, actor, envelopeFor(sent.envelope, sent.owners, actor));
    await deliver(actor, [{ type: "addStatus", status: await toStatus(actor, row) }], clientId);
    for (const c of await audienceOf(actor)) {
      const copy = envelopeFor(sent.envelope, sent.owners, c);
      if (!hasEntries(copy)) continue;
      await storeKey(s.id, c, copy);
      await deliver(c, [...(await profileOps(c, actor)), { type: "addStatus", status: await toStatus(c, row) }]);
    }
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

// A reply to an update is built by the browser from what it has opened, and sent sealed in the reply (lib/e2e/flow.ts), so the
// server has no quote of an update to check. The reply itself is an ordinary encrypted message.

// ----- Privacy -----

const AUDIENCES: StatusRule["audience"][] = ["contacts", "except", "only"];

export function statusSettingsProblem(patch: SettingsPatch): ErrorCode | null {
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
    for (const row of live) {
      const s = await deliverable(viewer, row);
      if (s) ops.push({ type: "addStatus", status: s });
    }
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
