// The calendar, and photos for the home screen. Ann (a computer) and Ben (a phone) talk one to one and in a group. Ann adds
// events from the calendar; they reach Ben's; he answers there; she moves one and it moves for him, his answer kept; he can't
// change hers. A photo sent for the home screen carries its mark on both sides. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "calendar");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Rivers", handle: `annc${R}`, pw: "calendar-Pass-1" };
const BEN = { name: "Ben Hollis", handle: `benc${R}`, pw: "calendar-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const seen = (loc, timeout = T) => loc.first().waitFor({ timeout }).then(() => true, () => false);
const gone = (loc, timeout = T) => loc.first().waitFor({ state: "detached", timeout }).then(() => true, () => false);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const A = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
const B = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, colorScheme: "dark" })).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = async (p, name) => {
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, `${name}.png`) });
};

async function signUp(p, who) {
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
async function openChatWith(p, who) {
  await p.goto(`${BASE}/new/chat`);
  await p.getByPlaceholder("Name or username").fill(who.handle);
  await p.locator(`button:has-text("${who.name}")`).first().click();
  await p.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return p.url();
}
const dayKey = (ahead) => {
  const d = new Date();
  d.setDate(d.getDate() + ahead);
  return d.toDateString();
};
async function pickDay(p, ahead) {
  const cell = p.locator(`[data-calendar] [data-day="${dayKey(ahead)}"]`).first();
  if (!(await cell.isVisible().catch(() => false))) await p.locator("[data-calendar]").getByRole("button", { name: "Next month", exact: true }).click();
  await p.waitForTimeout(700); // the month sliding in
  // (On its number: a thing on that day covers the rest of it.)
  await cell.click({ position: { x: ((await cell.boundingBox()).width) / 2, y: 16 } });
}
const entry = (p, text) => p.locator("[data-calendar-entry]", { hasText: text });
async function add(p, { who, title, ahead, allDay = false, repeat, place }) {
  await pickDay(p, ahead);
  await p.locator("[data-calendar-new]").click();
  const sheet = p.getByRole("dialog", { name: "New event" });
  await sheet.waitFor({ timeout: T });
  await sheet.locator("[data-event-with]").getByRole("radio", { name: who }).click();
  await sheet.getByPlaceholder("Event name").fill(title);
  if (place) await sheet.getByPlaceholder("Place (optional)").fill(place);
  if (allDay) await sheet.getByRole("switch", { name: "All day" }).click();
  if (repeat) await sheet.getByRole("radio", { name: repeat, exact: true }).click();
  if (title.startsWith("Pottery")) await shot(p, "new-event");
  await sheet.getByRole("button", { name: "Send event", exact: true }).click();
  await gone(sheet);
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  const annChat = await openChatWith(A, BEN);
  await openChatWith(B, ANN);
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill("Lake house");
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });

  await A.goto(`${BASE}/chats`);
  await A.locator("nav").getByRole("link", { name: "Calendar", exact: true }).click();
  await A.waitForURL("**/calendar", { timeout: T });
  log(await seen(A.locator("[data-calendar]")), "the rail opens the calendar");

  await add(A, { who: "Ben", title: "Pottery night", ahead: 1, place: "Kiln Lane" });
  log(await seen(entry(A, "Pottery night")), "an event made in the calendar shows on its day");
  await add(A, { who: "Ben", title: "Ben’s birthday", ahead: 3, allDay: true, repeat: "Every year" });
  log(await seen(entry(A, "Ben’s birthday").filter({ hasText: "All day" })), "a whole day says All day");
  await add(A, { who: "Lake", title: "Drive to the lake", ahead: 1 });
  await add(A, { who: "Lake", title: "Bring firewood", ahead: 8, repeat: "Every week" });
  await add(A, { who: "You", title: "Dentist", ahead: 2 });
  log(await seen(entry(A, "Dentist")), "an event only for yourself shows too");
  await pickDay(A, 15);
  log(await seen(entry(A, "Bring firewood"), 5000), "a weekly event is there again a week on");
  await pickDay(A, 1);
  log((await entry(A, "").count()) >= 2, "a day lists everything on it", String(await entry(A, "").count()));
  await shot(A, "desktop");

  // One chat's calendar.
  await A.locator("[data-calendar]").getByRole("button", { name: "All chats", exact: true }).click();
  await A.getByRole("menuitemradio", { name: "Lake house" }).or(A.getByRole("menuitem", { name: "Lake house" })).or(A.getByRole("menuitemcheckbox", { name: "Lake house" })).first().click();
  log((await gone(entry(A, "Pottery night"), 5000)) && (await seen(entry(A, "Drive to the lake"), 5000)), "one chat's calendar shows only its own");
  await A.goto(`${BASE}/calendar`);

  // Ben's side.
  await B.goto(`${BASE}/chats`);
  await B.getByRole("button", { name: "More", exact: true }).first().click();
  await B.getByRole("menuitem", { name: "Calendar", exact: true }).click();
  log(await seen(B.locator("[data-calendar]")), "a phone opens it from the chat list's menu");
  await pickDay(B, 1);
  log(await seen(entry(B, "Pottery night")), "it is in the other person's calendar");
  await shot(B, "phone");
  await entry(B, "Pottery night").first().click();
  const page = B.locator("[data-event-page]");
  await page.waitFor({ timeout: T });
  log((await page.locator("[data-event-edit]").count()) === 0, "only its maker can change an event");
  await page.getByRole("button", { name: /^Going/ }).or(page.getByRole("radio", { name: /^Going/ })).first().click();
  await B.waitForTimeout(1500);
  await shot(B, "event");

  await pickDay(A, 1);
  await entry(A, "Pottery night").first().click();
  const mine = A.locator("[data-event-page]");
  log(await seen(mine.getByText("Ben", { exact: false })), "his answer reaches her");
  await shot(A, "event-desktop");
  await mine.locator("[data-event-edit]").click();
  const edit = A.getByRole("dialog", { name: "Edit event" });
  await edit.waitFor({ timeout: T });
  await edit.getByPlaceholder("Event name").fill("Pottery and dinner");
  await edit.getByRole("button", { name: /^Date/ }).click();
  const name = await A.evaluate(() => new Intl.DateTimeFormat(document.documentElement.lang || "en", { weekday: "long", day: "numeric", month: "long" }).format(new Date(Date.now() + 2 * 86_400_000)));
  const picker = A.locator("[data-date-picker]");
  const day = picker.getByRole("button", { name, exact: true });
  if (!(await day.isVisible().catch(() => false))) await picker.getByRole("button", { name: "Next month", exact: true }).click();
  await day.click();
  await picker.waitFor({ state: "detached", timeout: T });
  await edit.getByRole("button", { name: "Save", exact: true }).click();
  await gone(edit);
  await B.goto(`${BASE}/calendar`);
  await pickDay(B, 2);
  log(await seen(entry(B, "Pottery and dinner")), "moved and renamed, it moves for him too");
  await entry(B, "Pottery and dinner").first().click();
  const going = page.locator("[aria-pressed=true], [aria-checked=true]").filter({ hasText: "Going" });
  log(await seen(going, 6000), "with his answer kept");
  await B.keyboard.press("Escape");
  await pickDay(B, 1);
  await B.waitForTimeout(900);
  log((await B.locator("[data-calendar-days] li").first().locator("[data-calendar-entry]", { hasText: "Pottery" }).count()) === 0, "and it is no longer on the old day");

  // In the chat, and after a reload from the server.
  await B.goto(annChat);
  log(await seen(B.getByText("Pottery and dinner")), "the card in the chat says the same");

  // A photo for the home screen.
  await A.goto(annChat);
  const url = await A.evaluate(() => {
    const c = Object.assign(document.createElement("canvas"), { width: 900, height: 900 });
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, "#f7b267"); g.addColorStop(0.55, "#f25c54"); g.addColorStop(1, "#24344d");
    x.fillStyle = g; x.fillRect(0, 0, 900, 900);
    x.fillStyle = "#ffe8c2"; x.beginPath(); x.arc(450, 470, 110, 0, 7); x.fill();
    return c.toDataURL("image/png");
  });
  const file = path.join(OUT, "sunset.png");
  fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(file);
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Send to home screen" }).or(editor.getByRole("switch", { name: "Send to home screen" })).first().click();
  await shot(A, "photo-editor");
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await gone(editor);
  log(await seen(A.locator("[data-home-photo]")), "a photo sent for the home screen carries its mark");
  await B.reload();
  log(await seen(B.locator("[data-home-photo]")), "on the other side too");
  await shot(B, "home-photo");
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (e) {
  log(false, "run", e.message.split("\n").slice(0, 6).join(" "));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
}
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
