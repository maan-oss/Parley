// The rows over Chats and the selection's top bar (chat-list.tsx, chat-select.tsx), on a phone. Ann and Cara message Ben;
// Ben accepts Ann and archives her chat, so Chats has an Archived row and a Requests row (Cara), as WhatsApp's Archived row:
// under the filters, no Channels anywhere. Picking a chat puts the count and its actions at the top (Pin, Delete, Mute,
// Archive, More), with nothing at the foot. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "list-rows");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mehta", handle: `annr${R}`, pw: "rows-Pass-1" };
const CARA = { name: "Cara Lim", handle: `carar${R}`, pw: "rows-Pass-3" };
const BEN = { name: "Ben Okafor", handle: `benr${R}`, pw: "rows-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
async function send(p, text) {
  await p.getByLabel("Message", { exact: true }).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  await p.locator("[data-bubble]", { hasText: text }).last().waitFor({ timeout: T });
}
async function message(from, to, text) {
  await from.goto(`${BASE}/new/chat`);
  await from.getByPlaceholder("Name or username").fill(to.handle);
  await from.locator(`button:has-text("${to.name}")`).first().click();
  await from.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await send(from, text);
  return from.url().match(/\/chats\/([^/?]+)/)[1];
}
const top = (p, sel) => p.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top);

try {
  const A = await page();
  const C = await page();
  const B = await page();
  B.on("pageerror", (e) => console.log("B pageerror:", e.message.slice(0, 200)));
  await signUp(A, ANN);
  await signUp(C, CARA);
  await signUp(B, BEN);
  const annChat = await message(A, BEN, `hi ${R}`);
  await message(C, BEN, `hello ${R}`);
  await B.goto(`${BASE}/chats/${annChat}`);
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  await accept.or(B.locator("[data-bubble]", { hasText: `hi ${R}` })).first().waitFor({ timeout: T });
  if (await accept.isVisible().catch(() => false)) await accept.click();
  await send(B, "hey");
  await B.goto(`${BASE}/chats`);
  await B.locator("a[data-row]").first().waitFor({ timeout: T });
  await B.screenshot({ path: path.join(OUT, "1-chats.png") });

  // Pick Ann's chat: the bar at the bottom, where the tabs were.
  await B.getByRole("button", { name: "More", exact: true }).first().click();
  await B.getByRole("menuitem", { name: "Select chats" }).click();
  await B.locator("a[data-select-id]").first().click();
  const bar = B.getByRole("toolbar", { name: "Actions for the selected chats" });
  await bar.waitFor({ timeout: T });
  const barTop = await bar.evaluate((e) => e.getBoundingClientRect().top);
  log(barTop > 700, "the selection's actions are at the bottom, within reach of the thumb", `${Math.round(barTop)}px`);
  const names = await bar.locator("button").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")));
  log(["Pin", "Mute", "Unread", "Archive", "Delete"].every((n, i) => names[i] === n), "Pin, Mute, Unread, Archive, Delete", names.join(", "));
  log(await B.getByText("1 selected").first().waitFor({ timeout: 5000 }).then(() => true, () => false), "the count reads 1 selected");
  await B.screenshot({ path: path.join(OUT, "2-selecting.png") });
  await B.getByRole("button", { name: "More", exact: true }).first().click();
  const items = await B.getByRole("menuitem").evaluateAll((ms) => ms.map((m) => m.textContent.trim()));
  log(["Add shortcut", "Contact info", "Lock chat", "Add to Favourites", "Add to folder", "Block"].every((n) => items.some((i) => i.startsWith(n))), "the More menu", items.join(" | "));
  await B.screenshot({ path: path.join(OUT, "3-more.png") });
  await B.keyboard.press("Escape");
  await bar.getByRole("button", { name: "Archive", exact: true }).click();
  await bar.waitFor({ state: "detached", timeout: T });

  // The rows under the filters.
  const archived = B.locator('[data-shortcut="archived"]');
  await archived.waitFor({ timeout: T });
  const requests = B.locator('[data-shortcut="requests"]');
  await requests.waitFor({ timeout: T });
  log((await top(B, '[data-shortcut="archived"]')) > (await top(B, "[data-chat-filters]")), "Archived is a row under the filters");
  log((await top(B, '[data-shortcut="requests"]')) > (await top(B, '[data-shortcut="archived"]')), "Requests is a row under Archived");
  log((await B.locator('[data-shortcut="channels"]').count()) === 0, "no Channels in Chats");
  log(/1/.test(await archived.innerText()), "Archived shows how many", (await archived.innerText()).replace(/\s+/g, " "));
  await B.screenshot({ path: path.join(OUT, "4-rows.png") });
  await archived.click();
  await B.locator("a[data-row]", { hasText: ANN.name }).waitFor({ timeout: T });
  log(true, "Archived opens with Ann's chat in it");
} catch (e) {
  failed += 1;
  console.log("FAIL", e.message.split("\n")[0]);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
