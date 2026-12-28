import type { Message } from "./types";

// GIFs, the parts the browser and the server share: what Parley's GIF search answers with (lib/server/giphy.ts,
// /api/gifs), and the limits of the GIFs and animated stickers made on the device.
//
// Every address in a GifItem is Parley's own (/api/gifs/<id>/<file>): the browser never asks GIPHY for anything.

export interface GifItem {
  // GIPHY's id for the GIF.
  id: string;
  // GIPHY's title, for the tile's label. Often empty.
  title: string;
  // The GIF's shape (its original size).
  w: number;
  h: number;
  // An animated tile about 200 pixels wide, and its first frame (for reduced motion and power saving).
  preview: string;
  still: string;
  // The GIF at its own size, for a tile already showing the preview; not there when that is a heavy file.
  sharp?: string;
  // The file that goes into a chat: a muted MP4 where GIPHY has one (a fraction of the GIF's size), else WebP or GIF.
  send: { src: string; type: GifFileType; bytes: number };
}

export type GifFileType = "video/mp4" | "image/webp" | "image/gif";

export interface GifPage {
  gifs: GifItem[];
  // The offset of the next page, or null at the end.
  next: number | null;
}

export interface GifCategory {
  // GIPHY's name for the category, which is also what it searches for.
  name: string;
  gif: GifItem | null;
}

// What the browser asks /api/gifs for, as its JSON body. A search goes in the body rather than the address, so no
// address log on the way (a proxy's, the server's) ever has the words.
export type GifQuery = { list: "trending"; offset?: number } | { list: "search"; q: string; offset?: number; lang?: string } | { list: "categories" } | { list: "stickers"; q?: string; offset?: number; lang?: string };

// The sticker tabs beside Trending, by the emoji section whose name and icon each wears, and what each asks GIPHY for.
export const STICKER_TOPICS: [string, string][] = [["smileys", "happy"], ["hearts", "love"], ["gestures", "hello"], ["nature", "cute animals"], ["food", "food"], ["activities", "party"]];

// The longest clip "Make a GIF" and the video send screen's GIF switch take, as in WhatsApp.
export const GIF_MAX_SECONDS = 6;
// The longest animated sticker, and its frames per second.
export const ANIMATED_STICKER_SECONDS = 3;
export const ANIMATED_STICKER_FPS = 12;

// A GIF in a chat: a muted clip that loops (kind video), or a WebP or GIF picture (kind image), marked in its sealed
// payload. The server only sees a video or a photo.
export function isGif(m: Pick<Message, "kind" | "meta">): boolean {
  return (m.kind === "video" || m.kind === "image") && m.meta.gif === true;
}

// A sticker message that carries a whole pack: its stickers' files in meta.items, its name sealed in meta.stickerPack.
export function isStickerPack(m: Pick<Message, "kind" | "meta">): boolean {
  return m.kind === "sticker" && !!m.meta.stickerPack && Array.isArray(m.meta.items) && m.meta.items.length > 0;
}

// The most stickers one pack message carries, as in WhatsApp.
export const MAX_PACK_STICKERS = 30;
