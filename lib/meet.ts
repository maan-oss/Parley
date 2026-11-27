// Meeting people: the languages a person speaks, their interests, the area they share, and who can find them.
// Shared by the browser and the server. Nothing here touches the database.
//
// The area is never a street address. Coordinates are rounded to two decimal places, which is about 1 km,
// and only that rounded point and a neighbourhood label are kept.
import type { Visibility } from "./types";

// How far a person wants to be suggested people, in kilometres.
export const AREA_RANGES = [2, 10, 25, 50] as const;
export type AreaRange = (typeof AREA_RANGES)[number];

export interface Area {
  label: string;
  lat: number;
  lng: number;
  range: AreaRange;
}

export interface MeetProfile {
  // Language codes from WORLD_LANGUAGES below, in the order the person added them.
  languages: string[];
  interests: string[];
  area: Area | null;
  // Who can find this person in Meet people: everyone, their contacts only, or nobody.
  visibility: Visibility;
}

export const EMPTY_MEET: MeetProfile = { languages: [], interests: [], area: null, visibility: "everyone" };
export const MAX_LANGUAGES = 8;
export const MAX_INTERESTS = 12;
export const NOTE_MAX = 140;
export const MAX_OUTGOING = 20;
export const MAX_PER_DAY = 15;
export const HIDE_DAYS = 30;

// The interests people can pick. The words are in the translation catalogue (meet.interest.<key>).
export const INTERESTS = [
  "music",
  "cricket",
  "football",
  "cooking",
  "running",
  "coding",
  "art",
  "movies",
  "books",
  "travel",
  "gaming",
  "photography",
  "business",
  "faith",
  "parenting",
  "food",
  "fitness",
  "gardening",
  "pets",
  "volunteering",
  "anime",
  "badminton",
  "cars",
  "chess",
  "cycling",
  "dance",
  "fashion",
  "hiking",
  "history",
  "learnLanguages",
  "science",
  "singing",
  "tv",
  "writing",
  "yoga",
  "basketball",
  "tennis",
  "swimming",
  "martialArts",
  "kabaddi",
  "meditation",
  "podcasts",
  "comedy",
  "instruments",
  "theatre",
  "crafts",
  "design",
  "poetry",
  "baking",
  "coffee",
  "diy",
  "investing",
  "psychology",
  "philosophy",
  "space",
  "nature",
  "camping",
  "motorbikes",
  "environment",
] as const;
export type Interest = (typeof INTERESTS)[number];

// Languages people can say they speak. Each is named in its own script, so nobody has to read a translation to find theirs.
export const WORLD_LANGUAGES: { code: string; english: string; native: string }[] = [
  { code: "en", english: "English", native: "English" },
  { code: "hi", english: "Hindi", native: "हिन्दी" },
  { code: "bn", english: "Bengali", native: "বাংলা" },
  { code: "gu", english: "Gujarati", native: "ગુજરાતી" },
  { code: "pa", english: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "ta", english: "Tamil", native: "தமிழ்" },
  { code: "te", english: "Telugu", native: "తెలుగు" },
  { code: "mr", english: "Marathi", native: "मराठी" },
  { code: "kn", english: "Kannada", native: "ಕನ್ನಡ" },
  { code: "ml", english: "Malayalam", native: "മലയാളം" },
  { code: "ur", english: "Urdu", native: "اردو" },
  { code: "es", english: "Spanish", native: "Español" },
  { code: "fr", english: "French", native: "Français" },
  { code: "pt", english: "Portuguese", native: "Português" },
  { code: "ar", english: "Arabic", native: "العربية" },
  { code: "fa", english: "Persian", native: "فارسی" },
  { code: "tr", english: "Turkish", native: "Türkçe" },
  { code: "de", english: "German", native: "Deutsch" },
  { code: "it", english: "Italian", native: "Italiano" },
  { code: "nl", english: "Dutch", native: "Nederlands" },
  { code: "sv", english: "Swedish", native: "Svenska" },
  { code: "pl", english: "Polish", native: "Polski" },
  { code: "ru", english: "Russian", native: "Русский" },
  { code: "uk", english: "Ukrainian", native: "Українська" },
  { code: "el", english: "Greek", native: "Ελληνικά" },
  { code: "he", english: "Hebrew", native: "עברית" },
  { code: "zh", english: "Chinese", native: "中文" },
  { code: "ja", english: "Japanese", native: "日本語" },
  { code: "ko", english: "Korean", native: "한국어" },
  { code: "vi", english: "Vietnamese", native: "Tiếng Việt" },
  { code: "th", english: "Thai", native: "ไทย" },
  { code: "id", english: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ms", english: "Malay", native: "Bahasa Melayu" },
  { code: "tl", english: "Filipino", native: "Filipino" },
  { code: "sw", english: "Swahili", native: "Kiswahili" },
  { code: "am", english: "Amharic", native: "አማርኛ" },
  { code: "ha", english: "Hausa", native: "Hausa" },
  { code: "yo", english: "Yoruba", native: "Yorùbá" },
  { code: "ig", english: "Igbo", native: "Igbo" },
  { code: "zu", english: "Zulu", native: "isiZulu" },
];

const BY_CODE = new Map(WORLD_LANGUAGES.map((l) => [l.code, l]));

export function isLanguageCode(code: unknown): code is string {
  return typeof code === "string" && BY_CODE.has(code);
}

// The language's name in its own script, or its code if it's not on the list.
export function nativeName(code: string): string {
  return BY_CODE.get(code)?.native ?? code;
}

export function englishName(code: string): string {
  return BY_CODE.get(code)?.english ?? code;
}

// Rounds a coordinate to two decimal places: about 1 km, which is as close as Parley ever knows where someone is.
export function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

// Distance between two points on the Earth's surface, in kilometres.
export function kmBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
}

// A distance as people read it: "under 1 km", then whole kilometres.
export function roundKm(km: number): number {
  return km < 1 ? 0 : Math.round(km);
}

// Checks a list of languages from the browser or a stored copy: known codes only, no repeats, a sensible
// length. Returns null when something is wrong.
export function cleanLanguages(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length > MAX_LANGUAGES) return null;
  const out: string[] = [];
  for (const code of input) {
    if (!isLanguageCode(code) || out.includes(code)) return null;
    out.push(code);
  }
  return out;
}

export function cleanInterests(input: unknown): string[] | null {
  if (!Array.isArray(input) || input.length > MAX_INTERESTS) return null;
  const known = new Set<string>(INTERESTS);
  const out: string[] = [];
  for (const v of input) {
    if (typeof v !== "string" || !known.has(v) || out.includes(v)) return null;
    out.push(v);
  }
  return out;
}

export function isRange(v: unknown): v is AreaRange {
  return typeof v === "number" && (AREA_RANGES as readonly number[]).includes(v);
}

// What a suggestion says about why it's shown. The browser turns each reason into words in the reader's language.
export type Reason =
  | { kind: "nearby"; km: number }
  | { kind: "language"; codes: string[] }
  | { kind: "interest"; items: string[] }
  | { kind: "mutual"; count: number };

// none: nothing between you yet · requested: you asked, they haven't answered · declined: you asked and they
// didn't accept (shown quietly, for 30 days) · incoming: they asked you · contact: you already talk.
export type Relation = "none" | "requested" | "declined" | "incoming" | "contact";

// A person as Meet people shows them.
export interface PersonCard {
  id: string;
  name: string;
  handle: string;
  hue: number;
  photo: string;
  about: string;
  online: boolean;
  areaLabel: string;
  km: number | null;
  languages: string[];
  interests: string[];
  reasons: Reason[];
  relation: Relation;
  chatId: string | null;
  note: string;
  requestId: string | null;
  sentAt: number | null;
}

// Pulls a profile out of an unknown value, or returns null. Used for ops and saved copies alike.
export function cleanArea(input: unknown): Area | null {
  if (input === null) return null;
  if (!input || typeof input !== "object") return null;
  const a = input as Record<string, unknown>;
  if (typeof a.label !== "string" || typeof a.lat !== "number" || typeof a.lng !== "number" || !isRange(a.range)) return null;
  if (!Number.isFinite(a.lat) || !Number.isFinite(a.lng) || Math.abs(a.lat) > 90 || Math.abs(a.lng) > 180) return null;
  return { label: a.label.trim().slice(0, 80), lat: roundCoord(a.lat), lng: roundCoord(a.lng), range: a.range };
}
