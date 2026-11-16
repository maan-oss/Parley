// Unit checks for slow mode's rules (lib/slow-mode.ts): which waits are allowed, how long is left, and how the countdown reads.
//   node --experimental-strip-types e2e/slow-mode-unit.mjs
import { SLOW_STEPS, formatWait, slowStep, slowWaitMs } from "../lib/slow-mode.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

check(SLOW_STEPS.join(",") === "0,10,30,60,300,900,3600", "the waits are off, 10s, 30s, 1m, 5m, 15m and 1h", SLOW_STEPS.join(","));
check(slowStep(30) === 30, "a step is kept as it is");
check(slowStep("60") === 60, "a stored number read as text is still a step", `${slowStep("60")}`);
check(slowStep(45) === 0, "a wait that isn't a step is off, so it can't hold anyone back");
check(slowStep(undefined) === 0 && slowStep(null) === 0, "a missing value is off");

check(slowWaitMs(1_000, 0, 2_000) === 0, "with slow mode off there is never a wait");
check(slowWaitMs(undefined, 30, 2_000) === 0, "someone who has never sent may send");
check(slowWaitMs(1_000, 30, 1_000) === 30_000, "the full wait just after a message", `${slowWaitMs(1_000, 30, 1_000)}`);
check(slowWaitMs(1_000, 30, 11_000) === 20_000, "ten seconds in, twenty are left", `${slowWaitMs(1_000, 30, 11_000)}`);
check(slowWaitMs(1_000, 30, 31_000) === 0, "once the wait has passed, the member may send");
check(slowWaitMs(1_000, 30, 90_000) === 0, "long after, nothing is left and it never goes negative");

check(formatWait(30_000) === "0:30", "30 seconds reads 0:30", formatWait(30_000));
check(formatWait(61_000) === "1:01", "61 seconds reads 1:01", formatWait(61_000));
check(formatWait(29_100) === "0:30", "a part second rounds up, so the count never reads 0:00 while waiting", formatWait(29_100));
check(formatWait(3_661_000) === "1:01:01", "an hour reads h:mm:ss", formatWait(3_661_000));

if (failed > 0) {
  console.log(`${failed} FAILED`);
  process.exit(1);
}
console.log("OK: all slow mode checks pass");
