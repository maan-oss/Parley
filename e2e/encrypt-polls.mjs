// End-to-end encryption for polls, across two browsers (Ada and Ben, each a device of its own). Ada makes a multi-choice poll
// and votes; Ben votes. Both screens draw the same tally, live and after a reload, and Ben can change his selection. Then the
// server's own storage is read directly: no option text, no question, no vote index, and no key is in any row, while a positive
// control shows the sealed votes are there, one per voter in each person's copy. The server also refuses a poll or a vote it
// would have to read in the clear.
//
// Screenshots go to OUT. The test reads DATABASE_URL (the server's Postgres database) so it can look at what is stored.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-polls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Poll", handle: `adapo${R}`, pw: "poll-Pass-1" };
const BEN = { name: "Ben Poll", handle: `benpo${R}`, pw: "poll-Pass-2" };
const T = 20_000;

// The poll's words. Each must never reach the server in readable form.
const QUESTION = `Lunch spot ${TAG}`;
const OPTIONS = [`Dumpling house ${TAG}`, `Noodle bar ${TAG}`, `Pie shop ${TAG}`];
const WORDS = [QUESTION, ...OPTIONS];
// A poll the server must refuse: it would be stored in the clear.
const PROBE = { question: `plain probe ${TAG}`, option: `plain option ${TAG}` };

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const poll = (page) => thread(page).getByRole("group", { name: QUESTION, exact: true });
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });

// Opens the attach menu and picks one of its items (the menu can take a moment to open, so it is opened again if needed).
async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

// Calls the app's commit server action directly with any op, the way a modified browser could.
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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so a poll sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// The poll's options as this page draws them: each option's text, its count, and whether this person has picked it.
async function drawn(page) {
  const rows = poll(page).getByRole("checkbox");
  const out = [];
  const n = await rows.count();
  for (let i = 0; i < n; i++) {
    // The figure rolls to its number; what it says to a screen reader is the number itself.
    const said = (await rows.nth(i).locator(".sr-only").last().textContent()) ?? "";
    out.push({ count: Number(said.trim()), picked: (await rows.nth(i).getAttribute("aria-checked")) === "true" });
  }
  return out;
}

// Waits until this page shows the expected counts and picks (the tally is opened in the browser, so it can take a moment).
async function showsPoll(page, counts, picked) {
  const until = Date.now() + T;
  let got = [];
  while (Date.now() < until) {
    got = await drawn(page).catch(() => []);
    if (JSON.stringify(got.map((r) => r.count)) === JSON.stringify(counts) && JSON.stringify(got.map((r) => r.picked)) === JSON.stringify(picked)) return;
    await page.waitForTimeout(400);
  }
  throw new Error(`the poll shows counts ${JSON.stringify(got.map((r) => r.count))} and picks ${JSON.stringify(got.map((r) => r.picked))}, expected ${JSON.stringify(counts)} and ${JSON.stringify(picked)}`);
}

// Ticks an option of the poll on this page.
async function tick(page, option) {
  await poll(page).getByRole("checkbox").filter({ hasText: option }).click();
}


// Every key name inside a JSON value, at any depth.
function keysOf(value, out = new Set()) {
  if (Array.isArray(value)) for (const v of value) keysOf(v, out);
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      out.add(k);
      keysOf(v, out);
    }
  }
  return out;
}

// The text cells of a row that hold JSON (a message or a whole saved copy), parsed.
function jsonCells(row) {
  const out = [];
  for (const v of Object.values(row)) {
    if (typeof v === "string" && (v.startsWith("{") || v.startsWith("["))) {
      try {
        out.push(JSON.parse(v));
      } catch {
        // Not JSON: nothing to read inside it.
      }
    }
  }
  return out;
}

// The poll's copies in the messages table, one per person in the chat.
async function pollCopies(chatId) {
  const rows = await withDb(async (db) => db.all("SELECT id, json FROM messages WHERE chat_id = ?", chatId));
  return rows.map((r) => ({ id: r.id, json: r.json, m: JSON.parse(r.json) })).filter((r) => r.m.kind === "poll");
}

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));

  const chatUrl = await openChatWith(A, BEN);
  const chatId = chatUrl.split("/chats/")[1];
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });
  await ready(A);

  // ===== Ada makes a multi-choice poll =====
  await attach(A, "Poll");
  const sheet = A.getByRole("dialog", { name: "New poll", exact: true });
  await sheet.waitFor({ timeout: T });
  await sheet.getByLabel("Ask a question", { exact: true }).fill(QUESTION);
  await sheet.getByLabel("Option 1", { exact: true }).fill(OPTIONS[0]);
  await sheet.getByLabel("Option 2", { exact: true }).fill(OPTIONS[1]);
  await sheet.getByRole("button", { name: "Add option", exact: true }).click();
  await sheet.getByLabel("Option 3", { exact: true }).fill(OPTIONS[2]);
  await sheet.getByRole("switch", { name: "Allow multiple answers", exact: true }).click();
  await check("Ada sends a multi-choice poll", (async () => {
    await sheet.getByRole("button", { name: "Send poll", exact: true }).click();
    await poll(A).waitFor({ timeout: T });
    await sheet.waitFor({ state: "detached", timeout: T }).catch(() => {});
  })());
  await check("Ben sees the poll", poll(B).waitFor({ timeout: T }));

  // ===== Two people vote =====
  await check("Ada and Ben vote, and both screens show the same tally", (async () => {
    await tick(A, OPTIONS[0]);
    await tick(A, OPTIONS[2]);
    await tick(B, OPTIONS[2]);
    await showsPoll(A, [1, 0, 2], [true, false, true]);
    await showsPoll(B, [1, 0, 2], [false, false, true]);
  })());
  await shot(A, "polls-ada.png");
  await shot(B, "polls-ben.png");

  // ===== After a reload, the tally is opened again from the key the poll carries =====
  await check("after a reload both screens still show the tally", (async () => {
    await A.reload();
    await B.reload();
    await composer(A).waitFor({ timeout: T });
    await composer(B).waitFor({ timeout: T });
    await showsPoll(A, [1, 0, 2], [true, false, true]);
    await showsPoll(B, [1, 0, 2], [false, false, true]);
  })());

  // ===== Ben changes his selection: two taps, back to back =====
  await check("Ben changes his selection, and both screens follow", (async () => {
    await tick(B, OPTIONS[2]);
    await tick(B, OPTIONS[1]);
    await showsPoll(A, [1, 1, 1], [true, false, true]);
    await showsPoll(B, [1, 1, 1], [false, true, false]);
  })());

  // ===== What the server stores =====
  const copies = await pollCopies(chatId);
  await check("the messages table holds a copy of the poll for each person", (async () => {
    if (copies.length < 2) throw new Error(`${copies.length} copies`);
  })());
  const pollId = copies[0]?.id;
  await check("each copy holds both voters' sealed selections (a positive control)", (async () => {
    for (const c of copies) {
      const votes = c.m.meta?.votes ?? {};
      if (Object.keys(votes).length !== 2) throw new Error(`a copy holds ${Object.keys(votes).length} votes`);
      for (const v of Object.values(votes)) {
        if (typeof v !== "string" || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(v)) throw new Error(`a vote is not a sealed text: ${String(v).slice(0, 40)}`);
      }
    }
  })());
  await check("no copy of the poll carries its question, options, multi setting, key or a vote index", (async () => {
    for (const c of copies) {
      const meta = c.m.meta ?? {};
      for (const key of ["question", "options", "multi", "key"]) {
        if (meta[key] !== undefined) throw new Error(`a copy has meta.${key}`);
      }
      if (c.m.body !== "") throw new Error("a copy has body text");
      if (keysOf(c.m).has("choices") || keysOf(c.m).has("index")) throw new Error("a copy has a choices or index key");
    }
  })());
  await check("the poll's words and the vote indexes are in no row, in any table", (async () => {
    const found = [...(await storedFinds(WORDS))];
    if (found.length) throw new Error(`found ${found.join(", ")}`);
    const tables = await withDb(async (db) => (await db.all("SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'")).map((r) => r.name));
    for (const t of tables) {
      const rows = await withDb(async (db) => db.all(`SELECT * FROM "${t}"`));
      for (const row of rows) {
        for (const parsed of jsonCells(row)) {
          const keys = keysOf(parsed);
          if (keys.has("choices")) throw new Error(`a row of ${t} holds a choices key`);
        }
      }
    }
  })());

  // ===== The server refuses a poll or a vote it would have to read =====
  const plainPoll = await rawCommit(A, {
    type: "insert",
    bumpUnread: false,
    message: { id: `poll-probe-${R}`, chatId, senderId: "x", kind: "poll", body: "", meta: { question: PROBE.question, options: [{ text: PROBE.option, votes: [] }], multi: false }, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {}, pinnedAt: null },
  });
  log(plainPoll.includes("e2e.badEnvelope"), "a poll sent without encryption is refused by the server", plainPoll.slice(0, 120).replace(/\s+/g, " "));
  const plainVote = await rawCommit(A, { type: "vote", messageId: pollId, index: 0, userId: "x" });
  log(plainVote.includes("e2e.badEnvelope"), "a plain vote on an encrypted poll is refused by the server", plainVote.slice(0, 120).replace(/\s+/g, " "));
  const stored = await storedFinds([PROBE.question, PROBE.option]);
  log(!stored.has(PROBE.question) && !stored.has(PROBE.option), "the refused poll was not kept in any table");

  // ===== A poll that closes =====
  const CLOSING = `Movie night ${TAG}`;
  const closing = (page) => thread(page).getByRole("group", { name: CLOSING, exact: true });
  await check("Ada sends a poll that closes in an hour, and both see when", (async () => {
    await attach(A, "Poll");
    const s2 = A.getByRole("dialog", { name: "New poll", exact: true });
    await s2.waitFor({ timeout: T });
    await s2.getByLabel("Ask a question", { exact: true }).fill(CLOSING);
    await s2.getByLabel("Option 1", { exact: true }).fill(`Friday ${TAG}`);
    await s2.getByLabel("Option 2", { exact: true }).fill(`Saturday ${TAG}`);
    await s2.getByRole("radio", { name: "In 1 hour", exact: true }).click();
    await s2.getByRole("button", { name: "Send poll", exact: true }).click();
    await closing(A).waitFor({ timeout: T });
    await closing(B).waitFor({ timeout: T });
    await thread(B).getByText(/Select one · Closes/).last().waitFor({ timeout: T });
  })());
  await check("Ben votes before it closes", (async () => {
    await closing(B).getByRole("radio").first().click();
    await closing(A).getByRole("radio").first().filter({ has: A.locator(".sr-only", { hasText: /^1$/ }) }).waitFor({ timeout: T });
  })());
  // Ben's own copy is brought up to date first: with the clock held still below, the app's timed work (saving its copy,
  // syncing) doesn't move on, so the copy it opens with is the one it has.
  await check("Ben's screen counts his vote after a reload", (async () => {
    await B.reload();
    await composer(B).waitFor({ timeout: T });
    await closing(B).getByRole("radio").first().filter({ has: B.locator(".sr-only", { hasText: /^1$/ }) }).waitFor({ timeout: T });
    await B.waitForTimeout(1500);
  })());
  await check("two hours on, the poll shows it has closed and takes no more votes", (async () => {
    await B.clock.setFixedTime(new Date(Date.now() + 2 * 3_600_000));
    await B.reload();
    await composer(B).waitFor({ timeout: T });
    await closing(B).waitFor({ timeout: T });
    await thread(B).getByText("Voting closed", { exact: true }).last().waitFor({ timeout: T });
    if (!(await closing(B).getByRole("radio").first().isDisabled())) throw new Error("the options can still be picked");
    // Ben's vote, taken before the end, still counts.
    const text = ((await closing(B).getByRole("radio").first().locator(".sr-only").last().textContent()) ?? "").trim();
    if (!/1$/.test(text)) throw new Error(`the first option shows "${text}"`);
  })());
  await shot(B, "polls-closed.png");

  // ===== Errors on the page =====
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "POLLS PASS" : `POLLS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
