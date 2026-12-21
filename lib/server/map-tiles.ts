// The live map's pieces (components/parley/people-map.tsx), fetched by Parley's own server from OpenFreeMap and kept: the
// style (light or dark), the vector tiles, the fonts its labels are drawn in, and its icons. A phone or browser only ever asks
// Parley, so no map company learns who is looking at which street, and OpenFreeMap is asked once for each piece however many
// people look at it. OpenFreeMap is free, needs no key and allows commercial use (https://openfreemap.org); its data is
// OpenStreetMap's. PARLEY_MAP_URL points at another OpenFreeMap-compatible server (a self-hosted one, or a test stand-in).

const UPSTREAM = (process.env.PARLEY_MAP_URL || "https://tiles.openfreemap.org").replace(/\/+$/, "");
const TIMEOUT_MS = 8_000;
// Up to this many pieces kept in memory, the oldest let go first: a vector tile is tens of kilobytes.
const MAX_KEPT = 2_500;
const MAX_BYTES = 160 * 1024 * 1024;
const STYLE_FOR = { light: "positron", dark: "dark" } as const;
export type MapTheme = keyof typeof STYLE_FOR;
export const MAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';

interface Piece {
  body: Uint8Array;
  type: string;
  at: number;
}
const kept = new Map<string, Piece>();
// The folder the style's icons are in upstream (it moves when OpenFreeMap changes its icons), read from the style.
let spriteDir = "ofm_f384";
let keptBytes = 0;
const going = new Map<string, Promise<Piece | null>>();

function keep(key: string, piece: Piece) {
  const old = kept.get(key);
  if (old) keptBytes -= old.body.byteLength;
  kept.delete(key);
  kept.set(key, piece);
  keptBytes += piece.body.byteLength;
  while ((kept.size > MAX_KEPT || keptBytes > MAX_BYTES) && kept.size > 0) {
    const first = kept.keys().next().value as string;
    keptBytes -= kept.get(first)?.body.byteLength ?? 0;
    kept.delete(first);
  }
}

// One piece from upstream, kept for `ttl`. Several asking at once share one fetch.
async function piece(key: string, url: string, ttl: number): Promise<Piece | null> {
  const hit = kept.get(key);
  if (hit && Date.now() - hit.at < ttl) {
    kept.delete(key);
    kept.set(key, hit);
    return hit;
  }
  const running = going.get(key);
  if (running) return running;
  const work = (async () => {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Parley/1.0 (+https://parleymessenger.com)" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
      if (res.status === 204 || res.status === 404) {
        // An empty tile (open sea, nothing there): kept as nothing, so it isn't asked for again.
        const empty = { body: new Uint8Array(0), type: "application/x-protobuf", at: Date.now() };
        keep(key, empty);
        return empty;
      }
      if (!res.ok) return hit ?? null;
      const body = new Uint8Array(await res.arrayBuffer());
      const got = { body, type: res.headers.get("content-type") ?? "application/octet-stream", at: Date.now() };
      keep(key, got);
      return got;
    } catch {
      return hit ?? null;
    } finally {
      going.delete(key);
    }
  })();
  going.set(key, work);
  return work;
}

// Where the planet's tiles are today: OpenFreeMap names each weekly build, and its TileJSON says which is current.
async function tileTemplate(): Promise<string | null> {
  const got = await piece("tilejson", `${UPSTREAM}/planet`, 3_600_000);
  if (!got) return null;
  try {
    const json = JSON.parse(new TextDecoder().decode(got.body)) as { tiles?: string[] };
    const tpl = json.tiles?.[0];
    return typeof tpl === "string" && tpl.startsWith("http") ? tpl : null;
  } catch {
    return null;
  }
}

// The style for a theme, with every address in it turned to Parley's own (`{origin}` is put in by the page), the shaded
// relief it doesn't draw left out, and the credit the data asks for.
export async function mapStyle(theme: MapTheme): Promise<string | null> {
  const got = await piece(`style:${theme}`, `${UPSTREAM}/styles/${STYLE_FOR[theme]}`, 86_400_000);
  if (!got) return null;
  try {
    const style = JSON.parse(new TextDecoder().decode(got.body)) as {
      sources: Record<string, Record<string, unknown>>;
      layers: { source?: string }[];
      glyphs?: string;
      sprite?: string;
    };
    style.sources = {
      openmaptiles: { type: "vector", tiles: ["{origin}/api/map/t/{z}/{x}/{y}"], minzoom: 0, maxzoom: 14, attribution: MAP_ATTRIBUTION },
    };
    style.layers = style.layers.filter((l) => !l.source || l.source === "openmaptiles");
    const dir = /\/sprites\/([A-Za-z0-9_-]+)\/ofm$/.exec(style.sprite ?? "")?.[1];
    if (dir) spriteDir = dir;
    style.glyphs = "{origin}/api/map/fonts/{fontstack}/{range}";
    style.sprite = "{origin}/api/map/sprites/ofm";
    return JSON.stringify(style);
  } catch {
    return null;
  }
}

const WEEK = 7 * 86_400_000;

export async function mapTile(z: number, x: number, y: number): Promise<Piece | null> {
  if (!Number.isInteger(z) || z < 0 || z > 14) return null;
  const n = 2 ** z;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= n || y >= n) return null;
  const tpl = await tileTemplate();
  if (!tpl) return null;
  const url = tpl.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
  return piece(`t:${z}/${x}/${y}`, url, WEEK);
}

// A label font's range of characters: `Noto Sans Regular` and the like, in ranges of 256.
export async function mapFont(stack: string, range: string): Promise<Piece | null> {
  if (!/^[A-Za-z0-9 ,]{1,80}$/.test(stack) || !/^\d{1,5}-\d{1,5}$/.test(range)) return null;
  return piece(`f:${stack}/${range}`, `${UPSTREAM}/fonts/${encodeURIComponent(stack)}/${range}.pbf`, 30 * 86_400_000);
}

// The style's icons: ofm.json and ofm.png, and their @2x versions.
export async function mapSprite(file: string): Promise<Piece | null> {
  if (!/^ofm(@2x)?\.(json|png)$/.test(file)) return null;
  return piece(`s:${spriteDir}/${file}`, `${UPSTREAM}/sprites/${spriteDir}/${file}`, 30 * 86_400_000);
}
