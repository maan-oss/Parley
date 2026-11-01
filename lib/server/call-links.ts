import { randomUUID } from "node:crypto";
import { all, one, run } from "./pg";
import { randomToken, sha256 } from "./security";
import type { CallLinkInfo, CallLog, CallMedia } from "../types";

// Call links: a link anyone signed in can open to join one call room, outside any chat. The token in the
// link is a long random string. Only its SHA-256 is stored, so the database can't hand a link out again;
// the person who made it copies it when it is made (their browser keeps a copy for them).
// Opening a working link makes the person a guest of it, which is what lets them into its room. A link
// works for 24 hours, or until the person who made it revokes it. The live room is in lib/server/calls.ts.

const CALL_LINK_HOURS = 24;
const ID = /^cl_[A-Za-z0-9-]{8,64}$/;
const TOKEN = /^[A-Za-z0-9_-]{32,128}$/;

export interface CallLinkRow {
  id: string;
  creator_id: string;
  media: CallMedia;
  created_at: number;
  expires_at: number;
  ended_at: number | null;
  // "Require approval to join": someone who opens the link waits until its maker lets them in (lib/server/calls.ts).
  approval: boolean;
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

export async function linkById(id: string): Promise<CallLinkRow | undefined> {
  if (!isLinkId(id)) return undefined;
  return await one<CallLinkRow>("SELECT id, creator_id, media, created_at, expires_at, ended_at, approval FROM call_links WHERE id = ?", [id]);
}

export async function linkByToken(token: string): Promise<CallLinkRow | undefined> {
  if (typeof token !== "string" || !TOKEN.test(token)) return undefined;
  return await one<CallLinkRow>("SELECT id, creator_id, media, created_at, expires_at, ended_at, approval FROM call_links WHERE token_hash = ?", [sha256(token)]);
}

// Makes a link. The token is returned once, to the person who made it, and never stored.
// A link lasts a day, or (for an event's link, `until`) until a few hours after the event ends, up to two years ahead.
const LINK_MAX_MS = 2 * 365 * 24 * 3_600_000;
export async function insertLink(creatorId: string, media: CallMedia, approval = false, until?: number): Promise<{ row: CallLinkRow; token: string }> {
  const token = randomToken();
  const now = Date.now();
  const row: CallLinkRow = { id: `cl_${randomUUID()}`, creator_id: creatorId, media, created_at: now, expires_at: Math.max(now + CALL_LINK_HOURS * 3_600_000, typeof until === "number" && Number.isFinite(until) ? Math.min(until + 6 * 3_600_000, now + LINK_MAX_MS) : 0), ended_at: null, approval };
  await run("INSERT INTO call_links (id, token_hash, creator_id, media, created_at, expires_at, approval) VALUES (?, ?, ?, ?, ?, ?, ?)", [row.id, sha256(token), creatorId, media, row.created_at, row.expires_at, approval]);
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
  return { id: row.id, creatorId: row.creator_id, expiresAt: row.expires_at, ...(row.ended_at ? { endedAt: row.ended_at } : {}), ...(row.approval ? { approval: true } : {}) };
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
