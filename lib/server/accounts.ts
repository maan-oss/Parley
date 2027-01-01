import { cookies, headers } from "next/headers";
import { ipBind, markOf, openAtRest, phoneOf, sealAtRest } from "./at-rest";
import { all, one, run } from "./pg";
import { photoPath } from "@/lib/photo-path";
import { PRIVACY_DEFAULTS, docPrivacies, docPrivacy, findableByNumber } from "./docs";
import { listedBy, listedByAmong, visibleTo } from "./contacts";
import { randomToken, sha256 } from "./security";
import { dropSessions, isAttentive } from "./bus";
import { businessCards } from "./business";
import type { SealedProfile, User, Visibility } from "../types";
import { MAX_DEVICES, isIndianMobile, sessionEnded, simLapsed, type SessionKind } from "../session-policy";

// The viewer's copy of each of these people's profile keys (lib/server/profile-keys.ts), for the current key only. Read here
// rather than there, so this module needn't load that one's.
async function keyCopiesFor(viewer: string, owners: string[]): Promise<Map<string, string>> {
  const ids = owners.filter((id) => id !== viewer);
  if (ids.length === 0) return new Map();
  const rows = await all<{ owner_id: string; envelope: string }>(
    "SELECT k.owner_id, k.envelope FROM profile_keys k JOIN users u ON u.id = k.owner_id WHERE k.viewer_id = ? AND k.owner_id = ANY(?::text[]) AND k.epoch = u.profile_epoch",
    [viewer, ids],
  );
  return new Map(rows.map((r) => [r.owner_id, r.envelope]));
}

export const SESSION_COOKIE = "parley_session";
const SESSION_DAYS = 90;

interface UserRow {
  id: string;
  handle: string;
  phone: string | null;
  // The number sealed (lib/server/at-rest.ts); `phone` holds its mark. Null for none, or from before sealing.
  phone_cipher?: string | null;
  name: string;
  about: string;
  hue: number;
  photo: string | null;
  photo_motion: boolean;
  banner: string | null;
  password_hash: string;
  recovery_hash: string;
  totp_secret: string | null;
  totp_enabled: number;
  last_seen: number | null;
  created_at: number;
  handle_changed_at: number | null;
  lock_pin: string | null;
  lock_fails: number;
  lock_retry_at: number | null;
  totp_last_step: number | null;
  // A sealed profile (lib/server/profile-keys.ts). Null epoch: a profile from before sealing, which is plain.
  profile_epoch: number | null;
  profile_vault: string | null;
  about_cipher: string | null;
  photo_cipher: string | null;
  banner_cipher: string | null;
}

// What one viewer is given of a sealed profile: each sealed field their choices allow, their copy of the key (or, for the owner,
// the key sealed under the vault key). The plain fields go as "" in its place.
function sealedFor(row: Pick<UserRow, "profile_epoch" | "profile_vault" | "about_cipher" | "photo_cipher" | "banner_cipher">, self: boolean, aboutOk: boolean, photoOk: boolean, key: string | undefined): SealedProfile | undefined {
  if (row.profile_epoch === null || row.profile_epoch === undefined) return undefined;
  const out: SealedProfile = { epoch: Number(row.profile_epoch) };
  if (aboutOk && row.about_cipher) out.about = row.about_cipher;
  if (photoOk && row.photo_cipher) out.photo = row.photo_cipher;
  if (photoOk && row.banner_cipher) out.banner = row.banner_cipher;
  if (self && row.profile_vault) out.vault = row.profile_vault;
  if (!self && key) out.key = key;
  return out;
}

export async function userRow(id: string): Promise<UserRow | undefined> {
  return one<UserRow>("SELECT * FROM users WHERE id = ?", [id]);
}

export async function userRowByHandle(handle: string): Promise<UserRow | undefined> {
  return one<UserRow>("SELECT * FROM users WHERE handle = ?", [handle.toLowerCase()]);
}

// How one person appears to another. Last seen and online, the photo and the about line each follow
// the owner's privacy choice for that viewer (see contacts.ts). Hidden parts come back empty, so they
// never reach the viewer's browser.

export async function userFor(viewerId: string, targetId: string): Promise<User | null> {
  const row = await userRow(targetId);
  if (!row) return null;
  const self = viewerId === targetId;
  const privacy = await docPrivacy(targetId);
  const allowed = new Map<Visibility, boolean>();
  const may = async (rule: Visibility) => {
    if (!allowed.has(rule)) allowed.set(rule, await visibleTo(rule, targetId, viewerId));
    return allowed.get(rule)!;
  };
  const viewer = self ? privacy : await docPrivacy(viewerId);
  // Kept from this viewer by name (Settings.hiddenFrom); it goes both ways, as hiding last seen from everyone does.
  const apart = !self && (!!privacy.hidden?.has(viewerId) || !!viewer.hidden?.has(targetId));
  const seen = self || (!apart && (await may(privacy.lastSeen)));
  // Someone who hides their own last seen doesn't see anyone else's either.
  const reciprocal = !self && viewer.lastSeen === "nobody";
  // A business profile is public, as "everyone" is: only someone the business has blocked doesn't get it.
  const business = (await businessCards([targetId])).get(targetId);
  const showBusiness = !!business && (self || (await may("everyone")));
  const aboutOk = self || (await may(privacy.about));
  const photoOk = self || (await may(privacy.photo));
  // A sealed profile goes as its sealed fields, which only browsers holding the key can open (lib/e2e/profile.ts).
  const sealed = sealedFor(row, self, aboutOk, photoOk, row.profile_epoch !== null ? (await keyCopiesFor(viewerId, [targetId])).get(targetId) : undefined);
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    // The number is for its owner alone; anyone else sees only that a person exists (search matches it on the server).
    phone: self ? phoneOf(row) ?? "" : "",
    hue: row.hue,
    about: !sealed && aboutOk ? row.about : "",
    photo: !sealed && row.photo && photoOk ? photoPath(row.photo, row.photo_motion) : "",
    banner: !sealed && row.banner && photoOk ? `/media/${row.banner}` : "",
    // Online is Parley in use: a tab on screen (or a computer's, which alerts in the background), not the app put away.
    online: self ? true : (await isAttentive(targetId)) && seen,
    lastSeen: self || !seen || reciprocal ? null : row.last_seen,
    ...(seen && privacy.mode ? { mode: privacy.mode } : {}),
    isMe: self,
    ...(row.id.startsWith("gu_") ? { guest: true } : {}),
    ...(showBusiness ? { business } : {}),
    ...(sealed ? { sealed } : {}),
  };
}

// A person's profile as `viewerId` may see it (userFor), and whether they keep their photo or their about line from this
// viewer: the card then says the profile is private rather than showing an empty one.
export async function profileFor(viewerId: string, targetId: string): Promise<{ user: User; private: boolean } | null> {
  const user = await userFor(viewerId, targetId);
  if (!user) return null;
  if (viewerId === targetId) return { user, private: false };
  const privacy = await docPrivacy(targetId);
  const photoOk = await visibleTo(privacy.photo, targetId, viewerId);
  const aboutOk = privacy.about === privacy.photo ? photoOk : await visibleTo(privacy.about, targetId, viewerId);
  return { user, private: !photoOk || !aboutOk };
}

// userFor for many people at once, with the same rules: a handful of queries in all, however many people there are, instead of
// several for each one. Opening the app projects everyone in the person's chats and statuses (lib/server/projection.ts), which
// for a busy account is hundreds of people. People who don't exist are left out. The result keeps the order of `targetIds`.
export async function usersFor(viewerId: string, targetIds: Iterable<string>): Promise<User[]> {
  const ids = [...new Set(targetIds)];
  if (ids.length === 0) return [];
  const others = ids.filter((id) => id !== viewerId);
  const [rows, privacy, blockedBy, listing, businesses, keys] = await Promise.all([
    all<UserRow>("SELECT id, handle, phone, phone_cipher, name, about, hue, photo, photo_motion, banner, last_seen, created_at, profile_epoch, profile_vault, about_cipher, photo_cipher, banner_cipher FROM users WHERE id = ANY(?::text[])", [ids]),
    docPrivacies([...others, viewerId]),
    others.length ? all<{ user_id: string }>("SELECT user_id FROM blocks WHERE blocked_id = ? AND user_id = ANY(?::text[])", [viewerId, others]) : [],
    // The people who have the viewer on their contact list (contacts.ts isContact, asked of every owner at once).
    others.length === 0 ? [] : others.length <= 64 ? listedByAmong(viewerId, others) : listedBy(viewerId),
    businessCards(ids),
    // The viewer's copy of each sealed profile's key (lib/server/profile-keys.ts).
    keyCopiesFor(viewerId, others),
  ]);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const blocked = new Set(blockedBy.map((r) => r.user_id));
  const listed = new Set(listing);
  const online = new Map(await Promise.all(others.map(async (id) => [id, await isAttentive(id)] as const)));
  const reciprocal = privacy.get(viewerId)?.lastSeen === "nobody";
  const out: User[] = [];
  for (const id of ids) {
    const row = byId.get(id);
    if (!row) continue;
    const self = id === viewerId;
    const rules = privacy.get(id) ?? PRIVACY_DEFAULTS;
    // contacts.ts visibleTo, with the block and the contact list already read.
    const may = (rule: Visibility) => self || (rule !== "nobody" && !blocked.has(id) && (rule === "everyone" || listed.has(id)));
    const seen = self || (!rules.hidden?.has(viewerId) && !privacy.get(viewerId)?.hidden?.has(id) && may(rules.lastSeen));
    const photoOk = may(rules.photo);
    const aboutOk = may(rules.about);
    const business = may("everyone") ? businesses.get(id) : undefined;
    const sealed = sealedFor(row, self, aboutOk, photoOk, keys.get(id));
    out.push({
      id: row.id,
      name: row.name,
      handle: row.handle,
      phone: self ? phoneOf(row) ?? "" : "",
      hue: row.hue,
      about: !sealed && aboutOk ? row.about : "",
      photo: !sealed && row.photo && photoOk ? photoPath(row.photo, row.photo_motion) : "",
      banner: !sealed && row.banner && photoOk ? `/media/${row.banner}` : "",
      online: self ? true : (online.get(id) ?? false) && seen,
      lastSeen: self || !seen || (!self && reciprocal) ? null : row.last_seen,
      ...(seen && rules.mode ? { mode: rules.mode } : {}),
      isMe: self,
      ...(row.id.startsWith("gu_") ? { guest: true } : {}),
      ...(business ? { business } : {}),
      ...(sealed ? { sealed } : {}),
    });
  }
  return out;
}

export async function touchLastSeen(userId: string): Promise<void> {
  await run("UPDATE users SET last_seen = ? WHERE id = ?", [Date.now(), userId]);
}

// Session cookies are secure when the site is served over HTTPS (set by the reverse proxy).
export async function cookieSecure(): Promise<boolean> {
  const h = await headers();
  return h.get("x-forwarded-proto") === "https" || process.env.PARLEY_SECURE_COOKIES === "1";
}

export function deviceLabel(userAgent: string): string {
  const ua = userAgent;
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Unknown device";
  // The Android app (native/core/src/api.rs USER_AGENT) is Parley itself, not a browser.
  const browser = /ParleyApp/.test(ua) ? "Parley" : /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${browser} on ${os}`;
}

// `kind` says whether this is a browser's session or the Android app's (lib/session-policy.ts); `sim` is the SIM the
// app's session is tied to, when the app reported one. `ip` is the address the sign-in came from (clientAddress), kept while the
// device stays linked.
export async function createSession(userId: string, device: string, kind: SessionKind = "web", sim: string | null = null, ip: string | null = null): Promise<string> {
  // A browser of an account tied to an Indian number follows its phone's SIM; any other browser doesn't.
  if (kind === "web") {
    const u = await one<{ id: string; phone: string | null; phone_cipher: string | null }>("SELECT id, phone, phone_cipher FROM users WHERE id = ?", [userId]);
    if (!u || !isIndianMobile(phoneOf(u))) kind = "browser";
  }
  const token = randomToken();
  const now = Date.now();
  const id = randomToken().slice(0, 22);
  // Sessions that ran out in browsers that never came back are removed when this person signs in again.
  const lingering = await all<{ id: string; created_at: number; last_seen: number; kind: SessionKind }>("SELECT id, created_at, last_seen, kind FROM sessions WHERE user_id = ?", [userId]);
  const ran = lingering.filter((r) => sessionEnded(r.kind, r.created_at, now, r.last_seen)).map((r) => r.id);
  if (ran.length) await run(`DELETE FROM sessions WHERE id IN (${ran.map(() => "?").join(", ")})`, ran);
  // At most MAX_DEVICES at once: one more signs out the devices used longest ago, so the new one makes the number.
  const live = lingering.filter((r) => !ran.includes(r.id)).sort((a, b) => a.last_seen - b.last_seen);
  const over = live.slice(0, Math.max(0, live.length - (MAX_DEVICES - 1))).map((r) => r.id);
  if (over.length) {
    await run(`DELETE FROM sessions WHERE id IN (${over.map(() => "?").join(", ")})`, over);
    void import("./bus").then((m) => m.dropSessions(over)).catch(() => {});
  }
  // "direct" is clientAddress's answer when no proxy sent an address, so there is nothing to keep.
  const address = ip && ip !== "direct" ? ip : null;
  // The address is kept sealed, with a mark to compare it by (lib/server/at-rest.ts).
  await run("INSERT INTO sessions (token_hash, id, user_id, device, created_at, last_seen, kind, sim, ip, ip_mark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
    sha256(token),
    id,
    userId,
    device,
    now,
    now,
    kind,
    sim,
    address ? sealAtRest(address, ipBind(id)) : null,
    address ? markOf(address, "ip") : null,
  ]);
  // The person's other devices hear about it (Security notifications), once the sign-in has gone through.
  void import("./sign-in-alert").then((m) => m.alertNewSignIn(userId, id, device, address));
  return token;
}

interface SessionRow {
  id: string;
  user_id: string;
  created_at: number;
  last_seen: number;
  kind: SessionKind;
}

// What a token is: a live session, one that has run out (its lifetime passed, now removed), or nothing (never made, or signed
// out and removed). The proxy tells a run-out apart, so the sign-in screen can say why.
export type SessionLookup = { row: SessionRow } | "ranOut" | null;

// `remove` is set only for a page the browser asks for in full (the proxy's document requests). A run-out session is then
// removed, and that request is sent to the sign-in screen with the reason. Any other request (a page still open, making its
// server actions) reads the same "ranOut" but leaves the row, so the document request that follows can still say why
// (HANDOFF section 2.8).
export async function lookupSession(token: string, { remove = false }: { remove?: boolean } = {}): Promise<SessionLookup> {
  const row = await one<SessionRow>("SELECT id, user_id, created_at, last_seen, kind FROM sessions WHERE token_hash = ?", [sha256(token)]);
  if (!row) return null;
  if (sessionEnded(row.kind, row.created_at, Date.now(), row.last_seen) || (row.kind === "web" && (await simGone(row.user_id)))) {
    if (remove) await run("DELETE FROM sessions WHERE id = ?", [row.id]);
    return "ranOut";
  }
  return { row };
}

export async function sessionFromToken(token: string): Promise<SessionRow | undefined> {
  const found = await lookupSession(token);
  return found && found !== "ranOut" ? found.row : undefined;
}

// The signed-in person for this request, or null. Refreshes the device's last-active time now and then.
export async function currentSession(): Promise<{ userId: string; sessionId: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await sessionFromToken(token);
  if (!row) return null;
  if (Date.now() - row.last_seen > 60_000) {
    await run("UPDATE sessions SET last_seen = ? WHERE id = ?", [Date.now(), row.id]);
  }
  return { userId: row.user_id, sessionId: row.id };
}

export async function currentUserId(): Promise<string | null> {
  return (await currentSession())?.userId ?? null;
}

// Check-ins and stream heartbeats ask about the session every 20 to 25 seconds per open tab. Their answers are kept for a
// minute, so a busy server doesn't look the same session up on every tick. A signed-out session loses its stream at once
// (dropSessions closes it, on every machine when Redis is set). If that signal can't be delivered, the heartbeat still
// closes the stream within a minute, and a tab whose stream is gone is refused its check-in.
const LIVENESS_MS = 60_000;
type Cached<T> = { value: T; at: number };
const liveSessions = new Map<string, Cached<{ userId: string; sessionId: string } | null>>();
const liveAlive = new Map<string, Cached<boolean>>();

export async function sessionForCheckIn(): Promise<{ userId: string; sessionId: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const key = sha256(token);
  const hit = liveSessions.get(key);
  if (hit && Date.now() - hit.at < LIVENESS_MS) return hit.value;
  const row = await sessionFromToken(token);
  const value = row ? { userId: row.user_id, sessionId: row.id } : null;
  if (liveSessions.size > 50_000) liveSessions.clear();
  liveSessions.set(key, { value, at: Date.now() });
  return value;
}

export async function sessionAliveCached(sessionId: string): Promise<boolean> {
  const hit = liveAlive.get(sessionId);
  if (hit && Date.now() - hit.at < LIVENESS_MS) return hit.value;
  const value = await sessionAlive(sessionId);
  if (liveAlive.size > 50_000) liveAlive.clear();
  liveAlive.set(sessionId, { value, at: Date.now() });
  return value;
}

interface DeviceRow {
  id: string;
  device: string;
  created_at: number;
  last_seen: number;
  ip: string | null;
  // What its owner calls it (nameDevice); null until they do.
  name: string | null;
}

export async function listDevices(userId: string): Promise<DeviceRow[]> {
  const rows = await all<DeviceRow & { kind: SessionKind }>("SELECT id, device, created_at, last_seen, kind, ip, name FROM sessions WHERE user_id = ? ORDER BY last_seen DESC", [userId]);
  // A session that has run out is not a device signed in, even while its row waits for its browser (lookupSession).
  return rows.filter((r) => !sessionEnded(r.kind, r.created_at, Date.now(), r.last_seen)).map((r) => ({ id: r.id, device: r.device, created_at: r.created_at, last_seen: r.last_seen, ip: openAtRest(r.ip, ipBind(r.id)), name: openAtRest(r.name, nameBind(r.id)) }));
}

// The name a person gives one of their own devices; an empty one goes back to what the device calls itself.
const nameBind = (id: string) => `session-name:${id}`;
export async function renameDevice(userId: string, sessionId: string, name: string): Promise<void> {
  await run("UPDATE sessions SET name = ? WHERE id = ? AND user_id = ?", [name ? sealAtRest(name, nameBind(sessionId)) : null, sessionId, userId]);
}

// A signed-out device stops at once: its live stream is closed here, not at its next heartbeat.
export async function revokeDevice(userId: string, sessionId: string): Promise<void> {
  await run("DELETE FROM sessions WHERE id = ? AND user_id = ?", [sessionId, userId]);
  await dropSessions([sessionId]);
}

// Removes the other devices' sessions in one statement, and closes their live streams.
export async function revokeOtherDevices(userId: string, keepSessionId: string): Promise<void> {
  const removed = await all<{ id: string }>("DELETE FROM sessions WHERE user_id = ? AND id != ? RETURNING id", [userId, keepSessionId]);
  await dropSessions(removed.map((r) => r.id));
}

// Whether a session is still signed in (not revoked, not expired). The live stream checks this as it beats.
async function sessionAlive(sessionId: string): Promise<boolean> {
  const row = await one<{ user_id: string; created_at: number; last_seen: number; kind: SessionKind }>("SELECT user_id, created_at, last_seen, kind FROM sessions WHERE id = ?", [sessionId]);
  return !!row && !sessionEnded(row.kind, row.created_at, Date.now(), row.last_seen) && !(row.kind === "web" && (await simGone(row.user_id)));
}

// The session's kind, the SIM it is tied to (the Android app only) and the account's number, for the SIM check
// (app/actions.ts simBinding). Undefined when the session is gone.
export async function simOfSession(sessionId: string): Promise<{ kind: SessionKind; sim: string | null; phone: string | null } | undefined> {
  const row = await one<{ kind: SessionKind; sim: string | null; id: string; phone: string | null; phone_cipher: string | null }>(
    "SELECT s.kind, s.sim, u.id, u.phone, u.phone_cipher FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?",
    [sessionId],
  );
  return row ? { kind: row.kind, sim: row.sim, phone: phoneOf(row) } : undefined;
}

// Ties an app session to a SIM, once: a session already tied to one keeps it (another SIM takes the password: retieSim).
export async function bindSimToSession(sessionId: string, sim: string): Promise<void> {
  await run("UPDATE sessions SET sim = ?, sim_seen = ?, sim_missing = NULL WHERE id = ? AND sim IS NULL", [sim, Date.now(), sessionId]);
}

// The same account on a new SIM (a lost one replaced, a move to an eSIM): the session follows it, once the password has said so.
export async function retieSim(sessionId: string, sim: string): Promise<void> {
  await run("UPDATE sessions SET sim = ?, sim_seen = ?, sim_missing = NULL WHERE id = ?", [sim, Date.now(), sessionId]);
}

// What the app found when it looked for its SIM: there now, or not there (the first time it wasn't is kept).
export async function noteSim(sessionId: string, there: boolean): Promise<void> {
  const now = Date.now();
  if (there) await run("UPDATE sessions SET sim_seen = ?, sim_missing = NULL WHERE id = ? AND sim IS NOT NULL", [now, sessionId]);
  else await run("UPDATE sessions SET sim_missing = COALESCE(sim_missing, ?) WHERE id = ? AND sim IS NOT NULL", [now, sessionId]);
}

// A new number starts the rule afresh: every app session is tied again to the SIM that carries it.
export async function untieSims(userId: string): Promise<void> {
  await run("UPDATE sessions SET sim = NULL, sim_seen = NULL, sim_missing = NULL WHERE user_id = ?", [userId]);
}

// Whether every phone this account is tied on has lost its SIM for longer than the grace. One that still has it, or none tied
// yet, keeps the account's browsers signed in.
async function simGone(userId: string): Promise<boolean> {
  const tied = await all<{ sim_missing: number | null }>("SELECT sim_missing FROM sessions WHERE user_id = ? AND kind = 'app' AND sim IS NOT NULL", [userId]);
  return tied.length > 0 && tied.every((r) => simLapsed(r.sim_missing));
}

// The accounts whose number is one of these (digits only, as they were signed up with). Used to find people among a
// phone's contacts (findByNumbers in app/actions.ts). People either side has blocked are left out. Each one comes back as
// userFor shows it to the viewer, so the number itself never does.
export async function usersByPhones(viewerId: string, phones: string[]): Promise<User[]> {
  if (phones.length === 0) return [];
  // The database holds each number as its mark (lib/server/at-rest.ts); a row written in the clear (before sealing, until the
  // start-up pass seals it) still matches its digits.
  const forms = [...phones.map((p) => markOf(p, "phone")), ...phones];
  const marks = forms.map(() => "?").join(", ");
  const rows = await all<{ id: string }>(
    `SELECT id FROM users
       WHERE id != ? AND phone_proved = 1 AND phone IN (${marks})
         AND id NOT IN (SELECT blocked_id FROM blocks WHERE user_id = ?)
         AND id NOT IN (SELECT user_id FROM blocks WHERE blocked_id = ?)`,
    [viewerId, ...forms, viewerId, viewerId],
  );
  // Only those who let people find them by number (findableByNumber).
  const open = await findableByNumber(rows.map((r) => r.id));
  return usersFor(
    viewerId,
    rows.map((r) => r.id).filter((id) => open.has(id)),
  );
}

// Whether a number can be given to `userId` (null: an account being made), inside the write that gives it. One that is only typed
// is taken by whoever has it. One proved by a text message is taken only from someone who proved it too: from anyone who had
// only typed it, it goes.
export async function freeNumber(phone: string, userId: string | null, proved: boolean): Promise<boolean> {
  const holder = await one<{ id: string; phone_proved: number }>("SELECT id, phone_proved FROM users WHERE phone IN (?, ?) AND id != ?", [markOf(phone, "phone"), phone, userId ?? ""]);
  if (!holder) return true;
  if (!proved || holder.phone_proved === 1) return false;
  await run("UPDATE users SET phone = NULL, phone_cipher = NULL WHERE id = ? AND phone_proved = 0", [holder.id]);
  return true;
}

// LIKE patterns treat % and _ as wildcards; a person's search means them literally.
function likeText(text: string): string {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`);
}

// Partial match on name or username, or the whole phone number. Phone numbers are never listed: a search for one
// finds only the account that has exactly that number, so the directory can't be walked by number.
export async function searchDirectory(viewerId: string, query: string): Promise<User[]> {
  // "@name" is how a username is written: the @ is no part of it.
  const q = query.trim().toLowerCase().replace(/^@/, "");
  if (q.length < 2) return [];
  const digits = q.replace(/\D/g, "");
  const phone = digits.length >= 6 && digits.length <= 15 ? digits : "";
  // Two letters are matched from the start of a name only: anywhere in it, they'd match too many, and no index holds them
  // (users_name_find, db.ts). The username typed whole comes first, then those that start with it, so a long list never hides it.
  const named = q.length < 3 ? `${likeText(q)}%` : `%${likeText(q)}%`;
  const starts = `${likeText(q)}%`;
  const rows = await all<{ id: string; by_name: boolean }>(
    `SELECT id, (lower(name) LIKE ? ESCAPE '\\' OR handle ILIKE ? ESCAPE '\\') AS by_name FROM users
       WHERE id != ? AND id NOT LIKE 'gu\\_%' ESCAPE '\\' AND (lower(name) LIKE ? ESCAPE '\\' OR handle ILIKE ? ESCAPE '\\'${phone ? " OR (phone_proved = 1 AND phone IN (?, ?))" : ""})
       ORDER BY (lower(handle) = ?) DESC, (handle ILIKE ? ESCAPE '\\') DESC, name LIMIT 30`,
    [named, starts, viewerId, named, starts, ...(phone ? [markOf(phone, "phone"), phone] : []), q, starts],
  );
  // Found by the number alone: only someone who lets people find them by it (findableByNumber).
  const byNumber = rows.filter((r) => !r.by_name).map((r) => r.id);
  const open = byNumber.length ? await findableByNumber(byNumber) : new Set<string>();
  const shown = rows.filter((r) => r.by_name || open.has(r.id));
  const users = new Map((await usersFor(viewerId, shown.map((r) => r.id))).map((u) => [u.id, u]));
  return shown.map((r) => users.get(r.id)).filter((u): u is User => !!u);
}

export function cookieOptions(secure: boolean, maxAge: number) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}

export { SESSION_DAYS };
