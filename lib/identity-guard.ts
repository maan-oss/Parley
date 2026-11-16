// Identity protection, in the browser: nothing here is sent anywhere, and none of it is a verdict. Three checks.
//
// 1. Someone using a name you know. A stranger (outside your contacts) whose name reads the same as one of your contacts' once
//    case, accents, spaces, emoji and letters borrowed from another alphabet are set aside ("Bеn Carter" with a Cyrillic е,
//    "ben carter 🙂"), is the usual first step of an impersonation: a new account with a friend's or relative's name.
// 2. Private numbers on their way out. A card number (checked with the card digit), a one-time code, a password, or a
//    national ID number (Aadhaar, PAN, Australian TFN and Medicare, US SSN), each checked by its own pattern and, where it has
//    one, its check digit, so an ordinary number rarely looks like one. The composer asks before it sends one.
// 3. A friend's account in someone else's hands. A contact whose safety number changed in the last few days (a new phone, or
//    someone signed in as them) and who now asks for money, a code or an app is the pattern of a taken-over account.
//
// No imports: this file is also run on its own by the tests (e2e/identity-guard.mjs).

// Letters from other alphabets that look like Latin ones, as impersonators use them.
const LOOKALIKE: Record<string, string> = {
  а: "a", в: "b", е: "e", ё: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c", т: "t", у: "y", х: "x", і: "i", ї: "i", ј: "j", ѕ: "s", ԁ: "d", ӏ: "l", ɡ: "g",
  α: "a", β: "b", ε: "e", η: "n", ι: "i", κ: "k", ν: "v", ο: "o", ρ: "p", τ: "t", υ: "u", χ: "x", ω: "w",
};

// A name as it reads: letters only, lower case, no accents, other alphabets' lookalikes read as Latin. Digits and marks go too
// ("Ben 2", "Ben."), since an impersonator adds them to get past an exact match.
export function nameKey(name: string): string {
  const plain = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  let out = "";
  for (const ch of plain) {
    const mapped = LOOKALIKE[ch] ?? ch;
    if (/\p{L}/u.test(mapped)) out += mapped;
  }
  return out;
}

// One letter added, dropped or changed: "Ben Cartar" for "Ben Carter".
function oneEditApart(a: string, b: string): boolean {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

// The contact a stranger's name copies, if any: the same name as it reads, or (for a longer name, where a slip is the trick
// rather than chance) one letter off. Names too short to tell people apart ("Al", "Jo") don't count.
export function copiedName<T extends { id: string; name: string }>(stranger: { id: string; name: string }, contacts: readonly T[]): T | null {
  const key = nameKey(stranger.name);
  if (key.length < 3) return null;
  for (const c of contacts) {
    if (c.id === stranger.id) continue;
    const other = nameKey(c.name);
    if (other.length < 3) continue;
    if (other === key) return c;
    if (key.length >= 8 && oneEditApart(key, other)) return c;
  }
  return null;
}

export type PrivateKind = "card" | "code" | "password" | "aadhaar" | "pan" | "tfn" | "medicare" | "ssn";

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

// Aadhaar's check digit (Verhoeff).
const VD = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
function verhoeff(digits: string): boolean {
  let c = 0;
  const rev = [...digits].reverse();
  for (let i = 0; i < rev.length; i++) c = VD[c][VP[i % 8][Number(rev[i])]];
  return c === 0;
}

function tfn(digits: string): boolean {
  const w = [1, 4, 3, 7, 5, 8, 6, 9, 10];
  return [...digits].reduce((sum, d, i) => sum + Number(d) * w[i], 0) % 11 === 0;
}

function medicare(digits: string): boolean {
  if (!/^[2-6]/.test(digits)) return false;
  const w = [1, 3, 7, 9, 1, 3, 7, 9];
  const sum = [...digits.slice(0, 8)].reduce((s, d, i) => s + Number(d) * w[i], 0);
  return sum % 10 === Number(digits[8]);
}

// Numbers written with spaces or dashes between groups, as people copy them.
const NUMBER_RUN = /(?<![\d])\d(?:[ -]?\d){7,22}(?![\d])/g;

// What private number a message about to be sent holds, or null. `codeRisk`: the chat is with someone outside your contacts,
// or they asked for a code; only then does a bare short number read as a one-time code, since between friends it is usually
// anything else.
export function privateIn(text: string, codeRisk: boolean): PrivateKind | null {
  if (/\b(?:my |the |our )?(?:password|passcode|passwd|pwd|mpin|upi pin|atm pin|cvv)\s*(?:is|=|:|-)\s*\S{3,}/i.test(text)) return "password";
  if (/\b[A-Z]{3}[PCHFATBLJG][A-Z]\d{4}[A-Z]\b/.test(text)) return "pan";
  if (/\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/.test(text)) return "ssn";
  // A tax file or Medicare number is nine or ten digits, as a phone number is, so it counts only beside its name. An Aadhaar
  // number counts when it is written in its three groups of four, or beside its name.
  const named = (re: RegExp) => re.test(text);
  for (const m of text.matchAll(NUMBER_RUN)) {
    const digits = m[0].replace(/\D/g, "");
    if (/^(\d)\1+$/.test(digits)) continue;
    if (digits.length >= 13 && digits.length <= 19 && luhn(digits)) return "card";
    if (digits.length === 12 && /^[2-9]/.test(digits) && verhoeff(digits) && (/^\d{4}[ -]\d{4}[ -]\d{4}$/.test(m[0]) || named(/aadha?ar|\buid\b|आधार/i))) return "aadhaar";
    if (digits.length === 10 && medicare(digits) && named(/medicare/i)) return "medicare";
    if (digits.length === 9 && tfn(digits) && named(/\btfn\b|tax file/i)) return "tfn";
  }
  if (codeRisk) {
    const bare = text.trim().replace(/[ -]/g, "");
    if (/^\d{4,8}$/.test(bare)) return "code";
    if (/\b(?:otp|code|pin)\b[^\d]{0,12}\d(?:[ -]?\d){3,7}\b/i.test(text)) return "code";
  }
  return null;
}

// How long after a contact's safety number changes a request for money or a code from them is worth a check.
export const TAKEOVER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
