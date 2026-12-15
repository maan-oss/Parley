// Group boards: the notes, lists, links and dates a group keeps at its top, where they don't scroll away (components/parley/
// board-view.tsx; lib/server/boards.ts keeps them). Each thing is sealed here, in the browser, with the board's own key, which
// the members hold sealed under the group's key, and which a board link carries after the "#" when the group's admins open
// the board to anyone with the link. A browser never sends that part of an address to a server.

import {
  BOARD_ABOUT_CHARS,
  BOARD_COVERS,
  BOARD_LINE_CHARS,
  BOARD_LIST_MAX,
  BOARD_PLACE_CHARS,
  BOARD_TEXT_CHARS,
  BOARD_TITLE_CHARS,
  BOARD_TONES,
  BOARD_URL_CHARS,
} from "./board-rules";
import { openWith, sealWith } from "./e2e/secret";

export * from "./board-rules";

export type BoardKind = "note" | "list" | "link" | "date";
export const BOARD_KINDS: BoardKind[] = ["note", "list", "link", "date"];

// One thing on a board, as whoever added it wrote it.
export interface BoardItem {
  v: 1;
  kind: BoardKind;
  title?: string;
  // A note's words; a link's or a date's line about it.
  text?: string;
  // A link.
  url?: string;
  // A date: when it starts (and ends), all day or at a time, and where.
  when?: number;
  end?: number;
  allDay?: boolean;
  place?: string;
  // A list's lines.
  lines?: string[];
  // Its colour, for a note or a list (BOARD_TONES).
  tone: number;
}

// The ticks on a list: its lines (by their place) someone has ticked. Anyone in the group ticks.
export interface BoardState {
  done: number[];
}

// The board's face, as its link shows it to people outside the group: the group's name and its line about itself (the group's
// own are sealed under the group's key, which they don't have), the cover, and the way in when its admins let people join.
export interface BoardMeta {
  v: 1;
  name: string;
  about?: string;
  cover: number;
  // The group's colour, for its initials when its photo can't be shown.
  hue?: number;
  join?: string;
}

const text = (value: unknown, max: number): string | undefined => {
  if (typeof value !== "string") return undefined;
  const out = value.replace(/\r\n?/g, "\n").trim().slice(0, max);
  return out || undefined;
};

const line = (value: unknown, max: number): string | undefined => text(value, max)?.replace(/\s+/g, " ");

const toneOf = (value: unknown): number => (Number.isInteger(value) && (value as number) >= 0 && (value as number) < BOARD_TONES ? (value as number) : 0);

// A link as it goes on a board: http or https only, with "https://" put in front of a bare address ("example.com/rules").
export function cleanUrl(value: unknown): string | undefined {
  const raw = line(value, BOARD_URL_CHARS);
  if (!raw) return undefined;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

// A thing as opened, kept to its shape: anything that isn't is left out, and a thing with nothing to show is no thing.
export function boardItemFrom(value: unknown): BoardItem | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const kind = (BOARD_KINDS as unknown[]).includes(v.kind) ? (v.kind as BoardKind) : null;
  if (!kind) return null;
  const title = line(v.title, BOARD_TITLE_CHARS);
  const body = text(v.text, BOARD_TEXT_CHARS);
  const tone = toneOf(v.tone);
  if (kind === "note") return title || body ? { v: 1, kind, ...(title ? { title } : {}), ...(body ? { text: body } : {}), tone } : null;
  if (kind === "list") {
    const lines = Array.isArray(v.lines) ? v.lines.map((l) => line(l, BOARD_LINE_CHARS)).filter((l): l is string => !!l).slice(0, BOARD_LIST_MAX) : [];
    return lines.length ? { v: 1, kind, ...(title ? { title } : {}), lines, tone } : null;
  }
  if (kind === "link") {
    const url = cleanUrl(v.url);
    return url ? { v: 1, kind, url, ...(title ? { title } : {}), ...(body ? { text: body } : {}), tone } : null;
  }
  const when = typeof v.when === "number" && Number.isFinite(v.when) ? v.when : null;
  if (!title || when === null) return null;
  const end = typeof v.end === "number" && Number.isFinite(v.end) && v.end > when ? v.end : undefined;
  const place = line(v.place, BOARD_PLACE_CHARS);
  return { v: 1, kind, title, when, ...(end ? { end } : {}), ...(v.allDay === true ? { allDay: true } : {}), ...(place ? { place } : {}), ...(body ? { text: body } : {}), tone };
}

export function boardStateFrom(value: unknown, lines: number): BoardState {
  const done = value && typeof value === "object" && Array.isArray((value as { done?: unknown }).done) ? (value as { done: unknown[] }).done : [];
  return { done: [...new Set(done.filter((n): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < lines))].sort((a, b) => a - b) };
}

export function boardMetaFrom(value: unknown): BoardMeta | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const name = line(v.name, 80);
  if (!name) return null;
  const about = text(v.about, BOARD_ABOUT_CHARS);
  const cover = Number.isInteger(v.cover) && (v.cover as number) >= 0 && (v.cover as number) < BOARD_COVERS ? (v.cover as number) : 0;
  const join = typeof v.join === "string" && /^https?:\/\/[^\s]+\/join\/[A-Za-z0-9_-]+(#[A-Za-z0-9_-]+)?$/.test(v.join) ? v.join : undefined;
  const hue = Number.isInteger(v.hue) && (v.hue as number) >= 0 && (v.hue as number) < 360 ? (v.hue as number) : undefined;
  return { v: 1, name, ...(about ? { about } : {}), cover, ...(hue !== undefined ? { hue } : {}), ...(join ? { join } : {}) };
}

// A new board key: 32 random bytes, in base64url (43 characters), as the link carries it.
export function newBoardKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const sealBoardItem = (key: string, item: BoardItem) => sealWith(key, item);
export const sealBoardState = (key: string, state: BoardState) => sealWith(key, state);
export const sealBoardMeta = (key: string, meta: BoardMeta) => sealWith(key, meta);
export async function openBoardItem(key: string, sealed: string): Promise<BoardItem | null> {
  return boardItemFrom(await openWith(key, sealed));
}
export async function openBoardState(key: string, sealed: string | null, lines: number): Promise<BoardState> {
  return sealed ? boardStateFrom(await openWith(key, sealed), lines) : { done: [] };
}
export async function openBoardMeta(key: string, sealed: string | null): Promise<BoardMeta | null> {
  return sealed ? boardMetaFrom(await openWith(key, sealed)) : null;
}

// A board's link: its address and its key after "#k=".
export function boardLink(origin: string, id: string, key: string): string {
  return `${origin}/board/${id}#k=${key}`;
}

export function boardKeyFromHash(hash: string): string | null {
  const m = /^#?k=([A-Za-z0-9_-]{43})$/.exec(hash);
  return m ? m[1] : null;
}

// The cover a board wears until someone picks one: one of the six, the same for a group every time.
export function defaultCover(chatId: string): number {
  let h = 0;
  for (const ch of chatId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % BOARD_COVERS;
}

// The text a thing copies as.
export function boardItemText(item: BoardItem): string {
  if (item.kind === "list") return [item.title, ...(item.lines ?? []).map((l) => `- ${l}`)].filter(Boolean).join("\n");
  if (item.kind === "link") return [item.title, item.url, item.text].filter(Boolean).join("\n");
  return [item.title, item.text, item.place].filter(Boolean).join("\n");
}
