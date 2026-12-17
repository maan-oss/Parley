// Dates, times and rupee amounts found in messages (lib/chips.ts): fifty examples in English, Hindi and Gujarati, each with
// what is marked and what it means. The Android app's rules (Chips.kt) are held to the same file: e2e/chips-cases.json.
// No server needed:   TZ=Asia/Kolkata node --experimental-strip-types e2e/chips-unit.mjs
import { readFileSync } from "node:fs";
process.env.TZ = process.env.TZ || "Asia/Kolkata";
const { findChips } = await import("../lib/chips.ts");

const { sent: sentAt, cases } = JSON.parse(readFileSync(new URL("./chips-cases.json", import.meta.url), "utf8"));
const [y, mo, d, h, mi] = sentAt;
const sent = new Date(y, mo - 1, d, h, mi).getTime();
const pad = (n) => String(n).padStart(2, "0");
const say = (text, c) => {
  const words = text.slice(c.start, c.end);
  if (c.kind === "money") return `₹${c.rupees}${c.upi ? ` to ${c.upi}` : ""} "${words}"`;
  const t = new Date(c.at);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}${c.time ? ` ${pad(t.getHours())}:${pad(t.getMinutes())}` : ""} "${words}"`;
};
let failures = 0;
for (const [text, want] of cases) {
  const got = findChips(text, sent).map((c) => say(text, c));
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${text}${ok ? "" : `\n     want ${JSON.stringify(want)}\n     got  ${JSON.stringify(got)}`}`);
}
console.log(`${cases.length - failures} of ${cases.length}`);
process.exit(failures ? 1 : 0);
