// Sender photos in a group, and the bubble shape. The plain bubble has no tail (no "claws"), so no bubble shows one. In a
// group the sender's photo sits beside the first bubble of a run from one person, level with its top, with their name.
// The bubbles after it in the run have no photo, and none of your own bubbles has one. Checked on a computer and on a phone.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "bubble-tails");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Tails", handle: `adat${R}`, pw: "tails-pass-1" };
const BEN = { name: "Ben Tails", handle: `bent${R}`, pw: "tails-pass-2" };
const T = 25_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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
const composer = (page) => page.getByLabel("Message", { exact: true });
async function send(page, text) {
  await composer(page).fill(text);
  await composer(page).press("Enter");
  await page.locator("[data-message]").filter({ hasText: text }).last().waitFor({ timeout: T });
}

// For each text, where its bubble, its tail and any sender photo in its row sit. A hidden tail measures as nothing.
const layout = (page, texts) =>
  page.evaluate((texts) => {
    const box = (el) => (el ? (({ top, left, right, bottom }) => ({ top, left, right, bottom }))(el.getBoundingClientRect()) : null);
    return texts.map((text) => {
      const bubble = [...document.querySelectorAll("[data-message]")].reverse().find((el) => el.textContent.includes(text));
      const row = bubble?.closest("[id^='m-']");
      const tail = bubble?.querySelector("[data-tail]");
      return { text, bubble: box(tail ? tail.parentElement : bubble?.querySelector("p")?.parentElement ?? bubble), tail: box(tail), photo: box(row?.querySelector("[data-sender-photo]")) };
    });
  }, texts);

function checkRuns(where, theirs, mine) {
  const shown = [...theirs, ...mine].filter((r) => r.tail && r.tail.right - r.tail.left > 0);
  log(shown.length === 0, `${where}: no bubble shows a tail`, shown.map((r) => r.text).join(", "));
  const [first, ...rest] = theirs;
  log(!!first.photo && rest.every((r) => !r.photo), `${where}: the sender's photo is beside the first bubble of the run only`);
  if (first.photo) {
    log(Math.abs(first.photo.top - first.bubble.top) <= 3, `${where}: the photo is level with the top of the bubble`, `photo top ${Math.round(first.photo.top)}, bubble top ${Math.round(first.bubble.top)}`);
    log(first.photo.right <= first.bubble.left + 1, `${where}: the photo sits outside the bubble, to its left`, `photo right ${Math.round(first.photo.right)}, bubble left ${Math.round(first.bubble.left)}`);
  }
  log(mine.every((r) => !r.photo), `${where}: none of your bubbles has a photo`);
}

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(`Tails ${R}`);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chat = new URL(A.url()).pathname;
  await B.goto(`${BASE}${chat}`);
  // Ada isn't Ben's contact, so the group opens on its safety card for him until he chooses Stay.
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await composer(B).waitFor({ timeout: T });

  const theirs = ["Ben one", "Ben two, a little longer", "Ben three"];
  for (const text of theirs) await send(B, text);
  await A.locator("[data-message]").filter({ hasText: "Ben three" }).waitFor({ timeout: T });
  const mine = ["Ada one", "Ada two"];
  for (const text of mine) await send(A, text);
  await A.waitForTimeout(600);
  checkRuns("computer", await layout(A, theirs), await layout(A, mine));
  await A.screenshot({ path: path.join(OUT, "1-group-desktop.png") });

  await A.setViewportSize({ width: 390, height: 844 });
  await A.waitForTimeout(800);
  checkRuns("phone", await layout(A, theirs), await layout(A, mine));
  await A.screenshot({ path: path.join(OUT, "2-group-phone.png") });
} catch (err) {
  log(false, "stopped", String(err.message).split("\n").slice(0, 4).join(" | "));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
} finally {
  if (errors.length) log(false, "no page errors", errors.slice(0, 3).join(" | "));
  await browser.close();
  if (failures) process.exitCode = 1;
}
