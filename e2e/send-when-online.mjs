// "Send when online" across two browsers. Ada books a text to Ben for when he is online while Ben's only tab is closed:
// the text is held on the server (its scheduled row keeps the "when online" time, and nothing reaches Ben's chat). Ben
// opens Parley again on the same device, and the text goes within about 25 seconds, without anyone pressing anything.
// A second text, booked while Ben is online, goes at once. Needs PARLEY_URL, and DATABASE_URL to read the database.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Online", handle: `adao${R}`, pw: "online-pass-1" };
const BEN = { name: "Ben Online", handle: `beno${R}`, pw: "online-pass-2" };
const T = 20_000;
const WHEN_ONLINE = "8640000000000000";
const WORDS = { held: `lighthouse-held-${R}`, live: `marigold-live-${R}` };

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const adaContext = await browser.newContext(desk);
const benContext = await browser.newContext(desk);
const A = await adaContext.newPage(); // Ada
let B = await benContext.newPage(); // Ben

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

// Waits until this browser has saved its device's registration, so a message sealed next reaches it (scheduled-send.mjs).
async function waitRegistered(page) {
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
  throw new Error("the browser did not save its registration");
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const row = (page, text) => page.locator("[data-scheduled-row]").filter({ hasText: text });

// Books the box's text for when the other person is online, through the attach menu's Schedule message sheet.
async function bookWhenOnline(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Attach", exact: true }).click();
  await page.locator("[data-attach=more]").click();
  await page.getByRole("button", { name: "Schedule", exact: true }).first().click();
  const sheet = page.getByRole("dialog", { name: "Schedule message", exact: true });
  await sheet.getByRole("button", { name: "When online", exact: true }).click();
  await sheet.getByRole("button", { name: "Send when online", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
  await row(page, text).waitFor({ timeout: T });
}

// The live database: how each booked text is held (its send time, and the chat it is for).
async function heldTimes(chatId) {
  if (!DB_URL) throw new Error("DATABASE_URL is not set, so the database can't be checked");
  return withDb(async (db) => (await db.all("SELECT send_at, op FROM scheduled_messages WHERE chat_id = ?", chatId)).map((r) => ({ at: String(r.send_at), op: String(r.op) })));
}

try {
  await check("Ada and Ben sign up, and both browsers register their keys", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
    await Promise.all([waitRegistered(A), waitRegistered(B)]);
  })());
  const directUrl = await openChatWith(A, BEN);
  const chatId = decodeURIComponent(new URL(directUrl).pathname.split("/").pop());
  await B.goto(directUrl);
  await composer(B).waitFor({ timeout: T });

  // Ben's only tab closes: he is offline.
  await B.close();

  await check("Ada books a text for when Ben is online, and it shows in her bar as waiting for him", bookWhenOnline(A, WORDS.held));
  await check("the server holds it with the when-online time, and nothing is sent yet", (async () => {
    await A.waitForTimeout(6_000);
    const rows = await heldTimes(chatId);
    if (!rows.some((r) => r.at === WHEN_ONLINE)) throw new Error(`no held copy with the when-online time (${rows.map((r) => r.at).join(", ") || "none"})`);
    if (rows.some((r) => r.op.includes(WORDS.held))) throw new Error("the held text's words are in its copy");
  })());

  // Only the other person coming online sends a when-online text. Ada's own return to Parley (her events stream reconnecting)
  // must leave it held, and still show in her bar.
  await check("Ada coming back online herself does not send it to Ben", (async () => {
    await A.reload({ waitUntil: "domcontentloaded" });
    await composer(A).waitFor({ timeout: T });
    await row(A, WORDS.held).waitFor({ timeout: T });
    await A.waitForTimeout(6_000);
    const rows = await heldTimes(chatId);
    if (!rows.some((r) => r.at === WHEN_ONLINE)) throw new Error("the held copy went when the sender came back");
  })());

  // Ben opens Parley again on the same device. His events stream connecting makes him online, and the text goes.
  B = await benContext.newPage();
  await B.goto(directUrl, { waitUntil: "domcontentloaded" });
  await composer(B).waitFor({ timeout: T });
  await check("the text reaches Ben within about 25 seconds of his coming online", thread(B).getByText(WORDS.held, { exact: false }).first().waitFor({ timeout: T + 25_000 }));
  await check("Ada's bar drops the text once it has gone", row(A, WORDS.held).waitFor({ state: "detached", timeout: T }));
  await check("no held copy is left for that chat", (async () => {
    const rows = await heldTimes(chatId);
    if (rows.some((r) => r.at === WHEN_ONLINE)) throw new Error("a when-online copy is still held");
  })());

  await check("a text booked while Ben is online goes at once", (async () => {
    await bookWhenOnline(A, WORDS.live);
    await thread(B).getByText(WORDS.live, { exact: false }).first().waitFor({ timeout: 25_000 });
  })());
} catch (err) {
  log(false, "the send-when-online run", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
  console.log(failures === 0 ? "SEND WHEN ONLINE PASS" : `SEND WHEN ONLINE ${failures} FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}
