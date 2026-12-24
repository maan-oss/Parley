// The chat features that put Parley ahead of WhatsApp (2 Nov 2026), across two browsers (Ada and Ben):
// - a quiz poll: Ben answers wrong, sees the right answer and why, and can't change his answer; the counts stay hidden until he
//   answers;
// - a poll people can add options to: Ben adds one, it picks itself, and Ada sees it with "added by Ben";
// - a poll that hides who voted: its results sheet shows counts and no names, even to its maker;
// - an event with an end time, details, a weekly repeat and guests: Ben goes and brings one, Ada sees "1 +1";
// - a folder that takes in groups by itself, with the unread count on its chip;
// - Settings → Appearance: Pure black, and Dark on a schedule.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "ahead-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Ahead", handle: `adaah${R}`, pw: "ahead-pass-1" };
const BEN = { name: "Ben Ahead", handle: `benah${R}`, pw: "ahead-pass-2" };
const T = 20_000;

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, run) =>
  run.then(
    () => log(true, label),
    (e) => log(false, label, String(e.message).split("\n")[0]),
  );

const composer = (page) => page.getByLabel("Message", { exact: true });
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("div[id^='m-']").filter({ hasText: text }).first().waitFor({ timeout: T });
}

// Makes a poll from the attach menu. `switches` are the new poll sheet's switches to turn on, by their label.
async function makePoll(page, question, options, switches = [], after = async () => {}) {
  await attach(page, "Poll");
  const sheet = page.getByRole("dialog", { name: "New poll", exact: true });
  await sheet.getByLabel("Ask a question", { exact: true }).fill(question);
  await sheet.getByLabel("Option 1", { exact: true }).fill(options[0]);
  await sheet.getByLabel("Option 2", { exact: true }).fill(options[1]);
  for (let i = 2; i < options.length; i++) {
    await sheet.getByRole("button", { name: "Add option", exact: true }).click();
    await sheet.getByLabel(`Option ${i + 1}`, { exact: true }).fill(options[i]);
  }
  for (const label of switches) await sheet.getByRole("switch", { name: label, exact: true }).click();
  await after(sheet);
  await sheet.getByRole("button", { name: "Send poll", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
}
const pollOf = (page, question) => page.getByRole("group", { name: question, exact: true }).last();

// Notifications are granted, as the other suites do, so the desktop alerts notice doesn't cover the poll's results button.
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 860 }, permissions: ["notifications"] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ["notifications"] });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await openChatWith(A, BEN);
  const benChat = await openChatWith(B, ADA);
  await send(A, `Hello ${TAG}`);
  await B.goto(benChat);
  await B.locator("div[id^='m-']").filter({ hasText: `Hello ${TAG}` }).first().waitFor({ timeout: T });

  // ===== A quiz =====
  const QUIZ = `Capital of Australia ${TAG}`;
  await check("Ada makes a quiz with a right answer and why", makePoll(A, QUIZ, ["Sydney", "Canberra", "Melbourne"], ["Quiz"], async (sheet) => {
    await sheet.getByRole("radio", { name: "Mark Canberra as the right answer", exact: true }).click();
    await sheet.getByLabel("Why it’s right (optional)", { exact: true }).fill("It was built as the capital in 1913.");
  }));
  await check("Ben sees the quiz with its counts kept back until he answers", (async () => {
    const q = pollOf(B, QUIZ);
    await q.waitFor({ timeout: T });
    await B.getByText("Answer to see the results", { exact: true }).last().waitFor({ timeout: T });
  })());
  await check("Ben answers wrong: his pick is crossed, the right answer ticked, the reason shown, and the quiz locked", (async () => {
    const q = pollOf(B, QUIZ);
    await q.getByRole("radio").filter({ hasText: "Sydney" }).click();
    await q.locator("[data-quiz='wrong']").filter({ hasText: "Sydney" }).waitFor({ timeout: T });
    await q.locator("[data-quiz='right']").filter({ hasText: "Canberra" }).waitFor({ timeout: T });
    await B.getByText("It was built as the capital in 1913.", { exact: false }).last().waitFor({ timeout: T });
    if (!(await q.getByRole("radio").filter({ hasText: "Melbourne" }).isDisabled())) throw new Error("the quiz still takes another answer");
  })());
  await shot(B, "1-quiz.png");

  // ===== People can add options =====
  const OPEN = `Where to eat ${TAG}`;
  await check("Ada makes a poll people can add options to", makePoll(A, OPEN, ["Thai", "Pizza"], ["Let people add options"]));
  await check("Ben adds his own option, and it is picked for him", (async () => {
    const q = pollOf(B, OPEN);
    await q.waitFor({ timeout: T });
    await q.getByRole("button", { name: "Add option", exact: true }).click();
    await q.getByLabel("Your option", { exact: true }).fill("Dumplings");
    await q.getByLabel("Your option", { exact: true }).press("Enter");
    await q.getByRole("radio", { checked: true }).filter({ hasText: "Dumplings" }).waitFor({ timeout: T });
  })());
  await check("Ada sees Ben's option, marked as his, with his vote", (async () => {
    const q = pollOf(A, OPEN);
    await q.getByRole("radio").filter({ hasText: "Dumplings" }).filter({ hasText: "added by Ben" }).waitFor({ timeout: T });
  })());
  await shot(A, "2-added-option.png");

  // ===== Hidden voters =====
  const HIDDEN = `Rate the trip ${TAG}`;
  await check("Ada makes a poll that hides who voted", makePoll(A, HIDDEN, ["Great", "Fine"], ["Hide who voted"]));
  await check("after Ben votes, the results show counts but no names, even to Ada", (async () => {
    const qb = pollOf(B, HIDDEN);
    await qb.waitFor({ timeout: T });
    await qb.getByRole("radio").filter({ hasText: "Great" }).click();
    await A.getByText("Votes are anonymous", { exact: false }).last().waitFor({ timeout: T });
    await A.getByRole("button", { name: "View results", exact: true }).last().click({ timeout: T });
    const sheet = A.getByRole("dialog", { name: "View results", exact: true });
    await sheet.waitFor({ timeout: T });
    await A.waitForTimeout(400);
    if (await sheet.getByText("Ben Ahead", { exact: false }).count()) throw new Error("a voter's name shows");
    await A.keyboard.press("Escape");
  })());

  // ===== An event that repeats, ends, and takes guests =====
  const EVENT = `Book club ${TAG}`;
  await check("Ada sends a weekly event with an end, details and guests", (async () => {
    await attach(A, "Event");
    const sheet = A.getByRole("dialog", { name: "New event" });
    await A.getByPlaceholder("Event name").fill(EVENT);
    await A.getByPlaceholder("What’s it about? (optional)").fill("Chapter 3 and snacks");
    await sheet.getByRole("switch", { name: "Ends", exact: true }).click();
    await sheet.getByRole("radio", { name: "Every week", exact: true }).click();
    await sheet.getByRole("switch", { name: "Guests can bring someone", exact: true }).click();
    await sheet.getByRole("button", { name: "Send event", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
  })());
  await check("Ben sees it repeat every week, with its details, goes, and brings a guest", (async () => {
    const card = B.locator("[data-bubble]").filter({ hasText: EVENT }).last();
    await card.getByText("Every week", { exact: true }).waitFor({ timeout: T });
    await card.getByText("Chapter 3 and snacks", { exact: true }).waitFor({ timeout: T });
    await card.getByRole("button", { name: /^Going/ }).click();
    await card.getByRole("button", { name: "One more guest", exact: true }).click();
    await card.getByText("Bringing 1 guest", { exact: true }).waitFor({ timeout: T });
  })());
  await check("Ada sees one going and one guest", (async () => {
    const card = A.locator("[data-bubble]").filter({ hasText: EVENT }).last();
    await card.getByRole("button", { name: /^Going/ }).filter({ hasText: "1 +1" }).waitFor({ timeout: T });
  })());
  await shot(A, "3-event.png");

  // ===== A folder that fills itself =====
  await check("a folder with “All one-to-one chats” lists the chat with Ben, and its chip counts the unread", (async () => {
    await A.goto(`${BASE}/chats`);
    await A.getByRole("button", { name: "More", exact: true }).first().click().catch(() => {});
    // The folder sheet is reached from the filter row's own button when there is one, else from the menu.
    const newFolder = A.getByRole("menuitem", { name: "New folder", exact: true });
    if (await newFolder.isVisible().catch(() => false)) await newFolder.click();
    else {
      await A.keyboard.press("Escape");
      await A.getByRole("button", { name: /New folder|Add folder/ }).first().click();
    }
    const sheet = A.getByRole("dialog", { name: "New folder", exact: true });
    await sheet.getByLabel("Name", { exact: false }).first().fill(`People ${TAG}`.slice(0, 25));
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByRole("switch", { name: "All one-to-one chats", exact: true }).click();
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await A.getByRole("tab", { name: new RegExp(`^People ${TAG}`.slice(0, 20)) }).click();
    await A.locator("a[href*='/chats/']").filter({ hasText: "Ben Ahead" }).first().waitFor({ timeout: T });
  })());
  await check("Ben's new message shows as an unread count on the folder's chip", (async () => {
    await send(B, `Unread for the chip ${TAG}`);
    await A.locator("[role=tab] [data-filter-unread]").first().waitFor({ timeout: T });
  })());
  await shot(A, "4-folder.png");

  // ===== Appearance =====
  await check("Pure black at night puts the page on true black", (async () => {
    await A.goto(`${BASE}/settings/appearance`);
    // Pure black is one of the colour themes, on their own page: the moon, then Pure black, then Apply.
    await A.getByRole("button", { name: /^Browse themes/ }).click();
    const page = A.getByRole("dialog", { name: "Colour theme" });
    await page.locator("[data-night-key]").click();
    await page.locator('[data-theme-preset="black"]').click();
    await page.locator("[data-theme-apply]").click();
    await A.waitForFunction(() => document.documentElement.classList.contains("black") && getComputedStyle(document.body).backgroundColor === "rgb(0, 0, 0)", null, { timeout: T });
  })());
  await shot(A, "5-black.png");
  await check("Automatic can follow a schedule of your own, with its hours", (async () => {
    // Night mode, a row that opens its choices (Telegram's): Scheduled names its hours ("Dark from 10:00 pm to 7:00 am"), and
    // its From and To rows come in under the choices.
    await A.getByRole("button", { name: /^Night mode/ }).first().click();
    await A.getByRole("dialog", { name: "Night mode" }).getByRole("radio", { name: /^Scheduled/ }).click();
    await A.getByText(/^Dark from /).first().waitFor({ timeout: T });
    // The page takes the new theme inside a view transition (lib/theme.ts setPageTheme), a frame or so after the row shows.
    let cookie;
    for (let i = 0; i < 25 && cookie !== "schedule"; i++) {
      cookie = (await ctxA.cookies()).find((c) => c.name === "parley-theme")?.value;
      if (cookie !== "schedule") await A.waitForTimeout(200);
    }
    if (cookie !== "schedule") throw new Error(`the theme cookie is ${cookie}`);
    await A.reload();
    await A.getByRole("button", { name: /^Night mode/ }).first().click();
    await A.getByText(/^Dark from /).first().waitFor({ timeout: T });
  })());

  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  await browser.close();
  console.log(failures === 0 ? "AHEAD-CHATS PASS" : `AHEAD-CHATS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
