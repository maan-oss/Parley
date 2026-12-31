// The "..." menu in the top bar of the chats list, on a computer and on a phone. The computer's sidebar (the rail)
// already shows Report a bug, so the computer's menu never repeats an item the rail shows. A phone has no rail; its
// Report a bug is in Settings, Help and about, so its menu leaves it out, with what a phone reaches another way: New
// group and New broadcast list (the compose screen), Archived chats (its row in the list) and Keyboard shortcuts (a
// computer only).
// The menus are read as the screen shows them and compared with those lists. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "more-menu");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const DESK = { name: "Dana More", handle: `mdesk${R}`, pw: "more-Pass-1" };
const PHONE = { name: "Pia More", handle: `mphone${R}`, pw: "more-Pass-2" };
const T = 20000;

// What the menu holds on a computer: every item except the one the rail shows (Report a bug).
const COMPUTER_MENU = ["New group", "New broadcast list", "New folder", "Mark all as read", "Archived chats", "Starred messages", "Keyboard shortcuts"];
// What it holds on a phone: the items a phone can't reach another way.
const PHONE_MENU = ["New broadcast list", "New folder", "Calendar", "Money", "Mark all as read", "Starred messages"];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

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

// The "..." in the chats list's top bar, opened. Returns its menu once the items are up.
async function openMenu(page) {
  await page.locator('aside[aria-label="Chats"]').getByRole("button", { name: "More", exact: true }).click();
  const menu = page.getByRole("menu", { name: "Menu", exact: true });
  await menu.getByRole("menuitem").first().waitFor({ timeout: T });
  return menu;
}

// The item names as shown: the label span of each item (a hint, like a count, sits in a later span).
const itemNames = (menu) => menu.getByRole("menuitem").evaluateAll((els) => els.map((el) => el.querySelector("span")?.textContent?.trim() ?? ""));
// The names of the rail's links and buttons, from the rail if it is on screen (none on a phone). The rail is the
// primary nav that opens with the profile link; the phone's tab bar is also a primary nav, but it has no profile link.
const railNames = (page) => page.locator('nav[aria-label="Primary"]:has(> a[aria-label="Your profile"]):visible').locator("a, button").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));

const deskCtx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const D = await deskCtx.newPage();
const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const P = await phoneCtx.newPage();
const errors = [];
D.on("pageerror", (e) => errors.push(`D: ${e.message}`));
P.on("pageerror", (e) => errors.push(`P: ${e.message}`));

try {
  // A computer: the rail on the left, the menu from the chats list's top bar.
  await signUp(D, DESK);
  const deskMenu = await openMenu(D);
  const deskItems = await itemNames(deskMenu);
  const rail = await railNames(D);
  await shot(D, "01-computer-menu.png");
  log(rail.includes("Report a bug"), "a computer's rail shows Report a bug", rail.join(" · "));
  log(same(deskItems, COMPUTER_MENU), "a computer's menu holds what the rail doesn't show", deskItems.join(" · "));
  const shared = deskItems.filter((n) => rail.includes(n));
  log(shared.length === 0, "on a computer no item in the menu is also in the rail", shared.length ? `repeated: ${shared.join(", ")}` : "");
  await D.keyboard.press("Escape");
  await deskMenu.waitFor({ state: "hidden", timeout: T });

  // A phone: no rail, and Report a bug is in Help and about, not the menu.
  await signUp(P, PHONE);
  log((await railNames(P)).length === 0, "a phone has no rail");
  const phoneMenu = await openMenu(P);
  const phoneItems = await itemNames(phoneMenu);
  await shot(P, "02-phone-menu.png");
  log(!phoneItems.includes("Report a bug"), "on a phone Report a bug is in Help and about, not the menu", phoneItems.join(" · "));
  log(same(phoneItems, PHONE_MENU), "on a phone the menu holds only what a phone can't reach another way", phoneItems.join(" · "));
  await P.keyboard.press("Escape");
  await phoneMenu.waitFor({ state: "hidden", timeout: T });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await D.screenshot({ path: path.join(OUT, "fail-desktop.png") }).catch(() => {});
  await P.screenshot({ path: path.join(OUT, "fail-phone.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  if (failed) process.exitCode = 1;
  await browser.close();
}
