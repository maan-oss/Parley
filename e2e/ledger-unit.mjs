// Who owes who (lib/ledger.ts): the sums, held to the same cases as the app's (native/android LedgerTest.kt), and which messages may
// say anything about money. Needs no server.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ledger, moneyIn } from "../lib/ledger.ts";
import { outlived } from "../lib/server/retention.ts";

for (const c of JSON.parse(readFileSync(new URL("./ledger-cases.json", import.meta.url), "utf8"))) {
  const l = ledger(c.items.map((x) => ({ chatId: "c", ...x })));
  assert.deepEqual(l.pairs.map((p) => `${p.a} ${p.b} ${p.cur} ${p.net} back ${p.back}`).sort(), c.pairs, c.name);
  assert.deepEqual(Object.fromEntries([...l.shares].map(([id, s]) => [id, s.map((q) => `${q.from}>${q.to} ${q.left}/${q.cents}`)])), c.left, c.name);
  for (const p of l.pairs) assert.equal(p.lines.at(-1).after, p.net, c.name);
  console.log("PASS", c.name);
}

const m = (senderId, meta) => ({ id: "m", chatId: "c", kind: "text", senderId, createdAt: 1, meta });
const bill = (ids, more = {}) => ({ bill: { what: "x", cents: 100, cur: "AUD", ids, ...more } });
assert.deepEqual(moneyIn(m("a", bill(["a", "b"])), ["a", "b"], false).bill.shares, [50, 50]);
assert.equal(moneyIn(m("a", bill(["z", "b"])), ["a", "b"], false), null, "someone who isn't in the chat");
assert.equal(moneyIn(m("c", bill(["a", "b"])), ["a", "b", "c"], true), null, "not by one of those it is between");
assert.equal(moneyIn(m("a", bill(["a", "x:12345678"])), ["a", "b"], false), null, "a name from someone's own notes, in a chat");
assert.ok(moneyIn(m("a", bill(["a", "x:12345678"])), ["a"], false), "and in the notes");
assert.equal(moneyIn(m("a", bill(["a", "b"], { cents: -5 })), ["a", "b"], false), null);
assert.equal(moneyIn(m("a", bill(["a", "b"], { cents: 1.5 })), ["a", "b"], false), null);
assert.equal(moneyIn(m("c", { paid: { from: "a", to: "b", cents: 5, cur: "AUD" } }), ["a", "b", "c"], true), null, "a payment by neither");
assert.ok(moneyIn(m("b", { paid: { from: "a", to: "b", cents: 5, cur: "AUD" } }), ["a", "b"], false));
assert.equal(outlived({ kind: "text", createdAt: 0, meta: { keep: true } }, 10, 1000), false);
assert.equal(outlived({ kind: "text", createdAt: 0, meta: {} }, 10, 1000), true);
console.log("PASS who may say it, and how long it is kept");
