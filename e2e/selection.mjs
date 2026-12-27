// Selecting several messages (star, forward, delete), Message info, and who has viewed your status.
// Ada and Ben talk; Cy is a third person Ada forwards to. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "selection");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Select", handle: `ada${R}`, pw: "select-Pass-1" };
const BEN = { name: "Ben Select", handle: `ben${R}`, pw: "select-Pass-2" };
const CY = { name: "Cy Select", handle: `cy${R}`, pw: "select-Pass-3" };
const T = 20000;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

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
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(text, { exact: true }).first().waitFor({ timeout: T });
}

// A bubble is its row (the div with the message id); tapping the row selects it.
const rowWith = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).first();

// Right-click the bubble itself (the chat list also shows the newest message's text).
const bubbleText = (page, text) => rowWith(page, text).getByText(text, { exact: false }).first();

async function selectViaMenu(page, text) {
  await bubbleText(page, text).click({ button: "right" });
  // Select is folded under More in the short menu.
  const select = page.getByRole("menuitem", { name: "Select", exact: true });
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await select.isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click();
  await select.click();
}

// Notifications are granted as in run.mjs: the desktop alerts line would otherwise cover the bottom of the message menu
// (its Message info item), which sits at the bottom right of the chat.
const desk = { viewport: { width: 1280, height: 820 }, permissions: ["notifications"] };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  const benChat = await openChatWith(A, BEN);
  await openChatWith(B, ADA);
  const cyChat = await openChatWith(A, CY);
  await A.goto(benChat);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Ada sends three messages to Ben.
  for (const t of ["Pick one", "Pick two", "Pick three"]) await send(A, t);
  await B.goto(`${BASE}/chats`);
  await B.locator("aside").getByText(ADA.name, { exact: true }).first().click();
  await B.getByText("Pick three", { exact: true }).waitFor({ timeout: T });
  log(true, "Ben receives three messages");

  // 1. Select mode from the message menu, then add two more by tapping them.
  await A.goto(benChat);
  await selectViaMenu(A, "Pick one");
  await A.getByText("1 selected", { exact: true }).waitFor({ timeout: T });
  log(true, "Select from the message menu starts selection with one picked");
  await rowWith(A, "Pick two").click();
  await rowWith(A, "Pick three").click();
  await A.getByText("3 selected", { exact: true }).waitFor({ timeout: T });
  log(true, "tapping other messages adds them to the selection");
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "1-selecting.png") });

  // 2. Star all three from the bottom bar; the bar then offers Unstar for them.
  await A.getByRole("button", { name: "Star", exact: true }).click();
  await A.getByText("1 selected", { exact: true }).waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
  await selectViaMenu(A, "Pick two");
  await A.getByRole("button", { name: "Unstar", exact: true }).waitFor({ timeout: T });
  log(true, "Star marks the selected messages as starred");
  await A.keyboard.press("Escape");
  await A.getByText("1 selected", { exact: true }).waitFor({ state: "detached", timeout: 3000 }).then(
    () => log(true, "Escape leaves selection mode"),
    () => log(false, "Escape leaves selection mode"),
  );

  // 2b. Starred messages page: every starred message across chats. A tap opens its chat at that message.
  await A.goto(`${BASE}/chats`);
  await A.getByRole("button", { name: "More", exact: true }).first().click();
  // Folded under More on a computer, whose menu has New group too.
  const starredItem = A.getByRole("menuitem", { name: "Starred messages", exact: true });
  await A.getByRole("menu").last().waitFor({ timeout: 5000 });
  if (!(await starredItem.isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click();
  await starredItem.click();
  await A.getByRole("heading", { name: "Starred messages" }).waitFor({ timeout: T });
  const starredRows = await A.locator("a[href*='#m-']").count();
  log(starredRows === 3, "Starred messages lists the starred messages", `${starredRows} rows`);
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "5-starred.png") });
  await A.locator("a[href*='#m-']").filter({ hasText: "Pick two" }).click();
  await A.waitForURL(/\/chats\/[^/?#]+#m-/, { timeout: T });
  await A.waitForTimeout(400);
  const landed = await A.evaluate(() => {
    const row = document.querySelector(`[id="${location.hash.slice(1)}"]`);
    if (!row) return false;
    const r = row.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight && row.textContent.includes("Pick two");
  });
  log(landed, "tapping a starred message opens its chat with that message in view");

  // 3. Forward all three to Cy.
  await selectViaMenu(A, "Pick one");
  await rowWith(A, "Pick two").click();
  await rowWith(A, "Pick three").click();
  await A.getByRole("button", { name: "Forward", exact: true }).click();
  const fwd = A.getByRole("dialog", { name: "Forward to" });
  await fwd.waitFor({ timeout: T });
  // Tick Cy, then Send (a forward can go to up to five chats at once: forward-limits.mjs).
  await fwd.getByText(CY.name, { exact: true }).click();
  await fwd.getByRole("button", { name: "Send", exact: true }).click();
  await A.getByText("Forwarded 3 messages").waitFor({ timeout: T });
  // Let the sends reach the server before the page reloads, then read the chat fresh.
  await A.waitForTimeout(1500);
  await A.goto(cyChat);
  await rowWith(A, "Pick two").waitFor({ timeout: T });
  const forwardedCount = await A.locator("div[id^='m-']").filter({ hasText: "Pick two" }).count();
  log(forwardedCount >= 1, "forwarding sends each selected message to the chosen chat", `${forwardedCount} copy`);

  // 4. Delete two for everyone. They go from Ben's chat too.
  await A.goto(benChat);
  await selectViaMenu(A, "Pick one");
  await rowWith(A, "Pick two").click();
  await A.getByRole("button", { name: "Delete", exact: true }).click();
  const del = A.getByRole("dialog", { name: "Delete 2 messages?" }).or(A.getByRole("alertdialog", { name: "Delete 2 messages?" }));
  await del.waitFor({ timeout: T });
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "2-delete-sheet.png") });
  await del.getByRole("button", { name: "Delete for everyone", exact: true }).click();
  await B.goto(`${BASE}/chats`);
  await B.locator("aside").getByText(ADA.name, { exact: true }).first().click();
  // Deleted messages leave the chat altogether, with no line in their place.
  await B.getByText("Pick three", { exact: true }).last().waitFor({ timeout: T });
  const gone = () => B.waitForFunction(() => ![...document.querySelectorAll("[data-bubble]")].some((e) => /Pick (one|two)/.test(e.textContent)), null, { timeout: T }).then(() => true, () => false);
  log(await gone(), "delete for everyone removes both messages on Ben's side");

  // 5. Message info on Ada's last message: sent, delivered, and read.
  await A.goto(benChat);
  await A.getByText("Pick three", { exact: true }).first().waitFor({ timeout: T });
  await bubbleText(A, "Pick three").click({ button: "right" });
  // Message info is folded under More in the short menu.
  const infoItem = A.getByRole("menuitem", { name: "Message info", exact: true });
  await A.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await infoItem.isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click();
  await infoItem.click();
  const info = A.getByRole("dialog", { name: "Message info" });
  await info.waitFor({ timeout: T });
  await info.getByText("Delivered", { exact: true }).waitFor({ timeout: T });
  await info.getByText("Not read yet").waitFor({ state: "detached", timeout: 15000 }).then(
    () => log(true, "message info shows the read time once Ben reads it"),
    () => log(false, "message info shows the read time once Ben reads it"),
  );
  await A.waitForTimeout(900);
  await A.screenshot({ path: path.join(OUT, "3-message-info.png") });
  await A.keyboard.press("Escape");
  await info.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});

  // 6. Status viewers: Ben views Ada's update, Ada sees who.
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: "Add to my updates" }).first().click();
  await A.getByRole("textbox", { name: "Update text", exact: true }).fill("Viewers test");
  await A.getByRole("button", { name: /Share update/ }).click();
  await B.goto(`${BASE}/updates`);
  await B.getByRole("button", { name: `${ADA.name}: Viewers test` }).click();
  await B.getByText("Viewers test", { exact: true }).first().waitFor({ timeout: T });
  await B.waitForTimeout(800);
  await B.keyboard.press("Escape");
  await A.goto(`${BASE}/updates`);
  await A.getByText("My updates", { exact: true }).click();
  const views = A.getByRole("button", { name: "1 view", exact: true });
  await views.waitFor({ timeout: T });
  log(true, "Ada sees a view count on her update");
  await views.click();
  const who = A.getByRole("dialog", { name: "Viewed by 1" });
  await who.waitFor({ timeout: T });
  await who.getByText(BEN.name, { exact: true }).waitFor({ timeout: T });
  log(true, "the viewers list names Ben");
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "4-viewers.png") });
  await A.keyboard.press("Escape");
  await who.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await A.getByText("Viewers test", { exact: true }).first().waitFor({ timeout: 3000 }).then(
    () => log(true, "closing the list keeps the update open"),
    () => log(false, "closing the list keeps the update open"),
  );
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
}
