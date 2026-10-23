// Unit checks for the UPI payment card rules in lib/pay.ts. No server needed:
//   node --experimental-strip-types e2e/upi-rules.mjs
import { formatRupees, groupTyped, isVpa, moneyLocale, normalizeVpa, parseRupees, payView, readCard, readEntry, splitEvenly, upiLink, MAX_SHARE_PAISE } from "../lib/pay.ts";
import { scamScore, scamSignals, strangerWarning, WARNING_SCORE } from "../lib/scam.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const eq = (got, want, label) => check(JSON.stringify(got) === JSON.stringify(want), label, `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// ----- UPI IDs -----
for (const good of ["ada@okaxis", "9876543210@ybl", "ada.l-x_1@okhdfcbank", "shop@paytm"]) check(isVpa(good), `a UPI ID: ${good}`);
for (const bad of ["ada", "@okaxis", "ada@", "ada@@okaxis", "ada@ok axis", "ada@1bank", "javascript:alert(1)@x", "a@b", "ada@okaxis\n"]) check(!isVpa(bad), `not a UPI ID: ${JSON.stringify(bad)}`);
eq(normalizeVpa("  Ada.L@OkAxis "), "ada.l@okaxis", "a UPI ID is kept trimmed and in lower case");

// ----- Amounts -----
eq(parseRupees("250"), 25000, "₹250 is 25000 paise");
eq(parseRupees("1,00,000"), 10000000, "Indian grouping is read");
eq(parseRupees("250.5"), 25050, "one decimal");
eq(parseRupees("250.05"), 25005, "two decimals");
eq(parseRupees("250.055"), null, "three decimals are refused");
eq(parseRupees("abc"), null, "letters are refused");
eq(parseRupees(""), null, "nothing is not an amount");
eq(groupTyped("100000"), "1,00,000", "typed rupees are grouped the Indian way");
eq(groupTyped("12345678.999"), "12,34,567.99", "at most seven rupee digits and two decimals as typed");
eq(groupTyped("007"), "7", "leading zeros go");
eq(groupTyped(".5"), "0.5", "a decimal without rupees");
eq(groupTyped("2a5b0"), "250", "anything but digits and a dot is dropped");

// ----- Money -----
eq(moneyLocale("hi", "hi"), "hi-IN-u-nu-latn", "Hindi writes rupees the Indian way with 0–9");
eq(moneyLocale("en", "en-AU", "en-IN"), "en-IN", "English follows the device: India");
eq(moneyLocale("en", "en-AU", "en-US"), "en-US", "English follows the device: United States");
eq(moneyLocale("fr", "fr", "en-US"), "fr", "a device in another language leaves the language's own locale");
eq(formatRupees(10000000, "hi-IN-u-nu-latn"), "₹1,00,000", "₹1,00,000 in Hindi");
eq(formatRupees(10000000, "en-IN"), "₹1,00,000", "₹1,00,000 in Indian English");
eq(formatRupees(25050, "en-IN"), "₹250.50", "paise show when there are some");
eq(formatRupees(25000, "en-IN"), "₹250", "whole rupees show without .00");
check(/^₹\s?১,০০,০০০$|^₹1,00,000$/.test(formatRupees(10000000, "bn-IN-u-nu-latn")) && !/[০-৯]/.test(formatRupees(10000000, "bn-IN-u-nu-latn")), "Bengali amounts use 0–9", formatRupees(10000000, "bn-IN-u-nu-latn"));

// ----- The link -----
eq(upiLink({ vpa: "ada@okaxis", name: "Ada Lovelace", amount: 25000, note: "Dinner & drinks" }), "upi://pay?pa=ada@okaxis&pn=Ada%20Lovelace&am=250.00&tn=Dinner%20%26%20drinks&cu=INR", "the link: pa, pn, am, tn, cu in NPCI's order, %20 for spaces");
eq(upiLink({ vpa: "ada@okaxis", name: "Ada", amount: 25005 }), "upi://pay?pa=ada@okaxis&pn=Ada&am=250.05&cu=INR", "no note, no tn");
eq(upiLink({ vpa: "ada@okaxis", name: "Ada" }), "upi://pay?pa=ada@okaxis&pn=Ada&cu=INR", "no amount, no am (your own QR code)");
eq(upiLink({ vpa: "ada@okaxis", name: "", amount: 100 }), "upi://pay?pa=ada@okaxis&pn=ada@okaxis&am=1.00&cu=INR", "a missing name falls back to the UPI ID");
check(!upiLink({ vpa: "ada@okaxis", name: "A\nB", amount: 100, note: "x y" }).match(/%0A|%E2%80%A8/), "control characters never reach the link");
eq(upiLink({ vpa: "ada@okaxis", name: "Ada", amount: 100, note: "it's (50%)!" }), "upi://pay?pa=ada@okaxis&pn=Ada&am=1.00&tn=it%27s%20%2850%25%29%21&cu=INR", "RFC 3986 reserved characters are encoded");

// ----- Cards -----
const req = { v: 1, type: "request", amount: 25000, note: "Dinner", vpa: "ada@okaxis", name: "Ada" };
eq(readCard(req), req, "a request card reads");
eq(readCard({ ...req, vpa: "not a vpa" }), null, "a card with a bad UPI ID doesn't read");
eq(readCard({ ...req, vpa: undefined, name: undefined }), null, "a request needs a UPI ID");
eq(readCard({ ...req, amount: MAX_SHARE_PAISE + 1 }), null, "more than ₹1,00,000 in one payment doesn't read");
eq(readCard({ ...req, amount: 50 }), null, "less than ₹1 doesn't read");
eq(readCard({ ...req, amount: 2.5 }), null, "fractions of a paisa don't read");
eq(readCard({ v: 1, type: "send", amount: 50000, to: "u_ben" }), { v: 1, type: "send", amount: 50000, to: "u_ben" }, "a send card without a UPI ID (asking for one) reads");
eq(readCard({ ...req, amount: 100000, split: [{ id: "a", amount: 25000 }, { id: "b", amount: 25000 }] }), null, "a split must add up to the card's amount");
eq(readCard({ ...req, amount: 50000, split: [{ id: "a", amount: 25000 }, { id: "a", amount: 25000 }] }), null, "a split names each person once");
check(readCard({ ...req, amount: 50000, split: [{ id: "a", amount: 25000 }, { id: "b", amount: 25000 }] })?.split?.length === 2, "a split reads");
eq(readEntry({ v: 1, at: 5, paid: 6, utr: "4123 5678\n9012", got: { a: 7, "": 3 }, vpa: "x" }), { v: 1, at: 5, paid: 6, utr: "4123 5678 9012", got: { a: 7 } }, "an entry keeps only well-formed fields");

// ----- Where a card stands -----
const A = "u_ada", B = "u_ben", C = "u_cy";
let v = payView(req, A, [A, B], {});
eq(v.rows.map((r) => [r.id, r.state]), [[B, "due"]], "a one-to-one request: the other person owes it");
v = payView(req, A, [A, B], { [B]: { v: 1, at: 1, paid: 10 } });
eq(v.rows[0].state, "paid", "the payer says paid");
v = payView(req, A, [A, B], { [B]: { v: 1, at: 1, paid: 10 }, [A]: { v: 1, at: 2, got: { [B]: 11 } } });
eq([v.rows[0].state, v.received], ["received", 25000], "the person paid confirms it");
v = payView(req, A, [A, B], { [B]: { v: 1, at: 1, paid: 10 }, [A]: { v: 1, at: 2, missed: { [B]: 11 } } });
eq(v.rows[0].state, "missing", "the person paid says it hasn't arrived");
v = payView(req, A, [A, B], { [B]: { v: 1, at: 1, paid: 12 }, [A]: { v: 1, at: 2, missed: { [B]: 11 } } });
eq(v.rows[0].state, "paid", "paid again after 'not received' is paid");
v = payView(req, A, [A, B], { [B]: { v: 1, at: 1, got: { [B]: 10 }, cancelled: 9 } });
eq([v.rows[0].state, v.cancelled], ["due", null], "a payer can't mark their own payment received, nor cancel someone else's card");
v = payView(req, A, [A, B], { [A]: { v: 1, at: 1, paid: 10 } });
eq(v.rows[0].state, "due", "the person paid can't say the payer paid");
v = payView(req, A, [A, B], { [A]: { v: 1, at: 1, cancelled: 10 } });
eq(v.cancelled, 10, "the maker cancels");
const send = { v: 1, type: "send", amount: 50000, to: B };
v = payView(send, A, [A, B], {});
eq([v.payee, v.vpa, v.rows[0].id], [B, undefined, A], "a send card waits for the payee's UPI ID");
v = payView(send, A, [A, B], { [C]: { v: 1, at: 1, vpa: "cy@ybl", name: "Cy" } });
eq(v.vpa, undefined, "only the payee can give their UPI ID");
v = payView(send, A, [A, B], { [B]: { v: 1, at: 1, vpa: "ben@okicici", name: "Ben" } });
eq([v.vpa, v.name], ["ben@okicici", "Ben"], "the payee answers with their UPI ID");
v = payView({ ...send, vpa: "ben@okicici", name: "Ben" }, A, [A, B], { [B]: { v: 1, at: 1, vpa: "evil@ybl" } });
eq(v.vpa, "ben@okicici", "a UPI ID on the card itself stands");
const split = { ...req, amount: 100000, split: [{ id: B, amount: 25000 }, { id: C, amount: 25000 }, { id: "u_di", amount: 50000 }] };
v = payView(split, A, [A, B, C, "u_di"], { [B]: { v: 1, at: 1, paid: 5 }, [C]: { v: 1, at: 1, paid: 5 }, [A]: { v: 1, at: 2, got: { [B]: 6, u_di: 7 } } });
eq([v.received, v.total, v.rows.map((r) => r.state)], [75000, 100000, ["received", "paid", "received"]], "a split's tally: ₹750 of ₹1,000 received");

// ----- Splitting -----
eq(splitEvenly(100000, [B, C, "d"], true), [{ id: B, amount: 25000 }, { id: C, amount: 25000 }, { id: "d", amount: 25000 }], "₹1,000 between you and three others: ₹250 each");
eq(splitEvenly(100000, [B, C, "d"], false), [{ id: B, amount: 33334 }, { id: C, amount: 33333 }, { id: "d", amount: 33333 }], "₹1,000 between three: the left-over paisa goes to the first");
eq(splitEvenly(100000, [B, C], true).map((s) => s.amount), [33333, 33333], "with you in it, the left-over paise are yours");

// ----- The scam rules -----
check(strangerWarning({ myId: "me", senderId: B, messages: [{ senderId: B, kind: "payment", body: "", deleted: false }] }), "a stranger's payment card alone warns");
check(!strangerWarning({ myId: "me", senderId: B, messages: [{ senderId: B, kind: "payment", body: "", deleted: false }, { senderId: "me", kind: "text", body: "hi", deleted: false }] }), "not once you've replied");
check(scamScore(["moneyRequest"]) >= WARNING_SCORE, "a money request weighs enough to warn by itself");
check(!scamSignals(["moneyRequest"]).includes("moneyRequest"), "the word itself isn't the sign; the card is");

console.log(failed === 0 ? "UPI RULES PASS" : `UPI RULES ${failed} FAILED`);
process.exitCode = failed ? 1 : 0;
