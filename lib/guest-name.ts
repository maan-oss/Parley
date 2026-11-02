// Checking a guest's name before letting them into a call link's call (group-call-screen.tsx). A guest has no account, so the
// name is only what they typed. Someone pretending to be a person the host knows would type that person's name, often with a
// letter swapped for one that looks the same (a Cyrillic "а" for a Latin "a", a zero for an "o"). Folding names to the letters
// they look like, and comparing, finds most of those. It runs on the host's device, against the people their own copy knows.

// Letters and digits that look like a Latin letter, mapped to it. Not every confusable in Unicode: the ones that show up in
// names typed to look like someone else's.
const LOOKS_LIKE: Record<string, string> = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "|": "l",
  "!": "i",
  // Cyrillic
  а: "a",
  в: "b",
  е: "e",
  ё: "e",
  к: "k",
  м: "m",
  н: "h",
  о: "o",
  р: "p",
  с: "c",
  т: "t",
  у: "y",
  х: "x",
  і: "i",
  ї: "i",
  ј: "j",
  ѕ: "s",
  ԁ: "d",
  ԛ: "q",
  ԝ: "w",
  // Greek
  α: "a",
  β: "b",
  ε: "e",
  η: "n",
  ι: "i",
  κ: "k",
  ν: "v",
  ο: "o",
  ρ: "p",
  τ: "t",
  υ: "u",
  χ: "x",
  // Latin look-alikes
  ı: "i",
  ł: "l",
  ø: "o",
  ß: "ss",
  ɡ: "g",
};

// A name as the letters it looks like: accents dropped, case folded, look-alikes mapped, "rn" read as "m" and "vv" as "w",
// and anything that isn't a letter or digit left out (spaces, dots, the invisible marks that can pad a name).
export function foldName(name: string): string {
  const plain = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  let out = "";
  for (const ch of plain) out += LOOKS_LIKE[ch] ?? ch;
  return out
    .replace(/[^\p{L}\p{N}]/gu, "")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w");
}

// How many single letters must change to turn one into the other (Levenshtein), stopping once it passes `max`.
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

// The person the host knows whose name this guest's name looks like: the same once folded, or one letter off for a name long
// enough that one letter is a slip rather than a different name. Null when it looks like nobody's.
export function lookalikeOf<T extends { name: string }>(guestName: string, people: T[]): T | null {
  const guest = foldName(guestName);
  if (guest.length < 3) return null;
  let near: T | null = null;
  for (const p of people) {
    const theirs = foldName(p.name);
    if (!theirs) continue;
    if (theirs === guest) return p;
    if (!near && guest.length >= 6 && distance(guest, theirs, 1) <= 1) near = p;
  }
  return near;
}

// Whether a name mixes Latin letters with Cyrillic or Greek ones, which reads as one name while being another.
export function mixedScripts(name: string): boolean {
  const latin = /\p{Script=Latin}/u.test(name);
  return latin && (/\p{Script=Cyrillic}/u.test(name) || /\p{Script=Greek}/u.test(name));
}
