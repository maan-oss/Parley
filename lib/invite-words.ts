// An event described in a line ("Riya's haldi on Saturday at 11am at Green Park"), read into the start of a plan: its name, when, where,
// and the animated background that suits it. Read here on the device by rules (lib/chips.ts finds the time), so nothing said is
// sent anywhere and it works with no connection. English, Hindi and Gujarati, and the words people mix from all three.
// The Android app's copy: native/android ui/chats/InviteWords.kt; e2e/invite-words.mjs holds both to e2e/invite-words-cases.json.
import { findChips } from "./chips";
import { PLAN_SCENE_FIRST } from "./plan-rules";

export interface InviteGuess {
  title: string;
  start?: number;
  place?: string;
  cover: number;
}

// The scenes by the words that call for them, the surest first (lib/invite-scenes.ts SCENES' order gives their numbers).
export const SCENE_WORDS: readonly (readonly [number, string])[] = [
  [3, "garba|navratri|navaratri|dandiya|raas|गरबा|नवरात्र|डांडिया|ગરબા|નવરાત્ર|દાંડિયા"],
  [1, "haldi|mehn?di|mehendi|henna|pithi|holi|baby shower|godh ?bharai|seemant|brunch|garden|हल्दी|मेहंदी|मेहँदी|गोद ?भराई|होली|હલ્દી|હળદર|પીઠી|મહેંદી|સીમંત|હોળી"],
  [2, "diwali|deepavali|deepawali|puja|pooja|lakshmi|chaturthi|aarti|bhajan|kirtan|satsang|housewarming|griha ?pravesh|दिवाली|दीपावली|पूजा|आरती|भजन|गृह ?प्रवेश|દિવાળી|પૂજા|આરતી|ભજન|ગૃહ ?પ્રવેશ|વાસ્તુ"],
  [4, "eid|iftar|ramadan|ramzan|suhoor|nikah|walima|ईद|इफ़्तार|इफ्तार|निकाह|वलीमा|ઈદ|ઇફ્તાર|નિકાહ"],
  [6, "birthday|bday|b-day|turning \\d+|turns \\d+|first birthday|kids|जन्मदिन|बर्थडे|જન્મદિવસ|બર્થડે|જન્મદિન"],
  [0, "wedding|marriage|shaadi|shadi|vivah|sangeet|baraat|reception|engagement|sagai|roka|anniversary|lagna|lagan|शादी|विवाह|संगीत|सगाई|रिसेप्शन|सालगिरह|लग्न|લગ્ન|સંગીત|સગાઈ|રિસેપ્શન|એનિવર્સરી"],
  [5, "new year|nye|party|rooftop|farewell|graduation|dj|drinks|celebration|christmas|xmas|bash|पार्टी|नया साल|नए साल|फेयरवेल|પાર્ટી|નવું વર્ષ|નવા વર્ષ"],
];
const LETTER = "[\\p{L}\\p{M}\\p{N}]";
const scenes = SCENE_WORDS.map(([n, words]) => [n, new RegExp(`(?<!${LETTER})(?:${words})`, "iu")] as const);

// Where: after "at", "in" or "@", up to a comma or the next part; or before "में", "पर", "માં", "પર".
const PLACE = /(?:^|[\s,])(?:at|in|@|venue:?)\s+(?!the\s+(?:morning|evening|afternoon)\b)([^,.;\n]{2,80}?)(?=\s+(?:on|from|with|for)\s|[,.;\n]|$)/iu;
const PLACE_AFTER = /(?:^|,\s*|\s)((?:[^\s,.;]+\s+){0,2}[^\s,.;]+?)\s*(?:में|पर|માં|પર|ખાતે)(?=[\s,.;]|$)/u;
const LEAD = /^(?:please\s+|hey\s+|hi\s+)*(?:come to|join us for|join me for|you(?:'|’)?re invited to|you are invited to|invite (?:for|to)|make (?:me )?an? invite for|an? invite for|it(?:'|’)?s|we(?:'|’)?re having|i(?:'|’)?m having|having)\s+(?:an?\s+|my\s+|our\s+|the\s+)?/iu;
const EDGE = /^[\s,.;:–—-]+|[\s,.;:–—-]+$/gu;
const LOOSE = /(?:^|\s)(?:on|at|in|from|this|next|by|the|को|से|ને|થી|રોજ)$/iu;

const tidy = (s: string) => {
  let out = s.replace(/\s+/g, " ").replace(/\s+([,.;])/g, "$1").replace(/([,;])(?:\s*[,;])+/g, "$1").replace(EDGE, "");
  for (let was = ""; was !== out; ) {
    was = out;
    out = out.replace(LOOSE, "").replace(EDGE, "");
  }
  return out;
};

export function readInvite(text: string, now: number): InviteGuess | null {
  const said = text.replace(/\s+/g, " ").trim().slice(0, 400);
  if (!said) return null;
  const scene = scenes.find(([, re]) => re.test(said))?.[0] ?? 5;
  const when = findChips(said, now).find((c) => c.kind === "when");
  let start: number | undefined;
  let rest = said;
  if (when && when.kind === "when") {
    // A day with no time to it: the evening of it.
    const at = when.time ? when.at : new Date(when.at).setHours(18, 0, 0, 0);
    if (at > now) start = at;
    // A mark is left where the time was, so what stood on each side of it isn't read as one.
    // ("Garba night Friday": the night is the event's, not the time's.)
    const kept = when.start > 0 ? (/^(?:night|evening|morning)\s+(?=\p{L})/iu.exec(said.slice(when.start, when.end))?.[0].length ?? 0) : 0;
    rest = `${said.slice(0, when.start + kept)} , ${said.slice(when.end)}`;
  }
  let place: string | undefined;
  const found = PLACE.exec(rest) ?? PLACE_AFTER.exec(rest);
  if (found) {
    place = tidy(found[1]).slice(0, 160) || undefined;
    if (place) {
      let end = found.index + found[0].length;
      // The town after it ("Umaid Bhawan Palace, Jodhpur").
      const town = /^,\s*(\p{Lu}[^,.;\n]{1,40})(?=[,.;\n]|$)/u.exec(rest.slice(end));
      if (town) {
        place = `${place}, ${tidy(town[1])}`;
        end += town[0].length;
      }
      rest = `${rest.slice(0, found.index)} , ${rest.slice(end)}`;
    }
  }
  // Its name is what is left, up to the first real stop.
  const parts = rest.split(/[,.;\n]+/).map((p) => tidy(p.replace(LEAD, ""))).filter((p) => /\p{L}/u.test(p));
  let title = parts[0] ?? place ?? said;
  title = tidy(title.replace(LEAD, "")).slice(0, 120);
  title = title.charAt(0).toLocaleUpperCase() + title.slice(1);
  return { title, ...(start ? { start } : {}), ...(place ? { place: place.charAt(0).toLocaleUpperCase() + place.slice(1) } : {}), cover: PLAN_SCENE_FIRST + scene };
}
