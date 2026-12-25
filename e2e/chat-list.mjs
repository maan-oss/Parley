// Chat list collapse on desktop: hide it from the list header, see the thread take the room,
// bring it back from the thread header, and check the choice survives a reload.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "chat-list");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "list-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "list-Pass-2" };
const T = 20000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

async function signUp(page, who) {
  // The opening film is for a browser's first visit; this one has seen it.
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
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Width of the chat-list column. It is marked inert while collapsed.
const listWidth = (page) =>
  page.evaluate(() => {
    const el = [...document.querySelectorAll("div")].find((d) => String(d.className).includes("md:border-r"));
    return el ? Math.round(el.getBoundingClientRect().width) : -1;
  });
const listInert = (page) => page.evaluate(() => !!document.querySelector("[inert]"));

const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctx.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));

try {
  // Ada signs up first, so there is a second account to start a chat with.
  const other = await browser.newContext();
  const B = await other.newPage();
  await signUp(B, BEN);
  await other.close();

  await signUp(A, ADA);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await A.waitForTimeout(800);

  const before = await listWidth(A);
  log(before > 300, "list is open on desktop", `width ${before}`);
  await A.screenshot({ path: path.join(OUT, "1-open.png") });

  await A.getByRole("button", { name: "Hide chats" }).click();
  await A.waitForTimeout(700);
  const hiddenW = await listWidth(A);
  const inert = await listInert(A);
  log(hiddenW <= 2 && inert, "hiding collapses the list to nothing and makes it inert", `width ${hiddenW}, inert ${inert}`);
  await A.screenshot({ path: path.join(OUT, "2-hidden.png") });

  await A.getByRole("button", { name: "Show chats" }).first().click();
  await A.waitForTimeout(700);
  const shownW = await listWidth(A);
  log(shownW > 300, "the round button on the divider brings the list back", `width ${shownW}`);
  await A.screenshot({ path: path.join(OUT, "3-shown.png") });

  // Hidden choice is kept across a reload.
  await A.getByRole("button", { name: "Hide chats" }).click();
  await A.waitForTimeout(500);
  await A.reload();
  await A.waitForTimeout(1200);
  const afterReload = await listWidth(A);
  log(afterReload <= 2, "hidden list stays hidden after a reload", `width ${afterReload}`);
  await A.screenshot({ path: path.join(OUT, "4-hidden-reload.png") });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
}
