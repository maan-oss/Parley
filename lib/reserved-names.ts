import { nameKey } from "./identity-guard";

// Names kept for Parley itself, so nobody can pass for Parley or Parley AI: a person, group, community or channel whose name
// reads as "Parley" once case, accents, spaces, marks and lookalike letters are set aside ("Parley AI", "P a r l e y",
// "PARLEY Support", "Parl3y", "Parïey", "ParIey" with a capital i, "Раrley" with Cyrillic letters). Parley AI's row and chat also
// carry a mark only the app draws (assistant-badge.tsx), so a name alone never makes a chat look like it.
const DIGITS: Record<string, string> = { "0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t", "|": "l", "!": "l", "€": "e", "@": "a", "$": "s" };

export function reservedName(name: string): boolean {
  let swapped = "";
  for (const ch of name) swapped += DIGITS[ch] ?? ch;
  // A capital I and a small l look the same in most fonts: read every i as an l too.
  const key = nameKey(swapped);
  return key.includes("parley") || key.replace(/i/g, "l").includes("parley");
}
