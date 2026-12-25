// Bringing earlier chats to a new device, some of them, with the other device off to begin with. Ben talks with Ada and with Cy on
// his first device, then closes it and signs in on a phone. The offer's first step takes how far back and which chats; he picks Ada's
// alone. The second step is a smaller drawer that says they sync in the background, then, once the first device
// is open, that the chats are here, with its bar full.
// Ada's messages can then be read on the phone, and Cy's still wait.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Hist", handle: `adah${R}`, pw: "hist-Pass-1" };
const BEN = { name: "Ben Hist", handle: `benh${R}`, pw: "hist-Pass-2" };
const CY = { name: "Cy Hist", handle: `cyh${R}`, pw: "hist-Pass-3" };
const T = 20_000;
const WORDS = { ada: `harbour-ada-${R}`, cy: `lantern-cy-${R}`, toAda: `kettle-ada-${R}`, toCy: `pebble-cy-${R}` };
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sync-pick");
fs.mkdirSync(OUT, { recursive: true });

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const A = await (await browser.newContext(desk)).newPage(); // Ada
const B = await (await browser.newContext(desk)).newPage(); // Ben, first device
const C = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); // Ben, second device, a phone
const D = await (await browser.newContext(desk)).newPage(); // Cy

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

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// Waits until this browser has saved its device's registration (kv "registered"), so a message sealed next reaches it.
// It only reads the database when the app has made it: opening a missing one here would create it with no stores, and the
// app would then keep its keys in memory only.
async function waitRegistered(page, who) {
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(() => new Promise(async (resolve) => {
        const known = indexedDB.databases ? await indexedDB.databases() : [];
        if (!known.some((d) => d.name === "parley-e2e")) return resolve(false);
        const req = indexedDB.open("parley-e2e");
        req.onerror = () => resolve(false);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("kv")) {
            db.close();
            return resolve(false);
          }
          const r = db.transaction("kv", "readonly").objectStore("kv").get("registered");
          r.onsuccess = () => {
            db.close();
            resolve(!!r.result);
          };
          r.onerror = () => {
            db.close();
            resolve(false);
          };
        };
      }))
      .catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// ===== 1. Ben talks with two people on his first device =====
await check("Ada, Ben and Cy sign up", Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(D, CY)]));
await Promise.all([waitRegistered(A, ADA), waitRegistered(B, BEN), waitRegistered(D, CY)]);
const adaUrl = await openChatWith(A, BEN);
const cyUrl = await openChatWith(D, BEN);
await check("both write to Ben, and he answers both", (async () => {
  await send(A, WORDS.ada);
  await send(D, WORDS.cy);
  for (const [url, got, says] of [[adaUrl, WORDS.ada, WORDS.toAda], [cyUrl, WORDS.cy, WORDS.toCy]]) {
    await B.goto(url);
    await composer(B).waitFor({ timeout: T });
    await thread(B).getByText(got, { exact: false }).first().waitFor({ timeout: T });
    await send(B, says);
  }
  await B.waitForTimeout(1500);
})());
await B.goto("about:blank");

// ===== 2. A phone signs in while the first device is closed =====
await signIn(C, BEN);
await waitRegistered(C, BEN);
const ask = C.getByRole("dialog", { name: "Bring your earlier chats here?" });
const picker = C.getByRole("dialog", { name: "Choose chats" });
const coming = C.getByRole("dialog", { name: "Enjoy your chats" });
let tall = 0;
await check("the first step lists the chats to choose from, and waits for one", (async () => {
  await ask.waitFor({ timeout: T });
  await C.waitForTimeout(900);
  await C.screenshot({ path: path.join(OUT, "1-ask.png") });
  await ask.getByRole("radio", { name: "Everything" }).click();
  await ask.getByRole("radio", { name: "Choose chats" }).click();
  // A drawer of its own: search, filters, Select all, the ones chosen along the top.
  await picker.getByRole("checkbox", { name: /Cy Hist/ }).waitFor({ timeout: 5000 });
  if (await picker.getByRole("button", { name: "Done" }).isEnabled()) throw new Error("Done with no chat picked");
  await picker.getByRole("checkbox", { name: "Select all" }).click();
  await picker.getByRole("button", { name: "Done · 2 chats" }).waitFor({ timeout: 5000 });
  await C.waitForTimeout(700);
  await C.screenshot({ path: path.join(OUT, "2-choose.png") });
  await picker.getByRole("checkbox", { name: "Select all" }).click();
  await picker.getByRole("radio", { name: "Groups" }).click();
  await picker.getByText("Cy Hist").waitFor({ state: "detached", timeout: 5000 });
  await picker.getByRole("radio", { name: "All" }).click();
  await picker.getByPlaceholder("Search").fill("ada");
  await picker.getByText("Cy Hist").waitFor({ state: "detached", timeout: 5000 });
  await picker.getByRole("checkbox", { name: /Ada Hist/ }).click();
  await picker.getByRole("button", { name: "Done · 1 chat" }).click();
  await ask.getByRole("radio", { name: "1 chat" }).waitFor({ timeout: 5000 });
  await C.waitForTimeout(700);
  await C.screenshot({ path: path.join(OUT, "2b-chosen.png") });
  tall = (await ask.boundingBox()).height;
  await ask.getByRole("button", { name: "Bring them here" }).click();
})());
await check("the second step is a smaller drawer", (async () => {
  await coming.waitFor({ timeout: T });
  await C.waitForTimeout(2600);
  const now = (await coming.boundingBox()).height;
  await C.screenshot({ path: path.join(OUT, "3-coming.png") });
  if (!(now < tall - 40)) throw new Error(`${now} beside ${tall}`);
})());
await check("it says they sync in the background, and nothing of the other device", (async () => {
  await coming.getByText("We’re syncing your messages in the background.").waitFor({ timeout: 5000 });
  await coming.getByText("You can close this.").waitFor({ timeout: 5000 });
  await coming.getByRole("button", { name: "Close", exact: true }).last().waitFor({ timeout: 5000 });
  await C.waitForTimeout(42_000);
  if (await coming.getByText("Open Parley").count()) throw new Error("the drawer says to open the other device");
  await C.screenshot({ path: path.join(OUT, "4-away.png") });
})());
await B.goto(`${BASE}/chats`);
await check("once they are here the drawer says so, and its bar is full", (async () => {
  await coming.getByText("Your chats are here").waitFor({ timeout: 40_000 });
  await coming.locator('[data-step-bar="100"]').waitFor({ timeout: 5000 });
  await C.waitForTimeout(900);
  await C.screenshot({ path: path.join(OUT, "5-full.png") });
})());
await coming.getByRole("button", { name: "Done", exact: true }).click();
await check("the chat picked can be read, both ways", (async () => {
  await C.goto(adaUrl);
  for (const w of [WORDS.ada, WORDS.toAda]) await thread(C).getByText(w, { exact: false }).first().waitFor({ timeout: T });
})());
await check("the chat not picked did not come", (async () => {
  await C.goto(cyUrl);
  await composer(C).waitFor({ timeout: T });
  await C.waitForTimeout(4000);
  await C.screenshot({ path: path.join(OUT, "7-not-picked.png") });
  if (await thread(C).getByText(WORDS.cy, { exact: false }).count()) throw new Error("Cy's words are here");
})());
await browser.close();
console.log(failures === 0 ? "SYNC PICK PASS" : `SYNC PICK ${failures} FAILED`);
process.exit(failures ? 1 : 0);
