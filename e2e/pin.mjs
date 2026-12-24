// Pinned messages: pin from the message menu, the banner shows the newest pin and stacks a count,
// the other person sees the same pins live and after a reload, and unpinning clears the banner. A pin travels as a sealed pin
// message (lib/pins.ts): the chat shows "You pinned a message" where it happened (Ben reads "Ada pinned a message"), the line
// takes you to the message, and the chat list's preview stays on the last real message.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "pin");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Pin", handle: `ada${R}`, pw: "pin-pass-1" };
const BEN = { name: "Ben Pin", handle: `ben${R}`, pw: "pin-pass-2" };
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

// A bubble is its row (the div with the message id).
const rowWith = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).first();
const bubbleText = (page, text) => rowWith(page, text).getByText(text, { exact: false }).first();
// The banner under the header starts with its label.
const banner = (page) => page.locator("button").filter({ hasText: /^Pinned/ });

// Opens the message menu on a bubble and picks an item ("Pin", "Unpin").
async function menuPick(page, text, item) {
  await bubbleText(page, text).click({ button: "right" });
  // Short menus fold the rarer items (Pin, Select, Message info, Remind me, Save, Search the web) under More.
  const wanted = page.getByRole("menuitem", { name: item, exact: true }).first();
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await wanted.isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await wanted.click();
}

// Pins a bubble for a stretch of time: Pin from the menu, then the duration on the sheet.
async function pinFor(page, text, span = "For 24 hours") {
  await menuPick(page, text, "Pin");
  const sheet = page.getByRole("dialog", { name: "Pin message", exact: true });
  await sheet.getByRole("radiogroup", { name: "Pin message", exact: true }).getByRole("radio", { name: new RegExp(`^${span}`) }).click();
  await sheet.getByRole("button", { name: "Pin", exact: true }).click();
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const adaChat = await openChatWith(A, BEN);
  const benChat = await openChatWith(B, ADA);
  for (const t of ["Pin me", "Pin second", "Not pinned"]) await send(A, t);
  await B.goto(benChat);
  await B.getByText("Not pinned", { exact: true }).waitFor({ timeout: T });

  // 1. Pin the first message: a banner appears at the top of the chat with its text.
  await A.goto(adaChat);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  // The first pin has no end: it stays until someone unpins it.
  await pinFor(A, "Pin me", "Until I unpin it");
  await banner(A).getByText("Pin me", { exact: true }).waitFor({ timeout: T });
  await banner(A).getByText("Pinned message", { exact: true }).waitFor({ timeout: T });
  log(true, "pinning a message puts it in a banner at the top of the chat");
  await A.locator("[data-pin-line]").filter({ hasText: "You pinned a message" }).first().waitFor({ timeout: T }).then(
    () => log(true, "the chat shows “You pinned a message” where it happened"),
    () => log(false, "the chat shows “You pinned a message” where it happened"),
  );

  // 2. A second pin stacks: the banner shows the newest pin and a count.
  await pinFor(A, "Pin second");
  await banner(A).getByText(/^Pinned message \d+ of 2\b/).waitFor({ timeout: T });
  await banner(A).getByText("Pin second", { exact: true }).waitFor({ timeout: T });
  log(true, "a second pin stacks, with the newest shown and a count");
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "1-a-pinned.png") });

  // 3. Ben sees the same pins after opening the chat.
  await B.goto(benChat);
  await banner(B).getByText(/^Pinned message \d+ of 2\b/).waitFor({ timeout: T });
  log(true, "the other person sees the same pins after opening the chat");
  await B.locator("[data-pin-line]").filter({ hasText: "Ada pinned a message" }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben reads “Ada pinned a message”"),
    () => log(false, "Ben reads “Ada pinned a message”"),
  );
  // The chat list keeps showing the last real message, not the pin.
  const preview = await B.locator("a[href*='/chats/']").filter({ hasText: "Ada Pin" }).first().innerText().catch(() => "");
  log(!/pinned a message/.test(preview) && preview.includes("Not pinned"), "the chat list's preview is the last message, not the pin", preview.replace(/\s+/g, " ").slice(0, 80));
  await B.waitForTimeout(700);
  await B.screenshot({ path: path.join(OUT, "2-b-pinned.png") });

  // 4. Ben pins one of Ada's messages. Ada sees the banner update without reloading.
  await pinFor(B, "Not pinned");
  await banner(B).getByText(/^Pinned message \d+ of 3\b/).waitFor({ timeout: T });
  await banner(A).getByText(/^Pinned message \d+ of 3\b/).waitFor({ timeout: T }).then(
    () => log(true, "a pin by one person appears live for the other, with no reload"),
    () => log(false, "a pin by one person appears live for the other, with no reload"),
  );
  await banner(A).getByText("Not pinned", { exact: true }).waitFor({ timeout: T });

  // 5. Unpin the newest from Ada's side. The banner falls back to the one before it.
  await menuPick(A, "Not pinned", "Unpin");
  await banner(A).getByText(/^Pinned message \d+ of 2\b/).waitFor({ timeout: 5000 }).then(
    () => log(true, "unpinning the newest moves the banner to the next pin"),
    () => log(false, "unpinning the newest moves the banner to the next pin"),
  );
  await menuPick(A, "Pin second", "Unpin");
  await banner(A).getByText("Pinned message", { exact: true }).waitFor({ timeout: T });
  await banner(A).getByText("Pin me", { exact: true }).waitFor({ timeout: T });
  log(true, "unpinning leaves the remaining pin as a single banner");

  // 6. Unpin the last one: the banner goes away, and it's gone for Ben after a reload too.
  await menuPick(A, "Pin me", "Unpin");
  await banner(A).waitFor({ state: "detached", timeout: 5000 }).then(
    () => log(true, "unpinning the last message removes the banner"),
    () => log(false, "unpinning the last message removes the banner"),
  );
  await B.goto(benChat);
  // The reloaded page may draw its kept copy first (the banner still there for a frame), so this waits for the message alone.
  await B.getByText("Not pinned", { exact: true }).first().waitFor({ timeout: T });
  // The kept copy can show the old pin until the sync after the reload lands: that sync must take it away.
  await banner(B).waitFor({ state: "detached", timeout: 10_000 }).catch(() => {});
  const leftover = await banner(B).count();
  log(leftover === 0, "Ben's chat has no banner once everything is unpinned", `${leftover} banners`);
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
}
