// A device whose network drops without its connection closing. Ben has a note on his first device. He signs in on a phone,
// which gets the earlier note by itself (the first device shares it without a question, history-share.tsx). The phone
// then stops checking in while its stream stays open (what a dropped network looks like from the server), past the
// server's stale window, and a second note is written on the first device meanwhile. Once the phone is back and reloads, it
// has both. The server's stale window comes from PARLEY_STREAM_STALE_MS (the test run sets it to 60 seconds). Needs
// PARLEY_URL only.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const R = Date.now().toString(36).slice(-5);
const BEN = { name: "Ben Quiet", handle: `benq${R}`, pw: "quiet-Pass-1" };
const NOTE = `quiet-note-${R}`;
const ASK = "Share earlier messages with this device?";
const T = 30_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(phone);
const B = await ctxB.newPage(); // Ben, first device
const C = await ctxC.newPage(); // Ben, the phone
const errors = [];
B.on("pageerror", (e) => errors.push(`B: ${e.message}`));
C.on("pageerror", (e) => errors.push(`C: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
// The sheet's big title; the small copy on its pill (aria-hidden) says the same.
const asked = (page) => page.getByRole("heading", { name: ASK, exact: true });
// The phone's network: its check-ins and its stream (including reconnects) all fail.
const NETWORK = "**/api/events**";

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
    await sleep(200);
  }
  throw new Error(`${who} did not save the device registration`);
}

try {
  await check("Ben signs up on the first device", (async () => {
    await B.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await B.goto(`${BASE}/welcome`);
    await B.getByRole("button", { name: "Create account", exact: true }).click();
    await B.locator("#auth-birthDate").fill("2000-01-01");
    await B.locator("form button[type=submit]").click();
    await B.getByLabel("First name", { exact: true }).fill(BEN.name);
    await B.locator("form button[type=submit]").click();
    await B.getByLabel("Username", { exact: true }).fill(BEN.handle);
    await B.locator("form button[type=submit]").click();
    await B.getByLabel("Password", { exact: true }).fill(BEN.pw);
    await B.locator("form button[type=submit]").click();
    await B.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
    await B.waitForURL("**/setup", { timeout: T });
    await B.getByRole("button", { name: "Skip setup", exact: true }).click();
    await B.waitForURL("**/chats", { timeout: T });
  })());
  await B.goto(`${BASE}/new/chat`);
  await B.getByText("Notes and reminders for yourself", { exact: true }).click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = B.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(B).waitFor({ timeout: T });
  await composer(B).fill(NOTE);
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await thread(B).getByText(NOTE, { exact: false }).first().waitFor({ timeout: T });
  await waitRegistered(B, "Ben's first device");

  // The phone signs in and asks for the earlier messages. The first device is asked.
  await C.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await C.goto(`${BASE}/welcome`);
  await C.getByLabel("Username", { exact: true }).fill(BEN.handle);
  await C.getByLabel("Password", { exact: true }).fill(BEN.pw);
  await C.locator("form button[type=submit]").click();
  await C.waitForURL("**/chats", { timeout: T });
  await waitRegistered(C, "the phone");
  // The phone asks for the earlier messages by itself, and the first device shares them without a question.
  await C.goto(`${BASE}/chats/${chatId}`);
  await composer(C).waitFor({ timeout: T });
  // It is offered first, all of it unless some is chosen (sync-pick.mjs).
  await C.getByRole("button", { name: "Bring them here", exact: true }).click({ timeout: T });
  await check("the phone gets the earlier note once it says yes", thread(C).getByText(NOTE, { exact: false }).first().waitFor({ timeout: 60_000 }));
  log((await asked(B).count()) === 0, "the first device isn't asked: its own new device is given the note");

  // The phone's network drops without the connection closing, for longer than the server's stale window, and a second
  // note is written on the first device meanwhile.
  const LATER = `${NOTE}-later`;
  await C.route(NETWORK, (route) => route.abort());
  await composer(B).fill(LATER);
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await thread(B).getByText(LATER, { exact: false }).first().waitFor({ timeout: T });
  await C.waitForTimeout(75_000);

  // The phone is back: it checks in again and reloads, and it has both notes.
  await C.unroute(NETWORK);
  await C.reload();
  await composer(C).waitFor({ timeout: T });
  await check("back on the network, the phone has the note written while it was away", thread(C).getByText(LATER, { exact: false }).first().waitFor({ timeout: 60_000 }));
  await check("and still the earlier one", thread(C).getByText(NOTE, { exact: false }).first().waitFor({ timeout: T }));
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
} finally {
  await browser.close();
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exitCode = failures ? 1 : 0;
