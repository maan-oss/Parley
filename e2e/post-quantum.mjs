// The post-quantum layer, end to end in two browsers (lib/e2e/pq.ts; the layer's own rules are checked in e2e/pq-layer.mjs).
// Ann and Ben sign up and talk. Checked behind the app, in the database:
// - each device is registered with an ML-KEM-1024 key signed by its own Ed25519 key;
// - every entry of every stored envelope is sealed by the layer, and nothing of Olm's ciphertext shows through;
// - the first message carries the ML-KEM ciphertext, and once Ben has answered, Ann's next one no longer does;
// - a stored message changed by one character doesn't open, and the next untouched one still does.
// Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import { createPublicKey, verify } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "post-quantum");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Quantum", handle: `annq${R}`, pw: "quantum-Pass-1" };
const BEN = { name: "Ben Quantum", handle: `benq${R}`, pw: "quantum-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const context = () => browser.newContext({ viewport: { width: 1280, height: 820 } });
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};
const ctxA = await context();
const ctxB = await context();
const A = watch(await ctxA.newPage());
let B = watch(await ctxB.newPage());

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();
const sendNow = async (p, text) => {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
};
const seen = (p, text, timeout = T) => thread(p).getByText(text, { exact: false }).first().waitFor({ timeout });

const userId = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
const deviceOf = (id) => withDb((db) => db.one("SELECT id, ed25519, kem_id, kem_key, kem_sig FROM e2e_devices WHERE user_id = ?", id));
// One person's stored copies of the chat's sealed messages, oldest first: each message's id, sender and envelope.
const copies = (owner, chatId) =>
  withDb(async (db) =>
    (await db.all("SELECT id, json FROM messages WHERE user_id = ? AND chat_id = ? AND (json::jsonb->>'cipher') IS NOT NULL ORDER BY seq", owner, chatId)).map((r) => {
      const m = JSON.parse(r.json);
      return { id: r.id, senderId: m.senderId, body: m.body, envelope: JSON.parse(m.cipher) };
    }),
  );
const fieldsOf = (b) => {
  const [prefix, seq, ep, n, ack, kid, ct, data] = b.split(".");
  return { prefix, seq, ep, n, ack, kid, ct, data, parts: b.split(".").length };
};
// Waits for a person's copy of a message from `sender` number `count` to be stored.
async function copyNumber(owner, chatId, sender, count) {
  for (let i = 0; i < 60; i++) {
    const from = (await copies(owner, chatId)).filter((c) => c.senderId === sender);
    if (from.length >= count) return from[count - 1];
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no stored copy number ${count}`);
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });
  const ann = await userId(ANN.handle);
  const ben = await userId(BEN.handle);

  // 1. Each device has a signed ML-KEM-1024 key.
  for (const [who, id] of [["Ann", ann], ["Ben", ben]]) {
    const d = await deviceOf(id);
    const key = Buffer.from(d?.kem_key ?? "", "base64");
    log(!!d && key.length === 1568 && /^[A-Za-z0-9_-]{8,32}$/.test(d.kem_id ?? ""), `${who}'s device is registered with an ML-KEM-1024 key`, `${key.length} bytes`);
    let signed = false;
    try {
      const ed = createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x: Buffer.from(d.ed25519, "base64").toString("base64url") }, format: "jwk" });
      signed = verify(null, Buffer.from(`parley-kem-v1\n${d.id}\n${d.kem_id}\n${d.kem_key}`), ed, Buffer.from(d.kem_sig, "base64"));
    } catch {}
    log(signed, `and the key is signed by that device's Ed25519 key`);
  }

  // 2. Ann's first message: sealed by the layer, carrying the ML-KEM ciphertext for Ben's key.
  const tag = `pq${R}`;
  await sendNow(A, `first ${tag}`);
  await seen(B, `first ${tag}`);
  log(true, "Ben reads Ann's first message");
  const benDevice = await deviceOf(ben);
  const first = await copyNumber(ben, chatId, ann, 1);
  const f1 = fieldsOf(first.envelope.c[benDevice.id]?.b ?? "");
  // Its number counts every envelope sealed to Ben's device on the epoch, so it is past 0 when Ann's browser has already sealed
  // something else to him (her profile key, for one, lib/e2e/profile.ts).
  log(f1.parts === 8 && f1.prefix === "pq1" && f1.seq === "1" && /^\d+$/.test(f1.n), "the stored entry for Ben's device is the layer's, epoch 1", `number ${f1.n}`);
  log(f1.kid === benDevice.kem_id && Buffer.from(f1.ct, "base64").length === 1568, "it names Ben's key and carries a 1568-byte ML-KEM ciphertext");
  log(first.body === "" && !JSON.stringify(first.envelope).includes(`first ${tag}`), "the server's copy holds no text");
  log((Buffer.from(f1.data, "base64").length - 28) % 256 === 0, "what is sealed is padded to a multiple of 256 bytes", `${Buffer.from(f1.data, "base64").length - 28}`);

  // 3. Ben answers; Ann's next message no longer carries the ciphertext.
  await sendNow(B, `answer ${tag}`);
  await seen(A, `answer ${tag}`);
  const annDevice = await deviceOf(ann);
  const answer = await copyNumber(ann, chatId, ben, 1);
  const fa = fieldsOf(answer.envelope.c[annDevice.id]?.b ?? "");
  log(fa.prefix === "pq1" && fa.ack === f1.ep, "Ben's answer is sealed by the layer too, and names the epoch he now holds");
  await sendNow(A, `second ${tag}`);
  await seen(B, `second ${tag}`);
  const second = await copyNumber(ben, chatId, ann, 2);
  const f2 = fieldsOf(second.envelope.c[benDevice.id]?.b ?? "");
  log(f2.prefix === "pq1" && f2.ep === f1.ep && f2.ct === "" && f2.kid === "", "Ann's next message is on the same epoch and no longer carries the ciphertext");

  // 4. Every entry of every stored envelope is the layer's (a copy keeps only its owner's devices' entries).
  const all = [...(await copies(ann, chatId)), ...(await copies(ben, chatId))];
  const entries = all.flatMap((c) => Object.values(c.envelope.c));
  log(entries.length >= 3 && entries.every((e) => fieldsOf(e.b).parts === 8 && e.b.startsWith("pq1.")), "every stored entry of the chat is sealed by the layer", `${entries.length} entries`);

  // 5. A stored message changed by one character doesn't open; the next one does. Ben is away while it is changed.
  await B.close();
  await sendNow(A, `changed ${tag}`);
  const third = await copyNumber(ben, chatId, ann, 3);
  const entry = third.envelope.c[benDevice.id];
  const f3 = fieldsOf(entry.b);
  const at = 10;
  const data = f3.data.slice(0, at) + (f3.data[at] === "A" ? "B" : "A") + f3.data.slice(at + 1);
  entry.b = [f3.prefix, f3.seq, f3.ep, f3.n, f3.ack, f3.kid, f3.ct, data].join(".");
  await withDb(async (db) => {
    const row = await db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", ben, third.id);
    const m = JSON.parse(row.json);
    m.cipher = JSON.stringify(third.envelope);
    await db.run("UPDATE messages SET json = ? WHERE user_id = ? AND id = ?", JSON.stringify(m), ben, third.id);
    // The server keeps each person's copy in memory until their docs row changes; touch it so the changed row is read.
    await db.run("UPDATE docs SET user_id = user_id WHERE user_id = ?", ben);
  });
  await sendNow(A, `untouched ${tag}`);
  await copyNumber(ben, chatId, ann, 4);
  // Ann leaves, so her device can't answer a request to send the message again.
  await A.close();
  B = watch(await ctxB.newPage());
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });
  await seen(B, `untouched ${tag}`);
  log(true, "Ben, back, reads the message that wasn't touched");
  await B.waitForTimeout(1500);
  log((await thread(B).getByText(`changed ${tag}`, { exact: false }).count()) === 0, "and the changed one doesn't open");
  log((await thread(B).getByText("Waiting for this message", { exact: false }).count()) >= 1, "it shows as waiting instead");
  await B.screenshot({ path: path.join(OUT, "1-b-changed-message.png") });
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n").slice(0, 3).join(" | ").slice(0, 400));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `POST-QUANTUM ${failed} FAILED` : "POST-QUANTUM PASS");
process.exitCode = failed ? 1 : 0;
