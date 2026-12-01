import { createHash } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { takeTurn } from "./security";
import { emit } from "./bus";
import { applyOps, readDoc } from "./docs";
import { userFor, usersFor } from "./accounts";
import { removeMedia, mediaUnusable } from "./uploads";
import { statusContactsOf } from "./contacts";
import { isViewOnceMedia } from "./view-once";
import { checkEnvelope, envelopeFor } from "./e2e";
import { audienceOf, circleOf, isContactCircle, scopeOf, statusOwnersVisibleTo, statusReach, statusRule, statusVisibleTo, type Reach, type StatusRule, type UpdateCircle } from "./status-audience";
import { MAX_ENVELOPE_CHARS } from "../e2e/envelope";
import { SINGLE_EMOJI, STATUS_TTL, isLive } from "../status";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import type { Op } from "../ops";
import type { SettingsPatch, Status, StatusMeta, User } from "../types";

// Status updates. The statuses table is the one true list; each person's saved copy gets the updates they
// may see as ops, like everything else. Who may see an update is decided in lib/server/status-audience.ts, and
// asked for here: posting, privacy changes, blocking, the projection a reload gets, and the media route all ask it.
// Someone who may not see an update never receives it, not even its id. An update is for one of two circles, picked as it is
// shared and kept in its audience column: the owner's status privacy ('rule'), or their close friends list ('close'). Every
// check below asks for the update's own circle, so a close friends update never reaches anyone off the list, whatever the
// privacy choice is or becomes.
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
  // The music that plays with the update (its own file), kept so it goes when the update goes.
  music: string | null;
  created_at: number;
  // The sealed content of an encrypted update (null for one sent in the clear).
  cipher: string | null;
  // 'rule', 'close', 'group' or 'channel' (circleOf), and for a group or channel the chat or channel it is shared with.
  audience: string;
  scope_id: string | null;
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
const circle = (row: Pick<StatusRow, "audience" | "scope_id">): UpdateCircle => circleOf(row.audience, row.scope_id);

// A channel's update is the channel speaking, as its posts are: its followers aren't handed the profile of whichever admin
// shared it, and the admin isn't told which followers viewed, reacted or voted, only how many. A follower in the admin's copy
// is a stand-in id, the same for one person across that update (so a changed reaction or vote replaces their earlier one) and
// different on every update, so nothing can be pieced together across them.
const forChannel = (row: Pick<StatusRow, "audience">) => row.audience === "channel";
const standIn = (statusId: string, userId: string) => `~${createHash("sha256").update(`${statusId}:${userId}`).digest("base64url").slice(0, 22)}`;
const shownAs = (row: Pick<StatusRow, "id" | "audience">, userId: string) => (forChannel(row) ? standIn(row.id, userId) : userId);

// Whether this person has read receipts on (on unless they turned them off). As on WhatsApp, with them off the people whose
// updates they view aren't told, and they in turn don't see who viewed theirs.
async function receiptsOn(userId: string): Promise<boolean> {
  const row = await one<{ r: string | null }>("SELECT json::json->'settings'->>'readReceipts' AS r FROM docs WHERE user_id = ?", [userId]);
  return row?.r !== "false";
}

function parseMeta(raw: string): StatusMeta | undefined {
  try {
    const m = JSON.parse(raw) as StatusMeta;
    return m && typeof m === "object" && Object.keys(m).length ? { ...m } : undefined;
  } catch {
    return undefined;
  }
}

// What one viewer's copies of some updates carry besides the updates themselves: their envelopes, and on their own updates who
// viewed, reacted and voted, or on anyone else's whether they've seen it, their reaction and their own vote. Read for all the
// updates at once, a few statements in all, so a list of hundreds of updates costs the same handful of reads as one.
interface Extras {
  envelopes: Map<string, string>;
  seen: Set<string>;
  myReactions: Map<string, string>;
  myVotes: Map<string, string>;
  views: Map<string, { id: string; at: number }[]>;
  reactions: Map<string, { id: string; emoji: string; at: number }[]>;
  votes: Map<string, { id: string; cipher: string; at: number }[]>;
  // A channel's name and colour, for its updates (a channel's name is not sealed).
  channels: Map<string, { name: string; hue: number }>;
}

const IN_CHUNK = 500;
async function inChunks<T>(sql: (marks: string) => string, ids: string[], before: unknown[] = []): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += IN_CHUNK) {
    const part = ids.slice(i, i + IN_CHUNK);
    out.push(...(await all<T>(sql(part.map(() => "?").join(",")), [...before, ...part])));
  }
  return out;
}

function pushTo<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

async function extrasFor(viewer: string, rows: StatusRow[]): Promise<Extras> {
  const x: Extras = { envelopes: new Map(), seen: new Set(), myReactions: new Map(), myVotes: new Map(), views: new Map(), reactions: new Map(), votes: new Map(), channels: new Map() };
  if (rows.length === 0) return x;
  const own = rows.filter((r) => r.user_id === viewer).map((r) => r.id);
  const others = rows.filter((r) => r.user_id !== viewer).map((r) => r.id);
  const sealed = rows.filter((r) => r.cipher !== null).map((r) => r.id);
  for (const e of await inChunks<{ status_id: string; envelope: string }>((m) => `SELECT status_id, envelope FROM status_envelopes WHERE user_id = ? AND status_id IN (${m})`, sealed, [viewer])) {
    x.envelopes.set(e.status_id, e.envelope);
  }
  const channelIds = [...new Set(rows.map((r) => circle(r)).filter((c) => c.startsWith("channel:")).map((c) => c.slice("channel:".length)))];
  if (channelIds.length) {
    for (const c of await inChunks<{ id: string; name: string; hue: number }>((m) => `SELECT id, name, hue FROM channels WHERE id IN (${m})`, channelIds)) x.channels.set(c.id, { name: c.name, hue: Number(c.hue) });
  }
  if (others.length) {
    for (const v of await inChunks<{ status_id: string }>((m) => `SELECT status_id FROM status_views WHERE viewer_id = ? AND status_id IN (${m})`, others, [viewer])) x.seen.add(v.status_id);
    for (const r of await inChunks<{ status_id: string; emoji: string }>((m) => `SELECT status_id, emoji FROM status_reactions WHERE user_id = ? AND status_id IN (${m})`, others, [viewer])) x.myReactions.set(r.status_id, r.emoji);
    for (const v of await inChunks<{ status_id: string; self: string }>((m) => `SELECT status_id, self FROM status_votes WHERE user_id = ? AND status_id IN (${m})`, others, [viewer])) x.myVotes.set(v.status_id, v.self);
  }
  if (own.length) {
    const byId = new Map(rows.map((r) => [r.id, r]));
    const as = (statusId: string, userId: string) => shownAs(byId.get(statusId) ?? { id: statusId, audience: "rule" }, userId);
    // Views kept quiet (the viewer's read receipts were off) aren't shown, and with the owner's own off, none are.
    if (await receiptsOn(viewer)) {
      for (const v of await inChunks<{ status_id: string; viewer_id: string; at: number }>((m) => `SELECT status_id, viewer_id, at FROM status_views WHERE status_id IN (${m}) AND NOT quiet ORDER BY at`, own)) {
        pushTo(x.views, v.status_id, { id: as(v.status_id, v.viewer_id), at: v.at });
      }
    }
    for (const r of await inChunks<{ status_id: string; user_id: string; emoji: string; at: number }>((m) => `SELECT status_id, user_id, emoji, at FROM status_reactions WHERE status_id IN (${m}) ORDER BY at`, own)) {
      pushTo(x.reactions, r.status_id, { id: as(r.status_id, r.user_id), emoji: r.emoji, at: r.at });
    }
    for (const v of await inChunks<{ status_id: string; user_id: string; cipher: string; at: number }>((m) => `SELECT status_id, user_id, cipher, at FROM status_votes WHERE status_id IN (${m}) ORDER BY at`, own)) {
      pushTo(x.votes, v.status_id, { id: as(v.status_id, v.user_id), cipher: v.cipher, at: v.at });
    }
  }
  return x;
}

// One update as this viewer sees it. The owner's copy carries who viewed it, who reacted and the sealed votes on its poll;
// anyone else's carries only whether they've seen it, their own reaction and their own sealed vote. For an encrypted update, the
// viewer's envelope comes with it (their copy of the key), and nothing else about its content is in the clear.
// Every object is built fresh, so it can be passed from the server to the browser.
async function toStatus(viewer: string, row: StatusRow, known?: Extras): Promise<Status> {
  const x = known ?? (await extrasFor(viewer, [row]));
  const s: Status = { id: row.id, userId: row.user_id, kind: row.kind, body: row.body, bg: row.bg, createdAt: row.created_at, viewed: false };
  const c = circle(row);
  if (c === "close") s.audience = "close";
  else if (scopeOf(c) && row.scope_id) {
    s.audience = scopeOf(c)!.kind;
    s.scope = row.scope_id;
    const channel = s.audience === "channel" ? x.channels.get(row.scope_id) : undefined;
    if (channel) {
      s.scopeName = channel.name;
      s.scopeHue = channel.hue;
    }
  }
  if (row.cipher !== null) {
    s.body = "";
    s.bg = "";
    s.cipher = row.cipher;
    const kept = x.envelopes.get(row.id);
    if (kept !== undefined) s.envelope = kept;
  } else {
    const meta = parseMeta(row.meta);
    if (meta) s.meta = meta;
  }
  if (row.user_id === viewer) {
    s.viewed = true;
    s.viewers = (x.views.get(row.id) ?? []).map((v) => ({ ...v }));
    s.reactions = (x.reactions.get(row.id) ?? []).map((r) => ({ ...r }));
    const votes = x.votes.get(row.id);
    if (votes?.length) s.votes = votes.map((v) => ({ ...v }));
  } else {
    s.viewed = x.seen.has(row.id);
    const mine = x.myReactions.get(row.id);
    if (mine) s.myReaction = mine;
    const vote = x.myVotes.get(row.id);
    if (vote) s.myVote = vote;
  }
  return s;
}

// The update as this person is given it, or null when they can't have it. An encrypted update reaches a person only with a key
// in their envelope, which is kept when the update is posted for each person who may see it then (postStatus).
async function deliverable(viewer: string, row: StatusRow, known?: Extras): Promise<Status | null> {
  const s = await toStatus(viewer, row, known);
  if (s.cipher !== undefined && s.envelope === undefined && row.user_id !== viewer) return null;
  return s;
}

// The live updates shared with a group or channel this person is in or follows, minus anyone either side has blocked. One
// query for the scopes and one for the blocks, however many groups and channels there are.
async function groupAndChannelUpdatesFor(viewer: string, now: number): Promise<StatusRow[]> {
  const rows = await all<StatusRow>(
    `SELECT * FROM statuses WHERE created_at > ? AND (
       (audience = 'group' AND scope_id IN (SELECT chat_id FROM chat_members WHERE user_id = ? AND screen IS NULL))
       OR (audience = 'channel' AND scope_id IN (SELECT channel_id FROM channel_follows WHERE user_id = ?))
     ) ORDER BY created_at`,
    [now - STATUS_TTL, viewer, viewer],
  );
  const others = [...new Set(rows.map((r) => r.user_id).filter((o) => o !== viewer))];
  if (others.length === 0) return rows;
  const blocks = await all<{ user_id: string; blocked_id: string }>(
    "SELECT user_id, blocked_id FROM blocks WHERE (user_id = ? AND blocked_id = ANY(?::text[])) OR (blocked_id = ? AND user_id = ANY(?::text[]))",
    [viewer, others, viewer, others],
  );
  const hidden = new Set(blocks.map((b) => (b.user_id === viewer ? b.blocked_id : b.user_id)));
  return rows.filter((r) => r.user_id === viewer || !hidden.has(r.user_id));
}

// Every live update this person may see, their own first-hand, for a fresh copy (lib/server/projection.ts). The live updates of
// everyone who lists this person come in one query; only the owners who have one are then checked for whether this person may
// see them (statusOwnersVisibleTo, two queries in all), and the kept updates' envelopes, views, reactions and votes are read
// together (extrasFor), so the work stays a handful of statements however many people have updates.
export async function statusesFor(viewer: string): Promise<Status[]> {
  const now = Date.now();
  const owners = [...new Set([viewer, ...(await statusContactsOf(viewer))])];
  const rows = await all<StatusRow>("SELECT * FROM statuses WHERE user_id = ANY(?::text[]) AND audience IN ('rule', 'close') AND created_at > ? ORDER BY created_at", [owners, now - STATUS_TTL]);
  const byOwner = new Map<string, StatusRow[]>();
  for (const row of rows) byOwner.set(row.user_id, [...(byOwner.get(row.user_id) ?? []), row]);
  const posting = owners.filter((o) => byOwner.has(o));
  // Everyone in `owners` is the viewer's contact for status updates both ways, which is the first half of statusVisibleTo. Each
  // update is then kept by its own circle: a close friends update only where the viewer is on the owner's list.
  const allowed = await statusOwnersVisibleTo(posting, viewer);
  const kept = posting.flatMap((o) =>
    byOwner.get(o)!.filter((row) => {
      const c = circle(row);
      return isContactCircle(c) && allowed[c].has(o);
    }),
  );
  kept.push(...(await groupAndChannelUpdatesFor(viewer, now)));
  const extras = await extrasFor(viewer, kept);
  const out: Status[] = [];
  for (const row of kept) {
    const s = await deliverable(viewer, row, extras);
    if (s) out.push(s);
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

// The people this person can pick for "My contacts except…" and "Only share with…": their contacts for status updates.
export async function statusContactsFor(viewer: string): Promise<User[]> {
  const users = await usersFor(viewer, await statusContactsOf(viewer));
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
  const row = await one<{ owner_id: string; purpose: string | null }>("SELECT owner_id, purpose FROM media WHERE id = ?", [id]);
  // A file sent in a chat stays the chat's: an update that borrowed it would take it away when the update ends, and keep
  // it from the people in the chat who aren't in the update's audience while it lasts.
  if (!row || row.owner_id !== actor || row.purpose === "message") return null;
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

type CheckedEnvelope = Extract<Awaited<ReturnType<typeof checkEnvelope>>, { ok: true }>;

// A checked update: its envelope, its sealed content and files, and the circle it is shared to (for a group or channel, its
// scope too).
type Checked = {
  ok: true;
  sent: CheckedEnvelope;
  cipher: string;
  media: string | null;
  poster: string | null;
  music: string | null;
  audience: "rule" | "close" | "group" | "channel";
  scope: string | null;
  circle: UpdateCircle;
};

const SCOPE_ID = /^[A-Za-z0-9_-]{1,80}$/;

// The most devices a group or channel update may be sealed to. Each device is one entry in the update's envelope, and an envelope
// is at most MAX_ENVELOPE_CHARS, so a bigger audience couldn't be sealed at all: it is refused here with a message instead.
export const MAX_SCOPE_DEVICES = 1000;

// How much one person may share and react: updates an hour and live at once, reactions and poll votes a minute.
const POSTS_PER_HOUR = 30;
const LIVE_MAX = 100;
const REACTS_PER_MINUTE = 60;
const VOTES_PER_MINUTE = 30;

// Whether this person may post an update to a group they are in (and have said yes to), or a channel they own or run.
export async function mayPostTo(actor: string, kind: "group" | "channel", id: string): Promise<boolean> {
  if (kind === "group") {
    return (await one("SELECT 1 FROM chats c JOIN chat_members m ON m.chat_id = c.id WHERE c.id = ? AND c.kind = 'group' AND m.user_id = ? AND m.screen IS NULL", [id, actor])) !== undefined;
  }
  // An admin only while they follow the channel, as everywhere else (lib/server/channels.ts, placeIn).
  return (
    (await one(
      `SELECT 1 FROM channels c WHERE c.id = ? AND (c.owner_id = ? OR EXISTS (
         SELECT 1 FROM channel_admins a JOIN channel_follows f ON f.channel_id = a.channel_id AND f.user_id = a.user_id WHERE a.channel_id = c.id AND a.user_id = ?))`,
      [id, actor, actor],
    )) !== undefined
  );
}

// How many devices the given people have, for the device cap above.
async function deviceCountOf(userIds: string[]): Promise<number> {
  if (userIds.length === 0) return 0;
  const row = await one<{ n: number | string }>("SELECT COUNT(*) AS n FROM e2e_devices WHERE user_id = ANY(?::text[])", [userIds]);
  return Number(row?.n ?? 0);
}

// What a sealed update sent by a browser must be before it is shared or booked for later (lib/server/scheduled-statuses.ts):
// an id of the right shape, a kind the app shows, sealed content of a sensible size, an envelope from one of the poster's
// devices, and its files the poster's own and finished. Gives back the checked envelope and the files' ids.
export async function checkSealedStatus(actor: string, s: Status): Promise<Checked | Failure> {
  if (!s || typeof s.id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(s.id)) return failure("status.cantShare");
  if (s.kind !== "text" && s.kind !== "photo" && s.kind !== "video" && s.kind !== "voice") return failure("status.kindUnsupported");
  if (typeof s.cipher !== "string" || s.cipher.length === 0 || s.cipher.length > MAX_STATUS_CIPHER_CHARS) return failure("e2e.badEnvelope");
  if (typeof s.envelope !== "string") return failure("e2e.badEnvelope");
  const scoped = s.audience === "group" || s.audience === "channel";
  if (s.audience !== undefined && s.audience !== "close" && !scoped) return failure("status.cantShare");
  // A group or channel update names the group or channel it is shared with, and the poster must be able to post there: a
  // member of the group, or the owner or an admin of the channel. Nobody else can put an update in front of its members.
  let scope: string | null = null;
  if (scoped) {
    if (typeof s.scope !== "string" || !SCOPE_ID.test(s.scope) || !(await mayPostTo(actor, s.audience as "group" | "channel", s.scope))) {
      return failure("status.cantShare");
    }
    scope = s.scope;
  }
  // Empty is allowed: an update with nobody else to see it still keeps the poster's own copy.
  const sent = await checkEnvelope(actor, s.envelope, MAX_ENVELOPE_CHARS, true);
  if (!sent.ok) return failure(sent.code);
  let media: string | null = null;
  let poster: string | null = null;
  if (s.kind !== "text") {
    media = await ownedFile(actor, s.meta?.src);
    if (!media) return failure(s.kind === "photo" ? "media.photoNotUploaded" : s.kind === "voice" ? "media.voiceNotUploaded" : "media.videoNotUploaded");
  }
  if (s.kind === "video") {
    poster = await ownedFile(actor, s.meta?.poster);
    if (!poster) return failure("media.posterNotUploaded");
  }
  // Music with the update is a file of its own: the poster's, finished, and kept with the update so it goes when it goes.
  let music: string | null = null;
  if (s.meta?.musicSrc !== undefined) {
    music = await ownedFile(actor, s.meta.musicSrc);
    if (!music) return failure("media.uploadFailed");
  }
  const audience = scoped ? (s.audience as "group" | "channel") : s.audience === "close" ? "close" : "rule";
  return { ok: true, sent, cipher: s.cipher, media, poster, music, audience, scope, circle: circleOf(audience, scope) };
}

async function hasDevice(userId: string): Promise<boolean> {
  return (await one("SELECT 1 FROM e2e_devices WHERE user_id = ? LIMIT 1", [userId])) !== undefined;
}

// Posts an update, sealed by the browser. Its envelope is checked as a message's is (it comes from one of the poster's devices),
// its files must be the poster's and finished, and each person who may see the update keeps their own trimmed copy of the key.
// Who that is follows the update's circle (s.audience): a close friends update goes to the close friends list alone.
// A plain update is refused: nothing the server could read is kept for a new one.
// `late`: a booked update going out at its time (lib/server/scheduled-statuses.ts). Its key was sealed when it was booked, so
// someone who has joined its audience since has no entry for it: the owner's browser is asked for their copy (keyless), as
// for someone let in after an update was shared.
export async function postStatus(actor: string, s: Status, clientId: string, late = false): Promise<Result> {
  // Sharing has a limit, as a channel's posting does: a few dozen an hour, and no more than LIVE_MAX live at once. A booked
  // update going out at its time was counted when it was booked.
  if (!late && typeof s?.id === "string" && !(await statusRow(s.id)) && !takeTurn(`status-post:${actor}`, POSTS_PER_HOUR, 3_600_000)) return failure("channels.tooMany");
  const checked = await checkSealedStatus(actor, s);
  if (!checked.ok) return checked;
  const { sent, cipher, media, poster, music, audience, scope, circle: to } = checked;
  // The check for an update with this id, and the insert, are one write, so a repeated post can't insert twice.
  return tx<Result>(async () => {
    const existing = await statusRow(s.id);
    if (existing) return existing.user_id === actor ? ok : failure("status.cantShare");
    const live = await one<{ n: number | string }>("SELECT COUNT(*) AS n FROM statuses WHERE user_id = ? AND created_at > ?", [actor, Date.now() - STATUS_TTL]);
    if (Number(live?.n ?? 0) >= LIVE_MAX) return failure("channels.tooMany");
    const members = await audienceOf(actor, to);
    if (scope && (await deviceCountOf(members)) > MAX_SCOPE_DEVICES) return failure("status.audienceTooLarge");
    await run("INSERT INTO statuses (id, user_id, kind, body, bg, meta, media, poster, music, created_at, cipher, audience, scope_id) VALUES (?, ?, ?, '', '', '{}', ?, ?, ?, ?, ?, ?, ?)", [
      s.id,
      actor,
      s.kind,
      media,
      poster,
      music,
      Date.now(),
      cipher,
      audience,
      scope,
    ]);
    const row = (await statusRow(s.id))!;
    await storeKey(s.id, actor, envelopeFor(sent.envelope, sent.owners, actor));
    const copies: { userId: string; copy: string }[] = [];
    const keyless: string[] = [];
    for (const c of members) {
      const copy = envelopeFor(sent.envelope, sent.owners, c);
      if (hasEntries(copy)) copies.push({ userId: c, copy });
      else if (late && (await hasDevice(c))) keyless.push(c);
    }
    const own = await toStatus(actor, row);
    await deliver(actor, [{ type: "addStatus", status: keyless.length ? { ...own, keyless } : own }], clientId);
    for (const { userId, copy } of copies) {
      await storeKey(s.id, userId, copy);
      await deliver(userId, [...(forChannel(row) ? [] : await profileOps(userId, actor)), { type: "addStatus", status: await toStatus(userId, row) }]);
    }
    return ok;
  });
}

// The owner's browser gives a person added after an update was posted the update's key, sealed to their devices (the browser
// holds the key; the server never does). Only for someone the owner's rule lets see the update now, and only once: the first
// copy kept for each person stands.
export async function grantStatusKey(actor: string, statusId: string, userId: string, envelope: string, clientId?: string): Promise<Result> {
  return tx<Result>(async () => {
    const row = await statusRow(statusId);
    if (!row || row.user_id !== actor || row.cipher === null || !rowLive(row)) return failure("status.cantShare");
    if (userId === actor) return ok;
    if (!(await statusVisibleTo(actor, userId, undefined, circle(row)))) return failure("e2e.notAllowed");
    if (await one("SELECT 1 FROM status_envelopes WHERE status_id = ? AND user_id = ?", [row.id, userId])) return ok;
    const sent = await checkEnvelope(actor, envelope, MAX_ENVELOPE_CHARS, true);
    if (!sent.ok) return failure(sent.code);
    const copy = envelopeFor(sent.envelope, sent.owners, userId);
    if (!hasEntries(copy)) return failure("e2e.noDevices");
    await storeKey(row.id, userId, copy);
    await deliver(userId, [...(forChannel(row) ? [] : await profileOps(userId, actor)), { type: "addStatus", status: await toStatus(userId, row) }]);
    // The owner's other tabs get the update without its list of people waiting for a key.
    await deliver(actor, [{ type: "addStatus", status: await toStatus(actor, row) }], clientId);
    return ok;
  });
}

// ----- Deleting and expiry -----

// A gone update's photo, clip and still frame go too, unless something else still shows them (an update booked for later
// among them). Also used for a booked update that is cancelled (lib/server/scheduled-statuses.ts), once its row is gone.
export async function dropMedia(row: { media: string | null; poster: string | null; music?: string | null }) {
  for (const id of [row.media, row.poster, row.music ?? null]) {
    if (!id) continue;
    const used = await one(
      `SELECT 1 FROM users WHERE photo = ? OR banner = ? UNION ALL SELECT 1 FROM chats WHERE photo = ? OR banner = ?
       UNION ALL SELECT 1 FROM statuses WHERE media = ? OR poster = ? OR music = ?
       UNION ALL SELECT 1 FROM scheduled_statuses WHERE media = ? OR poster = ? OR music = ?
       UNION ALL SELECT 1 FROM media WHERE id = ? AND purpose = 'message' LIMIT 1`,
      [id, id, id, id, id, id, id, id, id, id, id],
    );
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
    const reach = new Set([...(await audienceOf(actor, circle(row))), ...viewers]);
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
// A viewer with read receipts off is recorded quietly (so their own devices know they've seen it) and the owner isn't told; an
// owner with them off isn't told either. A channel's admin is told only that someone viewed, by a stand-in id.
async function recordView(actor: string, row: StatusRow): Promise<Op[]> {
  const at = Date.now();
  const quiet = !(await receiptsOn(actor));
  // One statement: the view is inserted only the first time, and `changes` says whether it was.
  const res = await run("INSERT INTO status_views (status_id, viewer_id, at, quiet) VALUES (?, ?, ?, ?) ON CONFLICT (status_id, viewer_id) DO NOTHING", [row.id, actor, at, quiet]);
  if (Number(res.changes) === 0 || quiet || !(await receiptsOn(row.user_id))) return [];
  if (forChannel(row)) return [{ type: "statusView", statusId: row.id, viewer: standIn(row.id, actor), at }];
  return [...(await profileOps(row.user_id, actor)), { type: "statusView", statusId: row.id, viewer: actor, at }];
}

export async function viewStatus(actor: string, id: string, clientId: string): Promise<Result> {
  // Marking the view and telling the owner are one write, so a view can't be recorded for an update removed in between.
  return tx<Result>(async () => {
    await deliver(actor, [{ type: "viewStatus", id }], clientId);
    const row = typeof id === "string" ? await statusRow(id) : undefined;
    if (!row || row.user_id === actor || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor, undefined, circle(row)))) return ok;
    await deliver(row.user_id, await recordView(actor, row));
    return ok;
  });
}

// One reaction per person per update; a new pick replaces the old one. The owner sees it with the viewers.
// An empty emoji takes the reaction back (a second tap on the heart).
export async function reactToStatus(actor: string, statusId: string, emoji: string, clientId: string): Promise<Result> {
  if (typeof emoji !== "string" || emoji.length > 32 || (emoji !== "" && !SINGLE_EMOJI.test(emoji))) return failure("status.pickEmoji");
  if (!takeTurn(`status-react:${actor}`, REACTS_PER_MINUTE, 60_000)) return failure("channels.tooMany");
  // Checking that the update is still there and may be reacted to, and recording the reaction, are one write.
  return tx<Result>(async () => {
    const row = typeof statusId === "string" ? await statusRow(statusId) : undefined;
    if (!row || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor, undefined, circle(row)))) return failure("status.gone");
    if (row.user_id === actor) return failure("status.reactOwn");
    const at = Date.now();
    if (emoji === "") await run("DELETE FROM status_reactions WHERE status_id = ? AND user_id = ?", [row.id, actor]);
    else await run("INSERT INTO status_reactions (status_id, user_id, emoji, at) VALUES (?, ?, ?, ?) ON CONFLICT(status_id, user_id) DO UPDATE SET emoji = excluded.emoji, at = excluded.at", [row.id, actor, emoji, at]);
    const op: Op = { type: "statusReact", statusId: row.id, userId: actor, emoji, at };
    await deliver(actor, [op], clientId);
    await deliver(row.user_id, [...(await recordView(actor, row)), forChannel(row) ? { ...op, userId: standIn(row.id, actor) } : op]);
    return ok;
  });
}

// ----- Poll stickers -----

// A vote sealed to a poll (lib/e2e/status-poll.ts) is "key.nonce.ciphertext"; the voter's own copy is "nonce.ciphertext"
// (lib/e2e/secret.ts). Both are a few hundred characters at most.
const SEALED_VOTE = /^[A-Za-z0-9_-]{80,120}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{20,400}$/;
const SEALED_SELF = /^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{20,400}$/;

// One vote per person per update; a new pick replaces the old one. The server can't read the vote or know whether the update has a
// poll (its content is sealed): it keeps the sealed vote for the owner, and the voter's own sealed copy for the voter, both of
// small and fixed shape, while the update lasts.
export async function voteOnStatus(actor: string, statusId: string, cipher: string, self: string, clientId: string): Promise<Result> {
  if (typeof cipher !== "string" || !SEALED_VOTE.test(cipher) || typeof self !== "string" || !SEALED_SELF.test(self)) return failure("e2e.badEnvelope");
  if (!takeTurn(`status-vote:${actor}`, VOTES_PER_MINUTE, 60_000)) return failure("channels.tooMany");
  return tx<Result>(async () => {
    const row = typeof statusId === "string" ? await statusRow(statusId) : undefined;
    if (!row || !rowLive(row) || !(await statusVisibleTo(row.user_id, actor, undefined, circle(row)))) return failure("status.gone");
    if (row.user_id === actor || row.cipher === null) return failure("status.voteOwn");
    const at = Date.now();
    await run(
      "INSERT INTO status_votes (status_id, user_id, cipher, self, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (status_id, user_id) DO UPDATE SET cipher = excluded.cipher, self = excluded.self, at = excluded.at",
      [row.id, actor, cipher, self, at],
    );
    await deliver(actor, [{ type: "statusVote", statusId: row.id, userId: actor, self, at }], clientId);
    await deliver(row.user_id, [...(await recordView(actor, row)), { type: "statusVote", statusId: row.id, userId: shownAs(row, actor), cipher, at }]);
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
  for (const key of ["statusExcept", "statusOnly", "statusClose"] as const) {
    const list = patch[key];
    if (list === undefined) continue;
    if (!Array.isArray(list) || list.length > 2000 || list.some((id) => typeof id !== "string" || id.length > 80)) return "settings.statusListInvalid";
  }
  return null;
}

export const STATUS_SETTING_KEYS = ["statusAudience", "statusExcept", "statusOnly", "statusClose"] as const;

// Gives or takes away the owner's live updates for one viewer, when whether they may see them has changed. Each update follows
// its own circle: someone taken off the close friends list loses the close friends updates and keeps the others, and a change
// to the privacy choice leaves close friends updates where they are.
async function resync(owner: string, viewer: string, was: Reach, now: Reach) {
  if (was.rule === now.rule && was.close === now.close) return;
  // A group or channel update doesn't follow the privacy choice: it is only for the people in that group or channel.
  const live = (await liveRowsOf(owner)).filter((row) => isContactCircle(circle(row)));
  const gained = live.filter((row) => !was[circle(row) as "rule" | "close"] && now[circle(row) as "rule" | "close"]);
  const lost = live.filter((row) => was[circle(row) as "rule" | "close"] && !now[circle(row) as "rule" | "close"]);
  if (gained.length) {
    const ops: Op[] = await profileOps(viewer, owner);
    // An encrypted update this person has no key for (they were added after it was posted): the owner's browser is asked for one.
    const keyless: Op[] = [];
    for (const row of gained) {
      const s = await deliverable(viewer, row);
      if (s) ops.push({ type: "addStatus", status: s });
      else keyless.push({ type: "addStatus", status: { ...(await toStatus(owner, row)), keyless: [viewer] } });
    }
    await deliver(viewer, ops);
    await deliver(owner, keyless);
  }
  if (lost.length) await deliver(viewer, lost.map((row): Op => ({ type: "removeStatus", id: row.id })));
}

// After the owner changes who sees their status, or who is on their close friends list, updates already shared follow the new
// choice too.
export async function statusAudienceChanged(owner: string, before: StatusRule) {
  if ((await liveRowsOf(owner)).length === 0) return;
  const after = await statusRule(owner);
  for (const c of await statusContactsOf(owner)) {
    const was = await statusReach(owner, c, before);
    await resync(owner, c, was, await statusReach(owner, c, after));
  }
}

// Before a change that can make two people contacts or not (a block, a new chat), note who could see
// whose updates; statusPairChanged then brings both sides' screens in line.
export async function statusPairBefore(a: string, b: string): Promise<{ ab: Reach; ba: Reach }> {
  return { ab: await statusReach(a, b), ba: await statusReach(b, a) };
}

export async function statusPairChanged(a: string, b: string, before: { ab: Reach; ba: Reach }) {
  await resync(a, b, before.ab, await statusReach(a, b));
  await resync(b, a, before.ba, await statusReach(b, a));
}

// ----- Files -----

// Null when the file isn't part of a status update. Otherwise whether this viewer may have it: the owner always, anyone else
// only while the update is live and they may see it (by the update's own circle). A file of an update booked for later is the
// owner's alone until it is shared.
export async function statusMediaAllowed(viewer: string, mediaId: string): Promise<boolean | null> {
  const row = await one<{ user_id: string; created_at: number; audience: string; scope_id: string | null }>(
    "SELECT user_id, created_at, audience, scope_id FROM statuses WHERE media = ? OR poster = ? OR music = ? LIMIT 1",
    [mediaId, mediaId, mediaId],
  );
  if (!row) {
    const booked = await one<{ user_id: string }>("SELECT user_id FROM scheduled_statuses WHERE media = ? OR poster = ? OR music = ? LIMIT 1", [mediaId, mediaId, mediaId]);
    return booked ? booked.user_id === viewer : null;
  }
  if (row.user_id === viewer) return true;
  return isLive({ createdAt: row.created_at }) && (await statusVisibleTo(row.user_id, viewer, undefined, circle(row)));
}

// ----- Groups and channels -----

// The live updates shared with one group or channel.
async function liveScopedRows(kind: "group" | "channel", id: string): Promise<StatusRow[]> {
  return await all<StatusRow>("SELECT * FROM statuses WHERE audience = ? AND scope_id = ? AND created_at > ? ORDER BY created_at", [kind, id, Date.now() - STATUS_TTL]);
}

// Called after people join or leave a group, or follow or unfollow a channel. Someone who has left loses the group's live updates
// and their copies of their keys, at once. Someone who has joined has no key for them yet: the poster's browser is asked for one
// (the keyless path, as for a contact added after an update was posted), and it is only given if they may see it then.
export async function scopeMembersChanged(kind: "group" | "channel", id: string, joined: string[], left: string[]) {
  const live = await liveScopedRows(kind, id);
  if (live.length === 0) return;
  for (const person of left) {
    const others = live.filter((row) => row.user_id !== person);
    if (others.length === 0) continue;
    await run(`DELETE FROM status_envelopes WHERE user_id = ? AND status_id IN (${others.map(() => "?").join(",")})`, [person, ...others.map((r) => r.id)]);
    await deliver(person, others.map((row): Op => ({ type: "removeStatus", id: row.id })));
  }
  for (const person of joined) {
    for (const row of live) {
      if (row.user_id === person) continue;
      if (await one("SELECT 1 FROM status_envelopes WHERE status_id = ? AND user_id = ?", [row.id, person])) continue;
      await deliver(row.user_id, [{ type: "addStatus", status: { ...(await toStatus(row.user_id, row)), keyless: [person] } }]);
    }
  }
}
