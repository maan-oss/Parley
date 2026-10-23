// A group's voice chat, as WhatsApp's. Ada starts one from the group's call button (Voice chat): it rings nobody, and it
// docks at the foot of the chat ("Waiting for others to join"). Ben opens the group: the dock says Ada is in it, with
// Join. He joins without leaving the chat, they hear each other (the ring round whoever speaks lights up), and he can still
// write in the chat. Cy, on a phone, joins too. Ben goes to his chat list: the bar there says Voice chat and takes him back.
// Ben mutes, and Ada sees it. Ada leaves; it goes on for Ben and Cy. Once they leave it ends, and the chat has a line
// saying so, with how many joined. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "voice-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Voice", handle: `adv${R}`, pw: "voice-pass-1" };
const BEN = { name: "Ben Voice", handle: `bnv${R}`, pw: "voice-pass-2" };
const CY = { name: "Cy Voice", handle: `cyv${R}`, pw: "voice-pass-3" };
const GROUP = `Hangout ${R}`;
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
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const ctxs = [await browser.newContext(desk), await browser.newContext(desk), await browser.newContext(phone)];
const [A, B, C] = await Promise.all(ctxs.map((c) => c.newPage()));
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const dock = (page) => page.getByRole("region", { name: "Voice chat in this group" });
const speakers = (page) => dock(page).locator("[data-speaker]");
// Someone other than this person is heard: the ring round their picture lights up.
const hears = (page) => page.waitForFunction(() => [...document.querySelectorAll("[data-voice-chat] [data-speaker]")].slice(1).some((el) => el.hasAttribute("data-speaking")), null, { timeout: T });

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  // Ada isn't Ben's or Cy's contact, so the group opens on its safety card for each of them until they choose Stay.
  for (const p of [B, C]) {
    await p.goto(`${BASE}/chats/${chatId}`);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }
  await B.goto(`${BASE}/chats`);

  await check("Ada starts a voice chat from the call button: it docks in the chat and rings nobody", async () => {
    await A.getByRole("button", { name: "Call", exact: true }).click();
    await A.getByRole("menuitem", { name: "Voice chat", exact: true }).click();
    await dock(A).waitFor({ timeout: T });
    await dock(A).getByText("Waiting for others to join", { exact: true }).waitFor({ timeout: T });
    if (!/\/chats\//.test(A.url())) throw new Error(`Ada left the chat: ${A.url()}`);
    await B.waitForTimeout(2500);
    if ((await B.getByRole("dialog", { name: /Incoming group/ }).count()) > 0) throw new Error("it rang for Ben");
    await A.waitForTimeout(400);
    await shot(A, "1-ada-started");
  });

  await check("Ben opens the group: the dock says Ada is in it, with Join", async () => {
    await B.goto(`${BASE}/chats/${chatId}`);
    await dock(B).getByText("Ada is in it", { exact: true }).waitFor({ timeout: T });
    await dock(B).getByRole("button", { name: "Join the voice chat", exact: true }).waitFor({ timeout: T });
    if ((await B.locator("button").filter({ hasText: "Group call in progress" }).count()) > 0) throw new Error("shown as a group call too");
    await B.waitForTimeout(400);
    await shot(B, "2-ben-sees-dock");
  });

  await check("Ben joins in the chat; they hear each other", async () => {
    await dock(B).getByRole("button", { name: "Join the voice chat", exact: true }).click();
    await dock(B).getByRole("button", { name: "Leave", exact: true }).waitFor({ timeout: T });
    if (!/\/chats\//.test(B.url())) throw new Error(`Ben left the chat: ${B.url()}`);
    await speakers(A).nth(1).waitFor({ timeout: T });
    await speakers(B).nth(1).waitFor({ timeout: T });
    await hears(A);
    await hears(B);
    await A.waitForTimeout(500);
    await shot(A, "3-ada-with-ben");
  });

  await check("in the voice chat, Ben still writes in the chat", async () => {
    const box = B.getByRole("textbox", { name: /Message/ }).first();
    await box.fill("Can you hear me?");
    await box.press("Enter");
    await A.locator("[data-voice-chat]").waitFor({ timeout: T });
    await A.getByText("Can you hear me?").first().waitFor({ timeout: T });
  });

  await check("Cy, on a phone, sees Ada and Ben in it and joins", async () => {
    await C.goto(`${BASE}/chats/${chatId}`);
    await dock(C).getByText("Ada and Ben are in it", { exact: true }).waitFor({ timeout: T });
    await C.waitForTimeout(400);
    await shot(C, "4-cy-phone-dock");
    await dock(C).getByRole("button", { name: "Join the voice chat", exact: true }).click();
    await speakers(C).nth(2).waitFor({ timeout: T });
    await speakers(A).nth(2).waitFor({ timeout: T });
    await hears(C);
    await C.waitForTimeout(600);
    await shot(C, "5-cy-phone-in");
  });

  await check("away from the chat, Ben's bar says Voice chat and leads back to it", async () => {
    // Inside the app (a page load would leave the voice chat, as closing Parley does).
    await B.getByRole("link", { name: /^Chats/ }).first().click();
    await B.waitForURL(/\/chats$/, { timeout: T });
    const bar = B.getByRole("region", { name: "Ongoing group call" });
    await bar.getByText("Voice chat", { exact: true }).waitFor({ timeout: T });
    await shot(B, "6-ben-bar");
    await bar.getByRole("button", { name: /Return to group call/ }).first().click();
    await B.waitForURL(new RegExp(`/chats/${chatId}`), { timeout: T });
    await dock(B).getByRole("button", { name: "Leave", exact: true }).waitFor({ timeout: T });
  });

  await check("Ben mutes; Ada sees him muted", async () => {
    await dock(B).getByRole("button", { name: "Mute", exact: true }).click();
    await dock(A).locator("[data-speaker]").filter({ hasText: "Ben" }).getByRole("img", { name: "Muted" }).waitFor({ timeout: T });
  });

  await check("Ada leaves; it goes on for Ben and Cy, and she can join again", async () => {
    await dock(A).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(A).getByText("Ben and Cy are in it", { exact: true }).waitFor({ timeout: T });
    await dock(A).getByRole("button", { name: "Join the voice chat", exact: true }).waitFor({ timeout: T });
    await speakers(B).nth(2).waitFor({ state: "detached", timeout: T });
  });

  await check("once Ben and Cy leave it ends, and the chat says so, with how many joined", async () => {
    await dock(B).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(C).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(A).waitFor({ state: "detached", timeout: T });
    await A.getByText("Voice chat ended", { exact: true }).waitFor({ timeout: T });
    await A.locator("[data-call-row]").filter({ hasText: "3 joined" }).waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "7-ended-line");
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 4).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await shot(p, `end-${n}`);
  await browser.close();
  if (failed) process.exitCode = 1;
}
