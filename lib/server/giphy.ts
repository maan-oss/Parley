import { STICKER_TOPICS, type GifCategory, type GifFileType, type GifItem, type GifPage } from "@/lib/gifs";

// GIF search through GIPHY, done by Parley's server on the person's behalf (Google's Tenor API closed on 1 July 2026, so
// GIPHY is the one there is). With PARLEY_GIPHY_KEY set, the browser asks /api/gifs for trending GIFs, GIPHY's
// categories or a search, and loads every GIF it shows from /api/gifs/<id>/<file>, which this module fetches. So:
// - GIPHY never sees the person's IP address, browser or cookies: every request to it comes from this server, with
//   nothing but the key and the words searched for.
// - A search isn't tied to the account: no account id goes to GIPHY (not even GIPHY's anonymous random_id), and nothing
//   here writes the words down. Searches are passed on and forgotten; only trending GIFs and the categories, which are
//   the same for everyone, are kept for a few minutes.
// - The files are kept in memory for a few minutes (FILE_TTL), so a grid many people open comes from GIPHY once.
// A GIF sent in a chat doesn't come from here at all: the sender's browser seals it and uploads it like a video
// (components/parley/composer.tsx, sendGif), so the people it's sent to never fetch from GIPHY or from this proxy.
//
// GIPHY_API_KEY, the older name, still works. PARLEY_GIPHY_URL points the API and the files at another address (the
// end-to-end tests' stand-in, e2e/mock-services.mjs): its /v1/gifs/... for the API and its /media/<id>/<file> for files.

const PAGE = 24;
// GIPHY answers offsets up to 4999.
const MAX_OFFSET = 4_999;
// The largest file sent into a chat, and the largest this proxy passes on at all.
const SEND_MAX_BYTES = 4 * 1024 * 1024;
const FILE_MAX_BYTES = 8 * 1024 * 1024;
const FILE_TTL = 10 * 60_000;
const FILES_MAX_BYTES = 48 * 1024 * 1024;
const LIST_TTL = 5 * 60_000;
const CATEGORIES_TTL = 60 * 60_000;
const TIMEOUT_MS = 6_000;

const ID = /^[A-Za-z0-9]{4,64}$/;
const FILE = /^[A-Za-z0-9_-]{1,48}\.(gif|mp4|webp)$/;
const LANG = /^[a-z]{2}(-[A-Za-z]{2,4})?$/;

function key(): string {
  return process.env.PARLEY_GIPHY_KEY || process.env.GIPHY_API_KEY || "";
}

export function giphyOn(): boolean {
  return !!key();
}

function base(fallback: string): string {
  return (process.env.PARLEY_GIPHY_URL || fallback).replace(/\/+$/, "");
}

export function validGifFile(id: string, file: string): boolean {
  return ID.test(id) && FILE.test(file);
}

// ----- What GIPHY answers -----

interface Rendition {
  url?: string;
  width?: string;
  height?: string;
  size?: string;
  mp4?: string;
  mp4_size?: string;
  webp?: string;
  webp_size?: string;
}

interface GiphyGif {
  id?: string;
  title?: string;
  images?: Record<string, Rendition | undefined>;
}

interface GiphyList {
  data?: GiphyGif[];
  pagination?: { total_count?: number; count?: number; offset?: number };
}

// A GIPHY file address as Parley's own: /api/gifs/<id>/<file>. Null for one that isn't under the GIF's own id (GIPHY's
// addresses are .../media/[v1.<token>/]<id>/<file>), so nothing but GIPHY's files of that GIF can be asked for.
function proxied(id: string, url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const file = parts.at(-1) ?? "";
    if (parts.at(-2) !== id || !FILE.test(file)) return null;
    return `/api/gifs/${id}/${file}`;
  } catch {
    return null;
  }
}

const num = (s: string | undefined) => {
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

// The file a chat gets: the original as a muted MP4 when it's small enough, then GIPHY's smaller MP4s, then WebP, then
// the GIF itself.
function sendFile(id: string, images: Record<string, Rendition | undefined>): GifItem["send"] | null {
  const o = images.original;
  const small = images.downsized_small;
  const fw = images.fixed_width;
  const options: [string | undefined, string | undefined, GifFileType][] = [
    [o?.mp4, o?.mp4_size, "video/mp4"],
    [small?.mp4, small?.mp4_size, "video/mp4"],
    [fw?.mp4, fw?.mp4_size, "video/mp4"],
    [o?.webp, o?.webp_size, "image/webp"],
    [fw?.webp, fw?.webp_size, "image/webp"],
    [o?.url, o?.size, "image/gif"],
  ];
  for (const [url, size, type] of options) {
    const src = proxied(id, url);
    const bytes = num(size);
    if (src && bytes <= SEND_MAX_BYTES) return { src, type, bytes };
  }
  return null;
}

// A sticker's file keeps its clear ground, so it is only ever a WebP (an MP4 has none), and a small one: it is drawn 150 across.
const STICKER_MAX_BYTES = 700 * 1024;
function stickerFile(id: string, images: Record<string, Rendition | undefined>): GifItem["send"] | null {
  for (const r of [images.original, images.fixed_height, images.fixed_width]) {
    const src = proxied(id, r?.webp);
    const bytes = num(r?.webp_size);
    if (src && bytes <= STICKER_MAX_BYTES) return { src, type: "image/webp", bytes };
  }
  return null;
}

const SHARP_MAX_BYTES = 2 * 1024 * 1024;
function itemOf(g: GiphyGif, sticker = false): GifItem | null {
  const id = g.id ?? "";
  const images = g.images;
  if (!ID.test(id) || !images) return null;
  const fw = images.fixed_width;
  const preview = proxied(id, fw?.webp) ?? proxied(id, fw?.url) ?? proxied(id, images.preview_gif?.url);
  // The preview is 200 across, soft on a phone's screen: a fuller one follows it into a tile, where it isn't a heavy file.
  const o = images.original;
  const full = !sticker && num(o?.webp_size) > 0 && num(o?.webp_size) <= SHARP_MAX_BYTES ? proxied(id, o?.webp) : null;
  const still = proxied(id, images.fixed_width_still?.url) ?? proxied(id, images.original_still?.url) ?? preview;
  const send = sticker ? stickerFile(id, images) : sendFile(id, images);
  if (!preview || !still || !send) return null;
  const w = num(images.original?.width) || num(fw?.width) || 200;
  const h = num(images.original?.height) || num(fw?.height) || 150;
  return { id, title: (g.title ?? "").slice(0, 120), w, h, preview, still, send, ...(full && full !== preview ? { sharp: full } : {}) };
}

// ----- Asking GIPHY -----

async function ask(path: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(`${base("https://api.giphy.com")}${path}`);
  url.searchParams.set("api_key", key());
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  // Nothing of the person goes along: no cookie, no referrer, no id, only the server's own request.
  const res = await fetch(url, { cache: "no-store", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`GIPHY ${res.status}`);
  return res.json();
}

function pageOf(json: unknown, offset: number, sticker = false): GifPage {
  const list = json as GiphyList;
  const gifs = (list.data ?? []).map((g) => itemOf(g, sticker)).filter((g): g is GifItem => !!g);
  const count = list.pagination?.count ?? list.data?.length ?? 0;
  const total = list.pagination?.total_count ?? 0;
  const next = offset + count;
  return { gifs, next: count > 0 && next < total && next <= MAX_OFFSET ? next : null };
}

// Lists that are the same for everyone, kept for a while.
const lists = new Map<string, { at: number; value: unknown }>();
async function kept<T>(name: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = lists.get(name);
  if (hit && Date.now() - hit.at < ttl) return hit.value as T;
  const value = await load();
  lists.set(name, { at: Date.now(), value });
  if (lists.size > 64) lists.delete(lists.keys().next().value!);
  return value;
}

const offsetOf = (n: unknown) => Math.min(MAX_OFFSET, Math.max(0, Math.floor(Number(n) || 0)));

export function trendingGifs(offset: unknown): Promise<GifPage> {
  const at = offsetOf(offset);
  return kept(`trending:${at}`, LIST_TTL, async () => pageOf(await ask("/v1/gifs/trending", { limit: String(PAGE), offset: String(at), rating: "pg-13" }), at));
}

// A search, passed on and not kept: neither the words nor the answer stay here.
export async function searchGiphy(q: unknown, offset: unknown, lang: unknown): Promise<GifPage> {
  const words = typeof q === "string" ? q.trim().slice(0, 60) : "";
  if (!words) return trendingGifs(offset);
  const at = offsetOf(offset);
  const params: Record<string, string> = { q: words, limit: String(PAGE), offset: String(at), rating: "pg-13" };
  if (typeof lang === "string" && LANG.test(lang)) params.lang = lang;
  return pageOf(await ask("/v1/gifs/search", params), at);
}

// GIPHY's stickers: trending ones, one of the panel's own topics (the same for everyone, so kept a while), or a search (not kept).
export async function giphyStickers(q: unknown, offset: unknown, lang: unknown): Promise<GifPage> {
  const words = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const at = offsetOf(offset);
  const params: Record<string, string> = { limit: String(PAGE), offset: String(at), rating: "g" };
  if (!words) return kept(`stickers:${at}`, LIST_TTL, async () => pageOf(await ask("/v1/stickers/trending", params), at, true));
  const search = async () => pageOf(await ask("/v1/stickers/search", params), at, true);
  params.q = words;
  if (STICKER_TOPICS.some(([, w]) => w === words)) return kept(`stickers:${words}:${at}`, LIST_TTL, search);
  if (typeof lang === "string" && LANG.test(lang)) params.lang = lang;
  return search();
}

export function giphyCategories(): Promise<GifCategory[]> {
  return kept("categories", CATEGORIES_TTL, async () => {
    const json = (await ask("/v1/gifs/categories", {})) as { data?: { name?: string; gif?: GiphyGif }[] };
    return (json.data ?? [])
      .filter((c) => typeof c.name === "string" && c.name.trim())
      .slice(0, 30)
      .map((c) => ({ name: c.name!.trim().slice(0, 40), gif: c.gif ? itemOf(c.gif) : null }));
  });
}

// ----- The files -----

const TYPES = ["image/gif", "image/webp", "video/mp4"];
const files = new Map<string, { at: number; body: Uint8Array; type: string }>();
let filesBytes = 0;
const fetching = new Map<string, Promise<{ body: Uint8Array; type: string } | null>>();

function keep(name: string, body: Uint8Array, type: string) {
  const old = files.get(name);
  if (old) filesBytes -= old.body.byteLength;
  files.set(name, { at: Date.now(), body, type });
  filesBytes += body.byteLength;
  // The oldest go first (a Map keeps the order things were put in).
  for (const [k, f] of files) {
    if (filesBytes <= FILES_MAX_BYTES) break;
    files.delete(k);
    filesBytes -= f.body.byteLength;
  }
}

async function load(id: string, file: string): Promise<{ body: Uint8Array; type: string } | null> {
  const res = await fetch(`${base("https://media.giphy.com")}/media/${id}/${file}`, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS * 2) });
  if (!res.ok) return null;
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!TYPES.includes(type)) return null;
  if (Number(res.headers.get("content-length") ?? 0) > FILE_MAX_BYTES) return null;
  const body = new Uint8Array(await res.arrayBuffer());
  if (body.byteLength === 0 || body.byteLength > FILE_MAX_BYTES) return null;
  return { body, type };
}

// One of a GIF's files, from memory or from GIPHY. Several people asking for the same file at once share one fetch.
export async function giphyFile(id: string, file: string): Promise<{ body: Uint8Array; type: string } | null> {
  if (!giphyOn() || !validGifFile(id, file)) return null;
  const name = `${id}/${file}`;
  const hit = files.get(name);
  if (hit && Date.now() - hit.at < FILE_TTL) return hit;
  if (hit) {
    files.delete(name);
    filesBytes -= hit.body.byteLength;
  }
  let job = fetching.get(name);
  if (!job) {
    job = load(id, file)
      .catch(() => null)
      .then((got) => {
        if (got) keep(name, got.body, got.type);
        return got;
      })
      .finally(() => fetching.delete(name));
    fetching.set(name, job);
  }
  return job;
}
