// Google Maps for the location feature, in the browser only. Everything here is off when no key is set
// (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY): then `mapsEnabled` is false, nothing loads, and the drawn map and the
// server's place names are used instead (components/parley/messages.tsx, pickers.tsx).
//
// The script is loaded once, through the official loader, with places and marker. The key is only ever put in
// the script's URL; it is never logged or shown.

export interface LatLng {
  lat: number;
  lng: number;
}

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
// A map ID is what Google's advanced markers and vector maps need. Its demo ID works until a real one is set.
export const mapsEnabled = KEY.length > 0;
export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID?.trim() || "DEMO_MAP_ID";

// The part of the Maps JavaScript API this app uses, typed by hand so no extra types package is needed.
export interface GMap {
  setCenter(p: LatLng): void;
  getCenter(): { lat(): number; lng(): number } | null | undefined;
  addListener(event: string, handler: () => void): unknown;
  panTo(p: LatLng): void;
  setZoom(zoom: number): void;
  getZoom(): number | undefined;
  fitBounds(bounds: { north: number; south: number; east: number; west: number }, padding?: number): void;
}
export interface GMarker {
  position: LatLng | null;
  map: GMap | null;
  content?: HTMLElement | null;
  zIndex?: number | null;
}

// A box around some points, for fitBounds: a little wider than the points themselves, so two close together aren't
// zoomed in on to street level.
export function boundsOf(points: LatLng[], minDegrees = 0.004): { north: number; south: number; east: number; west: number } {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const mid = (a: number[]) => (Math.min(...a) + Math.max(...a)) / 2;
  const half = (a: number[]) => Math.max(minDegrees, Math.max(...a) - Math.min(...a)) / 2;
  return { north: mid(lats) + half(lats), south: mid(lats) - half(lats), east: mid(lngs) + half(lngs), west: mid(lngs) - half(lngs) };
}
interface GeocodeResult {
  formatted_address: string;
  types: string[];
  address_components: { long_name: string; types: string[] }[];
}
interface PlacePrediction {
  placeId: string;
  text: { text: string };
  mainText?: { text: string } | null;
  secondaryText?: { text: string } | null;
}
export interface MapsApi {
  Map: new (el: HTMLElement, options: Record<string, unknown>) => GMap;
  AdvancedMarkerElement: new (options: Record<string, unknown>) => GMarker;
  Geocoder: new () => { geocode(req: { location: LatLng; language?: string }): Promise<{ results: GeocodeResult[] }> };
  AutocompleteSessionToken: new () => unknown;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(req: Record<string, unknown>): Promise<{ suggestions: { placePrediction?: PlacePrediction | null }[] }>;
  };
  Place: new (options: { id: string }) => { location?: { lat(): number; lng(): number } | null; fetchFields(req: { fields: string[] }): Promise<unknown> };
}

interface GoogleGlobal {
  maps?: { importLibrary?: (name: string) => Promise<unknown> };
}

function loadScript(): Promise<void> {
  const g = (window as Window & { google?: GoogleGlobal }).google;
  if (g?.maps?.importLibrary) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&libraries=places,marker&loading=async&v=weekly`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("maps script"));
    };
    document.head.append(script);
  });
}

async function loadApi(): Promise<MapsApi> {
  await loadScript();
  const maps = (window as Window & { google?: GoogleGlobal }).google?.maps;
  const load = maps?.importLibrary?.bind(maps);
  if (!load) throw new Error("maps api");
  const [core, marker, places, geocoding] = (await Promise.all(["maps", "marker", "places", "geocoding"].map((name) => load(name)))) as Record<string, unknown>[];
  return {
    Map: core.Map as MapsApi["Map"],
    AdvancedMarkerElement: marker.AdvancedMarkerElement as MapsApi["AdvancedMarkerElement"],
    Geocoder: geocoding.Geocoder as MapsApi["Geocoder"],
    AutocompleteSessionToken: places.AutocompleteSessionToken as MapsApi["AutocompleteSessionToken"],
    AutocompleteSuggestion: places.AutocompleteSuggestion as MapsApi["AutocompleteSuggestion"],
    Place: places.Place as MapsApi["Place"],
  };
}

// One shared load. A failed load is forgotten, so the next use tries again.
let apiPromise: Promise<MapsApi> | null = null;
export function mapsApi(): Promise<MapsApi> {
  apiPromise ??= loadApi().catch((error: unknown) => {
    apiPromise = null;
    throw error;
  });
  return apiPromise;
}

// The name a person would recognise: a business that is at the spot, else the neighbourhood with its city, else the
// first two parts of the address.
function nameFrom(results: GeocodeResult[]): string | null {
  if (results.length === 0) return null;
  const parts = (r: GeocodeResult) => r.formatted_address.split(",").map((p) => p.trim()).filter(Boolean);
  const component = (...types: string[]) => results.flatMap((r) => r.address_components).find((c) => types.some((t) => c.types.includes(t)))?.long_name;
  const city = component("locality", "postal_town") ?? component("administrative_area_level_2");
  const place = results.find((r) => r.types.includes("establishment") || r.types.includes("point_of_interest"));
  if (place) {
    const name = parts(place)[0];
    return [name, city].filter((p, i, all) => !!p && all.indexOf(p) === i).join(", ").slice(0, 80) || null;
  }
  const local = component("neighborhood") ?? component("sublocality_level_1", "sublocality") ?? component("locality");
  const joined = [local, city].filter((p, i, all) => !!p && all.indexOf(p) === i).join(", ");
  if (joined) return joined.slice(0, 80);
  return parts(results[0]).slice(0, 2).join(", ").slice(0, 80) || null;
}

// Place names by spot, kept in memory for the page's life. A spot is one about 1 m square (five decimals), and
// a language has its own names.
const names = new Map<string, Promise<string | null>>();
const MAX_NAMES = 300;

// A place's name needs no more precision than about a kilometre, so the coordinates are rounded to two decimal places
// before they go to the geocoder. The exact point stays in the chat and on the map the user is looking at.
export function placeNameFor(exact: LatLng, lang: string): Promise<string | null> {
  if (!mapsEnabled) return Promise.resolve(null);
  const at = { lat: Math.round(exact.lat * 100) / 100, lng: Math.round(exact.lng * 100) / 100 };
  const key = `${lang}|${at.lat.toFixed(2)},${at.lng.toFixed(2)}`;
  const known = names.get(key);
  if (known) return known;
  const found = mapsApi().then(async (api) => {
    try {
      const { results } = await new api.Geocoder().geocode({ location: { lat: at.lat, lng: at.lng }, language: lang });
      return nameFrom(results);
    } catch {
      // ZERO_RESULTS (open water, say) has no name; a failure is not kept, so it is tried again.
      names.delete(key);
      return null;
    }
  });
  if (names.size >= MAX_NAMES) names.delete(names.keys().next().value as string);
  names.set(key, found);
  return found;
}

// Google's Maps link for a spot. Same on every device: it opens the app where there is one. With the spot's street address
// (addressFor), Maps opens on that address by name; without it, on the coordinates.
// On an Android phone the spot opens straight in its maps app (a geo: link), pinned and named with what's known of it (its
// address, or the place it was sent as), rather than as bare coordinates in a browser tab.
export function phoneMapsLink(at: LatLng, name?: string | null): string | null {
  if (typeof navigator === "undefined" || !/Android/i.test(navigator.userAgent)) return null;
  const label = name?.trim() ? `(${encodeURIComponent(name.trim())})` : "";
  return `geo:${at.lat},${at.lng}?q=${at.lat},${at.lng}${label}`;
}

export function mapsLink(at: LatLng, address?: string | null): string {
  if (address) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return `https://www.google.com/maps/search/?api=1&query=${at.lat},${at.lng}`;
}

// A spot's street address, for opening it in Google Maps by name. This one is looked up at the exact spot (a street address
// needs it): only when someone is about to open the spot in Google Maps, which is given the spot then anyway. Kept for the page's life.
const addresses = new Map<string, Promise<string | null>>();
const PRECISE = ["street_address", "premise", "subpremise", "establishment", "point_of_interest", "route", "intersection"];
export function addressFor(exact: LatLng, lang: string): Promise<string | null> {
  if (!mapsEnabled) return Promise.resolve(null);
  const key = `${lang}|${exact.lat.toFixed(5)},${exact.lng.toFixed(5)}`;
  const known = addresses.get(key);
  if (known) return known;
  const found = mapsApi().then(async (api) => {
    try {
      const { results } = await new api.Geocoder().geocode({ location: { lat: exact.lat, lng: exact.lng }, language: lang });
      // The first answer that names a building or a street; a suburb or a city alone would open somewhere else in Maps.
      const best = results.find((r) => r.types.some((t) => PRECISE.includes(t)));
      return best?.formatted_address ?? null;
    } catch {
      addresses.delete(key);
      return null;
    }
  });
  if (addresses.size >= MAX_NAMES) addresses.delete(addresses.keys().next().value as string);
  addresses.set(key, found);
  return found;
}

// Places search, as someone types. A session token ties the typing and the pick together for billing; it ends
// once a place is picked (placeCoords ends it).
export interface PlaceOption {
  id: string;
  name: string;
  detail: string;
}
let session: unknown = null;

export async function suggestPlaces(query: string, lang: string, near: LatLng | null): Promise<PlaceOption[]> {
  const api = await mapsApi();
  session ??= new api.AutocompleteSessionToken();
  const { suggestions } = await api.AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input: query,
    sessionToken: session,
    language: lang,
    ...(near ? { locationBias: { center: near, radius: 50_000 } } : {}),
  });
  return suggestions.flatMap((s) => {
    const p = s.placePrediction;
    if (!p) return [];
    return [{ id: p.placeId, name: p.mainText?.text ?? p.text.text, detail: p.secondaryText?.text ?? "" }];
  });
}

export async function placeCoords(placeId: string): Promise<LatLng | null> {
  const api = await mapsApi();
  const place = new api.Place({ id: placeId });
  await place.fetchFields({ fields: ["location"] });
  const at = place.location;
  session = null;
  return at ? { lat: at.lat(), lng: at.lng() } : null;
}
