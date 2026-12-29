// Reminders to call back. Ben calls Ada and gives up before she answers: a missed call. In Calls, the call's menu has
// Remind me to call back; Ada picks In 30 minutes, and the row says when. In her chat with Ben, the missed call's bubble
// says the same; tapping it lets her move the reminder to a day and time she picks (a minute or two ahead). When the time
// comes Parley shows "Call Ben back" with Call; the server's scheduler takes it up too (for an alert when Parley is
// closed). Call rings Ben, and the reminder is gone. Screenshots go to OUT. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-reminders");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored documents");
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Reminds", handle: `adr${R}`, pw: "remind-Pass-1" };
const BEN = { name: "Ben Missed", handle: `bnm${R}`, pw: "remind-Pass-2" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    await fn();
    log(true, label);
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
}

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
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}
const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
const storedReminders = async (userId) => withDb(async (db) => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", userId)).json).callbacks ?? []);
const pad = (n) => String(n).padStart(2, "0");

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const [A, B] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const adaId = await userIdOf(ADA.handle);
  const benId = await userIdOf(BEN.handle);

  await check("Ben calls Ada and gives up before she answers: she has a missed call", async () => {
    await A.goto(`${BASE}/calls`);
    await B.goto(`${BASE}/calls`);
    await B.getByRole("button", { name: "New call", exact: true }).click();
    await B.getByPlaceholder(/^Search (people|by name or username)$/).fill(ADA.handle);
    await B.getByRole("button", { name: `Voice call ${ADA.name}`, exact: true }).or(B.locator(`button:has-text("${ADA.name}")`)).first().click();
    await A.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T });
    await B.getByRole("button", { name: "Cancel call", exact: true }).click();
    await A.getByRole("dialog", { name: "Incoming call" }).waitFor({ state: "detached", timeout: T });
    await A.getByRole("button", { name: new RegExp(`^${BEN.name}`) }).first().waitFor({ timeout: T });
  });

  await check("in Calls, the missed call's menu has Remind me to call back, with quick times", async () => {
    // On a computer a call's row opens its info beside the log, and its menu is a right-click.
    await A.getByRole("button", { name: new RegExp(`^${BEN.name}`) }).first().click({ button: "right" });
    await A.getByRole("menuitem", { name: "Remind me to call back" }).click();
    await A.getByRole("dialog", { name: "Remind me to call Ben back" }).waitFor({ timeout: T });
    for (const label of ["In 30 minutes", "In 2 hours", "Tomorrow morning", "Pick a date and time"]) await A.getByRole("button", { name: new RegExp(`^${label}`) }).waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "1-remind-sheet");
  });

  await check("In 30 minutes sets it: a toast, the row says when, and the server has it", async () => {
    await A.getByRole("button", { name: /^In 30 minutes/ }).click();
    await A.getByText(/^Reminder set for /).first().waitFor({ timeout: T });
    await A.getByText(/^Reminder · /).first().waitFor({ timeout: T });
    for (let i = 0; i < 40 && (await storedReminders(adaId)).length === 0; i++) await A.waitForTimeout(200);
    const saved = await storedReminders(adaId);
    if (saved.length !== 1 || saved[0].userId !== benId) throw new Error(`stored: ${JSON.stringify(saved)}`);
    if (Math.abs(saved[0].at - (Date.now() + 30 * 60_000)) > 2 * 60_000) throw new Error("not 30 minutes ahead");
    await A.waitForTimeout(400);
    await shot(A, "2-calls-row");
  });

  await check("the missed call's bubble in the chat shows the reminder", async () => {
    // The row opens the call's info beside the log, on a computer.
    await A.getByRole("button", { name: new RegExp(`^${BEN.name}`) }).first().click();
    await A.getByRole("heading", { name: "Call info", exact: true }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Message", exact: true }).click();
    await A.waitForURL(/\/chats\//, { timeout: T });
    await A.locator("[data-call-row]").getByText(/^Reminder · /).filter({ visible: true }).last().waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "3-bubble-reminder");
  });

  let due = 0;
  await check("tapping it moves the reminder to a day and time picked", async () => {
    await A.locator("[data-call-row]").getByText(/^Reminder · /).filter({ visible: true }).last().click();
    const sheet = A.getByRole("dialog", { name: "Remind me to call Ben back" });
    await sheet.getByText(/^Reminder set for /).waitFor({ timeout: T });
    await sheet.getByRole("button", { name: "Remove reminder", exact: true }).waitFor({ timeout: T });
    await sheet.getByRole("button", { name: "Pick a date and time", exact: true }).click();
    // The next minute that's more than a minute away.
    const at = new Date(Math.ceil((Date.now() + 65_000) / 60_000) * 60_000);
    due = at.getTime();
    // The day on the calendar under its row, then the time on the wheels under theirs.
    await sheet.getByRole("button", { name: /^Date/ }).click();
    await sheet.locator(`[data-day="${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}"]`).click();
    await sheet.getByRole("button", { name: /^Time/ }).click();
    // The wheels are there before they are counted: a 12-hour clock's AM or PM wheel counted too early read as a 24-hour
    // clock, and a morning time was left on the afternoon the picker opened on.
    await sheet.getByRole("spinbutton", { name: "Hour", exact: true }).waitFor({ timeout: T });
    const spinTo = async (name, order, target) => {
      const wheel = sheet.getByRole("spinbutton", { name, exact: true });
      if (!(await wheel.count())) return;
      for (let i = 0; i < 80; i++) {
        const now = Number(await wheel.getAttribute("aria-valuenow"));
        if (now === target) return;
        await wheel.press(order.indexOf(target) > order.indexOf(now) ? "ArrowDown" : "ArrowUp");
        await A.waitForTimeout(40);
      }
      throw new Error(`the ${name} wheel didn't reach ${target}`);
    };
    const twelve = await sheet.getByRole("spinbutton", { name: "AM or PM", exact: true }).count().catch(() => 0);
    const h = at.getHours();
    if (twelve) {
      await spinTo("AM or PM", [0, 1], h >= 12 ? 1 : 0);
      await spinTo("Hour", [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], h % 12 === 0 ? 12 : h % 12);
    } else await spinTo("Hour", Array.from({ length: 24 }, (_, i) => i), h);
    await spinTo("Minute", Array.from({ length: 60 }, (_, i) => i), at.getMinutes());
    await A.waitForTimeout(300);
    await shot(A, "4-pick-time");
    await A.getByRole("button", { name: "Set reminder", exact: true }).click();
    for (let i = 0; i < 40; i++) {
      const saved = await storedReminders(adaId);
      if (saved.length === 1 && saved[0].at === due) return;
      await A.waitForTimeout(200);
    }
    throw new Error("the moved reminder wasn't stored");
  });

  await check("when the time comes, Parley shows “Call Ben back” with Call", async () => {
    const card = A.getByRole("alertdialog", { name: `Call ${BEN.name} back` });
    await card.waitFor({ timeout: due - Date.now() + 40_000 });
    await card.getByText(/^Missed voice call · /).waitFor({ timeout: T });
    await A.waitForTimeout(500);
    await shot(A, "5-due-card");
  });

  await check("the server's scheduler took it up too, for an alert when Parley is closed", async () => {
    const key = `back:${adaId}:`;
    for (let i = 0; i < 80; i++) {
      const row = await withDb((db) => db.one("SELECT key FROM call_reminders WHERE key LIKE ?", `${key}%`));
      if (row) return;
      await A.waitForTimeout(500);
    }
    throw new Error("no scheduler record");
  });

  await check("Call rings Ben, and the reminder is gone", async () => {
    await A.getByRole("alertdialog", { name: `Call ${BEN.name} back` }).getByRole("button", { name: "Call Ben", exact: true }).click();
    await A.waitForURL(new RegExp(`/call/${benId}`), { timeout: T });
    await B.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Cancel call", exact: true }).click();
    for (let i = 0; i < 40 && (await storedReminders(adaId)).length > 0; i++) await A.waitForTimeout(200);
    if ((await storedReminders(adaId)).length > 0) throw new Error("still stored");
    if ((await A.getByRole("alertdialog", { name: `Call ${BEN.name} back` }).count()) > 0) throw new Error("card still up");
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 4).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B]]) await shot(p, `end-${n}`);
  await browser.close();
  if (failed) process.exitCode = 1;
}
