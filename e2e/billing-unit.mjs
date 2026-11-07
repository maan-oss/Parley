// Parley Plus's pure rules: the webhook signature, what a subscription grants and when, how prices read, the form Stripe takes,
// and which links the server will follow. No server or database is needed. Run with `npm run test:unit`.
import crypto from "node:crypto";
import { PAST_DUE_GRACE_MS, formatPrice, grantsPlus, isAppIcon, isAppTheme, isInterval, isPlusWallpaper, isPremiumAppIcon, isPremiumAppTheme, minorDigits, yearlySavingPercent } from "../lib/billing-rules.ts";
import { verifyStripeSignature, WEBHOOK_MAX_BYTES, WEBHOOK_TOLERANCE_SECONDS } from "../lib/server/stripe-signature.ts";
import { encodeForm, safeStripeUrl } from "../lib/server/stripe-form.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ----- Webhook signatures -----
const SECRET = "whsec_unit_test_secret_123456";
const BODY = JSON.stringify({ id: "evt_1", type: "customer.subscription.updated", created: 1_700_000_000, data: { object: { id: "sub_1" } } });
const NOW = 1_700_000_100_000;
const sign = (body, t, secret = SECRET) => `t=${t},v1=${crypto.createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
const t0 = Math.floor(NOW / 1000);

check(verifyStripeSignature(BODY, sign(BODY, t0), SECRET, NOW), "a correctly signed, fresh webhook is accepted");
check(!verifyStripeSignature(BODY, sign(BODY, t0, "whsec_other_secret_123456"), SECRET, NOW), "a webhook signed with another secret is refused");
check(!verifyStripeSignature(BODY.replace("sub_1", "sub_2"), sign(BODY, t0), SECRET, NOW), "a changed body is refused, even with its old signature");
check(!verifyStripeSignature(BODY, sign(BODY, t0 - WEBHOOK_TOLERANCE_SECONDS - 1), SECRET, NOW), "a signature older than the tolerance is refused (no replay later)");
check(!verifyStripeSignature(BODY, sign(BODY, t0 + WEBHOOK_TOLERANCE_SECONDS + 1), SECRET, NOW), "a signature from the future beyond the tolerance is refused");
check(verifyStripeSignature(BODY, sign(BODY, t0 - WEBHOOK_TOLERANCE_SECONDS), SECRET, NOW), "a signature exactly at the tolerance edge is accepted");
const good = sign(BODY, t0).split(",v1=")[1];
check(verifyStripeSignature(BODY, `t=${t0},v1=${"0".repeat(64)},v1=${good}`, SECRET, NOW), "with several v1 entries, one correct entry is enough");
check(!verifyStripeSignature(BODY, `t=${t0},v1=${"0".repeat(64)}`, SECRET, NOW), "a wrong v1 alone is refused");
check(!verifyStripeSignature(BODY, `t=${t0},v1=${good.slice(0, 60)}`, SECRET, NOW), "a truncated signature is refused");
check(!verifyStripeSignature(BODY, `t=${t0},v1=${good.toUpperCase().replace(/[A-F]/g, (c) => c.toLowerCase())}X`, SECRET, NOW), "a signature with stray characters is refused");
check(!verifyStripeSignature(BODY, null, SECRET, NOW), "no signature header is refused");
check(!verifyStripeSignature(BODY, `v1=${good}`, SECRET, NOW), "no timestamp is refused");
check(!verifyStripeSignature(BODY, `t=abc,v1=${good}`, SECRET, NOW), "a timestamp that is not a number is refused");
check(!verifyStripeSignature(BODY, sign(BODY, t0), "", NOW), "no secret configured means nothing is accepted");
check(!verifyStripeSignature(BODY, "t=".padEnd(2000, "9"), SECRET, NOW), "an oversized header is refused");
check(WEBHOOK_MAX_BYTES === 65_536, "the webhook body limit is 64 KB");

// ----- What a subscription grants -----
const D = 86_400_000;
const periodEnd = NOW + 10 * D;
check(grantsPlus({ status: "active", periodEnd, cancelAtEnd: false }, NOW), "an active subscription grants Plus");
check(grantsPlus({ status: "trialing", periodEnd, cancelAtEnd: false }, NOW), "a trial grants Plus");
check(grantsPlus({ status: "active", periodEnd: NOW - 1, cancelAtEnd: false }, NOW), "an active subscription whose renewal hasn't reported yet keeps Plus for the grace");
check(!grantsPlus({ status: "active", periodEnd: NOW - PAST_DUE_GRACE_MS - D, cancelAtEnd: false }, NOW), "...and that grace ends");
check(!grantsPlus({ status: "active", periodEnd: NOW - 1, cancelAtEnd: true }, NOW), "a cancelled active subscription gets no grace past its period end");
check(!grantsPlus({ status: "trialing", periodEnd: NOW - 1, cancelAtEnd: false }, NOW), "a trial gets no grace past its end");
check(grantsPlus({ status: "active", periodEnd, cancelAtEnd: true }, NOW), "a cancellation at period end keeps Plus until that end");
check(!grantsPlus({ status: "active", periodEnd, cancelAtEnd: true }, periodEnd + 1), "and Plus ends at that period end");
check(grantsPlus({ status: "past_due", periodEnd: NOW - D, cancelAtEnd: false }, NOW), "past due keeps Plus for the grace after a missed payment");
check(!grantsPlus({ status: "past_due", periodEnd: NOW - PAST_DUE_GRACE_MS - D, cancelAtEnd: false }, NOW), "past due ends after the grace");
check(PAST_DUE_GRACE_MS === 7 * D, "the past-due grace is seven days");
for (const status of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused", "", "ACTIVE"]) {
  check(!grantsPlus({ status, periodEnd, cancelAtEnd: false }, NOW), `status "${status}" grants nothing`);
}
check(!grantsPlus({ status: "active", periodEnd: Number.NaN, cancelAtEnd: false }, NOW), "a period end that isn't a number grants nothing");
check(!grantsPlus({ status: "active", periodEnd: 0, cancelAtEnd: false }, NOW), "a period end of zero grants nothing");

// ----- Looks and intervals -----
check(isPlusWallpaper("plus-dawn") && isPlusWallpaper("plus-blossom"), "plus- looks are Plus looks");
check(!isPlusWallpaper("sage") && !isPlusWallpaper("custom:40:93") && !isPlusWallpaper(undefined) && !isPlusWallpaper(7), "other looks are not");
check(isInterval("monthly") && isInterval("yearly") && !isInterval("lifetime") && !isInterval("Monthly") && !isInterval(undefined), "only monthly and yearly are plans");

// ----- Plus's colour sets and browser icons: closed lists, the default free -----
check(isAppTheme("ink") && isAppTheme("tide") && isAppTheme("rose"), "the default colours and the five Plus sets are known");
check(!isAppTheme("Tide") && !isAppTheme("") && !isAppTheme(undefined) && !isAppTheme("tide;x") && !isAppTheme(7), "other colour ids are refused, whatever they contain");
check(isAppIcon("default") && isAppIcon("dusk") && !isAppIcon("ink") && !isAppIcon("../x") && !isAppIcon(null), "icons: the default and five sets, nothing else");
check(!isPremiumAppTheme("ink") && isPremiumAppTheme("tide") && !isPremiumAppTheme("nope"), "only the five colour sets need Plus");
check(!isPremiumAppIcon("default") && isPremiumAppIcon("fern") && !isPremiumAppIcon("nope"), "only the five icons need Plus");

// ----- Prices -----
check(minorDigits("inr") === 2 && minorDigits("USD") === 2, "two decimals for rupees and dollars");
check(minorDigits("jpy") === 0 && minorDigits("KRW") === 0, "no decimals for yen and won");
check(minorDigits("KWD") === 3, "three decimals for dinar");
check(formatPrice(9900, "inr", "en-IN").includes("99"), "99 rupees reads as 99", formatPrice(9900, "inr", "en-IN"));
check(formatPrice(500, "jpy", "en").replace(/\s/g, "") === "¥500" || formatPrice(500, "jpy", "en").includes("500"), "500 yen is 500 (not 5)", formatPrice(500, "jpy", "en"));
check(formatPrice(1234, "kwd", "en").includes("1.234"), "1234 fils is 1.234 dinar", formatPrice(1234, "kwd", "en"));
check(formatPrice(999, "zzz", "en").includes("9.99"), "an unknown currency still shows the amount", formatPrice(999, "zzz", "en"));
check(yearlySavingPercent({ amount: 9900, currency: "inr" }, { amount: 99900, currency: "INR" }) === 16, "a yearly price 16% under twelve months saves 16%");
check(yearlySavingPercent({ amount: 9900, currency: "inr" }, { amount: 118800, currency: "inr" }) === 0, "no saving when the year costs the same");
check(yearlySavingPercent({ amount: 9900, currency: "inr" }, { amount: 1, currency: "usd" }) === 0, "prices in different currencies are not compared");
check(yearlySavingPercent({ amount: 9900, currency: "inr" }, { amount: 1, currency: "inr" }) === 90, "a saving is capped at 90%");
check(yearlySavingPercent({ amount: 0, currency: "inr" }, { amount: 100, currency: "inr" }) === 0, "a zero price saves nothing");

// ----- The form Stripe takes -----
check(encodeForm({ line_items: [{ price: "price_a", quantity: 1 }] }) === "line_items%5B0%5D%5Bprice%5D=price_a&line_items%5B0%5D%5Bquantity%5D=1", "arrays of objects are written as Stripe reads them");
check(encodeForm({ subscription_data: { metadata: { userId: "u1" } } }) === "subscription_data%5Bmetadata%5D%5BuserId%5D=u1", "nested objects are written out");
check(encodeForm({ a: undefined, b: null, c: "x" }) === "c=x", "undefined and null are left out");
check(encodeForm({ success_url: "https://x.test/a?b={CHECKOUT_SESSION_ID}" }).includes("%7BCHECKOUT_SESSION_ID%7D"), "the placeholder comes through encoded (Stripe decodes it)");
check(new URLSearchParams(encodeForm({ expand: ["subscription"] })).get("expand[0]") === "subscription", "an expand list is indexed");

// ----- Which links the server follows -----
const test = { apiBase: "http://127.0.0.1:3199/__stripe", live: false };
const live = { apiBase: "https://api.stripe.com", live: true };
check(safeStripeUrl(live, "https://checkout.stripe.com/c/pay/cs_live_abc"), "a Stripe checkout link is followed");
check(safeStripeUrl(live, "https://billing.stripe.com/p/session/x"), "a Stripe portal link is followed");
check(!safeStripeUrl(live, "https://evil.example/checkout"), "a link to another site is refused");
check(!safeStripeUrl(live, "https://checkout.stripe.com.evil.example/x"), "a look-alike host is refused");
check(!safeStripeUrl(live, "http://checkout.stripe.com/x"), "a plain http link is refused");
check(!safeStripeUrl(live, "https://user:pass@checkout.stripe.com/x"), "a link with credentials is refused");
check(!safeStripeUrl(live, "javascript:alert(1)"), "a script link is refused");
check(!safeStripeUrl(live, "not a url"), "a value that is not a link is refused");
check(!safeStripeUrl(live, "http://127.0.0.1:3199/__stripe/checkout/x"), "a live key never follows a link to a test host");
check(safeStripeUrl(test, "http://127.0.0.1:3199/__stripe/checkout/cs_test_x"), "a test key follows the test stand-in's link");
check(!safeStripeUrl(test, "https://evil.example/x"), "even a test key refuses another site");

if (failed) {
  console.log(`${failed} failed`);
  process.exitCode = 1;
} else {
  console.log("all billing rule checks passed");
}
