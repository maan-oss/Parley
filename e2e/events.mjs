// Group events. Ann makes an event in a group with Ben; Ben answers Going, changes to Maybe, and takes the answer back.
// Ann sees each answer as it lands. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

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
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("tab", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name);
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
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
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}

async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

// Tomorrow, in this browser's own calendar, so the event is always in the future.
const tomorrow = () => {
  const d = new Date(Date.now() + 24 * 3_600_000);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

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
  await composer(B).waitFor({ timeout: T });

  // Ann makes the event.
  await attach(A, "New event");
  await A.getByPlaceholder("Event name").fill(TITLE);
  await A.getByLabel("Date", { exact: true }).fill(tomorrow());
  await A.getByLabel("Time", { exact: true }).fill("18:30");
  await A.getByPlaceholder("Place (optional)").fill(PLACE);
  await A.getByRole("button", { name: "Send event", exact: true }).click();
  const cardA = thread(A).getByRole("group", { name: TITLE });
  const cardB = thread(B).getByRole("group", { name: TITLE });
  await cardB.waitFor({ timeout: T });
  log(true, "Ben sees the event card in the group");
  log((await thread(B).getByText(PLACE, { exact: true }).count()) === 1, "the card shows the place");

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
