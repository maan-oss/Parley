// Earlier messages for a new device, across browsers. Ada and Ben talk in a direct chat: Ada sends two texts and Ben
// replies once, all on Ben's first device. Ben then signs in again in a second browser. That device asks for the messages
// from before it, and the first device shares them by itself, without a question. The second device then shows the three earlier
// texts, none still waiting, and a text Ada sends after that reaches both of Ben's devices.
//
// Needs no environment variables beyond PARLEY_URL (and CHROME_PATH, optional).
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Hist", handle: `adah${R}`, pw: "hist-Pass-1" };
const BEN = { name: "Ben Hist", handle: `benh${R}`, pw: "hist-Pass-2" };
const T = 20_000;
const SHARED = 40_000;
const ASK = "Share earlier messages with this device?";
const WAITING = "Waiting for this message";
const WORDS = {
  first: `harbour-first-${R}`,
  second: `lantern-second-${R}`,
  reply: `kettle-reply-${R}`,
  after: `pebble-after-${R}`,
};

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
const C = await (await browser.newContext(desk)).newPage(); // Ben, second device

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

// ===== 1. Ada and Ben, with Ben on his first device =====
await check("Ada signs up", signUp(A, ADA));
await check("Ben signs up on his first device", signUp(B, BEN));
await check("both browsers register their keys", Promise.all([waitRegistered(A, ADA), waitRegistered(B, BEN)]));
const directUrl = await openChatWith(A, BEN);
await check("Ada sends two texts, and Ben reads them on his first device", (async () => {
  await send(A, WORDS.first);
  await send(A, WORDS.second);
  await B.goto(directUrl);
  await composer(B).waitFor({ timeout: T });
  await thread(B).getByText(WORDS.first, { exact: false }).first().waitFor({ timeout: T });
  await thread(B).getByText(WORDS.second, { exact: false }).first().waitFor({ timeout: T });
})());
await check("Ben replies once, and Ada reads it", (async () => {
  await send(B, WORDS.reply);
  await thread(A).getByText(WORDS.reply, { exact: false }).first().waitFor({ timeout: T });
})());

// ===== 2. Ben signs in again, on a second device =====
await check("Ben signs in on a second device, and it registers its keys", (async () => {
  await signIn(C, BEN);
  await waitRegistered(C, BEN);
})());
await check("the second device offers to bring the earlier chats, asking how far back", (async () => {
  const offer = C.getByRole("dialog", { name: "Bring your earlier chats here?" });
  await offer.waitFor({ timeout: T });
  for (const r of ["The last month", "The last 6 months", "The last year", "Everything"]) await offer.getByRole("radio", { name: r }).waitFor({ timeout: 5000 });
  await offer.getByRole("button", { name: "Bring them here" }).click();
})());

// ===== 2b. The new device asks by itself, and the first shares without a question (history-share.tsx) =====
await B.waitForTimeout(2500);
log((await B.getByRole("dialog", { name: ASK }).count()) === 0, "Ben isn't asked on his first device: his own new device is given the earlier messages");

// ===== 3. The second device has the earlier messages =====
await check("the second device shows the three earlier texts within 40 seconds, none still waiting", (async () => {
  await C.goto(directUrl);
  await composer(C).waitFor({ timeout: T });
  for (const text of [WORDS.first, WORDS.second, WORDS.reply]) {
    await thread(C).getByText(text, { exact: false }).first().waitFor({ timeout: SHARED }).catch(async (err) => {
      // On a miss, show what the second device's thread holds, so a slow sync can be told from a stuck one.
      const shown = await thread(C).innerText({ timeout: 5000 }).catch(() => "(no thread text)");
      console.log(`DIAG second device thread when "${text}" missed: ${shown.slice(0, 900).replace(/\s+/g, " ")}`);
      throw err;
    });
  }
  const waiting = await thread(C).getByText(WAITING, { exact: false }).count();
  if (waiting) throw new Error(`${waiting} message(s) still say "${WAITING}"`);
})());

// ===== 4. A new text reaches both of Ben's devices =====
await check("a text Ada sends now reaches both of Ben's devices", (async () => {
  await send(A, WORDS.after);
  await thread(B).getByText(WORDS.after, { exact: false }).first().waitFor({ timeout: T });
  await thread(C).getByText(WORDS.after, { exact: false }).first().waitFor({ timeout: T });
})());

await browser.close();
console.log(failures === 0 ? "HISTORY SYNC PASS" : `HISTORY SYNC ${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
