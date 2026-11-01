import { cookies, headers } from "next/headers";
import { all, one, run } from "./pg";
import { PRIVACY_DEFAULTS, docPrivacies, docPrivacy } from "./docs";
import { listedBy, listedByAmong, visibleTo } from "./contacts";
import { randomToken, sha256 } from "./security";
import { dropSessions, isOnline } from "./bus";
import { businessCards } from "./business";
import type { User, Visibility } from "../types";

export const SESSION_COOKIE = "parley_session";
const SESSION_DAYS = 90;

interface UserRow {
  id: string;
  handle: string;
  phone: string | null;
  name: string;
  about: string;
  hue: number;
  photo: string | null;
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
  const seen = self || (await may(privacy.lastSeen));
  // Someone who hides their own last seen doesn't see anyone else's either.
  const reciprocal = !self && (await docPrivacy(viewerId)).lastSeen === "nobody";
  // A business profile is public, as "everyone" is: only someone the business has blocked doesn't get it.
  const business = (await businessCards([targetId])).get(targetId);
  const showBusiness = !!business && (self || (await may("everyone")));
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    // The number is for its owner alone; anyone else sees only that a person exists (search matches it on the server).
    phone: self ? row.phone ?? "" : "",
    hue: row.hue,
    about: self || (await may(privacy.about)) ? row.about : "",
    photo: row.photo && (self || (await may(privacy.photo))) ? `/media/${row.photo}` : "",
    banner: row.banner && (self || (await may(privacy.photo))) ? `/media/${row.banner}` : "",
    online: self ? true : (await isOnline(targetId)) && seen,
    lastSeen: self || !seen || reciprocal ? null : row.last_seen,
    isMe: self,
    ...(row.id.startsWith("gu_") ? { guest: true } : {}),
    ...(showBusiness ? { business } : {}),
  };
}

// userFor for many people at once, with the same rules: a handful of queries in all, however many people there are, instead of
// several for each one. Opening the app projects everyone in the person's chats and statuses (lib/server/projection.ts), which
// for a busy account is hundreds of people. People who don't exist are left out. The result keeps the order of `targetIds`.
export async function usersFor(viewerId: string, targetIds: Iterable<string>): Promise<User[]> {
  const ids = [...new Set(targetIds)];
  if (ids.length === 0) return [];
  const others = ids.filter((id) => id !== viewerId);
  const [rows, privacy, blockedBy, listing, businesses] = await Promise.all([
    all<UserRow>("SELECT id, handle, phone, name, about, hue, photo, banner, last_seen FROM users WHERE id = ANY(?::text[])", [ids]),
    docPrivacies([...others, viewerId]),
    others.length ? all<{ user_id: string }>("SELECT user_id FROM blocks WHERE blocked_id = ? AND user_id = ANY(?::text[])", [viewerId, others]) : [],
    // The people who have the viewer on their contact list (contacts.ts isContact, asked of every owner at once).
    others.length === 0 ? [] : others.length <= 64 ? listedByAmong(viewerId, others) : listedBy(viewerId),
    businessCards(ids),
  ]);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const blocked = new Set(blockedBy.map((r) => r.user_id));
  const listed = new Set(listing);
  const online = new Map(await Promise.all(others.map(async (id) => [id, await isOnline(id)] as const)));
  const reciprocal = privacy.get(viewerId)?.lastSeen === "nobody";
  const out: User[] = [];
  for (const id of ids) {
    const row = byId.get(id);
    if (!row) continue;
    const self = id === viewerId;
    const rules = privacy.get(id) ?? PRIVACY_DEFAULTS;
    // contacts.ts visibleTo, with the block and the contact list already read.
    const may = (rule: Visibility) => self || (rule !== "nobody" && !blocked.has(id) && (rule === "everyone" || listed.has(id)));
    const seen = may(rules.lastSeen);
    const photoOk = may(rules.photo);
    const business = may("everyone") ? businesses.get(id) : undefined;
    out.push({
      id: row.id,
      name: row.name,
      handle: row.handle,
      phone: self ? row.phone ?? "" : "",
      hue: row.hue,
      about: may(rules.about) ? row.about : "",
      photo: row.photo && photoOk ? `/media/${row.photo}` : "",
      banner: row.banner && photoOk ? `/media/${row.banner}` : "",
      online: self ? true : (online.get(id) ?? false) && seen,
      lastSeen: self || !seen || (!self && reciprocal) ? null : row.last_seen,
      isMe: self,
      ...(row.id.startsWith("gu_") ? { guest: true } : {}),
      ...(business ? { business } : {}),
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
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${browser} on ${os}`;
}

export async function createSession(userId: string, device: string): Promise<string> {
  const token = randomToken();
  const now = Date.now();
  const id = randomToken().slice(0, 22);
  await run("INSERT INTO sessions (token_hash, id, user_id, device, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?)", [sha256(token), id, userId, device, now, now]);
  // The person's other devices hear about it (Security notifications), once the sign-in has gone through.
  void import("./sign-in-alert").then((m) => m.alertNewSignIn(userId, id, device));
  return token;
}

interface SessionRow {
  id: string;
  user_id: string;
  created_at: number;
  last_seen: number;
}

export async function sessionFromToken(token: string): Promise<SessionRow | undefined> {
  const row = await one<SessionRow>("SELECT id, user_id, created_at, last_seen FROM sessions WHERE token_hash = ?", [sha256(token)]);
  if (!row) return undefined;
  if (Date.now() - row.created_at > SESSION_DAYS * 86_400_000) {
    await run("DELETE FROM sessions WHERE id = ?", [row.id]);
    return undefined;
  }
  return row;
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
}

export async function listDevices(userId: string): Promise<DeviceRow[]> {
  return all<DeviceRow>("SELECT id, device, created_at, last_seen FROM sessions WHERE user_id = ? ORDER BY last_seen DESC", [userId]);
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
export async function sessionAlive(sessionId: string): Promise<boolean> {
  const row = await one<{ created_at: number }>("SELECT created_at FROM sessions WHERE id = ?", [sessionId]);
  return !!row && Date.now() - row.created_at <= SESSION_DAYS * 86_400_000;
}

// The accounts whose number is one of these (digits only, as they were signed up with). Used to find people among a
// phone's contacts (findByNumbers in app/actions.ts). People either side has blocked are left out. Each one comes back as
// userFor shows it to the viewer, so the number itself never does.
export async function usersByPhones(viewerId: string, phones: string[]): Promise<User[]> {
  if (phones.length === 0) return [];
  const marks = phones.map(() => "?").join(", ");
  const rows = await all<{ id: string }>(
    `SELECT id FROM users
       WHERE id != ? AND phone IN (${marks})
         AND id NOT IN (SELECT blocked_id FROM blocks WHERE user_id = ?)
         AND id NOT IN (SELECT user_id FROM blocks WHERE blocked_id = ?)`,
    [viewerId, ...phones, viewerId, viewerId],
  );
  return usersFor(
    viewerId,
    rows.map((r) => r.id),
  );
}

// LIKE patterns treat % and _ as wildcards; a person's search means them literally.
function likeText(text: string): string {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`);
}

// Partial match on name or username, or the whole phone number. Phone numbers are never listed: a search for one
// finds only the account that has exactly that number, so the directory can't be walked by number.
export async function searchDirectory(viewerId: string, query: string): Promise<User[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const digits = q.replace(/\D/g, "");
  const phone = digits.length >= 6 && digits.length <= 15 ? digits : "";
  const rows = await all<{ id: string }>(
      `SELECT id FROM users
       WHERE id != ? AND id NOT LIKE 'gu\\_%' ESCAPE '\\' AND (lower(name) LIKE ? ESCAPE '\\' OR handle ILIKE ? ESCAPE '\\' OR (? != '' AND phone = ?))
       ORDER BY name LIMIT 30`,
    [viewerId, `%${likeText(q)}%`, `${likeText(q)}%`, phone, phone],
  );
  const users = await Promise.all(rows.map((r) => userFor(viewerId, r.id)));
  return users.filter((u): u is User => !!u);
}

export function cookieOptions(secure: boolean, maxAge: number) {
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}

export { SESSION_DAYS };
