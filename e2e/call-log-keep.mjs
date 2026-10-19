// Settings → Chats → Call history: call logs older than the chosen time are dropped, and "Off" keeps them all. The server
// applies this rule every time it reads a person's saved copy (lib/server/docs.ts, through keptCallLogs).
// Run with: node --experimental-strip-types e2e/call-log-keep.mjs
import { keptCallLogs } from "../lib/server/retention.ts";

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Calls made this many days ago, under the given setting. Everything else in the copy is empty.
const kept = (callLogKeep, agesInDays) => {
  const calls = agesInDays.map((days, i) => ({ id: `call-${i}`, at: now - days * DAY }));
  return keptCallLogs(calls, callLogKeep, now).map((c) => c.id);
};

const ages = [0.5, 2, 8, 100];
const all = ["call-0", "call-1", "call-2", "call-3"];
log(JSON.stringify(kept("off", ages)) === JSON.stringify(all), "Off keeps every call log", JSON.stringify(kept("off", ages)));
log(JSON.stringify(kept("24h", ages)) === JSON.stringify(["call-0"]), "24 hours keeps only the call made in the last day", JSON.stringify(kept("24h", ages)));
log(JSON.stringify(kept("7d", ages)) === JSON.stringify(["call-0", "call-1"]), "7 days drops the call from 8 days ago", JSON.stringify(kept("7d", ages)));
log(JSON.stringify(kept("90d", ages)) === JSON.stringify(["call-0", "call-1", "call-2"]), "90 days drops only the call from 100 days ago", JSON.stringify(kept("90d", ages)));
log(JSON.stringify(kept("off", [])) === "[]", "an empty history stays empty");

if (failed > 0) {
  console.log(`${failed} check(s) failed.`);
  process.exit(1);
}
console.log("All call-log retention checks passed.");
