// Dates, times and rupee amounts in a message's words, found so the bubble can mark them: a time opens Remind me or a new
// event, an amount opens a UPI app with it filled in. English, Hindi and Gujarati, whatever language Parley is read in
// (people write in one and read Parley in another). Relative words ("tomorrow", "कल", "સાંજે") are read from the time the
// message was sent, in this device's time zone, not from now.
//
// A chip only where the meaning is clear: "today" or "कल" on its own is not marked (कल is both yesterday and tomorrow, and a
// chip on "today" sets nothing), a bare number is never a time, and an amount needs a rupee sign or word.
// The same rules are in the Android app (native/android/.../ui/thread/Chips.kt); e2e/chips-unit.mjs holds both to the same
// examples.

export type WhenChip = { kind: "when"; start: number; end: number; at: number; time: boolean };
export type MoneyChip = { kind: "money"; start: number; end: number; rupees: number; upi?: string };
export type Chip = WhenChip | MoneyChip;

type Part =
  | { t: "day"; start: number; end: number; add: number; weak?: boolean } // days from the sent day; weak: needs a time (कल)
  | { t: "weekday"; start: number; end: number; dow: number; next: boolean }
  | { t: "date"; start: number; end: number; day: number; month: number; year?: number }
  // loose: the hour may be the morning's or the evening's; bare: said with nothing that makes it a time ("5:30"), so marked
  // only beside a day or a part of the day
  | { t: "time"; start: number; end: number; h: number; m: number; meridiem: "am" | "pm" | null; loose?: boolean; bare?: boolean }
  // weak: a part of the day that says nothing on its own ("night", "शाम"), unlike "tonight"
  | { t: "part"; start: number; end: number; part: "morning" | "noon" | "evening" | "night"; weak?: boolean };

type Unplaced<T> = T extends unknown ? Omit<T, "start" | "end"> : never;
type Bare = Unplaced<Part>;

// Not inside a word: Devanagari and Gujarati vowel signs are marks (\p{M}), so a plain \b would cut words apart.
const B = "(?<![\\p{L}\\p{M}\\p{N}])";
const E = "(?![\\p{L}\\p{M}\\p{N}])";

// Devanagari and Gujarati digits read as the plain ones.
export function plainDigits(s: string): string {
  return s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)).replace(/[૦-૯]/g, (d) => String(d.charCodeAt(0) - 0xae6));
}

const MONTHS: [RegExp, number][] = [
  [/^(jan(uary)?|जनवरी|જાન્યુઆરી)$/i, 0],
  [/^(feb(ruary)?|फ़रवरी|फरवरी|ફેબ્રુઆરી)$/i, 1],
  [/^(mar(ch)?|मार्च|માર્ચ)$/i, 2],
  [/^(apr(il)?|अप्रैल|એપ્રિલ)$/i, 3],
  [/^(may|मई|મે)$/i, 4],
  [/^(june?|जून|જૂન)$/i, 5],
  [/^(july?|जुलाई|જુલાઈ)$/i, 6],
  [/^(aug(ust)?|अगस्त|ઓગસ્ટ|ઑગસ્ટ)$/i, 7],
  [/^(sep(t(ember)?)?|सितंबर|सितम्बर|સપ્ટેમ્બર)$/i, 8],
  [/^(oct(ober)?|अक्टूबर|अक्तूबर|ઓક્ટોબર|ઑક્ટોબર)$/i, 9],
  [/^(nov(ember)?|नवंबर|नवम्बर|નવેમ્બર)$/i, 10],
  [/^(dec(ember)?|दिसंबर|दिसम्बर|ડિસેમ્બર)$/i, 11],
];
const MONTH_WORDS =
  "january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर|જાન્યુઆરી|ફેબ્રુઆરી|માર્ચ|એપ્રિલ|મે|જૂન|જુલાઈ|ઓગસ્ટ|ઑગસ્ટ|સપ્ટેમ્બર|ઓક્ટોબર|ઑક્ટોબર|નવેમ્બર|ડિસેમ્બર";
const monthOf = (w: string) => MONTHS.find(([re]) => re.test(w))?.[1] ?? -1;

const WEEKDAYS: [RegExp, number][] = [
  [/^(sun(day)?|रविवार|इतवार|રવિવાર)/i, 0],
  [/^(mon(day)?|सोमवार|સોમવાર)/i, 1],
  [/^(tue(s(day)?)?|मंगलवार|મંગળવાર)/i, 2],
  [/^(wed(nesday)?|बुधवार|બુધવાર)/i, 3],
  [/^(thu(rs(day)?)?|गुरुवार|बृहस्पतिवार|ગુરુવાર)/i, 4],
  [/^(fri(day)?|शुक्रवार|શુક્રવાર)/i, 5],
  [/^(sat(urday)?|शनिवार|શનિવાર)/i, 6],
];
// Short English names only with something that makes them a day ("on Fri", "next Sat"), never on their own ("sat down").
const WEEKDAY_FULL = "sunday|monday|tuesday|wednesday|thursday|friday|saturday|रविवार|इतवार|सोमवार|मंगलवार|बुधवार|गुरुवार|बृहस्पतिवार|शुक्रवार|शनिवार|રવિવારે|સોમવારે|મંગળવારે|બુધવારે|ગુરુવારે|શુક્રવારે|શનિવારે|રવિવાર|સોમવાર|મંગળવાર|બુધવાર|ગુરુવાર|શુક્રવાર|શનિવાર";
const WEEKDAY_SHORT = "sun|mon|tues|tue|wed|thurs|thu|fri|sat";

const RULES: { id: string; re: RegExp; read: (m: RegExpExecArray) => Bare | null }[] = [
  // Days said as words.
  { id: "dayAfter", re: new RegExp(`${B}(day after tomorrow|day after tmrw)${E}`, "giu"), read: () => ({ t: "day", add: 2 }) },
  { id: "tomorrow", re: new RegExp(`${B}(tomorrow|tmrw|tmr|tomoz|tommorow|tommorrow)${E}`, "giu"), read: () => ({ t: "day", add: 1 }) },
  { id: "tonight", re: new RegExp(`${B}(tonight|tonite)${E}`, "giu"), read: () => ({ t: "part", part: "night" }) },
  { id: "today", re: new RegExp(`${B}(today)${E}`, "giu"), read: () => ({ t: "day", add: 0, weak: true }) },
  { id: "hiToday", re: new RegExp(`${B}(आज)${E}`, "gu"), read: () => ({ t: "day", add: 0, weak: true }) },
  { id: "hiKal", re: new RegExp(`${B}(कल)${E}`, "gu"), read: () => ({ t: "day", add: 1, weak: true }) },
  { id: "hiParson", re: new RegExp(`${B}(परसों)${E}`, "gu"), read: () => ({ t: "day", add: 2, weak: true }) },
  { id: "guToday", re: new RegExp(`${B}(આજે|આજ)${E}`, "gu"), read: () => ({ t: "day", add: 0, weak: true }) },
  { id: "guTomorrow", re: new RegExp(`${B}(આવતીકાલે|આવતી કાલે)${E}`, "gu"), read: () => ({ t: "day", add: 1 }) },
  { id: "guKale", re: new RegExp(`${B}(કાલે|કાલ)${E}`, "gu"), read: () => ({ t: "day", add: 1, weak: true }) },
  { id: "guParam", re: new RegExp(`${B}(પરમ દિવસે|પરમદિવસે)${E}`, "gu"), read: () => ({ t: "day", add: 2, weak: true }) },
  // Weekdays: a full name, or a short one after "on", "this" or "next".
  {
    id: "weekday", re: new RegExp(`${B}(?:(on|this|next|coming)\\s+)?(${WEEKDAY_FULL})(?:\\s*(?:को))?${E}`, "giu"),
    read: (m) => ({ t: "weekday", dow: WEEKDAYS.find(([re]) => re.test(m[2]))![1], next: /next/i.test(m[1] ?? "") }),
  },
  {
    id: "weekdayShort", re: new RegExp(`${B}(on|this|next|coming)\\s+(${WEEKDAY_SHORT})\\.?${E}`, "giu"),
    read: (m) => ({ t: "weekday", dow: WEEKDAYS.find(([re]) => re.test(m[2]))![1], next: /next/i.test(m[1]) }),
  },
  // "25 Dec", "25th December 2026", "२५ दिसंबर", "25 ડિસેમ્બર".
  {
    id: "dayMonth", re: new RegExp(`${B}([0-9०-९૦-૯]{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(${MONTH_WORDS})(?:ે|े)?\\.?(?:,?\\s*([0-9०-९૦-૯]{4}))?${E}`, "giu"),
    read: (m) => date(+plainDigits(m[1]), monthOf(m[2]), m[3] ? +plainDigits(m[3]) : undefined),
  },
  // "Dec 25", "December 25th, 2026".
  {
    id: "monthDay", re: new RegExp(`${B}(${MONTH_WORDS})\\.?\\s+([0-9]{1,2})(?:st|nd|rd|th)?(?:,?\\s*([0-9]{4}))?${E}`, "giu"),
    read: (m) => date(+m[2], monthOf(m[1]), m[3] ? +m[3] : undefined),
  },
  // "25/12", "25/12/2026", "25-12-26": day first, as India and Australia write it. Not a fraction: the month is 1 to 12.
  {
    id: "slashDate", re: new RegExp(`${B}([0-9]{1,2})[/-]([0-9]{1,2})(?:[/-]([0-9]{2}|[0-9]{4}))?${E}(?![/-][0-9])`, "gu"),
    // Without a year only with a slash and three digits or more ("31/12", "5/12"), so "1/2" and a score ("3-2") are not dates.
    read: (m) => (m[3] || (m[0].includes("/") && (m[1] + m[2]).length >= 3) ? date(+m[1], +m[2] - 1, m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : undefined) : null),
  },
  // Times: "5pm", "5:30 pm", "5.30pm", "17:30", "noon", "midnight", "5 o'clock".
  { id: "meridiem", re: new RegExp(`${B}([0-9]{1,2})(?:[:.]([0-5][0-9]))?\\s*(a\\.?m\\.?|p\\.?m\\.?)(?![\\p{L}])`, "giu"), read: (m) => time(+m[1], +(m[2] ?? 0), /p/i.test(m[3]) ? "pm" : "am") },
  { id: "colon", re: new RegExp(`${B}([01]?[0-9]|2[0-3]):([0-5][0-9])${E}(?!\\s*(?:a\\.?m|p\\.?m))`, "giu"), read: (m) => ({ ...time(+m[1], +m[2], null, m[1].length === 1)!, bare: m[1].length === 1 }) },
  { id: "oclock", re: new RegExp(`${B}([0-9]{1,2})\\s*o'?clock${E}`, "giu"), read: (m) => time(+m[1], 0, null, true) },
  { id: "atHour", re: new RegExp(`${B}(?:at|by|around|@)\\s+([0-9]{1,2})(?:[:.]([0-5][0-9]))?${E}(?!\\s*(?:a\\.?m|p\\.?m|%|[/:.-][0-9]|[\\p{L}]))`, "giu"), read: (m) => time(+m[1], +(m[2] ?? 0), null, !m[1].startsWith("0")) },
  { id: "noon", re: new RegExp(`${B}(noon|midday)${E}`, "giu"), read: () => time(12, 0, "pm") },
  { id: "midnight", re: new RegExp(`${B}(midnight)${E}`, "giu"), read: () => time(0, 0, "am") },
  // Hindi: "5 बजे", "5:30 बजे", "साढ़े 5 बजे" (half past), "सवा 5" (quarter past), "पौने 5" (quarter to).
  {
    id: "hiBaje", re: new RegExp(`${B}(?:(साढ़े|साढे|सवा|पौने)\\s*)?([0-9०-९]{1,2})(?:[:.]([0-5०-५][0-9०-९]))?\\s*(बजे|बजकर|बज)${E}`, "gu"),
    read: (m) => quarter(m[1], +plainDigits(m[2]), +(plainDigits(m[3] ?? "0"))),
  },
  { id: "hiQuarter", re: new RegExp(`${B}(?:(साढ़े|साढे|सवा|पौने)\\s+)([0-9०-९]{1,2})${E}`, "gu"), read: (m) => quarter(m[1], +plainDigits(m[2]), 0) },
  // Gujarati: "5 વાગ્યે", "સાડા 5 વાગ્યે", "સવા 5", "પોણા 5".
  {
    id: "guVagye", re: new RegExp(`${B}(?:(સાડા|સવા|પોણા)\\s*)?([0-9૦-૯]{1,2})(?:[:.]([0-5૦-૫][0-9૦-૯]))?\\s*(વાગ્યે|વાગે|વાગ્યા)${E}`, "gu"),
    read: (m) => quarter(m[1], +plainDigits(m[2]), +(plainDigits(m[3] ?? "0"))),
  },
  { id: "guQuarter", re: new RegExp(`${B}(?:(સાડા|સવા|પોણા)\\s+)([0-9૦-૯]{1,2})${E}`, "gu"), read: (m) => quarter(m[1], +plainDigits(m[2]), 0) },
  // Parts of the day, which set the morning or evening of a time beside them ("शाम 5 बजे", "સાંજે 7 વાગ્યે", "this evening").
  { id: "hiMorning", re: new RegExp(`${B}(सुबह|सवेरे|સવારે|સવાર)${E}`, "gu"), read: () => ({ t: "part", part: "morning", weak: true }) },
  { id: "hiNoon", re: new RegExp(`${B}(दोपहर|બપોરે|બપોર)${E}`, "gu"), read: () => ({ t: "part", part: "noon", weak: true }) },
  { id: "hiEvening", re: new RegExp(`${B}(शाम|સાંજે|સાંજ)${E}`, "gu"), read: () => ({ t: "part", part: "evening", weak: true }) },
  { id: "hiNight", re: new RegExp(`${B}(रात|રાત્રે|રાતે|રાત)${E}`, "gu"), read: () => ({ t: "part", part: "night", weak: true }) },
  { id: "enMorning", re: new RegExp(`${B}(this morning|in the morning)${E}`, "giu"), read: () => ({ t: "part", part: "morning" }) },
  { id: "enAfternoon", re: new RegExp(`${B}(this afternoon|in the afternoon)${E}`, "giu"), read: () => ({ t: "part", part: "noon" }) },
  { id: "enEvening", re: new RegExp(`${B}(this evening|in the evening)${E}`, "giu"), read: () => ({ t: "part", part: "evening" }) },
  { id: "bareMorning", re: new RegExp(`${B}(morning)${E}`, "giu"), read: () => ({ t: "part", part: "morning", weak: true }) },
  { id: "bareAfternoon", re: new RegExp(`${B}(afternoon)${E}`, "giu"), read: () => ({ t: "part", part: "noon", weak: true }) },
  { id: "bareEvening", re: new RegExp(`${B}(evening)${E}`, "giu"), read: () => ({ t: "part", part: "evening", weak: true }) },
  { id: "bareNight", re: new RegExp(`${B}(night)${E}`, "giu"), read: () => ({ t: "part", part: "night", weak: true }) },
];

function date(day: number, month: number, year?: number, slash = false): Bare | null {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  if (slash && day > 31) return null;
  if (year !== undefined && (year < 2000 || year > 2100)) return null;
  return { t: "date", day, month, year };
}

function time(h: number, m: number, meridiem: "am" | "pm" | null, loose = false): Bare | null {
  if (meridiem ? h < 1 || h > 12 : h > 23) return null;
  if (m > 59) return null;
  return { t: "time", h, m, meridiem, loose };
}

function quarter(word: string | undefined, h: number, m: number): Bare | null {
  if (h < 1 || h > 12) return null;
  if (!word) return { t: "time", h, m, meridiem: null, loose: true };
  if (/साढ़े|साढे|સાડા/.test(word)) return { t: "time", h, m: 30, meridiem: null, loose: true };
  if (/सवा|સવા/.test(word)) return { t: "time", h, m: 15, meridiem: null, loose: true };
  return { t: "time", h: h === 1 ? 12 : h - 1, m: 45, meridiem: null, loose: true };
}

// What may stand between two parts of one time: spaces, a comma, "at", "on", "by", "को", "ના", "ને", "के", "-".
const JOIN = /^[\s,]*(?:(?:at|on|by|around|@|को|के|की|ના|ને|ની|-)[\s,]*)?$/iu;

function parts(text: string): Part[] {
  const found: Part[] = [];
  for (const { re, read } of RULES) {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const v = read(m);
      if (v) found.push({ ...v, start: m.index, end: m.index + m[0].length } as Part);
    }
  }
  // Earliest first; of two that overlap, the longer wins.
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  const kept: Part[] = [];
  for (const p of found) {
    const last = kept[kept.length - 1];
    if (last && p.start < last.end) continue;
    kept.push(p);
  }
  return kept;
}

// Inside a web address, an email or a UPI ID nothing is a chip.
function shielded(text: string): [number, number][] {
  const out: [number, number][] = [];
  for (const m of text.matchAll(/(https?:\/\/\S+|\S+@\S+)/g)) out.push([m.index!, m.index! + m[0].length]);
  return out;
}

const DAY = 86_400_000;

function startOfDay(at: number): Date {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d;
}

// The hour a time means: with am or pm as said; with a part of the day, in that part; with neither, the likely one
// (1 to 7 is the afternoon or evening, as in "at 5"; 8 to 11 the morning).
function hourOf(t: Extract<Part, { t: "time" }>, part: Extract<Part, { t: "part" }>["part"] | null): number {
  if (t.meridiem === "am") return t.h % 12;
  if (t.meridiem === "pm") return (t.h % 12) + 12;
  if (t.h > 12 || t.h === 0) return t.h;
  if (part === "morning") return t.h % 12;
  if (part === "noon") return t.h === 12 ? 12 : t.h < 6 ? t.h + 12 : t.h;
  if (part === "evening") return (t.h % 12) + 12;
  if (part === "night") return t.h >= 6 && t.h <= 11 ? t.h + 12 : t.h === 12 ? 0 : t.h;
  if (!t.loose) return t.h; // "17:30", "09:00" as written
  return t.h >= 1 && t.h <= 7 ? t.h + 12 : t.h;
}

// "at 9" sent at 10 in the morning is tonight's 9, not tomorrow morning's: an hour from 8 to 11, said with nothing else,
// is whichever of the two comes next.
function nextOfTwo(t: Extract<Part, { t: "time" }>, d: Date, sent: number): Date {
  if (!t.loose || t.meridiem || t.h < 8 || t.h > 11) return d;
  if (d.getTime() > sent) return d;
  const evening = new Date(d.getTime());
  evening.setHours(t.h + 12, t.m, 0, 0);
  return evening;
}

const PART_HOUR = { morning: 9, noon: 13, evening: 18, night: 20 } as const;

function when(group: Part[], sent: number): { at: number; time: boolean } | null {
  const day = group.find((p) => p.t === "day") as Extract<Part, { t: "day" }> | undefined;
  const weekday = group.find((p) => p.t === "weekday") as Extract<Part, { t: "weekday" }> | undefined;
  const dated = group.find((p) => p.t === "date") as Extract<Part, { t: "date" }> | undefined;
  const t = group.find((p) => p.t === "time") as Extract<Part, { t: "time" }> | undefined;
  const said = group.find((p) => p.t === "part") as Extract<Part, { t: "part" }> | undefined;
  const part = said?.part ?? null;
  const hasDay = !!(day || weekday || dated);
  // A weak day word ("today", "कल") and a part of the day alone ("शाम") say too little; "tonight" alone says enough.
  if (!t && !hasDay && (!said || said.weak)) return null;
  if (t?.bare && !hasDay && !part) return null;
  if (!t && day?.weak && !part) return null;
  const base = startOfDay(sent);
  let d: Date;
  if (dated) {
    d = new Date(dated.year ?? base.getFullYear(), dated.month, dated.day);
    if (d.getDate() !== dated.day) return null; // 31 Feb
    if (dated.year === undefined && d.getTime() < base.getTime()) d = new Date(base.getFullYear() + 1, dated.month, dated.day);
  } else if (weekday) {
    let ahead = (weekday.dow - base.getDay() + 7) % 7;
    if (ahead === 0) ahead = 7;
    d = new Date(base.getTime());
    d.setDate(d.getDate() + ahead);
  } else if (day) {
    d = new Date(base.getTime());
    d.setDate(d.getDate() + day.add);
  } else {
    d = new Date(base.getTime());
  }
  if (!t) {
    if (part) d.setHours(PART_HOUR[part], 0, 0, 0);
    else return { at: d.getTime(), time: false };
    return { at: d.getTime(), time: true };
  }
  d.setHours(hourOf(t, part), t.m, 0, 0);
  if (!hasDay && !part) d = nextOfTwo(t, d, sent);
  // A time with no day is the next one after the message: "at 5" sent at 6 pm is tomorrow's.
  if (!hasDay && d.getTime() <= sent) d = new Date(d.getTime() + DAY);
  return { at: d.getTime(), time: true };
}

// The rupee amounts: "₹500", "Rs. 1,200", "INR 2k", "500 rupees", "500/-", "५०० रुपये", "500 રૂપિયા", "2 lakh".
const NUM = "([0-9०-९૦-૯]{1,3}(?:,[0-9०-९૦-૯]{2,3})+|[0-9०-९૦-૯]+)(?:\\.([0-9०-९૦-૯]{1,2}))?";
const SCALE = "(?:\\s*(k|thousand|lakh|lakhs|lac|lacs|crore|crores|cr|हज़ार|हजार|लाख|करोड़|હજાર|લાખ|કરોડ))?";
const MONEY: RegExp[] = [
  new RegExp(`(?:₹|${B}(?:rs\\.?|inr|rupees?)\\s*)\\s*${NUM}${SCALE}${E}`, "giu"),
  new RegExp(`${B}${NUM}${SCALE}\\s*(?:rupees?|rs\\.?|inr|रुपये|रुपए|रुपया|रु\\.?|રૂપિયા|રૂ\\.?)(?![\\p{L}\\p{M}])`, "giu"),
  new RegExp(`${B}${NUM}\\s*/-`, "gu"),
];
const SCALES: Record<string, number> = { k: 1e3, thousand: 1e3, हज़ार: 1e3, हजार: 1e3, હજાર: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, लाख: 1e5, લાખ: 1e5, crore: 1e7, crores: 1e7, cr: 1e7, करोड़: 1e7, કરોડ: 1e7 };
const UPI = /(?<![\w.-])([A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30})(?![\w@])/;

function money(text: string): MoneyChip[] {
  const out: MoneyChip[] = [];
  const upi = UPI.exec(text)?.[1];
  for (const re of MONEY) {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const whole = +plainDigits(m[1]).replace(/,/g, "");
      const cents = m[2] ? +plainDigits(m[2]).padEnd(2, "0") / 100 : 0;
      const scale = m[3] ? (SCALES[m[3].toLowerCase()] ?? 1) : 1;
      const rupees = Math.round((whole + cents) * scale * 100) / 100;
      if (!(rupees > 0) || rupees > 1e7) continue;
      out.push({ kind: "money", start: m.index, end: m.index + m[0].length, rupees, ...(upi ? { upi } : {}) });
    }
  }
  return out;
}

export function findChips(text: string, sent: number): Chip[] {
  if (!text || text.length > 4000) return [];
  const shields = shielded(text);
  const outside = (s: number, e: number) => !shields.some(([a, b]) => s < b && e > a);
  const coins = money(text).filter((c) => outside(c.start, c.end));
  const taken = (s: number, e: number) => coins.some((c) => s < c.end && e > c.start);
  const found = parts(text).filter((p) => outside(p.start, p.end) && !taken(p.start, p.end));
  // Parts next to each other, with only a joining word between, are one time: "tomorrow at 5pm", "शाम 5 बजे", "Fri 7:30pm".
  const groups: Part[][] = [];
  for (const p of found) {
    const g = groups[groups.length - 1];
    const last = g?.[g.length - 1];
    if (g && last && JOIN.test(text.slice(last.end, p.start)) && !g.some((q) => q.t === p.t || (isDay(q) && isDay(p)))) g.push(p);
    else groups.push([p]);
  }
  const chips: Chip[] = [...coins];
  for (const g of groups) {
    const w = when(g, sent);
    if (w) chips.push({ kind: "when", start: g[0].start, end: g[g.length - 1].end, ...w });
  }
  return chips.sort((a, b) => a.start - b.start);
}

function isDay(p: Part) {
  return p.t === "day" || p.t === "weekday" || p.t === "date";
}

// The patterns as written here, for the Android app's copy of these rules (scripts/chips-kotlin.mjs writes them into Kotlin,
// so the two read the same words).
export const CHIP_PATTERNS = {
  rules: RULES.map((r) => ({ id: r.id, source: r.re.source, fold: r.re.flags.includes("i") })),
  money: MONEY.map((re) => ({ source: re.source, fold: re.flags.includes("i") })),
  upi: UPI.source,
  join: JOIN.source,
};
