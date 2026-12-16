// Message yourself across two devices of the same person. Ann signs in on a phone-sized second browser as well as her first.
// Both devices wait until they have saved their keys. A note written on the first device reaches the second live, a note
// written on the second reaches the first, and after a reload both notes are there on both. Needs PARLEY_URL only.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Twin", handle: `annt${R}`, pw: "twin-pass-1" };
const FIRST = `twin-note-first-${R}`;
const SECOND = `twin-note-second-${R}`;
const T = 30_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const A = await (await browser.newContext(desk)).newPage(); // Ann, first device
const B = await (await browser.newContext(phone)).newPage(); // Ann, second device
A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
B.on("pageerror", (e) => errors.push(`B: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// Waits until this browser has saved its device's registration (kv "registered"), so a note sealed next reaches it.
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
  throw new Error(`${who} did not save the device registration`);
}

try {
  // Ann signs up on the first device and starts her chat with herself.
  await check("Ann signs up on the first device", (async () => {
    await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await A.goto(`${BASE}/welcome`);
    await A.getByRole("button", { name: "Create account", exact: true }).click();
    await A.getByLabel("Your name", { exact: true }).fill(ANN.name);
    await A.locator("form button[type=submit]").click();
    await A.getByLabel("Username", { exact: true }).fill(ANN.handle);
    await A.locator("form button[type=submit]").click();
    await A.getByLabel("Password", { exact: true }).fill(ANN.pw);
    await A.locator("form button[type=submit]").click();
    await A.locator("#auth-birthDate").fill("2000-01-01");
    await A.locator("form button[type=submit]").click();
    await A.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
    await A.waitForURL("**/setup", { timeout: T });
    await A.getByRole("button", { name: "Skip setup", exact: true }).click();
    await A.waitForURL("**/chats", { timeout: T });
  })());

  await A.goto(`${BASE}/new/chat`);
  await A.getByText("Notes and reminders for yourself", { exact: true }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await waitRegistered(A, "Ann's first device");

  // Her second device signs in to the same account and saves its registration.
  await check("Ann signs in on the second device", (async () => {
    await B.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await B.goto(`${BASE}/welcome`);
    await B.getByLabel("Username", { exact: true }).fill(ANN.handle);
    await B.getByLabel("Password", { exact: true }).fill(ANN.pw);
    await B.locator("form button[type=submit]").click();
    await B.waitForURL("**/chats", { timeout: T });
  })());
  await waitRegistered(B, "Ann's second device");
  // The new device offers to bring the earlier messages here first (history-share.tsx, EarlierOffer); once it is told to,
  // the first device is asked.
  await B.getByRole("dialog", { name: "Bring your earlier chats here?" }).getByRole("button", { name: "Bring them here", exact: true }).click({ timeout: T });
  // The first device is asked to share earlier messages with the new one. Ann declines: there are none yet.
  await check("the first device is asked to share earlier messages", A.getByRole("heading", { name: "Share earlier messages with this device?", exact: true }).waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Not now", exact: true }).click();
  await A.getByRole("heading", { name: "Share earlier messages with this device?", exact: true }).waitFor({ state: "detached", timeout: T }).then(
    () => log(true, "declining closes the question"),
    () => log(false, "declining closes the question", "still open"),
  );
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  // A note from the first device appears on the second, live.
  await send(A, FIRST);
  await check("a note from the first device reaches the second live", thread(B).getByText(FIRST, { exact: false }).first().waitFor({ timeout: T }));

  // And a note from the second device appears on the first.
  await send(B, SECOND);
  await check("a note from the second device reaches the first live", thread(A).getByText(SECOND, { exact: false }).first().waitFor({ timeout: T }));

  // Both notes are on both devices after a reload, with nothing left waiting for a key.
  for (const [page, name] of [[A, "first"], [B, "second"]]) {
    await page.reload();
    await composer(page).waitFor({ timeout: T });
    await check(`after a reload, the ${name} device shows both notes`, (async () => {
      await thread(page).getByText(FIRST, { exact: false }).first().waitFor({ timeout: T });
      await thread(page).getByText(SECOND, { exact: false }).first().waitFor({ timeout: T });
    })());
    const waiting = await thread(page).getByText("Waiting for this message", { exact: false }).count();
    log(waiting === 0, `the ${name} device has nothing waiting for a key`, `${waiting} waiting`);
  }

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
} finally {
  await browser.close();
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exitCode = failures ? 1 : 0;
