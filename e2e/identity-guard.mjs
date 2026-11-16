// Unit checks for lib/identity-guard.ts (a stranger copying a contact's name, and private numbers on their way out) and for the
// "new number" rule in lib/scam.ts. No server needed:
//   node --experimental-strip-types e2e/identity-guard.mjs
import { copiedName, nameKey, privateIn } from "../lib/identity-guard.ts";
import { claimsNewNumber, looksLikeScam } from "../lib/scam.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const contacts = [
  { id: "ben", name: "Ben Carter" },
  { id: "mum", name: "Mum" },
  { id: "priya", name: "Priya Sharma" },
];
// Names that copy a contact: other alphabets' letters, case, marks and emoji, one letter off in a long name.
for (const [name, want] of [
  ["Bеn Cаrter", "ben"],
  ["ben carter 🙂", "ben"],
  ["BEN. CARTER", "ben"],
  ["Ben Cartar", "ben"],
  ["Mum", "mum"],
  ["Priya  Sharma", "priya"],
]) {
  check(copiedName({ id: "x", name }, contacts)?.id === want, `"${name}" copies ${want}`);
}
// Names that don't: different people, a contact's own account, names too short to tell apart.
for (const name of ["Ben Carver Smith", "Benjamin", "Sam", "Al"]) check(copiedName({ id: "x", name }, contacts) === null, `"${name}" copies no one`);
check(copiedName({ id: "ben", name: "Ben Carter" }, contacts) === null, "a contact never copies themselves");
check(nameKey("Bеn Cаrter") === "bencarter", "lookalike letters read as Latin");

// Private numbers.
for (const [text, risk, want] of [
  ["4111 1111 1111 1111", false, "card"],
  ["card 4532-0151-1283-0366 exp 04/29", false, "card"],
  ["my password is hunter22", false, "password"],
  ["UPI PIN: 4821", false, "password"],
  ["ABCPE1234F", false, "pan"],
  ["2363 4876 8105", false, null],
  ["my tfn is 123 456 782", false, "tfn"],
  ["ssn 123-45-6789", false, "ssn"],
  ["482916", true, "code"],
  ["the code is 552 019", true, "code"],
]) {
  check(privateIn(text, risk) === want, `"${text}" → ${want}`, String(privateIn(text, risk)));
}
// Ordinary messages that must never ask.
for (const [text, risk] of [
  ["call me on 0412 345 678", false],
  ["+61 412 345 678", true],
  ["482916", false],
  ["see you at 7", true],
  ["it costs 2500", true],
  ["order 1234567890123", false],
  ["123 456 782", false],
]) {
  check(privateIn(text, risk) === null, `"${text}" asks nothing`, String(privateIn(text, risk)));
}

// "Hi Mum, this is my new number" warns by itself; an ordinary hello doesn't.
check(looksLikeScam(["Hi Mum, this is my new number, I dropped my phone in the toilet"]), "the new-number opener warns");
check(claimsNewNumber(["hi mum it's me, lost my phone"]), "the new-number kind is named");
check(!looksLikeScam(["Hi, it's Gil from the book club, see you Saturday"]), "an ordinary hello doesn't warn");
check(looksLikeScam(["Install AnyDesk so I can fix your bank app"]), "a remote-control app warns with the bank");

console.log(failed ? `${failed} FAILED` : "ALL PASSED");
process.exit(failed ? 1 : 0);
