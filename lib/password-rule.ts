// What a new password must be, checked as it is typed and again by the server: eight characters, capitals and small
// letters, a number and a symbol, and not one that is tried first or the person's own name. Passwords made before this rule go on working; only a new one is held to it. The Android app
// has the same rule (data/PasswordRule.kt).
export const PASSWORD_MIN = 8;

// The words most passwords are made of (with the usual swaps undone: p4ssw0rd is password), longest first.
const COMMON = ["parleymessenger", "administrator", "passwort", "password", "contrasena", "motdepasse", "sunshine", "princess", "football", "baseball", "superman", "liverpool", "whatsapp", "telegram", "instagram", "iloveyou", "trustno", "starwars", "whatever", "changeme", "computer", "internet", "samsung", "charlie", "welcome", "letmein", "cricket", "monkey", "dragon", "master", "shadow", "michael", "jordan", "batman", "summer", "winter", "spring", "autumn", "google", "secret", "qwerty", "azerty", "parley", "admin", "hello", "login", "india", "abc"];
const ROWS = ["abcdefghijklmnopqrstuvwxyz", "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm", "azertyuiop", "1qaz2wsx3edc4rfv"];
const SWAPS: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };

const backwards = (s: string) => [...s].reverse().join("");

// How much of it is left to guess once the easy parts (a common word, a run of keys, a year, the same letter over and over, the
// person's own name) each count as one.
function leftToGuess(password: string, own: string[]): number {
  const plain = password.toLowerCase();
  const read = [...plain].map((c) => SWAPS[c] ?? c).join("");
  const words = [...own.map((w) => w.toLowerCase()).filter((w) => w.length >= 3), ...COMMON].sort((a, b) => b.length - a.length);
  let left = 0;
  const kept = new Set<string>();
  for (let i = 0; i < plain.length; ) {
    let easy = 0;
    for (const w of words) if (w.length > easy && (plain.startsWith(w, i) || read.startsWith(w, i))) easy = w.length;
    for (const row of ROWS)
      for (const r of [row, backwards(row)])
        for (let n = Math.min(r.length, plain.length - i); n >= 3 && n > easy; n--) if (r.includes(plain.slice(i, i + n))) easy = n;
    let same = 1;
    while (plain[i + same] === plain[i]) same++;
    if (same >= 3 && same > easy) easy = same;
    if (easy < 4 && /^(19|20)\d\d/.test(plain.slice(i, i + 4))) easy = 4;
    left += 1;
    if (!easy) kept.add(plain[i]);
    i += easy || 1;
  }
  // The same few letters again and again ("ababab1212") are no better than the few.
  return Math.min(left, kept.size + 1);
}

export type PasswordCheck = { long: boolean; cases: boolean; number: boolean; symbol: boolean; easy: "common" | "name" | null };

export function checkPassword(password: string, own: string[] = []): PasswordCheck {
  const parts = own.flatMap((w) => [w.replace(/\s+/g, ""), ...w.split(/\s+/)]);
  return {
    long: password.length >= PASSWORD_MIN,
    // A letter of a script that has no capitals (Hindi, Arabic, Chinese) counts as both.
    cases: (/\p{Lu}/u.test(password) && /\p{Ll}/u.test(password)) || /\p{Lo}/u.test(password),
    number: /\p{Nd}/u.test(password),
    symbol: /[\p{P}\p{S}]/u.test(password),
    // Known well enough to be tried first; and whether that is only because the person's own name is in it.
    easy: leftToGuess(password, parts) >= 6 ? null : leftToGuess(password, []) >= 6 ? "name" : "common",
  };
}

// The first thing wrong with it, as a refusal's code, or null when it is good. The codes all begin with passwordShort: the
// app version before this rule (2.18) knows only that one, and shows it for any code that begins with it.
export type PasswordProblem = "auth.passwordShort" | "auth.passwordShortCase" | "auth.passwordShortNumber" | "auth.passwordShortSymbol" | "auth.passwordShortCommon" | "auth.passwordShortName";
export function passwordProblem(password: string, own: string[] = []): PasswordProblem | null {
  const c = checkPassword(password, own);
  if (!c.long) return "auth.passwordShort";
  if (!c.cases) return "auth.passwordShortCase";
  if (!c.number) return "auth.passwordShortNumber";
  if (!c.symbol) return "auth.passwordShortSymbol";
  return c.easy === "name" ? "auth.passwordShortName" : c.easy ? "auth.passwordShortCommon" : null;
}

// A PIN that is tried first: one digit over and over, or a run up or down (000000, 123456, 987654), or two or three repeated.
export function easyPin(pin: string): boolean {
  const steps = new Set([...pin].slice(1).map((d, i) => (Number(d) - Number(pin[i]) + 10) % 10));
  return (steps.size === 1 && [0, 1, 9].includes([...steps][0])) || /^(\d{2})\1\1$/.test(pin) || /^(\d{3})\1$/.test(pin);
}
