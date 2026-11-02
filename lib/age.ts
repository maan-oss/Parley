// The age Parley asks for when an account is made: 13 years old or more. The sign-up form checks it as the person types, and the
// server checks it again (app/actions.ts). The date of birth is used for that check and is not kept: the account stores no
// birth date. Counsel should confirm the figure for each market (see the compliance note in the project).

export const MINIMUM_AGE = 13;

export type AgeGate = "ok" | "missing" | "tooYoung";

// `birthDate` is YYYY-MM-DD, as a date input gives it. Anything else, or a day that isn't in the calendar (31 February), is
// missing. A date after `now` is too young, which is what a future date means.
export function ageGate(birthDate: string | undefined | null, now: Date = new Date()): AgeGate {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate ?? "");
  if (!m) return "missing";
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const born = new Date(Date.UTC(year, month - 1, day));
  if (born.getUTCFullYear() !== year || born.getUTCMonth() !== month - 1 || born.getUTCDate() !== day) return "missing";
  if (born.getTime() > now.getTime()) return "tooYoung";
  // Whole years: the birthday this year counts only once it has come.
  const thisMonth = now.getUTCMonth() + 1;
  const thisDay = now.getUTCDate();
  const birthdayCame = thisMonth > month || (thisMonth === month && thisDay >= day);
  const years = now.getUTCFullYear() - year - (birthdayCame ? 0 : 1);
  return years >= MINIMUM_AGE ? "ok" : "tooYoung";
}
