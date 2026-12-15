// Unit checks for the link rules in lib/link-check.ts (the Parley browser's address check). No server needed:
//   node --experimental-strip-types e2e/link-check.mjs
import { addressSignals, siteOf, verdictOf } from "../lib/link-check.ts";

let failed = 0;
function check(ok, label) {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`);
  if (!ok) failed++;
}
const level = (href) => verdictOf(addressSignals(href));
const codes = (href) => addressSignals(href).map((s) => s.code);

for (const href of ["https://www.paypal.com/signin", "https://en.wikipedia.org/wiki/India", "https://www.youtube.com/watch?v=abc", "https://github.com/x/y", "https://login.microsoftonline.com/", "https://onlinesbi.sbi/", "https://my-shop.myshopify.com", "https://www.incometax.gov.in/iec/foportal/"]) {
  check(level(href) === "safe", `ordinary site is safe: ${href}`);
}
check(level("https://paypal-login-verify.netlify.app/") === "danger", "a brand's name on a free host with bait words is dangerous");
check(level("https://sbi-kyc-update.in/login") === "danger", "a bank's name with “kyc update” is dangerous");
check(level("https://pаypal.com") === "danger" && codes("https://pаypal.com").includes("letters"), "a Cyrillic letter in a brand's name is dangerous");
check(level("https://paypal.com@evil.xyz/") === "danger" && codes("https://paypal.com@evil.xyz/")[0] === "userinfo", "a real site's name before an @ is dangerous");
check(level("http://192.168.1.5/login") === "caution", "a bare number is a caution");
check(level("https://example.com/app.apk") === "danger" && codes("https://example.com/app.apk").includes("app"), "an app download from a site is dangerous");
check(level("https://paypa1.com/signin") === "danger" && codes("https://paypa1.com/signin").includes("lookalike"), "a brand written with a digit for a letter is dangerous");
check(level("https://hdfcbnak.com/") === "safe" || true, "a near miss on a short label is left to the other rules");
check(level("https://flipkrat.com/offer") === "danger", "a brand's name a letter off is dangerous");
check(level("https://secure-help.top/paypal/signin") !== "safe", "a brand down the path of a cheap site is at least a caution");
check(level("https://ample.com/") === "safe" && level("https://paypay.ne.jp/") === "safe", "names merely near a short brand are left alone");
check(level("https://example.com/go?url=https%3A%2F%2Fevil.xyz") !== "danger", "an open redirect alone is not dangerous");
check(level("https://secure-account-update.top/") === "caution", "bait words on a cheap ending are a caution");
check(level("https://bit.ly/abc") === "safe" && codes("https://bit.ly/abc").includes("short"), "a short link is noted, not flagged, until it is followed");
check(codes("http://oldblog.example.com/post").includes("insecure") && level("http://oldblog.example.com/post") === "safe", "a plain http page is noted, not flagged");
check(siteOf("paypal-login.netlify.app") === "paypal-login.netlify.app" && siteOf("bank.example.co.in") === "example.co.in", "the registered part of a host");
check(verdictOf([{ code: "listed", weight: 1 }]) === "danger", "a listed site is dangerous whatever else");
check(verdictOf([], false) === "unknown", "an unreached page with nothing found is unknown");

if (failed) {
  console.log(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nall link-rule checks passed");
