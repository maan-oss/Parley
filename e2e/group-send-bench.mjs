// How long one text takes to send to a group, and how many bytes it costs, for groups of 5, 50 and 300 people. Not a pass or
// fail suite: it prints a table. Ada is a real browser. Everyone else is a synthetic account made in the database with a real
// device: an Olm account made here with the same library the browsers use (@matrix-org/olm), whose identity, one-time and
// fallback keys are registered as a browser registers them, so sealing to it costs what sealing to a real device costs. The
// synthetic people never open Parley, so nothing is read on their side; their saved copies are written as anyone's are.
//
// For each size, Ada sends three texts: the first one to a group she has never written to (sessions are set up), then two more.
// Each line shows the time from pressing Send to the server's answer, how much of that was the browser's own sealing, the bytes
// Ada uploaded, and the bytes the server stored for the message (every person's row, plus the one sealed copy and the key
// shares when the group's messages are sealed once).
//
//   DATABASE_URL=… PARLEY_URL=http://localhost:3500 node e2e/group-send-bench.mjs      (SIZES=5,50,300 by default)
import { chromium } from "playwright-core";
import { randomUUID, createHash } from "node:crypto";
import { createRequire } from "node:module";
import { withDb } from "./support/db.mjs";

const require = createRequire(import.meta.url);
const Olm = require("@matrix-org/olm");
await Olm.init();

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const SIZES = (process.env.SIZES ?? "5,50,300").split(",").map(Number);
const LABEL = process.env.LABEL ?? "";
const T = 120_000;
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Bench", handle: `adab${R}`, pw: "bench-pass-1" };

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctx.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));

async function signUp(p, who) {
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("tab", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name);
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const tableExists = (db, name) => db.one("SELECT 1 AS x FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ?", name);

// A synthetic person: an account, a saved copy shaped like Ada's, a signed-in session and one registered device.
async function makePerson(db, template, i, size) {
  const id = `u_bench${R}_${size}_${i}`;
  const handle = `b${R}${size}x${i}`;
  const now = Date.now();
  await db.run("INSERT INTO users (id, handle, name, about, hue, password_hash, recovery_hash, totp_enabled, created_at) VALUES (?, ?, ?, '', ?, 'x', 'x', 0, ?)", id, handle, `Bench ${i}`, i % 360, now);
  const me = { ...template.me, id, handle, name: `Bench ${i}`, phone: "", isMe: true };
  const doc = { ...template, me, users: { [id]: me }, chats: [], onboarding: "done" };
  delete doc.messages;
  await db.run("INSERT INTO docs (user_id, json) VALUES (?, ?)", id, JSON.stringify(doc));
  const sessionId = randomUUID().replace(/-/g, "").slice(0, 22);
  await db.run("INSERT INTO sessions (token_hash, id, user_id, device, created_at, last_seen) VALUES (?, ?, ?, 'Bench', ?, ?)", sha256(randomUUID()), sessionId, id, now, now);
  const account = new Olm.Account();
  account.create();
  const keys = JSON.parse(account.identity_keys());
  account.generate_one_time_keys(4);
  account.generate_fallback_key();
  const deviceId = `bench${R}-${size}-${i}`.padEnd(16, "_");
  await db.run("INSERT INTO e2e_devices (id, user_id, session_id, curve25519, ed25519, created_at) VALUES (?, ?, ?, ?, ?, ?)", deviceId, id, sessionId, keys.curve25519, keys.ed25519, now);
  for (const [keyId, pub] of Object.entries(JSON.parse(account.one_time_keys()).curve25519)) {
    await db.run("INSERT INTO e2e_keys (device_id, key_id, public_key, signature, fallback, claimed_at) VALUES (?, ?, ?, ?, 0, NULL)", deviceId, keyId, pub, account.sign(pub));
  }
  for (const [keyId, pub] of Object.entries(JSON.parse(account.fallback_key()).curve25519)) {
    await db.run("INSERT INTO e2e_keys (device_id, key_id, public_key, signature, fallback, claimed_at) VALUES (?, ?, ?, ?, 1, NULL)", deviceId, keyId, pub, account.sign(pub));
  }
  account.free();
  return { id, handle };
}

// A plain group (made the way a legacy group is: its name is not sealed, so no group key goes round) with Ada as its admin.
function chatFor(chatId, size, adaId, memberIds, now) {
  return {
    id: chatId, kind: "group", name: `Bench ${size}`, hue: 200, photo: "", description: "", memberIds, admins: [adaId], communityId: null,
    pinned: false, archived: false, mutedUntil: 0, locked: false, advancedPrivacy: false, joinApproval: false, unread: 0, draft: "",
    lastAt: now, wallpaper: "default", disappearing: "off", exited: false, permissions: { editInfo: "admins", send: "all", addMembers: "all" },
  };
}

async function addChatTo(db, userId, chat) {
  const row = await db.one("SELECT json FROM docs WHERE user_id = ?", userId);
  const doc = JSON.parse(row.json);
  doc.chats = [...doc.chats.filter((c) => c.id !== chat.id), chat];
  await db.run("UPDATE docs SET json = ? WHERE user_id = ?", JSON.stringify(doc), userId);
}

async function storedBytes(db, messageId) {
  const rows = await db.one("SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(json)), 0) AS bytes FROM messages WHERE id = ?", messageId);
  let sealed = 0;
  if (await tableExists(db, "group_messages")) sealed = (await db.one("SELECT COALESCE(SUM(LENGTH(cipher)), 0) AS b FROM group_messages WHERE id = ?", messageId)).b;
  return { copies: rows.n, rows: rows.bytes, sealed };
}

async function shareBytes(db, chatId, since) {
  if (!(await tableExists(db, "group_keys"))) return 0;
  return (await db.one("SELECT COALESCE(SUM(LENGTH(entry)), 0) AS b FROM group_keys WHERE chat_id = ? AND created_at >= ?", chatId, since)).b;
}

// Sends one text and measures it from the click on Send to the answer to its commit. The seal time is everything before the
// commit leaves (the device list, claims, sealing and any key shares), the server time is the commit itself.
async function sendOne(chatId, text) {
  const requests = [];
  const onRequest = (req) => {
    if (req.method() !== "POST") return;
    requests.push({ req, at: performance.now(), size: Buffer.byteLength(req.postData() ?? "") });
  };
  const onResponse = (res) => {
    const r = requests.find((x) => x.req === res.request());
    if (r) r.doneAt = performance.now();
  };
  A.on("request", onRequest);
  A.on("response", onResponse);
  const composer = A.getByLabel("Message", { exact: true });
  await composer.fill(text);
  // The typed words are saved as a draft first (sealed to Ada's own devices); that save is let finish so it isn't counted.
  await A.waitForTimeout(2500);
  requests.length = 0;
  const t0 = performance.now();
  await A.getByRole("button", { name: "Send", exact: true }).click();
  let commit = null;
  for (let i = 0; i < 2400 && !commit; i++) {
    for (const r of requests) {
      const body = r.req.postData() ?? "";
      if (body.includes('"type":"insert"') && body.includes(chatId)) commit = r;
    }
    if (!commit) await new Promise((res) => setTimeout(res, 50));
  }
  if (!commit) throw new Error("no commit seen");
  // A server action's answer starts once the action has run; its body streams on, so the headers are the end of the send.
  await commit.req.response();
  // A commit the server refuses is sealed again and sent again: the message is sent once Ada's own copy is saved, and the last
  // commit is the one that counts.
  const id = JSON.parse(commit.req.postData())[0].message.id;
  for (let i = 0; i < 1200; i++) {
    if (await withDb((db) => db.one("SELECT 1 AS x FROM messages WHERE id = ? AND user_id = ?", id, adaId))) break;
    await new Promise((res) => setTimeout(res, 50));
  }
  let last = commit;
  for (const r of requests) {
    const body = r.req.postData() ?? "";
    if (body.includes('"type":"insert"') && body.includes(chatId) && r.at > last.at) last = r;
  }
  await last.req.response();
  await A.waitForTimeout(50);
  const end = last.doneAt ?? performance.now();
  A.off("request", onRequest);
  A.off("response", onResponse);
  const op = JSON.parse(last.req.postData())[0];
  const upload = requests.filter((r) => r.at >= t0 && r.at <= end).reduce((n, r) => n + r.size, 0);
  if (process.env.DEBUG) for (const r of requests) console.log(`  ${(r.at - t0).toFixed(0)}..${((r.doneAt ?? 0) - t0).toFixed(0)} ms ${r.size} B ${(r.req.postData() ?? "").slice(0, 90)}`);
  return { id: op.message.id, total: end - t0, seal: commit.at - t0, server: end - last.at, upload, commitBytes: last.size, requests: requests.length, retried: last !== commit };
}

const rows = [];
let adaId = "";
try {
  await signUp(A, ADA);
  const ada = await withDb((db) => db.one("SELECT id FROM users WHERE handle = ?", ADA.handle));
  adaId = ada.id;
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices WHERE user_id = ?", ada.id)).n);
    if (n >= 1) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const template = await withDb(async (db) => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", ada.id)).json));
  for (const size of SIZES) {
    const chatId = `g_bench${R}_${size}`;
    const now = Date.now();
    const people = await withDb(async (db) => {
      const out = [];
      for (let i = 0; i < size; i++) out.push(await makePerson(db, template, i, size));
      await db.run("INSERT INTO chats (id, kind, name, description, hue, created_by, created_at) VALUES (?, 'group', ?, '', 200, ?, ?)", chatId, `Bench ${size}`, ada.id, now);
      await db.run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'admin', ?)", chatId, ada.id, now);
      for (let i = 0; i < out.length; i++) await db.run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)", chatId, out[i].id, now + 1 + i);
      const memberIds = [ada.id, ...out.map((p) => p.id)];
      const chat = chatFor(chatId, size, ada.id, memberIds, now);
      await addChatTo(db, ada.id, chat);
      for (const p of out) await addChatTo(db, p.id, chat);
      return out;
    });
    await A.goto(`${BASE}/chats/${chatId}`);
    await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(1500);
    for (let k = 1; k <= 3; k++) {
      const since = Date.now();
      const m = await sendOne(chatId, `Bench ${size} message ${k} ${R}`);
      await A.waitForTimeout(800);
      const stored = await withDb((db) => storedBytes(db, m.id));
      const shares = await withDb((db) => shareBytes(db, chatId, since));
      rows.push({ label: LABEL, size, k, ...m, stored, shares });
      console.log(
        `${LABEL ? `[${LABEL}] ` : ""}size ${String(size).padStart(3)} msg ${k}: total ${m.total.toFixed(0)} ms (seal ${m.seal.toFixed(0)}, commit ${m.server.toFixed(0)})${m.retried ? " retried" : ""}; ` +
          `upload ${(m.upload / 1024).toFixed(1)} KB (commit ${(m.commitBytes / 1024).toFixed(1)} KB, ${m.requests} requests); ` +
          `stored ${(stored.rows / 1024).toFixed(1)} KB in ${stored.copies} rows + sealed ${(stored.sealed / 1024).toFixed(2)} KB + shares ${(shares / 1024).toFixed(1)} KB`,
      );
    }
    void people;
  }
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 5).join(" | "));
  console.log(JSON.stringify(rows.map(({ label, size, k, total, seal, server, upload, commitBytes, stored, shares }) => ({ label, size, k, total: Math.round(total), seal: Math.round(seal), server: Math.round(server), upload, commitBytes, rows: stored.rows, copies: stored.copies, sealed: stored.sealed, shares }))));
  await browser.close();
}
