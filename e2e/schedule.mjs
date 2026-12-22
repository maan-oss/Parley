// Scheduling: book a call through the sheet, then bring its time into the reminder window and check the reminder appears.
import { chromium } from "playwright-core";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Plan", handle: `adas${R}`, pw: "plan-pass-1" };
const BEN = { name: "Ben Plan", handle: `benq${R}`, pw: "plan-pass-2" };
const results = [];
const ok = (m) => {
  results.push(`PASS ${m}`);
  console.log(`PASS ${m}`);
};

async function signUp(page, who) {
  // The opening film is for a browser's first visit; this one has seen it.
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
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: 20000 });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: 20000 });
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator('button:has-text("Ben Plan")').first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: 20000 });
  ok("Ada and Ben are in contact");

  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "Call log options", exact: true }).click();
  await A.getByRole("menuitem", { name: "Schedule a call", exact: true }).click();
  // The only contact is already chosen in "With"; a list to pick from shows only with more than one.
  // A sheet on a phone, a pane beside the log on a computer (calls.tsx PaneForm).
  const sheet = A.getByRole("dialog", { name: "Schedule a call" }).or(A.getByRole("region", { name: "Schedule a call" }));
  await sheet.getByRole("button", { name: /^With: Ben Plan/ }).waitFor({ timeout: 15000 });
  ok("the only contact is already chosen in With");
  // As WhatsApp's: an end time switched on shows Ends, half an hour after the start; Call type is a small menu.
  await sheet.getByRole("switch", { name: "Include end time", exact: true }).click();
  await sheet.getByRole("button", { name: /^Ends: / }).first().waitFor({ timeout: 5000 });
  const startsAt = await sheet.getByRole("button", { name: /^Starts: / }).nth(1).getAttribute("aria-label");
  const endsAt = await sheet.getByRole("button", { name: /^Ends: / }).nth(1).getAttribute("aria-label");
  if (!startsAt || !endsAt || startsAt === endsAt) throw new Error(`end not shown apart from the start: ${startsAt} / ${endsAt}`);
  ok("Include end time shows Ends, after the start");
  await sheet.getByRole("button", { name: /^Call type/ }).click();
  await A.getByRole("menuitemradio", { name: "Video", exact: true }).click();
  await sheet.getByRole("button", { name: /^Call type/ }).filter({ hasText: "Video" }).waitFor({ timeout: 5000 });
  ok("Call type picks Video from its menu");
  await sheet.getByPlaceholder("What is it about? (optional)").fill("Trip plans");
  // The day's picker floats over the form and picks a day; the form keeps its place.
  const before = await sheet.boundingBox();
  await sheet.getByRole("button", { name: /^Starts: / }).first().click();
  // (The Call type card picked a moment ago may still be fading out as this one comes in.)
  const startCard = A.locator('[data-date-picker][aria-label="Starts"]');
  await startCard.waitFor({ timeout: 5000 });
  await A.keyboard.press("Escape");
  await A.locator("[data-date-picker]").first().waitFor({ state: "detached", timeout: 5000 });
  const after = await sheet.boundingBox();
  if (Math.abs(before.y - after.y) > 1 || Math.abs(before.height - after.height) > 1) throw new Error(`the sheet moved: ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
  ok("the day's picker opens over the form, which stays where it is");
  await sheet.getByRole("button", { name: "Schedule call", exact: true }).click();
  const card = A.locator('section[aria-label="Upcoming calls"] article').first();
  await card.getByText("Ben", { exact: false }).first().waitFor({ timeout: 15000 });
  await card.getByText("–", { exact: false }).first().waitFor({ timeout: 5000 });
  ok("a call is booked from the scheduling sheet and listed under Upcoming, with its end");
  const stored = await withDb(async (db) => {
    for (let i = 0; i < 30; i++) {
      const doc = JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle)).json);
      const theirs = JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = (SELECT id FROM users WHERE handle = ?)", BEN.handle)).json);
      if (doc.scheduled.length && theirs.scheduled.length) return { mine: doc.scheduled[0], theirs: theirs.scheduled[0] };
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error("no scheduled call stored for both");
  });
  if (stored.mine.media !== "video" || stored.mine.until !== stored.mine.at + 30 * 60_000) throw new Error(`stored as ${JSON.stringify({ media: stored.mine.media, at: stored.mine.at, until: stored.mine.until })}`);
  if (stored.theirs.until !== stored.mine.until) throw new Error("Ben's copy has no end");
  ok("it is stored as a video call with its end, for both of them");
  // Changing it: the end switched off goes.
  await card.getByRole("button", { name: /^Edit call with Ben/ }).click();
  const edit = A.getByRole("dialog", { name: "Edit call" }).or(A.getByRole("region", { name: "Edit call" }));
  await edit.getByRole("switch", { name: "Include end time", exact: true }).click();
  await edit.getByRole("button", { name: "Save changes", exact: true }).click();
  await withDb(async (db) => {
    for (let i = 0; i < 30; i++) {
      const doc = JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle)).json);
      if (doc.scheduled.length && doc.scheduled[0].until === undefined) return;
      await new Promise((r) => setTimeout(r, 500));
    }
    throw new Error("the end was not taken off");
  });
  ok("switching the end off and saving takes the end away");

  // Move the booked call into the reminder window (it would otherwise be hours away), then reload so the page sees it.
  // The sheet updates at once; the save reaches the database a moment later, so wait for it there.
  await withDb(async (db) => {
    const readDoc = async () => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle)).json);
    let doc = await readDoc();
    for (let i = 0; i < 30 && !doc.scheduled.length; i++) {
      await new Promise((r) => setTimeout(r, 500));
      doc = await readDoc();
    }
    if (!doc.scheduled.length) throw new Error("no scheduled call stored");
    doc.scheduled[0].at = Date.now() + 2 * 60_000;
    await db.run("UPDATE docs SET json = ? WHERE user_id = (SELECT id FROM users WHERE handle = ?)", JSON.stringify(doc), ADA.handle);
  });
  await A.reload();
  await A.getByText("Ben", { exact: false }).first().waitFor({ timeout: 15000 });

  await A.getByText(/call with Ben/).first().waitFor({ timeout: 30000 });
  ok("the reminder appears in the app shortly before the call");
} catch (err) {
  console.log("FAILED:", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(os.tmpdir(), "parley-e2e", "fail-schedule.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  console.log("---- schedule ----");
  results.forEach((r) => console.log(r));
  console.log(`page errors: ${errors.length}`, errors.slice(0, 3));
  await browser.close();
}
