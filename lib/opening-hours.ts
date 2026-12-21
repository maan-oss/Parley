// OpenStreetMap's opening hours, read well enough for a place card: whether it is open now, and when it next closes or opens.
// The common forms only: "24/7", and rules like "Mo-Fr 07:00-18:00; Sa,Su 08:00-14:00", "Mo-Su 09:00-12:00,13:00-17:00",
// "Su off", a bare "08:00-17:00" for every day. Anything else (holidays, months, sunrise) is left unread: null.

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
type Span = { from: number; to: number };

function daysOf(spec: string): number[] | null {
  const out: number[] = [];
  for (const part of spec.split(",")) {
    const m = /^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?$/.exec(part.trim());
    if (!m) return null;
    const a = DAYS.indexOf(m[1]);
    const b = m[2] ? DAYS.indexOf(m[2]) : a;
    for (let d = a; ; d = (d + 1) % 7) {
      out.push(d);
      if (d === b) break;
    }
  }
  return out;
}
function spansOf(spec: string): Span[] | null {
  if (spec.trim() === "off" || spec.trim() === "closed") return [];
  const out: Span[] = [];
  for (const part of spec.split(",")) {
    const m = /^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/.exec(part.trim());
    if (!m) return null;
    const from = +m[1] * 60 + +m[2];
    let to = +m[3] * 60 + +m[4];
    if (to <= from) to += 24 * 60;
    out.push({ from, to });
  }
  return out;
}

// Each day of the week (Monday first) and its open spans in minutes from that day's midnight (a span may run past midnight).
export function weekOf(hours: string): Span[][] | null {
  const h = hours.trim();
  if (h === "24/7") return Array.from({ length: 7 }, () => [{ from: 0, to: 24 * 60 }]);
  const week: Span[][] = Array.from({ length: 7 }, () => []);
  for (const raw of h.split(";")) {
    const rule = raw.trim();
    if (!rule || /^PH\b/.test(rule)) continue;
    const m = /^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*)?\s*(.*)$/.exec(rule);
    if (!m) return null;
    const days = m[1] ? daysOf(m[1]) : [0, 1, 2, 3, 4, 5, 6];
    const spans = spansOf(m[2] || "00:00-24:00");
    if (!days || !spans) return null;
    for (const d of days) week[d] = spans;
  }
  return week;
}

export type OpenNow = { open: true; closesAt: Date | null } | { open: false; opensAt: Date | null };

// Open now, and until when; or closed, and when it opens next (within a week).
export function openNow(hours: string, now = new Date()): OpenNow | null {
  const week = weekOf(hours);
  if (!week) return null;
  const today = (now.getDay() + 6) % 7;
  const minute = now.getHours() * 60 + now.getMinutes();
  const at = (dayOffset: number, m: number) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + dayOffset);
    return new Date(d.getTime() + m * 60_000);
  };
  // Yesterday's span running past midnight counts too.
  const y = (today + 6) % 7;
  for (const s of week[y]) if (s.to > 24 * 60 && minute < s.to - 24 * 60) return { open: true, closesAt: at(-1, s.to) };
  for (const s of week[today]) if (minute >= s.from && minute < s.to) return { open: true, closesAt: s.to >= 24 * 60 && s.from === 0 && week.every((d) => d.some((x) => x.from === 0 && x.to >= 24 * 60)) ? null : at(0, s.to) };
  for (let k = 0; k < 8; k++) {
    const d = (today + k) % 7;
    const next = week[d].filter((s) => k > 0 || s.from > minute).sort((a, b) => a.from - b.from)[0];
    if (next) return { open: false, opensAt: at(k, next.from) };
  }
  return { open: false, opensAt: null };
}
