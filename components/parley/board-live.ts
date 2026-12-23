"use client";

// A group's board as this browser has it, opened with its key and kept up to date while something shows it (the board itself,
// the card on the group's info): one copy per group, shared by everything showing it, asked for again every few seconds while
// it's on screen (a 304 when nothing changed). Changes made here show at once and are sent after (lib/server/boards.ts).
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Chat } from "@/lib/types";
import { groupKeyOf } from "@/lib/e2e/group";
import { openWith, sealWith } from "@/lib/e2e/secret";
import {
  boardStateFrom,
  newBoardKey,
  openBoardItem,
  openBoardMeta,
  openBoardState,
  sealBoardItem,
  sealBoardMeta,
  sealBoardState,
  type BoardItem,
  type BoardMeta,
  type BoardState,
} from "@/lib/boards";

export interface BoardEntry {
  id: string;
  by?: string;
  at: number;
  edited: number;
  pinned: number | null;
  item: BoardItem;
  state: BoardState;
  // Who has seen it, for a notice or the board's Start here.
  seen?: string[];
}

export interface BoardOpen {
  id: string;
  key: string;
  open: boolean;
  meta: BoardMeta | null;
  version: number;
  members: number;
  items: BoardEntry[];
  // The thing a new member is pointed to first.
  start: string | null;
}

export type BoardLive =
  | { status: "loading" }
  | { status: "none" }
  | { status: "ready"; board: BoardOpen }
  | { status: "locked" }
  | { status: "error" };

interface Wire {
  id: string;
  keyCipher?: string;
  meta: string | null;
  open?: boolean;
  version: number;
  members: number;
  start?: string;
  items: { id: string; by?: string; body: string; state: string | null; pinned: number | null; at: number; edited: number; seen?: string[] }[];
}

type Out<T> = { ok: true; value: T } | { ok: false; code: string };

async function call<T>(url: string, init: RequestInit): Promise<Out<T>> {
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init.headers }, credentials: "same-origin" });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, code: data.error ?? "network" };
    return { ok: true, value: data };
  } catch {
    return { ok: false, code: "network" };
  }
}

// Everything on a board opened with its key; what doesn't open (sealed with another key, or not a thing) is left out.
export async function openWire(wire: Wire, key: string): Promise<BoardOpen> {
  const items: BoardEntry[] = [];
  for (const w of wire.items) {
    const item = await openBoardItem(key, w.body);
    if (!item) continue;
    const state = item.kind === "list" ? await openBoardState(key, w.state, item.lines?.length ?? 0) : { done: [] };
    items.push({ id: w.id, ...(w.by ? { by: w.by } : {}), at: w.at, edited: w.edited, pinned: w.pinned, item, state, ...(w.seen ? { seen: w.seen } : {}) });
  }
  return { id: wire.id, key, open: !!wire.open, meta: await openBoardMeta(key, wire.meta), version: wire.version, members: wire.members, items, start: wire.start && items.some((e) => e.id === wire.start) ? wire.start : null };
}

// The order a board shows its things in: pinned first (the latest pin at the top), then the newest.
export function boardOrder(items: BoardEntry[]): { pinned: BoardEntry[]; rest: BoardEntry[] } {
  const pinned = items.filter((e) => e.pinned !== null).sort((a, b) => (b.pinned ?? 0) - (a.pinned ?? 0));
  const rest = items.filter((e) => e.pinned === null).sort((a, b) => b.at - a.at);
  return { pinned, rest };
}

// ----- One copy per group -----

interface Slot {
  live: BoardLive;
  tag: string | null;
  listeners: Set<() => void>;
  watchers: number;
  timer: number | null;
  chat: Chat;
  // Changes made here that the server hasn't confirmed yet hold the copy still: a read in between would undo them.
  pending: number;
}

const slots = new Map<string, Slot>();

function slotOf(chat: Chat): Slot {
  let slot = slots.get(chat.id);
  if (!slot) {
    slot = { live: { status: "loading" }, tag: null, listeners: new Set(), watchers: 0, timer: null, chat, pending: 0 };
    slots.set(chat.id, slot);
  }
  slot.chat = chat;
  return slot;
}

function put(slot: Slot, live: BoardLive) {
  slot.live = live;
  slot.listeners.forEach((f) => f());
}

async function keyOf(chat: Chat, keyCipher: string): Promise<string | null> {
  const groupKey = await groupKeyOf(chat).catch(() => null);
  if (!groupKey) return null;
  const key = await openWith<string>(groupKey, keyCipher);
  return typeof key === "string" && /^[A-Za-z0-9_-]{43}$/.test(key) ? key : null;
}

async function read(slot: Slot): Promise<void> {
  if (slot.pending > 0) return;
  const chat = slot.chat;
  try {
    const res = await fetch(`/api/boards/chat/${encodeURIComponent(chat.id)}`, { headers: slot.tag ? { "If-None-Match": slot.tag } : {}, credentials: "same-origin", cache: "no-cache" });
    if (res.status === 304) return;
    if (!res.ok) {
      if (slot.live.status === "loading") put(slot, { status: "error" });
      return;
    }
    const data = (await res.json()) as { board: Wire | null };
    if (slot.pending > 0) return;
    slot.tag = res.headers.get("ETag");
    if (!data.board) return put(slot, { status: "none" });
    const key = slot.live.status === "ready" && slot.live.board.id === data.board.id ? slot.live.board.key : await keyOf(chat, data.board.keyCipher ?? "");
    if (!key) return put(slot, { status: "locked" });
    put(slot, { status: "ready", board: await openWire(data.board, key) });
  } catch {
    if (slot.live.status === "loading") put(slot, { status: "error" });
  }
}

const POLL_MS = 7_000;

function watch(slot: Slot) {
  slot.watchers++;
  if (slot.watchers === 1) {
    void read(slot);
    const tick = () => {
      if (document.visibilityState === "visible") void read(slot);
    };
    slot.timer = window.setInterval(tick, POLL_MS);
  }
  return () => {
    slot.watchers--;
    if (slot.watchers === 0 && slot.timer !== null) {
      window.clearInterval(slot.timer);
      slot.timer = null;
    }
  };
}

// The board of a group, kept up to date while the screen showing it is up.
export function useGroupBoard(chat: Chat | null): BoardLive {
  const slot = chat ? slotOf(chat) : null;
  const live = useSyncExternalStore(
    (f) => {
      if (!slot) return () => {};
      slot.listeners.add(f);
      return () => slot.listeners.delete(f);
    },
    () => slot?.live ?? IDLE,
    () => IDLE,
  );
  const id = chat?.id;
  useEffect(() => {
    if (!slot) return;
    return watch(slot);
    // One watch per group shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return live;
}
const IDLE: BoardLive = { status: "loading" };

export function refreshBoard(chatId: string) {
  const slot = slots.get(chatId);
  if (slot) void read(slot);
}

// A change shown at once (`local`), then sent; on a refusal the board is read again as it is.
async function change<T>(chat: Chat, local: ((b: BoardOpen) => BoardOpen) | null, send: (b: BoardOpen) => Promise<Out<T>>): Promise<Out<T>> {
  const slot = slotOf(chat);
  if (slot.live.status !== "ready") return { ok: false, code: "network" };
  const before = slot.live.board;
  if (local) put(slot, { status: "ready", board: local(before) });
  slot.pending++;
  const out = await send(before);
  slot.pending--;
  if (!out.ok && local) put(slot, { status: "ready", board: before });
  slot.tag = null;
  void read(slot);
  return out;
}

const base = (chatId: string) => `/api/boards/chat/${encodeURIComponent(chatId)}`;

// The group's board made, if it has none yet: a new key, sealed under the group's. Two members making it at once both end up
// with the one the server kept.
export async function ensureBoard(chat: Chat): Promise<Out<BoardOpen>> {
  const slot = slotOf(chat);
  if (slot.live.status === "ready") return { ok: true, value: slot.live.board };
  const groupKey = await groupKeyOf(chat).catch(() => null);
  if (!groupKey) return { ok: false, code: "e2e.badKeys" };
  const keyCipher = await sealWith(groupKey, newBoardKey());
  const res = await call<{ board: Wire }>(base(chat.id), { method: "POST", body: JSON.stringify({ keyCipher }) });
  if (!res.ok) return res;
  const key = await keyOf(chat, res.value.board.keyCipher ?? "");
  if (!key) return { ok: false, code: "e2e.badKeys" };
  const board = await openWire(res.value.board, key);
  slot.tag = null;
  put(slot, { status: "ready", board });
  return { ok: true, value: board };
}

export async function addToBoard(chat: Chat, item: BoardItem, me: string): Promise<Out<{ id: string }>> {
  const made = await ensureBoard(chat);
  if (!made.ok) return made;
  const temp = `new-${Date.now()}`;
  const now = Date.now();
  return change(
    chat,
    (b) => ({ ...b, items: [...b.items, { id: temp, by: me, at: now, edited: now, pinned: null, item, state: { done: [] } }] }),
    async (b) => call<{ id: string }>(`${base(chat.id)}/items`, { method: "POST", body: JSON.stringify({ body: await sealBoardItem(b.key, item) }) }),
  );
}

const mapItem = (id: string, f: (e: BoardEntry) => BoardEntry) => (b: BoardOpen): BoardOpen => ({ ...b, items: b.items.map((e) => (e.id === id ? f(e) : e)) });

export function editOnBoard(chat: Chat, id: string, item: BoardItem) {
  return change(chat, mapItem(id, (e) => ({ ...e, item, edited: Date.now(), state: item.kind === "list" ? boardStateFrom(e.state, item.lines?.length ?? 0) : e.state })), async (b) =>
    call(`${base(chat.id)}/items/${id}`, { method: "PUT", body: JSON.stringify({ body: await sealBoardItem(b.key, item) }) }),
  );
}

export function tickOnBoard(chat: Chat, id: string, state: BoardState) {
  return change(chat, mapItem(id, (e) => ({ ...e, state })), async (b) => call(`${base(chat.id)}/items/${id}`, { method: "PUT", body: JSON.stringify({ state: await sealBoardState(b.key, state) }) }));
}

export function pinOnBoard(chat: Chat, id: string, pinned: boolean) {
  return change(chat, mapItem(id, (e) => ({ ...e, pinned: pinned ? Date.now() : null })), async () => call(`${base(chat.id)}/items/${id}`, { method: "PUT", body: JSON.stringify({ pinned }) }));
}

// The thing a new member is pointed to first, or none.
export function startBoardAt(chat: Chat, id: string | null) {
  return change(chat, (b) => ({ ...b, start: id }), async () => call(base(chat.id), { method: "PUT", body: JSON.stringify({ start: id }) }));
}

// What this person has now seen of the board, said once each.
const told = new Set<string>();
export async function seenOnBoard(chat: Chat, ids: string[]) {
  const fresh = ids.filter((id) => !told.has(id));
  if (!fresh.length) return;
  fresh.forEach((id) => told.add(id));
  const out = await call(base(chat.id), { method: "PATCH", body: JSON.stringify({ seen: fresh }) });
  if (out.ok) refreshBoard(chat.id);
  else fresh.forEach((id) => told.delete(id));
}

export function removeFromBoard(chat: Chat, id: string) {
  return change(chat, (b) => ({ ...b, items: b.items.filter((e) => e.id !== id) }), async () => call(`${base(chat.id)}/items/${id}`, { method: "DELETE", body: "{}" }));
}

// The board's face, whether its link works for anyone, or a new link.
export async function setBoardFace(chat: Chat, change_: { meta?: BoardMeta; open?: boolean; reset?: boolean }): Promise<Out<{ id: string; open: boolean }>> {
  const made = await ensureBoard(chat);
  if (!made.ok) return made;
  return change(
    chat,
    (b) => ({ ...b, ...(change_.meta ? { meta: change_.meta } : {}), ...(change_.open !== undefined ? { open: change_.open } : {}) }),
    async (b) =>
      call<{ id: string; open: boolean }>(base(chat.id), {
        method: "PUT",
        body: JSON.stringify({ ...(change_.meta ? { meta: await sealBoardMeta(b.key, change_.meta) } : {}), ...(change_.open !== undefined ? { open: change_.open } : {}), ...(change_.reset ? { reset: true } : {}) }),
      }),
  );
}

// ----- An open board, read by anyone with its link -----

export type OpenBoardLive = { status: "loading" } | { status: "gone" } | { status: "badKey" } | { status: "error" } | { status: "ready"; board: BoardOpen };

export function useOpenBoard(id: string, key: string | null | undefined, poll = 20_000): OpenBoardLive & { refresh: () => void } {
  const [live, setLive] = useState<OpenBoardLive>({ status: "loading" });
  useEffect(() => {
    if (key === undefined) return;
    if (key === null) return setLive({ status: "badKey" });
    let tag: string | null = null;
    let stopped = false;
    const get = async () => {
      try {
        const res = await fetch(`/api/boards/${id}`, { headers: tag ? { "If-None-Match": tag } : {}, cache: "no-cache" });
        if (stopped || res.status === 304) return;
        if (res.status === 404) return setLive({ status: "gone" });
        if (!res.ok) return setLive((l) => (l.status === "ready" ? l : { status: "error" }));
        const wire = (await res.json()) as Wire;
        tag = res.headers.get("ETag");
        const board = await openWire({ ...wire, open: true }, key);
        if (stopped) return;
        if (!board.meta && board.items.length === 0 && wire.items.length > 0) return setLive({ status: "badKey" });
        setLive({ status: "ready", board });
      } catch {
        if (!stopped) setLive((l) => (l.status === "ready" ? l : { status: "error" }));
      }
    };
    void get();
    const timer = window.setInterval(() => document.visibilityState === "visible" && void get(), poll);
    refreshers.set(id, () => {
      tag = null;
      void get();
    });
    return () => {
      stopped = true;
      window.clearInterval(timer);
      refreshers.delete(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, key]);
  return { ...live, refresh: () => refreshers.get(id)?.() };
}
const refreshers = new Map<string, () => void>();

