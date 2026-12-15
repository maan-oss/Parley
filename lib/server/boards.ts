import { randomBytes } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { takeAttempt, takeTurn } from "./security";
import { chatRow, isSealedGroup, mayDoInGroup, memberRole, nameOfUser, postGroupLine } from "./engine";
import { BOARD_ADDS_PER_DAY, BOARD_BODY_MAX, BOARD_ID_RE, BOARD_ITEMS_MAX, BOARD_ITEM_ID_RE, BOARD_META_MAX, BOARD_PINNED_MAX, BOARD_STATE_MAX } from "../board-rules";

// Group boards: the notes, lists, links and dates an encrypted group keeps at its top (components/parley/board-view.tsx). Each
// thing on a board is sealed in a browser with the board's key, K_B, which the server never holds: the members keep it sealed
// under the group's key (boards.key_cipher), and a board link carries it after the "#". So what is kept here is who added each
// thing, when, whether it's pinned, and text this server can't read.
//
// Everyone in the group reads the board and adds to it. Someone changes or takes off only what they added, unless they are an
// admin; the group's "Edit group info" rule says who pins things and dresses the board (its cover, its line). Only admins open
// the board to anyone with its link (and close it again, or make a new link): a board open that way is read, never written,
// by people outside (app/board/[id]).

export interface BoardItemWire {
  id: string;
  // Who added it (as the group names its members); left out of an open board's copy for people outside.
  by?: string;
  body: string;
  // The ticks on a list, sealed too; anyone in the group can tick.
  state: string | null;
  pinned: number | null;
  at: number;
  edited: number;
}

export interface BoardWire {
  id: string;
  keyCipher: string;
  meta: string | null;
  open: boolean;
  version: number;
  members: number;
  items: BoardItemWire[];
}

// An open board as someone outside the group reads it: no key cipher, no names.
export interface OpenBoardWire {
  id: string;
  meta: string | null;
  version: number;
  members: number;
  items: BoardItemWire[];
}

type Code = "gone" | "forbidden" | "badRequest" | "full" | "notMember" | "groupsOnly";
export type BoardResult<T> = { ok: true; value: T } | { ok: false; status: number; code: Code };
const fail = <T>(status: number, code: Code): BoardResult<T> => ({ ok: false, status, code });

const CHAT_ID_RE = /^[A-Za-z0-9_:-]{1,96}$/;

function sealedOk(text: unknown, max: number): text is string {
  return typeof text === "string" && text.length > 0 && text.length <= max && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(text);
}

interface BoardRow {
  chat_id: string;
  id: string;
  key_cipher: string;
  meta: string | null;
  open: boolean;
  version: number;
}

interface ItemRow {
  id: string;
  author_id: string;
  body: string;
  state: string | null;
  pinned_at: number | null;
  created_at: number;
  updated_at: number;
}

// Someone in an encrypted group, and their place in it. A board is for encrypted groups only: its key is kept sealed under the
// group's.
async function inGroup(chatId: string, userId: string): Promise<BoardResult<{ admin: boolean }>> {
  if (!CHAT_ID_RE.test(chatId)) return fail(404, "gone");
  const row = await chatRow(chatId);
  if (!row || row.kind !== "group") return fail(404, "groupsOnly");
  if (!isSealedGroup(row)) return fail(409, "groupsOnly");
  const role = await memberRole(chatId, userId);
  if (role === null) return fail(403, "notMember");
  return { ok: true, value: { admin: role === "admin" } };
}

const boardOf = (chatId: string) => one<BoardRow>("SELECT chat_id, id, key_cipher, meta, open, version FROM boards WHERE chat_id = ?", [chatId]);

async function membersIn(chatId: string): Promise<number> {
  const n = await one<{ n: number }>("SELECT COUNT(*) AS n FROM chat_members WHERE chat_id = ?", [chatId]);
  return Number(n?.n ?? 0);
}

async function itemsOf(chatId: string, withAuthors: boolean): Promise<BoardItemWire[]> {
  const rows = await all<ItemRow>("SELECT id, author_id, body, state, pinned_at, created_at, updated_at FROM board_items WHERE chat_id = ? ORDER BY created_at, id", [chatId]);
  return rows.map((r) => ({
    id: r.id,
    ...(withAuthors ? { by: r.author_id } : {}),
    body: r.body,
    state: r.state,
    pinned: r.pinned_at === null ? null : Number(r.pinned_at),
    at: Number(r.created_at),
    edited: Number(r.updated_at),
  }));
}

async function bump(chatId: string): Promise<number> {
  const out = await one<{ version: number }>("UPDATE boards SET version = version + 1, updated_at = ? WHERE chat_id = ? RETURNING version", [Date.now(), chatId]);
  return Number(out?.version ?? 0);
}

// The board's version alone, for a member's page asking whether anything changed (an ETag of it answers 304). Null when the
// group has no board yet, or this person isn't in it.
export async function boardVersion(chatId: string, viewer: string): Promise<number | null | "none"> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return null;
  const row = await boardOf(chatId);
  return row ? Number(row.version) : "none";
}

// The board as a member reads it, or null when the group hasn't one yet.
export async function readBoard(chatId: string, viewer: string): Promise<BoardResult<BoardWire | null>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  const row = await boardOf(chatId);
  if (!row) return { ok: true, value: null };
  return {
    ok: true,
    value: {
      id: row.id,
      keyCipher: row.key_cipher,
      meta: row.meta,
      open: row.open,
      version: Number(row.version),
      members: await membersIn(chatId),
      items: await itemsOf(chatId, true),
    },
  };
}

// The group's board, made by the first member who adds to it: its key, sealed under the group's by their browser. Two made at
// once keep the first; the other browser is given that one's key to use.
export async function makeBoard(chatId: string, viewer: string, keyCipher: unknown): Promise<BoardResult<BoardWire>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  if (!sealedOk(keyCipher, 512)) return fail(400, "badRequest");
  const now = Date.now();
  await run("INSERT INTO boards (chat_id, id, key_cipher, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (chat_id) DO NOTHING", [
    chatId,
    randomBytes(16).toString("base64url"),
    keyCipher,
    viewer,
    now,
    now,
  ]);
  const read = await readBoard(chatId, viewer);
  if (!read.ok) return read;
  return read.value ? { ok: true, value: read.value } : fail(404, "gone");
}

// Something added to the board. The group is told who added it (not what), at most once a half hour for each person, so a few
// things added together make one line.
export async function addBoardItem(chatId: string, viewer: string, body: unknown): Promise<BoardResult<{ id: string; version: number }>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  if (!sealedOk(body, BOARD_BODY_MAX)) return fail(400, "badRequest");
  if (!(await takeAttempt(`board:add:${viewer}`, BOARD_ADDS_PER_DAY, 86_400_000))) return fail(429, "full");
  const id = randomBytes(12).toString("base64url");
  const now = Date.now();
  const out = await tx(async (): Promise<BoardResult<{ id: string; version: number }>> => {
    const board = await one<{ chat_id: string }>("SELECT chat_id FROM boards WHERE chat_id = ? FOR UPDATE", [chatId]);
    if (!board) return fail(404, "gone");
    const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM board_items WHERE chat_id = ?", [chatId]);
    if (Number(count?.n ?? 0) >= BOARD_ITEMS_MAX) return fail(409, "full");
    await run("INSERT INTO board_items (chat_id, id, author_id, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)", [chatId, id, viewer, body, now, now]);
    return { ok: true, value: { id, version: await bump(chatId) } };
  });
  if (out.ok && takeTurn(`board:line:${chatId}:${viewer}`, 1, 30 * 60_000)) {
    const who = await nameOfUser(viewer);
    void postGroupLine(chatId, viewer, (you) => (you ? { key: "boardAddedYou" } : { key: "boardAdded", vars: { who } })).catch((err) => console.error("board line failed", err));
  }
  return out;
}

export interface ItemChange {
  body?: unknown;
  state?: unknown;
  pinned?: unknown;
}

// A change to one thing: its words (whoever added it, or an admin), its ticks (anyone in the group), or pinning it to the top
// (whoever the group lets edit its info).
export async function changeBoardItem(chatId: string, itemId: string, viewer: string, change: ItemChange): Promise<BoardResult<{ version: number }>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  if (!BOARD_ITEM_ID_RE.test(itemId)) return fail(404, "gone");
  const item = await one<{ author_id: string; pinned_at: number | null }>("SELECT author_id, pinned_at FROM board_items WHERE chat_id = ? AND id = ?", [chatId, itemId]);
  if (!item) return fail(404, "gone");
  const now = Date.now();
  if (change.body !== undefined) {
    if (item.author_id !== viewer && !member.value.admin) return fail(403, "forbidden");
    if (!sealedOk(change.body, BOARD_BODY_MAX)) return fail(400, "badRequest");
  }
  if (change.state !== undefined && change.state !== null && !sealedOk(change.state, BOARD_STATE_MAX)) return fail(400, "badRequest");
  if (change.pinned !== undefined) {
    if (typeof change.pinned !== "boolean") return fail(400, "badRequest");
    if (!(await mayDoInGroup(chatId, viewer, "editInfo"))) return fail(403, "forbidden");
    if (change.pinned && item.pinned_at === null) {
      const pinned = await one<{ n: number }>("SELECT COUNT(*) AS n FROM board_items WHERE chat_id = ? AND pinned_at IS NOT NULL", [chatId]);
      if (Number(pinned?.n ?? 0) >= BOARD_PINNED_MAX) return fail(409, "full");
    }
  }
  if (change.body !== undefined) await run("UPDATE board_items SET body = ?, updated_at = ? WHERE chat_id = ? AND id = ?", [change.body, now, chatId, itemId]);
  if (change.state !== undefined) await run("UPDATE board_items SET state = ? WHERE chat_id = ? AND id = ?", [change.state, chatId, itemId]);
  if (change.pinned !== undefined) await run("UPDATE board_items SET pinned_at = ? WHERE chat_id = ? AND id = ?", [change.pinned ? (item.pinned_at ?? now) : null, chatId, itemId]);
  return { ok: true, value: { version: await bump(chatId) } };
}

export async function removeBoardItem(chatId: string, itemId: string, viewer: string): Promise<BoardResult<{ version: number }>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  if (!BOARD_ITEM_ID_RE.test(itemId)) return fail(404, "gone");
  const item = await one<{ author_id: string }>("SELECT author_id FROM board_items WHERE chat_id = ? AND id = ?", [chatId, itemId]);
  if (!item) return fail(404, "gone");
  if (item.author_id !== viewer && !member.value.admin) return fail(403, "forbidden");
  await run("DELETE FROM board_items WHERE chat_id = ? AND id = ?", [chatId, itemId]);
  return { ok: true, value: { version: await bump(chatId) } };
}

export interface BoardChange {
  meta?: unknown;
  open?: unknown;
  reset?: unknown;
}

// The board itself: its face (the group's name and line as the link shows them, its cover, the way in), whether anyone with
// the link can see it, and a new link (the old one stops working).
export async function setBoard(chatId: string, viewer: string, change: BoardChange): Promise<BoardResult<{ id: string; open: boolean; version: number }>> {
  const member = await inGroup(chatId, viewer);
  if (!member.ok) return member;
  const row = await boardOf(chatId);
  if (!row) return fail(404, "gone");
  if (change.meta !== undefined) {
    if (!(await mayDoInGroup(chatId, viewer, "editInfo"))) return fail(403, "forbidden");
    if (!sealedOk(change.meta, BOARD_META_MAX)) return fail(400, "badRequest");
  }
  if ((change.open !== undefined || change.reset !== undefined) && !member.value.admin) return fail(403, "forbidden");
  if (change.open !== undefined && typeof change.open !== "boolean") return fail(400, "badRequest");
  const now = Date.now();
  if (change.meta !== undefined) await run("UPDATE boards SET meta = ? WHERE chat_id = ?", [change.meta, chatId]);
  if (change.open !== undefined) await run("UPDATE boards SET open = ? WHERE chat_id = ?", [change.open, chatId]);
  let id = row.id;
  if (change.reset === true) {
    id = randomBytes(16).toString("base64url");
    await run("UPDATE boards SET id = ?, updated_at = ? WHERE chat_id = ?", [id, now, chatId]);
  }
  const version = await bump(chatId);
  const after = await boardOf(chatId);
  return { ok: true, value: { id, open: !!after?.open, version } };
}

// An open board, as anyone with its link reads it (app/board/[id]). Null when there's no such board or it isn't open.
export async function readOpenBoard(id: string): Promise<OpenBoardWire | null> {
  if (!BOARD_ID_RE.test(id)) return null;
  const row = await one<BoardRow>("SELECT chat_id, id, key_cipher, meta, open, version FROM boards WHERE id = ?", [id]);
  if (!row || !row.open) return null;
  return { id: row.id, meta: row.meta, version: Number(row.version), members: await membersIn(row.chat_id), items: await itemsOf(row.chat_id, false) };
}

export async function openBoardVersion(id: string): Promise<number | null> {
  if (!BOARD_ID_RE.test(id)) return null;
  const row = await one<{ version: number; open: boolean }>("SELECT version, open FROM boards WHERE id = ?", [id]);
  return row && row.open ? Number(row.version) : null;
}
