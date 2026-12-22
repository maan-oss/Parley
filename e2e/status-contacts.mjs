// Who counts as a contact for status updates, and what a viewer's read receipts say. Ada writes to Ben, who hasn't answered: an
// update Ada shares then isn't given to Ben (a waiting message request pushes nothing onto him). Ben says yes, and Ada's next
// update reaches him. Cy is in a group with Ada and nobody else knows her: sharing a group isn't enough, so Ada's updates never
// reach Cy. Ben turns read receipts off and views Ada's update: the view is kept quiet, and Ada's copy doesn't name him.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "status-contacts");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the words without changing how they read.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Circle", handle: `adaci${R}`, pw: "circle-pass-1" };
const BEN = { name: "Ben Circle", handle: `benci${R}`, pw: "circle-pass-2" };
const CY = { name: "Cy Circle", handle: `cyci${R}`, pw: "circle-pass-3" };
const T = 25_000;

const ASKED = `Before the yes ${TAG}`;
const AFTER = `After the yes ${TAG}`;
const GROUP = `Circle group ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    () => log(true, label),
    (e) => log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 6).join(" | ").slice(0, 900)),
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Asks again until it answers true, or fails with its last answer.
async function until(ask, ms = 20_000) {
  const end = Date.now() + ms;
  let last = "";
  while (Date.now() < end) {
    const got = await ask();
    if (got === true) return;
    last = String(got);
    await sleep(400);
  }
  throw new Error(last || "timed out");
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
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
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

// Makes a group with the people given, the way the New group screen does. Returns its chat id.
async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return new URL(page.url()).pathname.split("/")[2];
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and the browser
// has saved its registration, so an update sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await sleep(200);
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(
        () =>
          new Promise((resolve) => {
            const req = indexedDB.open("parley-e2e", 1);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
              r.onsuccess = () => resolve(!!r.result);
              r.onerror = () => resolve(false);
            };
          }),
      )
      .catch(() => false);
    if (saved) return;
    await sleep(200);
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// Posts a text update. With `audience`, the sheet is set to that group or channel first (its name, as the sheet lists it).
async function postText(page, text, audience = null) {
  await page.goto(`${BASE}/updates`);
  await page.getByRole("button", { name: "Add to my updates" }).click();
  await page.getByRole("textbox", { name: "Update text", exact: true }).fill(text);
  await page.getByRole("button", { name: "Backgrounds", exact: true }).click();
  await page.getByRole("slider", { name: "Colour", exact: true }).focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.getByRole("button", { name: "Backgrounds", exact: true }).click();
  if (audience) {
    await page.locator("[data-audience]").first().click();
    await page.getByRole("radio", { name: audience, exact: true }).click();
  }
  await page.getByRole("button", { name: "Share update" }).click();
}

// The id of a person, by handle, and the newest update of a person as the database holds it.
async function userIdOf(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}
async function newestUpdate(handle) {
  return withDb(async (db) => db.one("SELECT id, audience, scope_id, body, cipher FROM statuses WHERE user_id = (SELECT id FROM users WHERE handle = ?) ORDER BY created_at DESC LIMIT 1", handle));
}


const envelopeFor = (statusId, userId) => withDb(async (db) => !!(await db.one("SELECT 1 FROM status_envelopes WHERE status_id = ? AND user_id = ?", statusId, userId)));

try {
  await check("Ada, Ben and Cy sign up", Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]));
  await check("each browser registers its keys with the server", Promise.all([waitForDevice(ADA, A), waitForDevice(BEN, B), waitForDevice(CY, C)]));
  const adaId = await userIdOf(ADA.handle);
  const benId = await userIdOf(BEN.handle);
  const cyId = await userIdOf(CY.handle);

  // ===== A waiting request doesn't carry Ada's updates to Ben =====
  const adaBen = await openChatWith(A, BEN);
  let asked = null;
  await check("Ada shares an update while her message to Ben waits for him", (async () => {
    await postText(A, ASKED);
    await until(async () => {
      asked = await newestUpdate(ADA.handle);
      return asked ? true : "not stored yet";
    });
  })());
  await check("Ben is given no key for it", (async () => {
    await sleep(1500);
    if (await envelopeFor(asked.id, benId)) throw new Error("Ben has an envelope for Ada's update");
  })());
  await check("and the page Ben is sent doesn't hold it, not even its id", (async () => {
    const html = await (await B.request.get(`${BASE}/updates`)).text();
    if (html.includes(asked.id)) throw new Error("its id is in Ben's page");
  })());

  // ===== Ben says yes: Ada's next update reaches him =====
  await check("Ben accepts Ada's chat", (async () => {
    await B.goto(adaBen);
    await B.getByRole("button", { name: "Accept", exact: true }).click();
    await B.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  })());
  let after = null;
  await check("Ada's next update reaches Ben, with his key", (async () => {
    await postText(A, AFTER);
    await until(async () => {
      after = await newestUpdate(ADA.handle);
      return after && after.id !== asked.id && (await envelopeFor(after.id, benId)) ? true : "no key for Ben yet";
    });
  })());

  // ===== A shared group isn't enough =====
  await check("Ada makes a group with Ben and Cy, and Cy chooses Stay", (async () => {
    const id = await newGroup(A, GROUP, [BEN, CY]);
    await C.goto(`${BASE}/chats/${id}`);
    const stay = C.getByRole("button", { name: "Stay", exact: true });
    if (await stay.count()) await stay.click();
  })());
  await check("Ada's update after that reaches Ben but not Cy, who only shares the group", (async () => {
    const before = after.id;
    await postText(A, `${AFTER} again`);
    let row = null;
    await until(async () => {
      row = await newestUpdate(ADA.handle);
      return row && row.id !== before && (await envelopeFor(row.id, benId)) ? true : "not shared yet";
    });
    await sleep(1000);
    if (await envelopeFor(row.id, cyId)) throw new Error("Cy has an envelope for Ada's update");
    const html = await (await C.request.get(`${BASE}/updates`)).text();
    if (html.includes(row.id)) throw new Error("its id is in Cy's page");
  })());

  // ===== Ben with read receipts off views quietly =====
  await check("Ben turns read receipts off", (async () => {
    await B.goto(`${BASE}/settings/privacy`);
    const sw = B.getByRole("switch", { name: /Read receipts/ }).first();
    await sw.waitFor({ timeout: T });
    if ((await sw.getAttribute("aria-checked")) === "true") await sw.click();
    await until(async () => ((await withDb((db) => db.one("SELECT json::json->'settings'->>'readReceipts' AS r FROM docs WHERE user_id = ?", benId)))?.r === "false" ? true : "not saved yet"));
  })());
  await check("Ben views Ada's update; the view is kept quiet and Ada isn't shown it", (async () => {
    const row = await newestUpdate(ADA.handle);
    await B.goto(`${BASE}/updates?story=${encodeURIComponent(adaId)}`);
    await until(async () => ((await withDb((db) => db.one("SELECT quiet FROM status_views WHERE status_id = ? AND viewer_id = ?", row.id, benId)))?.quiet === true ? true : "no quiet view yet"));
    await sleep(1500);
    const doc = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = ?", adaId));
    const viewers = (JSON.parse(doc.json).statuses ?? []).find((x) => x.id === row.id)?.viewers ?? [];
    if (viewers.some((v) => v.id === benId)) throw new Error("Ben is among Ada's viewers");
  })());

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
