// Unit checks for repeating scheduled messages' times (lib/repeat.ts), in a time zone with summer time, so a day that is 23 or
// 25 hours long is crossed. No server needed:
//   TZ=Europe/London node --experimental-strip-types e2e/repeat-unit.mjs
process.env.TZ = process.env.TZ || "Europe/London";
const { nextAfter, occurrence, SERIES_AHEAD } = await import("../lib/repeat.ts");

let failures = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const at = (y, m, d, h = 9, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const clock = (t) => { const d = new Date(t); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

// Every day at 9:00 across the clocks going back (London, 25 October 2026).
const daily = Array.from({ length: 5 }, (_, n) => occurrence(at(2026, 10, 23), "daily", n));
check(daily.every((t) => clock(t) === "9:00"), "every day stays at 9:00 across the end of summer time", daily.map(clock).join(" "));
check(ymd(daily[4]) === "2026-10-27", "every day steps a calendar day at a time", ymd(daily[4]));

// Every week keeps the weekday.
const weekly = Array.from({ length: 6 }, (_, n) => new Date(occurrence(at(2026, 3, 20, 18, 30), "weekly", n)));
check(weekly.every((d) => d.getDay() === weekly[0].getDay() && clock(d.getTime()) === "18:30"), "every week keeps its weekday and time across the start of summer time");

// Every month on the 31st: the month's last day when it's shorter.
const monthly = Array.from({ length: 4 }, (_, n) => ymd(occurrence(at(2026, 1, 31), "monthly", n)));
check(monthly.join(" ") === "2026-1-31 2026-2-28 2026-3-31 2026-4-30", "every month on the 31st goes on a shorter month's last day", monthly.join(" "));

// Every year on 29 February: the 28th in other years.
const yearly = Array.from({ length: 5 }, (_, n) => ymd(occurrence(at(2028, 2, 29), "yearly", n)));
check(yearly.join(" ") === "2028-2-29 2029-2-28 2030-2-28 2031-2-28 2032-2-29", "every year on 29 February", yearly.join(" "));

// The next time after a gap: none of the passed ones, and the very next one.
for (const rule of ["daily", "weekly", "monthly", "yearly"]) {
  const anchor = at(2026, 1, 31, 7, 15);
  let ok = true;
  for (const days of [0, 1, 6, 30, 40, 400, 1100]) {
    const after = anchor + days * 86_400_000 + 1;
    const { n, at: next } = nextAfter(anchor, rule, after);
    if (!(next > after) || (n > 0 && occurrence(anchor, rule, n - 1) > after) || next !== occurrence(anchor, rule, n)) ok = false;
  }
  check(ok, `the first ${rule} time after a gap is the next one, not a later one`);
}

check(SERIES_AHEAD.daily === 14 && SERIES_AHEAD.weekly === 8, "a daily message keeps two weeks sealed ahead, a weekly one eight weeks");

process.exit(failures ? 1 : 0);
