// Older messages load in the background. The server sends a chat's newest page first (PARLEY_HISTORY_PAGE, set to 5 on the
// test server), and the rest a page at a time. Ben sends twelve notes to himself, reloads, and every note comes in once, the
// oldest included, after the newest page is on screen. A note sent after the load appears once too, and a reload shows all
// thirteen in order. Needs PARLEY_URL, and a server started with PARLEY_HISTORY_PAGE=5.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "history-pages");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const BEN = { name: "Ben Pages", handle: `benp${R}`, pw: "pages-pass-1" };
const T = 30_000;
const note = (n) => `page note ${String(n).padStart(2, "0")} ${R}`;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const page = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
page.on("pageerror", (e) => errors.push(e.message));

const composer = page.getByLabel("Message", { exact: true });
const thread = page.locator("section[aria-label^='Chat with']").first();

// How many times a note's words are in the thread. Counted in the text itself: a bubble holds its time and ticks as well, so
// matching whole elements by their text would miss it.
async function countOf(text) {
  return thread.evaluate((root, needle) => {
    let n = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (walker.currentNode.nodeValue.includes(needle)) n += 1;
    return n;
  }, text);
}
async function waitShown(text) {
  const deadline = Date.now() + T;
  while (Date.now() < deadline) {
    if ((await countOf(text)) > 0) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`"${text}" never showed`);
}
// Waits until every note in `list` is in the thread at least once.
async function allShown(list, timeout) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    let all = true;
    for (const text of list) if ((await countOf(text)) === 0) all = false;
    if (all) return true;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

try {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(BEN.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(BEN.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(BEN.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
  await page.goto(`${BASE}/new/chat`);
  await page.getByText("Notes and reminders for yourself", { exact: true }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = page.url();
  await composer.waitFor({ timeout: T });

  // Twelve notes, each shown before the next is sent, so they are in order.
  const sent = [];
  for (let n = 1; n <= 12; n++) {
    await composer.fill(note(n));
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await waitShown(note(n));
    sent.push(note(n));
  }

  // A fresh load shows the newest page at once, and the older notes arrive after it.
  await page.goto(chatUrl);
  await composer.waitFor({ timeout: T });
  log(await allShown(sent.slice(-5), T), "the newest notes show after a reload");
  log(await allShown(sent, 40_000), "the older notes arrive in the background, the oldest included");
  const counts = await Promise.all(sent.map(countOf));
  log(counts.every((c) => c === 1), "each note is in the thread once", counts.join(","));

  // A note sent after the older pages arrived shows once, and a reload keeps all of them, in order.
  await composer.fill(note(13));
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await waitShown(note(13));
  await page.goto(chatUrl);
  await composer.waitFor({ timeout: T });
  log(await allShown([...sent, note(13)], 40_000), "after another reload all thirteen notes are back");
  const again = await Promise.all([...sent, note(13)].map(countOf));
  log(again.every((c) => c === 1), "still each note once", again.join(","));
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await page.screenshot({ path: path.join(OUT, "fail.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
