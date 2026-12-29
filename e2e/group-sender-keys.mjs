// Sender keys for groups, across three people's browsers (Ada, Ben and Cy) and a second browser of Ben's. A group message is
// sealed once with the sender's group session; the server keeps one ciphertext and each person's copy is a stub.
//
// - A text sealed per device the old way (a scheduled message, which is still sealed for each device) reads on every device,
//   including one that was away when it was sent: old history keeps reading.
// - A text sealed once reaches Ben and Cy; the server holds one ciphertext for it and a stub in each person's copy, and the
//   session's key went to Ben's and Cy's devices only. A reply (with its quote), an edit, a poll and its vote, and a delete for
//   everyone all work on group messages, and the deleted message's ciphertext is gone from the server.
// - Cy leaves. Ada's next text goes on a new session, which Cy's device was never given, and none of the sessions Cy's browser
//   holds opens it (checked with the same library, on the sessions read out of Cy's browser), while they still open an earlier
//   message.
// - Cy is added back. She reads Ada's next text, on the same session (a join doesn't need a new one), but her key for it opens only
//   from her return on, never the text sent while she was away.
// - Ben signs in on a second browser. Ada's next text reaches it, on the same session.
// - Ben's first browser loses its group sessions. Ada's next text shows Ask again there; the answer brings the session, so that
//   text reads, and the one after it reads without asking.
// - A text everyone deletes for themselves leaves the server with the last copy that points to it.
// - The server refuses, from a modified browser, a message on a session whose key went to someone who left, on a session it
//   doesn't know, on someone else's session, and in a one-to-one chat.
// - The server's storage holds none of the words.
//
// Needs PARLEY_URL and DATABASE_URL (the server's database, to look at what is stored). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

// The same binding the browser uses (crypto/), to open what the browsers keep.
const lib = await import("../lib/e2e/wasm/parley_crypto.js");
await lib.default({ module_or_path: fs.readFileSync(new URL("../public/e2e/parley-crypto.wasm", import.meta.url)) });

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-sender-keys");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Senders", handle: `adask${R}`, pw: "senders-Pass-1" };
const BEN = { name: "Ben Senders", handle: `bensk${R}`, pw: "senders-Pass-2" };
const CY = { name: "Cy Senders", handle: `cysk${R}`, pw: "senders-Pass-3" };
const GROUP = `Sender keys ${R}`;
const T = 30_000;

// Words that must never reach the server readable. Each is unusual enough that finding it means a leak.
const W = {
  legacy: `quarry-legacy-${R}`,
  first: `meadow-first-${R}`,
  reply: `walnut-reply-${R}`,
  edited: `glacier-edited-${R}`,
  question: `Which canyon ${R}?`,
  optA: `ochre-option-${R}`,
  optB: `teal-option-${R}`,
  gone: `cinder-gone-${R}`,
  away: `harbour-away-${R}`,
  back: `lattice-back-${R}`,
  device: `pylon-device-${R}`,
  lost: `ember-lost-${R}`,
  after: `willow-after-${R}`,
  solo: `pebble-solo-${R}`,
};

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    (v) => {
      log(true, label);
      return v;
    },
    (e) => {
      log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 4).join(" | ").slice(0, 600));
      return undefined;
    },
  );
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
// Notifications are granted as in run.mjs: the desktop alerts line would otherwise cover the bottom right of the chat, where
// the message to delete sits.
const desk = { viewport: { width: 1280, height: 820 }, permissions: ["notifications"] };
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const A = await (await browser.newContext(desk)).newPage();
const B = await (await browser.newContext(desk)).newPage();
const C = await (await browser.newContext(desk)).newPage();
let B2 = null;
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text });
const seen = (page, text) => thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });

// Ada isn't Ben's or Cy's contact when she adds them, so the group first opens on its safety card for each of them
// (message-requests.mjs); choosing Stay shows the messages.
async function stayIfAsked(page) {
  const stay = page.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true });
  if (await stay.waitFor({ timeout: 5000 }).then(() => true, () => false)) {
    await stay.click();
    await stay.waitFor({ state: "detached", timeout: T });
  }
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The sheet's second page holds the rest.
    if (!(await item.first().waitFor({ timeout: 800 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 1500 }).catch(() => {});
    if (await item.first().waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.first().click();
}

// Waits until the database lists `count` devices for this person and this browser has saved its registration.
async function waitForDevices(who, page, count = 1) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= count) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  for (let i = 0; i < 150; i++) {
    if (await kv(page, "registered").catch(() => null)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// This browser's encryption store (IndexedDB parley-e2e): one value, every entry of a store, or deleting entries by key prefix.
function kv(page, key) {
  return page.evaluate(
    (key) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("parley-e2e", 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const r = req.result.transaction("kv", "readonly").objectStore("kv").get(key);
          r.onsuccess = () => {
            req.result.close();
            resolve(r.result ?? null);
          };
          r.onerror = () => reject(r.error);
        };
      }),
    key,
  );
}
function entries(page, store, prefix) {
  return page.evaluate(
    ([store, prefix]) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("parley-e2e", 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const out = [];
          const tx = req.result.transaction(store, "readonly");
          const cur = tx.objectStore(store).openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            if (String(c.key).startsWith(prefix)) out.push([String(c.key), c.value]);
            c.continue();
          };
          tx.oncomplete = () => {
            req.result.close();
            resolve(out);
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [store, prefix],
  );
}
function forget(page, store, prefix) {
  return page.evaluate(
    ([store, prefix]) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("parley-e2e", 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          let n = 0;
          const tx = req.result.transaction(store, "readwrite");
          const cur = tx.objectStore(store).openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (!c) return;
            if (String(c.key).startsWith(prefix)) {
              c.delete();
              n += 1;
            }
            c.continue();
          };
          tx.oncomplete = () => {
            req.result.close();
            resolve(n);
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [store, prefix],
  );
}

// The group sessions a browser holds, opened here with the same library, and what each opens of a ciphertext: the plaintext of
// the one that opens it, or null when none does. `first` is the lowest index each session opens from.
async function heldSessions(page) {
  const pickleKey = await kv(page, "pickleKey");
  return (await entries(page, "sessions", "mg-in:")).map(([key, v]) => ({ key, sessionId: key.split(":").pop(), first: v.first, pickle: v.pickle, pickleKey }));
}
function openWith(held, cipher) {
  for (const h of held) {
    try {
      return lib.GroupIn.from_pickle(h.pickle, h.pickleKey).decrypt(cipher).plaintext;
    } catch {
      // Not this one.
    }
  }
  return null;
}
function indexOf(held, sessionId) {
  return held.find((h) => h.sessionId === sessionId)?.first ?? null;
}

// Calls the app's commit server action directly with any op, the way a modified browser could. Returns the answer's text.
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}
const textOp = (chatId, cipher) => ({
  type: "insert",
  bumpUnread: false,
  message: { id: `raw${R}${Math.random().toString(36).slice(2, 10)}`, chatId, senderId: "x", kind: "text", body: "", meta: {}, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {}, cipher },
});

const userId = async (who) => (await withDb((db) => db.one("SELECT id FROM users WHERE handle = ?", who.handle))).id;
const devicesOf = async (who) => (await withDb((db) => db.all("SELECT d.id FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ? ORDER BY d.created_at", who.handle))).map((r) => r.id);

// The newest sealed message a person sent in a chat that this test hasn't picked out before, from their own saved copy.
const picked = new Set();
async function newestFrom(senderId, chatId) {
  for (let i = 0; i < 150; i++) {
    const rows = await withDb((db) =>
      db.all(
        "SELECT id FROM messages WHERE user_id = ? AND chat_id = ? AND json::jsonb->>'senderId' = ? AND (json::jsonb->>'cipher') IS NOT NULL ORDER BY seq DESC LIMIT 5",
        senderId,
        chatId,
        senderId,
      ),
    );
    const fresh = rows.find((r) => !picked.has(r.id));
    if (fresh) {
      picked.add(fresh.id);
      return fresh.id;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("no new message stored");
}
const sealedRow = (messageId) => withDb((db) => db.one("SELECT id, chat_id, sender_id, device_id, session_id, cipher FROM group_messages WHERE id = ?", messageId));
const copies = (messageId) => withDb((db) => db.all("SELECT user_id, json FROM messages WHERE id = ?", messageId));
const givenTo = async (sessionId) => (await withDb((db) => db.all("SELECT device_id FROM group_session_devices WHERE session_id = ?", sessionId))).map((r) => r.device_id);
const sharesFor = (deviceId, sessionId) => withDb((db) => db.one("SELECT 1 AS x FROM group_keys WHERE device_id = ? AND session_id = ?", deviceId, sessionId));

try {
  await check("Ada, Ben and Cy sign up, each on a browser of their own", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
    await signUp(C, CY);
    await waitForDevices(ADA, A);
    await waitForDevices(BEN, B);
    await waitForDevices(CY, C);
  })());
  const ada = await userId(ADA);
  const ben = await userId(BEN);
  const cy = await userId(CY);
  const [benDevice] = await devicesOf(BEN);
  const [cyDevice] = await devicesOf(CY);
  const [adaDevice] = await devicesOf(ADA);

  // Ada and Cy share a one-to-one chat too, so Ada can add Cy back to the group later.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(CY.handle);
  await A.locator(`button:has-text("${CY.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await send(A, `hello ${R}`);

  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+/, { timeout: T });
  await composer(A).waitFor({ timeout: T });
  const groupUrl = A.url().split("?")[0];
  const gid = groupUrl.split("/").pop();

  // ===== Old history: a text sealed for each device, sent while Ben and Cy are away =====
  await B.goto("about:blank");
  await C.goto("about:blank");
  let legacyId = null;
  await check("Ada sends a text sealed for each device (a scheduled message, sent now)", (async () => {
    await composer(A).fill(W.legacy);
    await attach(A, "Schedule");
    const sheet = A.getByRole("dialog", { name: "Schedule message", exact: true });
    await sheet.getByRole("button", { name: /^Schedule for/ }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
    const row = A.locator("[data-scheduled-row]").first();
    await row.getByRole("button", { name: "Send now", exact: true }).click();
    await seen(A, W.legacy);
    legacyId = await newestFrom(ada, gid);
  })());
  await check("the old way: each person's copy holds an envelope for their own devices only, and there is no sealed-once copy", (async () => {
    // Each person's copy is written as the message reaches them, so the three are waited for (the sender's lands first).
    let rows = await copies(legacyId);
    for (let i = 0; i < 75 && rows.length < 3; i++) {
      await new Promise((r) => setTimeout(r, 200));
      rows = await copies(legacyId);
    }
    if (rows.length !== 3) throw new Error(`${rows.length} copies`);
    for (const r of rows) {
      const env = JSON.parse(JSON.parse(r.json).cipher);
      if (env.v !== 1) throw new Error(`a copy is version ${env.v}`);
      const devices = Object.keys(env.c);
      const own = r.user_id === ben ? [benDevice] : r.user_id === cy ? [cyDevice] : [];
      if (JSON.stringify(devices.sort()) !== JSON.stringify(own.sort())) throw new Error(`${r.user_id} holds entries for ${devices.join(",")}`);
    }
    if (await sealedRow(legacyId)) throw new Error("a sealed-once copy exists");
  })());

  // ===== Sealed once =====
  let firstId = null;
  let s1 = null;
  await check("Ada sends a text sealed once with her group session", (async () => {
    await send(A, W.first);
    firstId = await newestFrom(ada, gid);
  })());
  await check("the server keeps one ciphertext for it, and each person's copy is the stub", (async () => {
    const row = await sealedRow(firstId);
    if (!row) throw new Error("no sealed copy");
    if (row.chat_id !== gid || row.sender_id !== ada || row.device_id !== adaDevice) throw new Error("the sealed copy names the wrong chat, sender or device");
    s1 = row.session_id;
    const rows = await copies(firstId);
    if (rows.length !== 3) throw new Error(`${rows.length} copies`);
    for (const r of rows) if (JSON.parse(r.json).cipher !== '{"v":2}') throw new Error(`a copy holds ${JSON.parse(r.json).cipher.slice(0, 40)}`);
  })());
  await check("the session's key went to Ben's and Cy's devices, and to no other", (async () => {
    const given = (await givenTo(s1)).sort();
    if (JSON.stringify(given) !== JSON.stringify([benDevice, cyDevice].sort())) throw new Error(`given to ${given.join(",")}`);
  })());
  await check("Ben, back, reads the old text (opened with Olm) and the new one (opened with the group session)", (async () => {
    await B.goto(groupUrl);
    await stayIfAsked(B);
    await seen(B, W.legacy);
    await seen(B, W.first);
  })());
  await check("Cy reads both too", (async () => {
    await C.goto(groupUrl);
    await stayIfAsked(C);
    await seen(C, W.legacy);
    await seen(C, W.first);
  })());
  await check("after a reload both still read on Ben's browser", (async () => {
    await B.reload();
    await seen(B, W.legacy);
    await seen(B, W.first);
  })());
  await check("Ben's browser took its key off the server once it had it", (async () => {
    for (let i = 0; i < 50 && (await sharesFor(benDevice, s1)); i++) await new Promise((r) => setTimeout(r, 200));
    if (await sharesFor(benDevice, s1)) throw new Error("still waiting on the server");
  })());

  // ===== What rides inside group messages =====
  let replyId = null;
  await check("Ben replies to Ada's text, quoting it, and Ada and Cy read the reply with its quote", (async () => {
    await bubble(B, W.first).first().click({ button: "right" });
    await B.getByRole("menuitem", { name: "Reply", exact: true }).click();
    await send(B, W.reply);
    replyId = await newestFrom(ben, gid);
    for (const p of [A, C]) {
      const reply = bubble(p, W.reply).first();
      await reply.waitFor({ timeout: T });
      await reply.getByText(W.first, { exact: false }).first().waitFor({ timeout: T });
    }
    const row = await sealedRow(replyId);
    if (!row || row.device_id !== benDevice || row.session_id === s1) throw new Error("the reply isn't sealed once on Ben's own session");
  })());
  await check("Ada edits her text, and Ben and Cy see the edit; the server's one copy is replaced", (async () => {
    const before = (await sealedRow(firstId)).cipher;
    await bubble(A, W.first).first().getByText(W.first, { exact: false }).first().click({ button: "right" });
    await A.getByRole("menuitem", { name: "Edit", exact: true }).click();
    await composer(A).fill(W.edited);
    await A.getByRole("button", { name: "Save edit", exact: true }).click();
    await seen(B, W.edited);
    await seen(C, W.edited);
    const after = await sealedRow(firstId);
    if (after.cipher === before) throw new Error("the sealed copy wasn't replaced");
    if (after.session_id !== s1) throw new Error("the edit went on another session");
  })());
  await check("Ada makes a poll in the group, Ben votes, and Ada sees his vote", (async () => {
    await attach(A, "Poll");
    const sheet = A.getByRole("dialog", { name: "New poll", exact: true });
    await sheet.waitFor({ timeout: T });
    await sheet.getByLabel("Ask a question", { exact: true }).fill(W.question);
    await sheet.getByLabel("Option 1", { exact: true }).fill(W.optA);
    await sheet.getByLabel("Option 2", { exact: true }).fill(W.optB);
    await sheet.getByRole("switch", { name: "Allow multiple answers", exact: true }).click();
    await sheet.getByRole("button", { name: "Send poll", exact: true }).click();
    const pollOf = (p) => thread(p).getByRole("group", { name: W.question, exact: true });
    await pollOf(B).waitFor({ timeout: T });
    await pollOf(C).waitFor({ timeout: T });
    await pollOf(B).getByRole("checkbox").filter({ hasText: W.optB }).click();
    const until = Date.now() + T;
    for (;;) {
      const text = (await pollOf(A).getByRole("checkbox").filter({ hasText: W.optB }).locator(".sr-only").last().textContent() ?? "").trim();
      if (text === "1") break;
      if (Date.now() > until) throw new Error(`Ada's poll shows "${text}"`);
      await A.waitForTimeout(300);
    }
    const pollId = await newestFrom(ada, gid);
    if (!(await sealedRow(pollId))) throw new Error("the poll isn't sealed once");
  })());
  await check("Ada (an admin) deletes a text for everyone: it leaves every screen, and its ciphertext leaves the server", (async () => {
    await send(A, W.gone);
    const goneId = await newestFrom(ada, gid);
    await seen(B, W.gone);
    if (!(await sealedRow(goneId))) throw new Error("no sealed copy to begin with");
    await bubble(A, W.gone).first().click({ button: "right" });
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await A.getByRole("button", { name: "Delete for everyone", exact: true }).click();
    for (let i = 0; i < 50 && (await sealedRow(goneId)); i++) await new Promise((r) => setTimeout(r, 200));
    if (await sealedRow(goneId)) throw new Error("the sealed copy is still stored");
    for (let i = 0; i < 50 && (await bubble(B, W.gone).count()); i++) await B.waitForTimeout(200);
    if (await bubble(B, W.gone).count()) throw new Error("Ben still sees it");
  })());
  await shot(B, "1-group-ben.png");

  // ===== Cy leaves: a new session she never gets =====
  const cyHeldBefore = await heldSessions(C);
  await check("Cy exits the group", (async () => {
    await C.goto(`${groupUrl}/info`);
    await C.getByText("Exit group", { exact: true }).click();
    await C.getByRole("dialog", { name: "Exit this group?" }).or(C.getByRole("alertdialog", { name: "Exit this group?" })).getByRole("button", { name: "Exit group", exact: true }).click();
    for (let i = 0; i < 50; i++) {
      if (!(await withDb((db) => db.one("SELECT 1 AS x FROM chat_members WHERE chat_id = ? AND user_id = ?", gid, cy)))) return;
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("still a member");
  })());
  let awayId = null;
  let s2 = null;
  await check("Ada's next text goes on a new session, which Ben reads", (async () => {
    await A.goto(groupUrl);
    await stayIfAsked(A);
    await send(A, W.away);
    awayId = await newestFrom(ada, gid);
    await seen(B, W.away);
    s2 = (await sealedRow(awayId)).session_id;
    if (s2 === s1) throw new Error("the session was not replaced");
  })());
  await check("the new session was given to Ben's device and never to Cy's", (async () => {
    const given = await givenTo(s2);
    if (!given.includes(benDevice)) throw new Error("not given to Ben");
    if (given.includes(cyDevice) || (await sharesFor(cyDevice, s2))) throw new Error("given to Cy");
  })());
  await check("none of the sessions Cy's browser holds opens that text, though they still open Ada's earlier one", (async () => {
    const held = await heldSessions(C);
    if (held.some((h) => h.sessionId === s2)) throw new Error("Cy holds the new session");
    if (openWith(held, (await sealedRow(awayId)).cipher) !== null) throw new Error("Cy's sessions open the new text");
    const earlier = openWith(held, (await sealedRow(firstId)).cipher);
    if (!earlier || !earlier.includes(W.edited)) throw new Error("positive control: Cy's sessions don't open the earlier text");
    if (cyHeldBefore.length === 0) throw new Error("Cy held no sessions before she left");
  })());
  await check("the server refuses a message on the old session (its key went to Cy), on an unknown session, and in a one-to-one chat", (async () => {
    const fake = "AwgAEhA" + "A".repeat(60);
    const stale = await rawCommit(A, textOp(gid, JSON.stringify({ v: 2, sd: adaDevice, s: s1, b: fake })));
    if (!stale.includes("e2e.groupRotate")) throw new Error(`old session: ${stale.slice(-160)}`);
    const unknown = await rawCommit(A, textOp(gid, JSON.stringify({ v: 2, sd: adaDevice, s: "B".repeat(43), b: fake })));
    if (!unknown.includes("e2e.groupDevices")) throw new Error(`unknown session: ${unknown.slice(-160)}`);
    const direct = (await withDb((db) => db.one("SELECT chat_id FROM chat_members a JOIN chats c ON c.id = a.chat_id WHERE a.user_id = ? AND c.kind = 'direct' LIMIT 1", ada))).chat_id;
    const one = await rawCommit(A, textOp(direct, JSON.stringify({ v: 2, sd: adaDevice, s: s2, b: fake })));
    if (!one.includes("e2e.badEnvelope")) throw new Error(`one-to-one: ${one.slice(-160)}`);
    const theirs = await rawCommit(B, textOp(gid, JSON.stringify({ v: 2, sd: adaDevice, s: s2, b: fake })));
    if (!theirs.includes("e2e.badEnvelope")) throw new Error(`Ben on Ada's session: ${theirs.slice(-160)}`);
  })());
  await check("Cy's screen doesn't get it either", (async () => {
    await C.goto(groupUrl);
    await stayIfAsked(C);
    await C.waitForTimeout(1500);
    if (await thread(C).getByText(W.away, { exact: false }).count()) throw new Error("Cy sees the text sent after she left");
  })());

  // ===== Cy is added back: she reads from her return on =====
  let backId = null;
  await check("Ada adds Cy back", (async () => {
    await A.goto(`${groupUrl}/info`);
    await A.getByRole("button", { name: "Add people" }).click();
    const sheet = A.getByRole("dialog", { name: "Add people" });
    await sheet.getByRole("textbox").fill(CY.handle);
    await sheet.getByRole("button", { name: new RegExp(CY.name) }).first().click();
    // A group asks first, with Share recent messages (left at None here).
    await A.getByRole("dialog", { name: `Add ${CY.name.split(" ")[0]}?` }).getByRole("button", { name: "Add", exact: true }).click();
    for (let i = 0; i < 75; i++) {
      if (await withDb((db) => db.one("SELECT 1 AS x FROM chat_members WHERE chat_id = ? AND user_id = ?", gid, cy))) return;
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("not a member again");
  })());
  await check("Ada's next text reaches Cy, on the same session (a join doesn't replace it)", (async () => {
    await A.goto(groupUrl);
    await stayIfAsked(A);
    await send(A, W.back);
    backId = await newestFrom(ada, gid);
    await C.goto(groupUrl);
    await stayIfAsked(C);
    await seen(C, W.back);
    if ((await sealedRow(backId)).session_id !== s2) throw new Error("a new session was started");
  })());
  await check("Cy's key for that session opens from her return on, never the text sent while she was away", (async () => {
    const held = await heldSessions(C);
    if (indexOf(held, s2) === null) throw new Error("Cy holds no key for the session");
    if (openWith(held, (await sealedRow(awayId)).cipher) !== null) throw new Error("Cy's sessions open the text from while she was away");
    const back = openWith(held, (await sealedRow(backId)).cipher);
    if (!back || !back.includes(W.back)) throw new Error("Cy's sessions don't open the text after her return");
    if (await thread(C).getByText(W.away, { exact: false }).count()) throw new Error("Cy's screen shows the text from while she was away");
  })());

  // ===== A new device of Ben's =====
  await check("Ben signs in on a second browser (a phone)", (async () => {
    B2 = await (await browser.newContext(phone)).newPage();
    B2.on("pageerror", (e) => errors.push(`B2: ${e.message}`));
    await signIn(B2, BEN);
    await waitForDevices(BEN, B2, 2);
    // Ben's first browser is asked whether to share earlier messages with the new one; not now.
    await B.getByRole("button", { name: "Not now", exact: true }).click({ timeout: 8000 }).catch(() => {});
  })());
  const ben2Device = (await devicesOf(BEN)).find((d) => d !== benDevice);
  await check("Ada's next text reaches Ben's new browser and his first one, on the same session", (async () => {
    await send(A, W.device);
    const id = await newestFrom(ada, gid);
    await B2.goto(groupUrl);
    await stayIfAsked(B2);
    await seen(B2, W.device);
    await seen(B, W.device);
    if ((await sealedRow(id)).session_id !== s2) throw new Error("a new session was started");
    if (!(await givenTo(s2)).includes(ben2Device)) throw new Error("the session wasn't given to the new device");
  })());
  await shot(B2, "2-ben-new-device-phone.png");

  // ===== Ask again brings back a missing session =====
  await check("Ben's first browser loses its group sessions", (async () => {
    const n = await forget(B, "sessions", "mg-in:");
    if (n === 0) throw new Error("it held none");
    await withDb((db) => db.run("DELETE FROM group_keys WHERE device_id = ?", benDevice));
  })());
  let lostId = null;
  await check("Ada's next text shows Ask again on that browser", (async () => {
    await send(A, W.lost);
    lostId = await newestFrom(ada, gid);
    await B.goto(groupUrl);
    await stayIfAsked(B);
    await B.getByRole("button", { name: "Ask again", exact: true }).last().waitFor({ timeout: T });
  })());
  await shot(B, "3-ben-ask-again.png");
  await check("asking again brings the text", (async () => {
    await B.getByRole("button", { name: "Ask again", exact: true }).last().click();
    await seen(B, W.lost);
  })());
  await check("and the session: Ada's text after it reads without asking, and the session opens from the asked-for text on", (async () => {
    await send(A, W.after);
    const afterId = await newestFrom(ada, gid);
    if ((await sealedRow(afterId)).session_id !== s2) throw new Error("the text after it went on another session");
    await seen(B, W.after);
    if (await B.getByRole("button", { name: "Ask again", exact: true }).count()) throw new Error("something still asks to be asked again");
    const held = await heldSessions(B);
    const first = indexOf(held, s2);
    if (first === null) throw new Error("no session came with the answer");
    if (first === 0) throw new Error("the answer gave the session from its start");
    if (openWith(held, (await sealedRow(awayId)).cipher) !== null) throw new Error("the answer opens texts from before the asked-for one");
    if (!openWith(held, (await sealedRow(lostId)).cipher)) throw new Error("the answer doesn't open the asked-for text");
    await B.reload();
    await seen(B, W.lost);
    await seen(B, W.after);
  })());

  // ===== The one ciphertext goes with the last copy =====
  await check("a text everyone deletes for themselves leaves the server with the last copy", (async () => {
    await send(A, W.solo);
    const soloId = await newestFrom(ada, gid);
    await C.goto(groupUrl);
    await stayIfAsked(C);
    await seen(B, W.solo);
    await seen(C, W.solo);
    // Deletes the text for this person, and waits until their copy is gone from the server.
    const deleteForMe = async (page) => {
      const before = (await copies(soloId)).length;
      await bubble(page, W.solo).first().click({ button: "right" });
      await page.getByRole("menuitem", { name: "Delete", exact: true }).click();
      await page.getByRole("button", { name: "Delete for me", exact: true }).click();
      for (let i = 0; i < 100 && (await copies(soloId)).length >= before; i++) await new Promise((r) => setTimeout(r, 200));
      if ((await copies(soloId)).length >= before) throw new Error("a copy wasn't deleted");
    };
    for (const p of [B, C]) await deleteForMe(p);
    if (!(await sealedRow(soloId))) throw new Error("the ciphertext went while Ada still keeps the text");
    await deleteForMe(A);
    for (let i = 0; i < 50 && (await sealedRow(soloId)); i++) await new Promise((r) => setTimeout(r, 200));
    if (await sealedRow(soloId)) throw new Error("the ciphertext is still stored with no copy left");
  })());

  // ===== Storage =====
  await check("the server's storage holds none of the words, while the sealed-once copies are there", (async () => {
    const found = await storedFinds([...Object.values(W)]);
    if (found.size) throw new Error(`found: ${[...found].join(", ")}`);
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM group_messages WHERE chat_id = ?", gid)).n);
    if (n < 6) throw new Error(`only ${n} sealed copies`);
  })());
  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | ").slice(0, 400));
} catch (err) {
  log(false, "the group-sender-keys run", String(err?.message ?? err).split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await shot(p, `fail-${n}.png`);
} finally {
  await browser.close();
}
console.log(failures ? `GROUP-SENDER-KEYS ${failures} FAILED` : "GROUP-SENDER-KEYS PASS");
process.exitCode = failures ? 1 : 0;
