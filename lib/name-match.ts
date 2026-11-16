// Finds the person a typed name means, in English or Chinese.
//
// A name is matched three ways: as written (case and accents ignored, so "ben", "BEN" and "Bén" are one), by its Chinese
// characters (明 finds 小明), and by its pinyin (小明 is "xiao ming", so "Ming", "xiaoming" and "xm" all find it). The pinyin
// tables are large, so they load only when a name with Chinese in it is first looked at. Until then the written forms still
// match, and the picker re-ranks once the tables arrive.

export interface NameTarget {
  id: string;
  name: string;
}

const HAN = /\p{Script=Han}/u;
const HAN_ONLY = /[^\p{Script=Han}]/gu;

type PinyinArray = (text: string, options: { toneType: "none"; type: "array" }) => string[];
let pinyinArray: PinyinArray | null = null;
let loading: Promise<void> | null = null;

interface Keys {
  // The Chinese characters in the name, in order.
  han: string;
  // Every word in the name, as written or as pinyin, in lower case with no accents.
  words: string[];
  // The words run together: "xiaoming", "benpin".
  full: string;
  // The first letter of each word: "xm", "bp".
  initials: string;
}

const cache = new Map<string, Keys>();

// Whether the pinyin tables are loaded, so a name with Chinese in it is matched by its sound too.
export function namePinyinReady(): boolean {
  return pinyinArray !== null;
}

// Loads the pinyin tables once. Safe to call often; the first call starts the load and every later call waits for it.
export function loadNamePinyin(): Promise<void> {
  if (pinyinArray) return Promise.resolve();
  loading ??= import("pinyin-pro")
    .then((mod) => {
      pinyinArray = mod.pinyin as unknown as PinyinArray;
      cache.clear();
    })
    .catch(() => {
      // Left unloaded: the written forms still match, and a later call tries again.
      loading = null;
    });
  return loading;
}

// Lower case, accents folded out, one string.
function fold(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase();
}

// The words of a text, split on anything that isn't a letter or a digit (Chinese characters are letters).
function wordsOf(text: string): string[] {
  return fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function keysOf(name: string): Keys {
  const known = cache.get(name);
  if (known) return known;
  const han = name.replace(HAN_ONLY, "");
  // With the tables loaded, each Chinese character becomes its syllable (小明 → xiao, ming); Latin words pass through.
  const words = pinyinArray && HAN.test(name) ? pinyinArray(name, { toneType: "none", type: "array" }).flatMap(wordsOf) : wordsOf(name);
  const keys: Keys = {
    han,
    words,
    full: words.join(""),
    initials: words.map((w) => w.charAt(0)).join(""),
  };
  cache.set(name, keys);
  return keys;
}

// How well a typed name fits a person's name, from 0 (not at all) to 100 (exactly). Typed Chinese matches the characters;
// typed Latin matches the written words, the pinyin, and the initials, in that order of strength.
export function scoreName(typed: string, name: string): number {
  const query = typed.trim();
  if (!query) return 0;
  const keys = keysOf(name);
  if (HAN.test(query)) {
    const chars = query.replace(HAN_ONLY, "");
    if (!chars) return 0;
    // One character is a hint, never a clear match: 明 suggests 明明 and 小明 but doesn't pick either for a mention.
    if (chars.length === 1) return keys.han.includes(chars) ? 80 : 0;
    if (keys.han.startsWith(chars)) return 95;
    return keys.han.includes(chars) ? 80 : 0;
  }
  const folded = fold(query).replace(/[^\p{L}\p{N}]+/gu, "");
  if (!folded) return 0;
  if (keys.full === folded) return 100;
  if (keys.words.includes(folded)) return 97;
  if (keys.words.some((w) => w.startsWith(folded))) return 90;
  if (keys.full.startsWith(folded)) return 86;
  if (keys.initials === folded) return 75;
  if (folded.length >= 2 && keys.initials.startsWith(folded)) return 60;
  return keys.full.includes(folded) ? 50 : 0;
}

// The people a typed name fits, best first. Ties keep the alphabetical order of their names. Nothing below `min` is listed.
export function rankNames<T extends NameTarget>(typed: string, people: readonly T[], min = 50): T[] {
  const scored: { person: T; score: number }[] = [];
  for (const person of people) {
    const score = scoreName(typed, person.name);
    if (score >= min) scored.push({ person, score });
  }
  scored.sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name));
  return scored.map((s) => s.person);
}

// The one person a typed name means, when a single person fits it clearly: a match of `min` or better, and no other
// person just as close. Null when nobody fits, or when two people do (a mention must not reach the wrong one).
export function resolveName<T extends NameTarget>(typed: string, people: readonly T[], min = 86): T | null {
  let best: T | null = null;
  let bestScore = 0;
  let tied = false;
  for (const person of people) {
    const score = scoreName(typed, person.name);
    if (score > bestScore) {
      best = person;
      bestScore = score;
      tied = false;
    } else if (score === bestScore && score > 0) {
      tied = true;
    }
  }
  return best && bestScore >= min && !tied ? best : null;
}
