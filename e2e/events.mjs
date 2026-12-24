// Group events. Ann makes an event in a group with Ben; Ben answers Going, changes to Maybe, and takes the answer back.
// Ann sees each answer as it lands. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "events");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Event", handle: `anne${R}`, pw: "event-pass-1" };
const BEN = { name: "Ben Event", handle: `bene${R}`, pw: "event-pass-2" };
const TITLE = `Pottery night ${R}`;
const PLACE = "Riverside cafe";
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
const A = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
const B = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
B.on("pageerror", (e) => errors.push(`B: ${e.message}`));

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();

// Opens the attach menu and picks an item, retrying while the page is still starting up.
// Sends one raw operation through the server's commit action, the way the browser does, and returns the answer text.
// The id of the server action `commit` (app/actions.ts) comes from the build's reference manifest, which both the
// development and the production server write; the browser bundles are not searched.
const COMMIT_ID = (() => {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".next", "server");
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "server-reference-manifest.json"), "utf8"));
  const hit = Object.entries(manifest.node).find(([, v]) => v.filename === "app/actions.ts" && v.exportedName === "commit");
  return hit ? hit[0] : null;
})();

async function rawCommit(page, op) {
  if (!COMMIT_ID) return "no action id found";
  const res = await page.evaluate(
    async ({ id, op }) => {
      const r = await fetch(location.href, {
        method: "POST",
        headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify([op, "e2e-raw"]),
      });
      return await r.text();
    },
    { id: COMMIT_ID, op },
  );
  return res;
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

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  // A group of the two of them.
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(`Crew ${R}`);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  // Ann isn't Ben's contact, so the group opens on its safety card for him until he chooses Stay.
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await composer(B).waitFor({ timeout: T });

  // Ann makes the event: Attach → Event, a name, tomorrow at 6:30 in the evening from the same date and time card as
  // Schedule message (a month calendar and wheels, in the device's formats, no browser date fields), and a place.
  await attach(A, "Event");
  const sheet = A.getByRole("dialog", { name: "New event" });
  await sheet.waitFor({ timeout: T });
  log((await sheet.locator('input[type="date"], input[type="time"]').count()) === 0, "the event sheet has no browser date or time fields");
  await A.getByPlaceholder("Event name").fill(TITLE);
  await sheet.getByRole("button", { name: /^Date/ }).click();
  const dayName = await A.evaluate(() => new Intl.DateTimeFormat(document.documentElement.lang || "en", { weekday: "long", day: "numeric", month: "long" }).format(new Date(Date.now() + 86_400_000)));
  // The month and the wheels open in a card over the sheet (schedule.tsx, DateTimeCard).
  const picker = A.locator("[data-date-picker]");
  const day = picker.getByRole("button", { name: dayName, exact: true });
  if (!(await day.isVisible().catch(() => false))) await picker.getByRole("button", { name: "Next month", exact: true }).click();
  await day.click();
  await picker.waitFor({ state: "detached", timeout: T });
  await sheet.getByRole("button", { name: /^Time/ }).click();
  // Each wheel steps with the arrow keys (down goes on through its values), to 6, 30 and PM.
  const turn = async (name, index, want) => {
    const wheel = picker.getByRole("spinbutton", { name, exact: true });
    for (let i = 0; i < 70; i++) {
      const now = Number(await wheel.getAttribute("aria-valuenow"));
      if (now === want) {
        // Let the wheel finish settling, then make sure it stayed.
        await A.waitForTimeout(450);
        if (Number(await wheel.getAttribute("aria-valuenow")) === want) return;
        continue;
      }
      await wheel.press(index(now) < index(want) ? "ArrowDown" : "ArrowUp");
      await A.waitForTimeout(40);
    }
    throw new Error(`${name} stuck`);
  };
  await turn("Hour", (h) => h % 12, 6);
  await turn("Minute", (m) => m, 30);
  await turn("AM or PM", (p) => p, 1);
  const timeRow = await sheet.getByRole("button", { name: /^Time/ }).innerText();
  log(/6:30\s*PM/i.test(timeRow), "the Time row reads 6:30 PM, in the device's own clock", timeRow.replace(/\s+/g, " "));
  await A.keyboard.press("Escape");
  await picker.waitFor({ state: "detached", timeout: T });
  await A.getByPlaceholder("Place (optional)").fill(PLACE);
  await A.waitForTimeout(300);
  await A.screenshot({ path: path.join(OUT, "1-a-event-sheet.png") });
  await A.getByRole("button", { name: "Send event", exact: true }).click();
  const cardA = thread(A).getByRole("group", { name: TITLE });
  const cardB = thread(B).getByRole("group", { name: TITLE });
  await cardB.waitFor({ timeout: T });
  log(true, "Ben sees the event card in the group");
  log((await thread(B).getByText(PLACE, { exact: true }).count()) === 1, "the card shows the place");
  // The day and the time are on the card's message, above its answers.
  const when = await cardB.evaluate((el) => (el.closest("[id^='m-']") ?? el.parentElement)?.textContent ?? "");
  const startsAt = await A.evaluate(() => {
    const d = new Date(Date.now() + 86_400_000);
    d.setHours(18, 30, 0, 0);
    return new Intl.DateTimeFormat(document.documentElement.lang || "en", { day: "numeric" }).format(d);
  });
  log(/6:30\s*pm/i.test(when) && when.includes(startsAt), "the card starts tomorrow at 6:30 pm", when.replace(/\s+/g, " ").slice(0, 80));

  // Ben says Going: Ann sees him listed.
  await cardB.getByRole("button", { name: /^Going/ }).click();
  await thread(A).getByText(`Going: ${BEN.name}`, { exact: false }).waitFor({ timeout: T }).then(
    () => log(true, "Ann sees Ben listed as going"),
    () => log(false, "Ann sees Ben listed as going", "no name line"),
  );
  await cardB.getByRole("button", { name: /^Going/ }).waitFor({ timeout: T });
  log((await cardB.getByRole("button", { name: /^Going/ }).getAttribute("aria-pressed")) === "true", "Ben's own answer is marked");

  // Ben changes to Maybe: he leaves Going and Ann's count moves.
  await cardB.getByRole("button", { name: /^Maybe/ }).click();
  await A.waitForFunction(
    ({ title, name }) => {
      const group = [...document.querySelectorAll("[role=group]")].find((g) => g.getAttribute("aria-label") === title);
      if (!group) return false;
      const maybe = [...group.querySelectorAll("button")].find((b) => b.textContent.startsWith("Maybe"));
      return !!maybe && /1$/.test(maybe.textContent.trim()) && !document.body.innerText.includes(`Going: ${name}`);
    },
    { title: TITLE, name: BEN.name },
    { timeout: 8000 },
  ).then(
    () => log(true, "changing the answer moves Ben from Going to Maybe on Ann's side"),
    () => log(false, "changing the answer moves Ben from Going to Maybe on Ann's side"),
  );

  // Tapping the same answer again takes it back.
  await cardB.getByRole("button", { name: /^Maybe/ }).click();
  await B.waitForFunction(
    (title) => {
      const group = [...document.querySelectorAll("[role=group]")].find((g) => g.getAttribute("aria-label") === title);
      return !!group && [...group.querySelectorAll("button")].every((b) => b.getAttribute("aria-pressed") === "false");
    },
    TITLE,
    { timeout: 8000 },
  ).then(
    () => log(true, "tapping the same answer again takes it back"),
    () => log(false, "tapping the same answer again takes it back"),
  );
  await A.waitForTimeout(800);
  log((await thread(A).getByText(`Going: ${BEN.name}`, { exact: false }).count()) === 0, "Ann no longer sees Ben as going");
  log((await cardA.count()) === 1, "Ann still sees the card");

  // The server holds the same rules: an event's words can't be edited, and nobody can answer one deleted for everyone.
  const eventId = await cardA.evaluate((el) => (el.closest("[id^='m-']")?.id ?? "").replace(/^m-/, "")).catch(() => "");
  log(eventId.length > 0, "the event card has its message id", eventId);
  const edit = await rawCommit(A, { type: "edit", messageId: eventId, body: "an edited event" });
  log(/"ok":false/.test(edit), "the server refuses an edit to an event's words", edit.slice(0, 120));
  const deleted = await rawCommit(A, { type: "delete", messageId: eventId, forEveryone: true });
  log(/"ok":true/.test(deleted), "Ann deletes the event for everyone");
  const late = await rawCommit(B, { type: "rsvp", messageId: eventId, userId: BEN.id ?? "", choice: "yes" });
  log(/"ok":false/.test(late), "the server refuses an answer to a deleted event", late.slice(0, 120));
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
