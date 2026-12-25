// Names of places in a message's words: after "at", "to", "near" or "from", one to four words starting with a capital
// ("at Elmwood Roasters", "to Central Station"), not a day, a month or a time.
const NOT_PLACE = /^(?:I|Me|You|Him|Her|Us|Them|It|Home|Work|Night|Noon|Midnight|Lunch|Dinner|Breakfast|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Least|Last|First|All|Once|The)$/;
const PLACE = /\b(?:at|to|near|from)\s+(?:the\s+)?((?:[A-Z][\p{L}'’&.-]+)(?:\s+(?:[A-Z][\p{L}'’&.-]+|&|of|on|the)){0,3})/gu;
export function findPlaces(text: string): { start: number; end: number; name: string }[] {
  const out: { start: number; end: number; name: string }[] = [];
  for (const m of text.matchAll(PLACE)) {
    let name = m[1].replace(/\s+(?:&|of|on|the)$/, "").replace(/[.]$/, "");
    if (NOT_PLACE.test(name.split(" ")[0]) && !name.includes(" ")) continue;
    if (NOT_PLACE.test(name)) continue;
    name = name.trim();
    if (name.length < 3) continue;
    const start = (m.index ?? 0) + m[0].length - m[1].length;
    out.push({ start, end: start + name.length, name });
  }
  return out;
}
