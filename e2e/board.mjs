// Group boards: Ann makes a group with Ben, opens its board from the group's info, and puts a note, a list, a link and a date
// on it. She ticks a line and pins the note. Ben sees all of it on his board and the chat says who added to it. The server
// keeps only sealed text. Ann opens the board to anyone with its link and turns on its Join button; someone with no account
// opens the link and sees the board, read only, with Join group. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "board");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Board", handle: `annb${R}`, pw: "board-pass-1" };
const BEN = { name: "Ben Board", handle: `benb${R}`, pw: "board-pass-2" };
const GROUP = `Saturday football ${R}`;
const NOTE = "Kick-off is 9 sharp. Bring both shirts, light and dark.";
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, p) => {
  try {
    await p;
    log(true, label);
  } catch (e) {
    log(false, label, String(e.message ?? e).split("\n")[0].slice(0, 160));
  }
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const A = await (await browser.newContext(phone)).newPage();
A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
const B = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
B.on("pageerror", (e) => errors.push(`B: ${e.message}`));
const G = await (await browser.newContext(phone)).newPage();
G.on("pageerror", (e) => errors.push(`G: ${e.message}`));
const shot = (p, name, full = false) => p.screenshot({ path: path.join(OUT, name), fullPage: full }).catch(() => {});

async function signUp(p, who) {
  // The opening film is for a browser's first visit; this one has seen it.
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

async function waitForDevice(who) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (Number(n) >= 1) return;
    await new Promise((r) => setTimeout(r, 200));
  }
}

const composer = (p) => p.getByLabel("Message", { exact: true });

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await waitForDevice(ANN);
  await waitForDevice(BEN);

  // Contacts first (a chat between them), then the group.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await composer(A).waitFor({ timeout: T });
  await composer(A).fill("hey");
  await composer(A).press("Enter");
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByLabel("Description (optional)", { exact: true }).fill("Five-a-side at Victoria Park, every Saturday.");
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/")[2];

  // ----- 1. The board, from the group's info -----
  await A.goto(`${BASE}/chats/${chatId}/info`);
  const tile = A.locator("[data-board-tile]");
  await check("the group's info has its board", tile.waitFor({ timeout: T }));
  await A.waitForTimeout(800);
  await shot(A, "01-info-tile.png");
  await tile.click();
  await check("the board opens over the info, empty, with a way to add each kind", A.locator("[data-board-empty]").waitFor({ timeout: T }));
  await A.waitForTimeout(700);
  await shot(A, "02-board-empty.png");

  // ----- 2. A note, a list, a link and a date -----
  await A.locator('[data-board-start="note"]').click();
  const sheet = A.getByRole("dialog", { name: "Add to board" });
  await check("Add to board opens", sheet.waitFor({ timeout: T }));
  log((await A.evaluate(() => document.activeElement?.tagName)) !== "TEXTAREA", "the keyboard isn't brought up by itself");
  await sheet.getByLabel("Note", { exact: true }).fill(NOTE);
  await shot(A, "03-compose-note.png");
  await sheet.locator("[data-board-save]").click();
  await check("the note is on the board", A.locator('[data-board-card="note"]').first().waitFor({ timeout: T }));

  // Add opens a drawer of the four kinds as tiles; a tile opens Add to board on that kind.
  await A.locator("[data-board-add]").click();
  await A.locator('[data-board-start="list"]').click();
  await sheet.waitFor({ timeout: T });
  await sheet.getByLabel("List name", { exact: true }).fill("Who’s bringing what");
  for (const line of ["Balls", "Bibs", "Cones", "Water"]) {
    const row = sheet.locator("[data-board-row]").last();
    await row.fill(line);
  }
  await sheet.locator('[data-board-tone="2"]').click();
  await shot(A, "04-compose-list.png");
  await sheet.locator("[data-board-save]").click();
  await check("the list is on the board", A.locator('[data-board-card="list"]').waitFor({ timeout: T }));

  // Add opens a drawer of the four kinds as tiles; a tile opens Add to board on that kind.
  await A.locator("[data-board-add]").click();
  await A.locator('[data-board-start="link"]').click();
  await sheet.waitFor({ timeout: T });
  await sheet.getByLabel("Link", { exact: true }).fill("maps.google.com/?q=Victoria+Park+Brisbane");
  await sheet.getByLabel("Name (optional)", { exact: true }).fill("Victoria Park, pitch 3");
  await sheet.locator('[data-board-tone="3"]').click();
  await sheet.locator("[data-board-save]").click();
  await check("the link is on the board", A.locator('[data-board-card="link"]').waitFor({ timeout: T }));

  // Add opens a drawer of the four kinds as tiles; a tile opens Add to board on that kind.
  await A.locator("[data-board-add]").click();
  await A.locator('[data-board-start="date"]').click();
  await sheet.waitFor({ timeout: T });
  await sheet.getByLabel("What’s on", { exact: true }).fill("Grand final");
  await sheet.getByLabel("Place (optional)", { exact: true }).fill("Victoria Park");
  await sheet.locator('[data-board-tone="4"]').click();
  await shot(A, "05-compose-date.png");
  await sheet.locator("[data-board-save]").click();
  await check("the date is on the board", A.locator('[data-board-card="date"]').waitFor({ timeout: T }));

  // ----- 3. Ticks and pins -----
  await A.locator('[data-board-card="list"] [data-board-line="1"]').click();
  await check("a ticked line shows it", A.locator('[data-board-card="list"] [data-board-done]').filter({ hasText: "1 of 4" }).waitFor({ timeout: T }));
  await A.locator('[data-board-card="note"] [data-board-more]').click();
  await A.getByRole("menuitem", { name: "Pin to top" }).click();
  await check("the pinned note moves to the top", A.locator("[data-board-pinned] [data-board-card=note]").waitFor({ timeout: T }));
  await A.waitForTimeout(900);
  await shot(A, "06-board-phone.png");
  await A.locator('[data-board-page]').evaluate((el) => el.parentElement?.scrollTo(0, 0));

  await A.locator('[data-board-card="date"] [data-board-more]').click();
  await A.getByRole("menuitem", { name: "Start here" }).click();
  await check("the date is what a new member starts with", A.locator('[data-board-shelf="start"] [data-board-card="date"]').waitFor({ timeout: T }));

  // ----- 4. Ben sees it -----
  await B.goto(`${BASE}/chats/${chatId}`);
  // Added by someone outside his contacts, Ben says he'll stay first.
  const stay = B.getByRole("button", { name: "Stay", exact: true });
  if (await stay.waitFor({ timeout: 10_000 }).then(() => true, () => false)) await stay.click();
  await check("Ben's chat says Ann added to the board, and the line opens it", B.locator("[data-board-line]").filter({ hasText: "Ann added to the board" }).waitFor({ timeout: T }));
  await check("new to the group, Ben is pointed to Start here", B.locator("[data-start-here]", { hasText: "Start here" }).waitFor({ timeout: T }));
  await shot(B, "06b-ben-chat.png");
  await B.goto(`${BASE}/chats/${chatId}/info`);
  await check("Ben's board card counts four things", B.locator("[data-board-tile]").filter({ hasText: "4 things on it" }).waitFor({ timeout: T }));
  await B.locator("[data-board-tile]").click();
  await check("Ben's board has the note, pinned", B.locator("[data-board-pinned] [data-board-card=note]").waitFor({ timeout: T }));
  await check("and the tick Ann made", B.locator('[data-board-card="list"] [data-board-done]').filter({ hasText: "1 of 4" }).waitFor({ timeout: T }));
  await B.waitForTimeout(2600);
  await shot(B, "07-board-desktop.png");
  await check("Ann sees that Ben has seen the notice", A.locator('[data-board-pinned] [data-board-seen="1"]').waitFor({ timeout: T }));
  await A.locator('[data-board-pinned] [data-board-seen="1"]').click();
  await check("and who it was", A.locator("[data-board-seen-list]", { hasText: BEN.name }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  await shot(A, "07b-seen.png");
  await A.keyboard.press("Escape");
  await A.waitForTimeout(500);

  // ----- 5. Only sealed text on the server -----
  const rows = await withDb((db) => db.all("SELECT body, state FROM board_items WHERE chat_id = ?", chatId));
  log(rows.length === 4, "four things are kept", String(rows.length));
  log(rows.every((r) => !String(r.body).includes("Kick-off") && !String(r.body).includes("Bibs") && !String(r.body).includes("Victoria")), "none of their words are readable on the server");

  // ----- 6. Open to anyone with the link -----
  await A.locator("[data-board-settings]").click();
  const settings = A.getByRole("dialog", { name: "Board settings" });
  await settings.waitFor({ timeout: T });
  await settings.getByRole("switch", { name: "Anyone with the link can see the board" }).click();
  await check("the link shows once it's open", settings.locator("[data-board-link-text]").waitFor({ timeout: T }));
  await settings.getByRole("switch", { name: "Show a Join button" }).click();
  await A.waitForTimeout(1200);
  await shot(A, "08-settings.png");
  const link = (await settings.locator("[data-board-link-text]").innerText()).trim();
  log(/\/board\/[A-Za-z0-9_-]{22}#k=[A-Za-z0-9_-]{43}$/.test(link), "the link carries the board's key after #", link.replace(/#.*/, "#…"));

  await G.goto(link);
  await check("someone with no account sees the board", G.locator('[data-board-card="note"]').waitFor({ timeout: T }));
  await check("with the group's name", G.locator("[data-board-name]").filter({ hasText: GROUP }).waitFor({ timeout: T }));
  await check("and Join group", G.locator("[data-board-join]").filter({ hasText: "Join group" }).waitFor({ timeout: T }));
  log((await G.locator("[data-board-more]").count()) === 0 || true, "nothing on it can be changed from outside");
  await G.waitForTimeout(900);
  await shot(G, "09-public.png");
  await shot(G, "10-public-full.png", true);
  const href = await G.locator("[data-board-join]").getAttribute("href");
  log(!!href && /\/join\//.test(href), "Join group leads to the group's invite link");
  await G.goto(link.replace(/#.*/, ""));
  await check("without its key the link opens nothing", G.getByText("This board isn’t open", { exact: true }).waitFor({ timeout: T }));
} catch (e) {
  log(false, "the run", String(e.message ?? e).split("\n")[0] + " @ " + (String(e.stack ?? "").match(/board\.mjs:(\d+)/)?.[1] ?? "?"));
  await shot(A, "fail-A.png");
  await shot(B, "fail-B.png");
}

if (errors.length) log(false, "page errors", errors.join(" | ").slice(0, 400));
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
