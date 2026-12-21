// Places for Meet people. A typed address or a spot on the map is turned into a neighbourhood label and a point
// rounded to about 1 km (lib/meet.ts). The typed text is never stored, and lookups are cached and rate limited.
//
// A typed place is looked up as it is typed with Photon (OpenStreetMap's search-as-you-type service: "Syd" finds Sydney,
// which Nominatim's whole-word search doesn't), towns and suburbs only. Nominatim answers when Photon can't, and turns a
// spot into a neighbourhood. PARLEY_GEOCODER_URL points both at another service that speaks Nominatim's API (/search and
// /reverse), Photon then left out; PARLEY_PHOTON_URL points the typed lookups at another Photon.
import { roundCoord } from "../meet";

export interface Place {
  label: string;
  lat: number;
  lng: number;
}

const BASE = () => (process.env.PARLEY_GEOCODER_URL ?? "https://nominatim.openstreetmap.org").replace(/\/$/, "");
const PHOTON = () => (process.env.PARLEY_GEOCODER_URL ? null : (process.env.PARLEY_PHOTON_URL ?? "https://photon.komoot.io").replace(/\/$/, ""));
const TIMEOUT_MS = 6000;
const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE = 500;

type Cached = { at: number; value: Place[] };
const cache = new Map<string, Cached>();

// A small allowance per person, so one account can't use the lookup service as a free proxy.
const hits = new Map<string, number[]>();
export function lookupAllowed(userId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(userId) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 40) {
    hits.set(userId, recent);
    return false;
  }
  recent.push(now);
  hits.set(userId, recent);
  return true;
}

// The name a person would recognise: the suburb or neighbourhood first, then the city.
function labelFrom(address: Record<string, string> | undefined, fallback: string): string {
  const a = address ?? {};
  const local = a.suburb ?? a.neighbourhood ?? a.quarter ?? a.city_district ?? a.town ?? a.village ?? a.hamlet ?? a.locality;
  const city = a.city ?? a.municipality ?? a.town ?? a.county ?? a.state;
  const parts = [local, city].filter((p, i, all) => !!p && all.indexOf(p) === i);
  if (parts.length > 0) return parts.join(", ").slice(0, 80);
  return fallback.split(",").slice(0, 2).join(",").trim().slice(0, 80);
}

async function call(path: string, params: Record<string, string>, lang: string): Promise<unknown> {
  const url = new URL(`${BASE()}${path}`);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { "User-Agent": "Parley/1.0", "Accept-Language": lang },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`geocoder ${res.status}`);
  return res.json();
}

// An answer with nothing in it is kept only a minute: a service having a bad moment must not leave a town unfindable all day.
const EMPTY_TTL_MS = 60_000;
function remember(key: string, value: Place[]) {
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: Date.now(), value });
}
function cached(key: string): Place[] | null {
  const hit = cache.get(key);
  if (!hit) return null;
  return Date.now() - hit.at < (hit.value.length ? TTL_MS : EMPTY_TTL_MS) ? hit.value : null;
}

// Two results with the same label and point are the same place.
function distinct<T extends Place>(places: T[]): T[] {
  return places.filter((p, i) => places.findIndex((o) => o.label === p.label && o.lat === p.lat && o.lng === p.lng) === i);
}

type PhotonFeature = { geometry?: { coordinates?: [number, number] }; properties?: Record<string, string | undefined> };

// Towns, suburbs and villages matching what has been typed so far, from Photon. Each named with what tells it apart from
// another of the same name: its city for a suburb, else its state, else its county or country ("Sydney, New South Wales").
async function photonPlaces(base: string, q: string, lang: string): Promise<Place[]> {
  const url = new URL(`${base}/api/`);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "7");
  url.searchParams.append("osm_tag", "place");
  const short = lang.slice(0, 2).toLowerCase();
  if (["en", "de", "fr"].includes(short)) url.searchParams.set("lang", short);
  const res = await fetch(url, { headers: { "User-Agent": "Parley/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  if (!res.ok) throw new Error(`photon ${res.status}`);
  const body = (await res.json()) as { features?: PhotonFeature[] };
  const out: Place[] = [];
  for (const f of body.features ?? []) {
    const p = f.properties ?? {};
    const [lng, lat] = f.geometry?.coordinates ?? [NaN, NaN];
    const name = p.name?.trim();
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const near = [p.city, p.state, p.county, p.country].find((x) => !!x && x !== name);
    out.push({ label: (near ? `${name}, ${near}` : name).slice(0, 80), lat: roundCoord(lat), lng: roundCoord(lng) });
  }
  return distinct(out).slice(0, 5);
}

// Places matching what someone typed (up to five), in the reader's language: Photon's as-you-type matches, or Nominatim's
// when Photon can't answer or finds nothing.
export async function searchPlaces(query: string, lang: string): Promise<Place[]> {
  const q = query.trim().slice(0, 120);
  const key = `s|${lang}|${q.toLowerCase()}`;
  const hit = cached(key);
  if (hit) return hit;
  const photon = PHOTON();
  if (photon) {
    try {
      const found = await photonPlaces(photon, q, lang);
      if (found.length) {
        remember(key, found);
        return found;
      }
    } catch {
      // Nominatim below.
    }
  }
  const rows = (await call("/search", { q, limit: "5" }, lang)) as { lat: string; lon: string; display_name: string; address?: Record<string, string> }[];
  const places = rows
    .map((r) => ({ label: labelFrom(r.address, r.display_name), lat: roundCoord(Number(r.lat)), lng: roundCoord(Number(r.lon)) }))
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  const unique = distinct(places);
  remember(key, unique);
  return unique;
}

// The neighbourhood label for a spot, from a point the browser found (already rounded by the caller).
export async function placeAt(lat: number, lng: number, lang: string): Promise<Place | null> {
  const point = { lat: roundCoord(lat), lng: roundCoord(lng) };
  const key = `r|${lang}|${point.lat},${point.lng}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value[0] ?? null;
  const row = (await call("/reverse", { lat: String(point.lat), lon: String(point.lng), zoom: "14" }, lang)) as {
    display_name?: string;
    address?: Record<string, string>;
    error?: string;
  };
  if (!row || row.error || !row.display_name) return null;
  const place = { label: labelFrom(row.address, row.display_name), ...point };
  remember(key, [place]);
  return place;
}

// Places for a live share's destination ("Until I arrive", components/parley/location-sheet.tsx): up to five, with their
// points to about a metre, since the share stops within 150 m of the one picked. The browser seals the point it picks in the
// share, so it is never kept here: only the typed text goes to the lookup service, as for Meet people, and the answers are
// cached by that text like the rest. `near` (rounded by the browser to 0.1 degrees, about 10 km) puts nearby places first.
export async function searchDestinations(query: string, lang: string, near: { lat: number; lng: number } | null): Promise<(Place & { detail: string })[]> {
  const q = query.trim().slice(0, 120);
  const box = near ? [near.lng - 0.5, near.lat + 0.5, near.lng + 0.5, near.lat - 0.5].map((n) => n.toFixed(1)).join(",") : "";
  const key = `d|${lang}|${box}|${q.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as (Place & { detail: string })[];
  const rows = (await call("/search", { q, limit: "5", ...(box ? { viewbox: box, bounded: "0" } : {}) }, lang)) as {
    lat: string;
    lon: string;
    name?: string;
    display_name: string;
    address?: Record<string, string>;
  }[];
  const exact = (n: number) => Math.round(n * 100_000) / 100_000;
  const places = rows
    .map((r) => {
      const parts = r.display_name.split(",").map((p) => p.trim()).filter(Boolean);
      const label = (r.name?.trim() || parts[0] || labelFrom(r.address, r.display_name)).slice(0, 80);
      return { label, detail: parts.filter((p) => p !== label).slice(0, 3).join(", ").slice(0, 120), lat: exact(Number(r.lat)), lng: exact(Number(r.lon)) };
    })
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180);
  const unique = places.filter((p, i) => places.findIndex((o) => o.label === p.label && o.lat === p.lat && o.lng === p.lng) === i);
  remember(key, unique);
  return unique;
}

// ----- Where a plan is (components/parley/plan-place.tsx) -----

// A place for a plan: its name, the rest of its address, its point, and what kind of place it is, so the plan can show a
// small picture for it (a stadium, a bar, a house). Only the typed text goes to the lookup service; the place picked is
// sealed in the plan by the app and never comes back here.
export interface Venue {
  name: string;
  detail: string;
  kind: string;
  lat: number;
  lng: number;
}

// OpenStreetMap's main tag for a place (key and value), and the level of an address Photon found (house, street, city),
// to one of lib/plans.ts PLACE_KINDS.
export function venueKind(key: string | undefined, value: string | undefined, level?: string): string {
  const k = key ?? "";
  const v = value ?? "";
  const is = (...all: string[]) => all.includes(v);
  if ((k === "leisure" && is("stadium", "pitch", "track", "sports_centre", "ice_rink", "golf_course")) || (k === "building" && is("stadium", "grandstand"))) return "stadium";
  if (k === "amenity" && is("bar", "pub", "nightclub", "biergarten")) return "drinks";
  if (k === "amenity" && is("restaurant", "cafe", "fast_food", "food_court", "ice_cream")) return "food";
  if ((k === "leisure" && is("amusement_arcade", "bowling_alley", "escape_game", "miniature_golf", "trampoline_park", "water_park", "adult_gaming_centre", "indoor_play")) || (k === "tourism" && is("theme_park")) || (k === "amenity" && is("casino"))) return "play";
  if (k === "amenity" && is("cinema", "theatre", "arts_centre", "events_venue", "conference_centre", "community_centre", "music_venue")) return "show";
  if ((k === "leisure" && is("park", "garden", "nature_reserve", "playground", "dog_park")) || (k === "tourism" && is("picnic_site", "camp_site", "caravan_site")) || (k === "natural" && is("wood", "peak", "tree")) || (k === "landuse" && is("forest", "recreation_ground", "village_green"))) return "park";
  if ((k === "natural" && is("beach", "water", "bay", "coastline")) || (k === "leisure" && is("beach_resort", "swimming_pool", "marina")) || k === "waterway") return "water";
  if (k === "tourism" && is("hotel", "hostel", "motel", "guest_house", "apartment", "chalet", "resort")) return "hotel";
  if (k === "shop" || (k === "amenity" && is("marketplace"))) return "shop";
  if (k === "amenity" && is("school", "university", "college", "library", "kindergarten")) return "school";
  if (k === "amenity" && is("place_of_worship")) return "worship";
  if (k === "aeroway") return "plane";
  if (k === "railway" || (k === "amenity" && is("bus_station", "ferry_terminal")) || (k === "public_transport" && is("station"))) return "train";
  if ((k === "tourism" && is("museum", "attraction", "gallery", "viewpoint", "zoo", "aquarium", "artwork")) || k === "historic") return "sight";
  if (k === "leisure" && is("fitness_centre", "sports_hall", "dance")) return "gym";
  if (k === "place" && is("city", "town", "village", "suburb", "neighbourhood", "quarter", "borough", "hamlet", "county", "state", "country", "island", "locality")) return "city";
  if (k === "boundary" || level === "city" || level === "district" || level === "county" || level === "state" || level === "country" || level === "locality") return "city";
  if (k === "highway" || k === "building" || (k === "place" && is("house")) || level === "house" || level === "street") return "house";
  return "pin";
}

const venueCache = new Map<string, { at: number; value: Venue[] }>();
const exactPoint = (n: number) => Math.round(n * 100_000) / 100_000;

async function photonVenues(base: string, q: string, lang: string): Promise<Venue[]> {
  const url = new URL(`${base}/api/`);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "8");
  const short = lang.slice(0, 2).toLowerCase();
  if (["en", "de", "fr"].includes(short)) url.searchParams.set("lang", short);
  const res = await fetch(url, { headers: { "User-Agent": "Parley/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  if (!res.ok) throw new Error(`photon ${res.status}`);
  const body = (await res.json()) as { features?: PhotonFeature[] };
  const out: Venue[] = [];
  for (const f of body.features ?? []) {
    const p = f.properties ?? {};
    const [lng, lat] = f.geometry?.coordinates ?? [NaN, NaN];
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const street = [p.housenumber, p.street].filter(Boolean).join(" ");
    const name = (p.name?.trim() || street).slice(0, 120);
    if (!name) continue;
    const rest = [street, p.district ?? p.locality, p.city, p.state, p.country].filter((x, i, all): x is string => !!x && x !== name && all.indexOf(x) === i);
    out.push({ name, detail: rest.slice(0, 3).join(", ").slice(0, 140), kind: venueKind(p.osm_key, p.osm_value, p.type), lat: exactPoint(lat), lng: exactPoint(lng) });
  }
  return out;
}

// Places matching what someone typed for a plan (up to six): Photon's as-you-type matches, or Nominatim's when Photon can't
// answer or finds nothing. Kept by the typed text for a day (an empty answer for a minute).
export async function searchVenues(query: string, lang: string): Promise<Venue[]> {
  const q = query.trim().slice(0, 120);
  const key = `${lang}|${q.toLowerCase()}`;
  const hit = venueCache.get(key);
  if (hit && Date.now() - hit.at < (hit.value.length ? TTL_MS : EMPTY_TTL_MS)) return hit.value;
  let found: Venue[] = [];
  const photon = PHOTON();
  if (photon) {
    try {
      found = await photonVenues(photon, q, lang);
    } catch {
      // Nominatim below.
    }
  }
  if (!found.length) {
    const rows = (await call("/search", { q, limit: "6" }, lang)) as { lat: string; lon: string; name?: string; display_name: string; category?: string; class?: string; type?: string; addresstype?: string }[];
    found = rows
      .map((r) => {
        const parts = r.display_name.split(",").map((p) => p.trim()).filter(Boolean);
        const name = (r.name?.trim() || parts[0] || "").slice(0, 120);
        const level = r.addresstype === "road" ? "street" : r.addresstype === "building" ? "house" : r.addresstype;
        return { name, detail: parts.filter((p) => p !== name).slice(0, 3).join(", ").slice(0, 140), kind: venueKind(r.category ?? r.class, r.type, level), lat: exactPoint(Number(r.lat)), lng: exactPoint(Number(r.lon)) };
      })
      .filter((p) => !!p.name && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180);
  }
  const unique = found.filter((p, i) => found.findIndex((o) => o.name === p.name && o.detail === p.detail) === i).slice(0, 6);
  if (venueCache.size >= MAX_CACHE) venueCache.delete(venueCache.keys().next().value as string);
  venueCache.set(key, { at: Date.now(), value: unique });
  return unique;
}

// A small map of where a plan is (components/parley/plan-map.ts draws it, once, in its maker's app; the picture is then
// sealed with the plan like its other photos, so a guest's phone asks nobody for a map). Six map tiles around the point,
// three across and two down, from OpenStreetMap's tile server, or the one PARLEY_TILE_URL names ("https://…/{z}/{x}/{y}.png").
// Kept here for a week, as the tile server asks of anything that uses it.
export interface MapTiles {
  zoom: number;
  // Tile numbers of the top-left one, how many across and down (in reading order in `tiles`), and the point's place in them
  // laid together (in pixels, each tile 256 square).
  x: number;
  y: number;
  cols: number;
  rows: number;
  px: number;
  py: number;
  // PNGs in reading order, base64. A tile that couldn't be had is an empty string.
  tiles: string[];
}

const TILES = () => process.env.PARLEY_TILE_URL ?? (process.env.PARLEY_GEOCODER_URL ? `${BASE()}/tile/{z}/{x}/{y}.png` : "https://tile.openstreetmap.org/{z}/{x}/{y}.png");
const TILE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const TILE_CACHE_MAX = 2000;
const tileCache = new Map<string, { at: number; png: string }>();

async function tile(z: number, x: number, y: number): Promise<string> {
  const n = 2 ** z;
  if (y < 0 || y >= n) return "";
  const key = `${z}/${((x % n) + n) % n}/${y}`;
  const hit = tileCache.get(key);
  if (hit && Date.now() - hit.at < TILE_TTL_MS) return hit.png;
  try {
    const [zz, xx, yy] = key.split("/");
    const res = await fetch(TILES().replace("{z}", zz).replace("{x}", xx).replace("{y}", yy), {
      headers: { "User-Agent": "Parley/1.0 (parleymessenger.com)" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return "";
    const bytes = Buffer.from(await res.arrayBuffer());
    // A PNG, and no bigger than a map tile is.
    if (bytes.byteLength < 67 || bytes.byteLength > 400_000 || bytes.readUInt32BE(0) !== 0x89504e47) return "";
    const png = bytes.toString("base64");
    if (tileCache.size >= TILE_CACHE_MAX) tileCache.delete(tileCache.keys().next().value as string);
    tileCache.set(key, { at: Date.now(), png });
    return png;
  } catch {
    return "";
  }
}

// The tiles round a point for a map `w` by `h` pixels with the point at its middle (drawn sharp on a phone's screen at half
// that size: the zoom is one more than the map shows).
export async function mapTiles(lat: number, lng: number, zoom: number, w = 960, h = 480): Promise<MapTiles | null> {
  const z = Math.max(3, Math.min(18, Math.round(zoom)));
  const n = 2 ** z;
  const xf = ((lng + 180) / 360) * n;
  const rad = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  const yf = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  const x = Math.floor(xf - w / 2 / 256);
  const y = Math.floor(yf - h / 2 / 256);
  const cols = Math.floor(xf + w / 2 / 256) - x + 1;
  const rows = Math.floor(yf + h / 2 / 256) - y + 1;
  const wanted: Promise<string>[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) wanted.push(tile(z, x + col, y + row));
  const tiles = await Promise.all(wanted);
  if (tiles.filter(Boolean).length < Math.ceil(tiles.length * 0.6)) return null;
  return { zoom: z, x, y, cols, rows, px: Math.round((xf - x) * 256), py: Math.round((yf - y) * 256), tiles };
}

// ----- A place named in a message (components/parley/place-card.tsx) -----

// What a place named in a chat is: its name, kind, street and suburb, its point, and its opening hours as OpenStreetMap
// writes them ("Mo-Fr 07:00-18:00; Sa 08:00-14:00"), when it has them. Found with Photon near the point the browser gives
// (rounded by it to about a kilometre), then its hours from Nominatim's details of that same map object. Only the name
// someone tapped goes to the lookup services, and only when they tap it.
export interface PlaceCard {
  name: string;
  kind: string;
  detail: string;
  lat: number;
  lng: number;
  hours: string | null;
}
const cardCache = new Map<string, { at: number; value: PlaceCard | null }>();
export async function placeCard(query: string, near: { lat: number; lng: number } | null): Promise<PlaceCard | null> {
  const q = query.trim().slice(0, 80);
  const key = `${near ? `${near.lat.toFixed(2)},${near.lng.toFixed(2)}` : "-"}|${q.toLowerCase()}`;
  const hit = cardCache.get(key);
  if (hit && Date.now() - hit.at < (hit.value ? TTL_MS : EMPTY_TTL_MS)) return hit.value;
  // A geocoder of our own (PARLEY_GEOCODER_URL, and the end-to-end tests' stand-in) is Nominatim alone: its search carries the hours.
  if (!PHOTON()) {
    const url = new URL(`${BASE()}/search`);
    url.searchParams.set("q", q);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("extratags", "1");
    const res = await fetch(url, { headers: { "User-Agent": "Parley/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    const row = res.ok ? ((await res.json()) as { lat: string; lon: string; name?: string; display_name?: string; category?: string; type?: string; addresstype?: string; extratags?: Record<string, string> }[])[0] : undefined;
    const lat = Number(row?.lat);
    const lng = Number(row?.lon);
    let card: PlaceCard | null = null;
    if (row && Number.isFinite(lat) && Number.isFinite(lng)) {
      const parts = (row.display_name ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      const name = row.name || parts[0] || q;
      const hours = row.extratags?.opening_hours;
      card = { name: name.slice(0, 120), kind: venueKind(row.category, row.type, row.addresstype), detail: parts.filter((x) => x !== name).slice(0, 2).join(", ").slice(0, 120), lat: exactPoint(lat), lng: exactPoint(lng), hours: typeof hours === "string" ? hours.slice(0, 300) : null };
    }
    if (cardCache.size >= MAX_CACHE) cardCache.delete(cardCache.keys().next().value as string);
    cardCache.set(key, { at: Date.now(), value: card });
    return card;
  }
  const base = PHOTON() ?? "https://photon.komoot.io";
  const url = new URL(`${base}/api/`);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "1");
  if (near) {
    url.searchParams.set("lat", String(near.lat));
    url.searchParams.set("lon", String(near.lng));
    url.searchParams.set("location_bias_scale", "0.6");
  }
  let card: PlaceCard | null = null;
  const res = await fetch(url, { headers: { "User-Agent": "Parley/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  if (res.ok) {
    const f = ((await res.json()) as { features?: PhotonFeature[] }).features?.[0];
    const p = f?.properties ?? {};
    const [lng, lat] = f?.geometry?.coordinates ?? [NaN, NaN];
    if (f && Number.isFinite(lat) && Number.isFinite(lng) && p.name) {
      const street = [p.housenumber, p.street].filter(Boolean).join(" ");
      card = { name: p.name.slice(0, 120), kind: venueKind(p.osm_key, p.osm_value, p.type), detail: [street, p.district ?? p.locality ?? p.city].filter(Boolean).join(", ").slice(0, 120), lat: exactPoint(lat), lng: exactPoint(lng), hours: null };
      const type = (p.osm_type ?? "").slice(0, 1).toUpperCase();
      if (/^[NWR]$/.test(type) && /^\d+$/.test(p.osm_id ?? "")) {
        try {
          const look = new URL(`${BASE()}/lookup`);
          look.searchParams.set("osm_ids", `${type}${p.osm_id}`);
          look.searchParams.set("extratags", "1");
          look.searchParams.set("format", "json");
          const r = await fetch(look, { headers: { "User-Agent": "Parley/1.0" }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
          const rows = r.ok ? ((await r.json()) as { extratags?: Record<string, string> }[]) : [];
          const hours = rows[0]?.extratags?.opening_hours;
          if (typeof hours === "string") card.hours = hours.slice(0, 300);
        } catch {
          // The card shows without hours.
        }
      }
    }
  }
  if (cardCache.size >= MAX_CACHE) cardCache.delete(cardCache.keys().next().value as string);
  cardCache.set(key, { at: Date.now(), value: card });
  return card;
}
