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
