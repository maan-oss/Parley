// One way to compare what someone types into a search with names, usernames and messages: case, the Unicode form and Latin
// accents don't matter, so "cafe" finds "Café", and a word typed on a phone finds the same word written on a computer.
// Indian and other scripts keep all their marks: only the combining accents Latin, Greek and Cyrillic use (U+0300 to U+036F)
// are dropped, the same on both sides.
export function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();
}

// Whether the folded query is in the text.
export function foldedIncludes(text: string, foldedQuery: string): boolean {
  return !foldedQuery || fold(text).includes(foldedQuery);
}

// Whether any of these (a name, a username, a phone number) has the query in it. A username is found with or without its @,
// and a query of digits finds a number however it was written (spaces, dashes, a +).
export function matchesQuery(query: string, ...fields: (string | null | undefined)[]): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  const bare = q.startsWith("@") ? q.slice(1) : q;
  const digits = /^[+\d\s().-]+$/.test(q) ? q.replace(/\D/g, "") : "";
  return fields.some((f) => {
    if (!f) return false;
    const v = fold(f);
    return v.includes(q) || (!!bare && v.includes(bare)) || (digits.length >= 3 && f.replace(/\D/g, "").includes(digits));
  });
}
