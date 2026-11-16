// Unit checks for the SIM-binding rule's policy (lib/session-policy.ts): how long a browser's and the app's sessions last, which
// accounts are tied to a SIM, and what a phone's SIM list has to say. The phone-number checks run the real normaliser
// (lib/server/phone.ts), so the stored form is the one the server writes. No server needed:
//   node --experimental-strip-types e2e/sim-binding-unit.mjs
import {
  APP_MARK,
  APP_SESSION_MS,
  SIM_GRACE_MS,
  WEB_SESSION_MS,
  isIndianMobile,
  needsAppLink,
  sessionEnded,
  sessionKindOf,
  sessionLifetimeMs,
  simGraceOver,
  simReported,
  validSimId,
} from "../lib/session-policy.ts";
import { readingCountries, storedFromTyped } from "../lib/server/phone.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// ----- Browsers and the app -----
const chrome = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
const appWebView = `${chrome.replace("Version/", "")} ${APP_MARK}/1.0`;
check(sessionKindOf(chrome) === "web", "a browser's user agent is a web session");
check(sessionKindOf(appWebView) === "app", "the Parley app's user agent (with its mark) is an app session");
check(sessionKindOf("") === "web", "an empty user agent is a web session");

// ----- Lifetimes -----
check(WEB_SESSION_MS === 6 * HOUR, "a browser's session lasts six hours", `${WEB_SESSION_MS / HOUR} h`);
check(sessionLifetimeMs("web") === 6 * HOUR && sessionLifetimeMs("app") === APP_SESSION_MS, "the lifetime follows the session's kind");
check(APP_SESSION_MS === 90 * DAY, "the app keeps its 90 days");

const t0 = 1_700_000_000_000;
check(!sessionEnded("web", t0, t0 + 6 * HOUR), "a browser session at exactly six hours is still open");
check(sessionEnded("web", t0, t0 + 6 * HOUR + 1), "a browser session one millisecond past six hours has ended");
check(!sessionEnded("web", t0, t0 + 5 * HOUR + 59 * 60_000), "a browser session at 5 h 59 min is still open");
check(sessionEnded("web", t0, t0 + 7 * HOUR), "a browser session at seven hours has ended, even if it was in use");
check(!sessionEnded("app", t0, t0 + 7 * HOUR), "an app session at seven hours is still open");
check(!sessionEnded("app", t0, t0 + 89 * DAY), "an app session at 89 days is still open");
check(sessionEnded("app", t0, t0 + 91 * DAY), "an app session at 91 days has ended");
check(!sessionEnded("app", t0, t0 + 200 * DAY, t0 + 150 * DAY), "an app session used 50 days ago is still open, however old it is");
check(sessionEnded("app", t0, t0 + 200 * DAY, t0 + 100 * DAY), "an app session unused for 100 days has ended");
check(sessionEnded("web", t0, t0 + 7 * HOUR, t0 + 7 * HOUR), "a browser session's use doesn't extend its six hours");

// ----- Accounts tied to a SIM: Indian mobile numbers, as stored -----
check(isIndianMobile("919876543210"), "an Indian mobile as stored (91, then 6 to 9) is tied to a SIM");
check(isIndianMobile("919123456789"), "an Indian mobile starting 9 is tied to a SIM");
check(!isIndianMobile("915123456789"), "an Indian number starting 5 (not a mobile) is not tied to a SIM");
check(!isIndianMobile("91987654321"), "an Indian number one digit short is not tied to a SIM");
check(!isIndianMobile("14155550100"), "a US number is not tied to a SIM");
check(!isIndianMobile("447911123456"), "a UK number is not tied to a SIM");
check(!isIndianMobile(""), "an empty number is not tied to a SIM");
check(!isIndianMobile(null) && !isIndianMobile(undefined), "a missing number is not tied to a SIM");

// What the server stores for numbers typed in each way: an Indian number, typed with or without +91 or 0, is tied; others aren't.
const stored = (typed, region) => storedFromTyped(typed, readingCountries(null, region));
check(isIndianMobile(stored("+91 98765 43210", null)), "typed as +91 98765 43210, it is stored as an Indian mobile", String(stored("+91 98765 43210", null)));
check(isIndianMobile(stored("09876543210", "IN")), "typed with a leading 0 in India, it is stored as an Indian mobile", String(stored("09876543210", "IN")));
check(isIndianMobile(stored("98765 43210", "IN")), "typed without a code in India, it is stored as an Indian mobile", String(stored("98765 43210", "IN")));
check(!isIndianMobile(stored("+1 415 555 0100", null)), "a US number typed in full is not tied to a SIM", String(stored("+1 415 555 0100", null)));

// ----- The phone's SIM list -----
const sims = [
  { id: "4", slot: 0, embedded: false, carrier: "Jio" },
  { id: "7", slot: 1, embedded: true, carrier: "Airtel" },
];
check(simReported("7", sims), "a SIM still in the phone is reported (an eSIM here)");
check(simReported("4", sims), "a physical SIM still in the phone is reported");
check(!simReported("9", sims), "a SIM that is no longer in the phone is not reported");
check(!simReported("4", []), "an empty list reports no SIM (the SIM was taken out)");
check(!simReported("4", [{ id: "40", slot: 0, embedded: false, carrier: "Jio" }]), "an id that only starts the same is a different SIM");

// ----- Ids sent by the app -----
check(validSimId("4") && validSimId("2147483647"), "a subscription id of digits is accepted");
check(!validSimId("") && !validSimId("abc") && !validSimId("12345678901") && !validSimId(7), "an empty, non-digit, too-long or non-string id is refused");

// ----- The hour a tied SIM may be out of the phone (components/parley/sim-gate.tsx) -----
const since = 1_000_000;
check(SIM_GRACE_MS === HOUR, "a SIM may be out of the phone for an hour before the app covers itself");
check(!simGraceOver(since, since), "the grace has not run out the moment the SIM is first missing");
check(!simGraceOver(since, since + HOUR - 1), "the grace has not run out a second before the hour");
check(simGraceOver(since, since + HOUR), "the grace has run out at the hour");
check(simGraceOver(since, since + 3 * HOUR), "and stays run out");

// ----- A browser's sign-in for an account with an Indian number (app/actions.ts: browserSignInRefused) -----
check(needsAppLink("web", "919876543210"), "a browser's sign-in for an Indian number is refused: the app links it");
check(!needsAppLink("app", "919876543210"), "the Android or iOS app keeps its own sign-in for an Indian number");
check(!needsAppLink("web", "14155550123"), "a browser's sign-in for a number from another country is not refused");
check(!needsAppLink("web", null) && !needsAppLink("web", undefined), "a browser's sign-in for an account with no number is not refused");

console.log(failed ? `${failed} check(s) failed` : "all passed");
process.exitCode = failed ? 1 : 0;
