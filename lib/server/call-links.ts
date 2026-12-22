import { randomUUID } from "node:crypto";
import { all, one, run } from "./pg";
import { randomToken, sha256 } from "./security";
import type { CallLinkInfo, CallLog, CallMedia } from "../types";

// Call links: a link anyone signed in can open to join one call room, outside any chat. The token in the
// link is a long random string. Only its SHA-256 is stored, so the database can't hand a link out again;
// the person who made it copies it when it is made (their browser keeps a copy for them).
// Opening a working link makes the person a guest of it, which is what lets them into its room. A link
// works for as long as its maker chose (a day by default, a week, or until a date), or until they revoke it. A link made
// for a call at a set time keeps working until a few hours after that time. The live room is in lib/server/calls.ts.

const CALL_LINK_HOURS = 24;
// The shortest a link made to last "until a date" can work, so a date picked a moment ago still leaves time to share it.
const LINK_MIN_MS = 3_600_000;
// How long a link made for a set time keeps working after that time, for a call that runs on.
const AFTER_START_MS = 6 * 3_600_000;
const ID = /^cl_[A-Za-z0-9-]{8,64}$/;
// Twelve letters (72 bits), short enough to read in a message; links made before are 43 and still work.
const TOKEN = /^[A-Za-z0-9_-]{12,128}$/;

export interface CallLinkRow {
  id: string;
  creator_id: string;
  media: CallMedia;
  created_at: number;
  expires_at: number;
  ended_at: number | null;
  // "Require approval to join": someone who opens the link waits until its maker lets them in (lib/server/calls.ts).
  approval: boolean;
  // A link made for a call at a set time: when it starts (null for one to use any time it works).
  starts_at: number | null;
}

export type LinkState = "open" | "expired" | "ended";

export function linkState(row: CallLinkRow, now = Date.now()): LinkState {
  if (row.ended_at) return "ended";
  if (row.expires_at <= now) return "expired";
  return "open";
}

function isLinkId(id: unknown): id is string {
  return typeof id === "string" && ID.test(id);
}

const COLUMNS = "id, creator_id, media, created_at, expires_at, ended_at, approval, starts_at";

export async function linkById(id: string): Promise<CallLinkRow | undefined> {
  if (!isLinkId(id)) return undefined;
  return await one<CallLinkRow>(`SELECT ${COLUMNS} FROM call_links WHERE id = ?`, [id]);
}

export async function linkByToken(token: string): Promise<CallLinkRow | undefined> {
  if (typeof token !== "string" || !TOKEN.test(token)) return undefined;
  return await one<CallLinkRow>(`SELECT ${COLUMNS} FROM call_links WHERE token_hash = ?`, [sha256(token)]);
}

// Makes a link. The token is returned once, to the person who made it, and never stored.
// How long it works: a day; or (for an event's link, `until`) until a few hours after the event ends; or, with `plan.expiresAt`,
// until the moment its maker picked (a week, or a date), at least an hour away. A link with `plan.startsAt` is for a call at
// that time, and works until some hours after it whatever was picked. Nothing goes past two years.
const LINK_MAX_MS = 2 * 365 * 24 * 3_600_000;
export interface LinkPlan {
  expiresAt?: number;
  startsAt?: number;
}
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export function linkExpiry(now: number, until?: number, plan: LinkPlan = {}): number {
  let expires = finite(plan.expiresAt) ? Math.max(now + LINK_MIN_MS, plan.expiresAt) : Math.max(now + CALL_LINK_HOURS * 3_600_000, finite(until) ? until + AFTER_START_MS : 0);
  if (finite(plan.startsAt)) expires = Math.max(expires, plan.startsAt + AFTER_START_MS);
  return Math.round(Math.min(expires, now + LINK_MAX_MS));
}
// A set time for a link's call: from a few minutes ago (a call scheduled for now) up to two years ahead. Null for anything else.
export function checkedStart(now: number, startsAt: unknown): number | null {
  if (!finite(startsAt)) return null;
  return startsAt >= now - 10 * 60_000 && startsAt <= now + LINK_MAX_MS ? Math.round(startsAt) : null;
}
export async function insertLink(creatorId: string, media: CallMedia, approval = false, until?: number, plan: LinkPlan = {}): Promise<{ row: CallLinkRow; token: string }> {
  const token = randomToken().slice(0, 12);
  const now = Date.now();
  const startsAt = checkedStart(now, plan.startsAt);
  const expiresAt = linkExpiry(now, until, { expiresAt: plan.expiresAt, startsAt: startsAt ?? undefined });
  const row: CallLinkRow = { id: `cl_${randomUUID()}`, creator_id: creatorId, media, created_at: now, expires_at: expiresAt, ended_at: null, approval, starts_at: startsAt };
  await run("INSERT INTO call_links (id, token_hash, creator_id, media, created_at, expires_at, approval, starts_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
    row.id,
    sha256(token),
    creatorId,
    media,
    row.created_at,
    row.expires_at,
    approval,
    startsAt,
  ]);
  return { row, token };
}

export async function setApproval(id: string, on: boolean): Promise<void> {
  await run("UPDATE call_links SET approval = ? WHERE id = ?", [on, id]);
}

export async function endLink(id: string, at = Date.now()): Promise<void> {
  await run("UPDATE call_links SET ended_at = ? WHERE id = ? AND ended_at IS NULL", [at, id]);
}

// Whether this person has opened the link (or made it). Says nothing about whether it still works.
export async function hasAccess(row: CallLinkRow, userId: string): Promise<boolean> {
  if (row.creator_id === userId) return true;
  return !!(await one("SELECT 1 FROM call_link_guests WHERE link_id = ? AND user_id = ?", [row.id, userId]));
}

// Returns true when this person wasn't a guest before.
export async function addGuest(row: CallLinkRow, userId: string): Promise<boolean> {
  if (row.creator_id === userId) return false;
  const res = await run("INSERT INTO call_link_guests (link_id, user_id, joined_at) VALUES (?, ?, ?) ON CONFLICT (link_id, user_id) DO NOTHING", [row.id, userId, Date.now()]);
  return Number(res.changes) > 0;
}

// Everyone the link concerns: who made it, and everyone who has opened it.
export async function audience(row: CallLinkRow): Promise<string[]> {
  const guests = await all<{ user_id: string }>("SELECT user_id FROM call_link_guests WHERE link_id = ?", [row.id]);
  return [row.creator_id, ...guests.map((g) => g.user_id).filter((id) => id !== row.creator_id)];
}

function linkInfo(row: CallLinkRow): CallLinkInfo {
  return {
    id: row.id,
    creatorId: row.creator_id,
    expiresAt: row.expires_at,
    ...(row.ended_at ? { endedAt: row.ended_at } : {}),
    ...(row.approval ? { approval: true } : {}),
    ...(row.starts_at ? { startsAt: row.starts_at } : {}),
  };
}

// One call log entry per link per person, with a stable id, so later calls through the link update it.
export function logEntry(row: CallLinkRow, userId: string, patch: { at?: number; duration?: number } = {}): CallLog {
  return {
    id: `link-${row.id}`,
    userId: row.creator_id,
    media: row.media,
    direction: row.creator_id === userId ? "out" : "in",
    result: "answered",
    at: patch.at ?? row.created_at,
    duration: patch.duration ?? 0,
    link: linkInfo(row),
  };
}
