// A call link's maker and its waiting room, as WhatsApp has them. Ada makes a video call link with "Require approval to
// join" on and goes into its call. Ben (a phone) opens it: the page says Ada will let him in and offers Ask to join, and he
// waits. Ada sees "Ben requested to join" over the call and denies him: Ben is told and asks again, and Ada approves. Cy
// waits too and Ada lets him in from the list of people. Ada turns approval off there, and Dee joins straight away. Then
// Ada removes Ben (he's told she did, and can't come back), and removes and blocks Cy. Then, past WhatsApp's: Check name flags a
// guest who typed Dee's name with a look-alike letter, Lock this call keeps newcomers out, and Let all 2 in admits everyone
// waiting at once. Last, Ada moves her call to another tab with Join here (call transfer). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-host");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Host", handle: `adah${R}`, pw: "host-Pass-1" };
const BEN = { name: "Ben Guest", handle: `beng${R}`, pw: "host-Pass-2" };
const CY = { name: "Cy Guest", handle: `cyg${R}`, pw: "host-Pass-3" };
const DEE = { name: "Dee Guest", handle: `deeg${R}`, pw: "host-Pass-4" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
// On a phone a call link opens in a sheet; on a computer, in the Calls page's own pane (a region named by its title).
const panel = (page, name) => page.getByRole("dialog", { name }).or(page.getByRole("region", { name }));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium", args: ARGS });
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
    // What the host's screen showed when it failed, to see why.
    await A.screenshot({ path: path.join(OUT, `fail-${label.slice(0, 24).replace(/[^\w]+/g, "-")}.png`) }).catch(() => {});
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

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const ctxC = await browser.newContext({ viewport: { width: 1100, height: 760 } });
const ctxD = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const [A, B, C, D] = await Promise.all([ctxA.newPage(), ctxB.newPage(), ctxC.newPage(), ctxD.newPage()]);
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C], ["D", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

// Opens the list of people in the call (desktop: the chip at the top).
async function openPeople(page) {
  await page.getByRole("button", { name: "Participants", exact: true }).first().click();
  const sheet = page.getByRole("dialog", { name: "Participants" });
  await sheet.waitFor({ timeout: T });
  return sheet;
}

// Someone opens the link and asks to join (or joins, when no approval is needed).
async function openLink(page, url, label) {
  await page.goto(url);
  await page.getByRole("button", { name: label, exact: true }).click();
  await page.waitForURL(/\/call-room\/cl_/, { timeout: T });
}

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY), signUp(D, DEE)]);

  // 1. Ada makes a video call link that needs her approval, and goes into its call.
  let url = "";
  await check("the New call link sheet has Require approval to join, and the link is made with it on", async () => {
    await A.goto(`${BASE}/calls`);
    await A.getByRole("button", { name: "Call log options", exact: true }).first().click();
    await A.getByRole("menuitem", { name: "New call link" }).click();
    const sheet = panel(A, "New call link");
    await sheet.waitFor({ timeout: T });
    const toggle = sheet.getByRole("switch", { name: "Require approval to join" });
    await toggle.click();
    if ((await toggle.getAttribute("aria-checked")) !== "true") throw new Error("the switch didn't turn on");
    await A.waitForTimeout(300);
    await shot(A, "1-new-link-approval");
    await sheet.getByRole("button", { name: "Create link", exact: true }).click();
    await A.locator("[data-share-url]").waitFor({ timeout: T });
    url = (await A.locator("[data-share-url]").getAttribute("data-share-url")) ?? "";
    // Made, the sheet is the link's details ("Video call link"), with the switch as it was set.
    const details = panel(A, "Video call link");
    const on = await details.getByRole("switch", { name: "Require approval to join" }).getAttribute("aria-checked");
    if (on !== "true") throw new Error("the link's details don't show approval on");
    await A.waitForTimeout(300);
    await shot(A, "1b-link-details-approval");
    await details.getByRole("button", { name: "Join call", exact: true }).click();
    await A.waitForURL(/\/call-room\/cl_/, { timeout: T });
    await A.getByText("Waiting for others to join", { exact: true }).first().waitFor({ timeout: T });
  });
  const roomUrl = A.url();

  // 2. Ben opens it: Ask to join, and he waits.
  await check("Ben's link page says Ada will let him in, and Ask to join puts him in the waiting room", async () => {
    await B.goto(url);
    await B.getByText("Ada will let you in once you ask to join.", { exact: true }).waitFor({ timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "2-ben-lobby-phone");
    await B.getByRole("button", { name: "Ask to join", exact: true }).click();
    await B.waitForURL(/\/call-room\/cl_/, { timeout: T });
    await B.getByText("Waiting for Ada to let you in", { exact: true }).waitFor({ timeout: T });
    await B.waitForTimeout(400);
    await shot(B, "3-ben-waiting-phone");
  });

  // 3. Ada sees the request over the call and denies it. Ben is told, and asks again.
  await check("Ada sees “Ben Guest requested to join” over the call, and Deny turns him away", async () => {
    await A.getByRole("group", { name: "Ben Guest requested to join" }).waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "4-ada-request");
    await A.getByRole("button", { name: "Don’t let Ben Guest in", exact: true }).click();
    await B.getByText("Ada didn’t let you in", { exact: true }).waitFor({ timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "5-ben-denied-phone");
  });
  await check("Ben asks again, Ada approves, and they're in the call together", async () => {
    await B.getByRole("button", { name: "Ask again", exact: true }).click();
    await B.getByText("Waiting for Ada to let you in", { exact: true }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Let Ben Guest in", exact: true }).click();
    await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await A.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  });

  // 4. Cy waits too: Ada lets him in from the list of people, under Waiting to join.
  await check("Cy waits, and Ada lets him in from Waiting to join in the list of people", async () => {
    await openLink(C, url, "Ask to join");
    await C.getByText("Waiting for Ada to let you in", { exact: true }).waitFor({ timeout: T });
    await A.getByRole("group", { name: "Cy Guest requested to join" }).waitFor({ timeout: T });
    const sheet = await openPeople(A);
    await sheet.getByText("Waiting to join", { exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "6-ada-people-waiting");
    await sheet.getByRole("button", { name: "Let Cy Guest in", exact: true }).click();
    await C.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await A.locator('[data-peer="Cy"]').waitFor({ timeout: T });
  });

  // 5. Ada turns approval off from the list of people: Dee joins straight in.
  await check("with approval turned off in the call, Dee joins without asking", async () => {
    const sheet = A.getByRole("dialog", { name: "Participants" });
    const toggle = sheet.getByRole("switch", { name: /Require approval to join/ });
    await toggle.click();
    await A.waitForFunction(() => document.querySelector('[role="switch"][aria-checked="false"]') !== null, null, { timeout: T });
    await A.keyboard.press("Escape");
    await D.goto(url);
    await D.getByRole("button", { name: "Join call", exact: true }).click();
    await D.waitForURL(/\/call-room\/cl_/, { timeout: T });
    await D.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await A.locator('[data-peer="Dee"]').waitFor({ timeout: T });
  });

  // 6. Ada removes Ben: he's told who removed him, and can't come back into this call.
  await check("Ada removes Ben from the list of people; he sees “You have been removed from the call by Ada Host”", async () => {
    const sheet = await openPeople(A);
    await sheet.getByRole("button", { name: /^Ben Guest/ }).click();
    await A.getByRole("button", { name: "Remove Ben", exact: true }).click();
    const confirm = A.getByRole("dialog", { name: "Remove Ben from the call?" }).or(A.getByRole("alertdialog", { name: "Remove Ben from the call?" }));
    await confirm.waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "7-ada-remove-confirm");
    await confirm.getByRole("button", { name: "Remove", exact: true }).click();
    await A.getByText("Ben was removed from the call", { exact: true }).waitFor({ timeout: T });
    await B.getByText("You have been removed from the call by Ada Host", { exact: true }).waitFor({ timeout: T });
    await A.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "8-ben-removed-phone");
  });
  await check("Ben can't rejoin the call he was removed from", async () => {
    await B.getByRole("button", { name: "Done", exact: true }).click();
    await B.goto(roomUrl);
    await B.getByText("You were removed from this call.", { exact: true }).waitFor({ timeout: T });
  });

  // 7. Remove & block: Cy is taken out, and blocked.
  await check("Remove & block takes Cy out of the call and blocks him", async () => {
    await A.locator('[data-peer="Cy"]').click();
    await A.getByRole("button", { name: "Remove Cy", exact: true }).click();
    await A.getByRole("dialog", { name: "Remove Cy from the call?" }).or(A.getByRole("alertdialog", { name: "Remove Cy from the call?" })).getByRole("button", { name: "Remove & block", exact: true }).click();
    await C.getByText("You have been removed from the call by Ada Host", { exact: true }).waitFor({ timeout: T });
    await A.locator('[data-peer="Cy"]').waitFor({ state: "detached", timeout: T });
    // Ada's blocked list (Settings → Privacy) has Cy, in a second tab so her call goes on.
    const settings = await ctxA.newPage();
    await settings.goto(`${BASE}/settings/privacy`);
    await settings.getByText(CY.name, { exact: true }).first().waitFor({ timeout: T });
    await settings.close();
  });

  // Only the maker has these controls: Dee's sheet for Ada has no Remove.
  await check("someone who didn't make the link has no Remove", async () => {
    await D.keyboard.press("Escape").catch(() => {});
    await D.locator('[data-peer="Ada"]').click();
    await D.getByRole("button", { name: "Message Ada", exact: true }).waitFor({ timeout: T });
    if ((await D.getByRole("button", { name: "Remove Ada", exact: true }).count()) > 0) throw new Error("Dee was offered Remove");
    await shot(D, "9-dee-no-remove-phone");
  });

  // 8. Past WhatsApp's waiting room: a guest who typed Dee's name (with a Cyrillic "е") is flagged when Ada checks the name;
  // Ada locks the room, so a newcomer can't even ask; and Let all in admits everyone waiting in one go.
  const guests = await Promise.all([0, 1, 2].map(async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage()));
  for (const [i, p] of guests.entries()) p.on("pageerror", (e) => errors.push(`G${i}: ${e.message}`));
  const [E, F, G] = guests;
  const askAsGuest = async (page, name) => {
    await page.goto(url);
    await page.getByLabel("Your name", { exact: true }).fill(name);
    await page.getByRole("button", { name: "Ask to join", exact: true }).click();
    await page.waitForURL(/\/guest\/cl_/, { timeout: T });
    await page.getByText("Waiting for Ada to let you in", { exact: true }).waitFor({ timeout: T });
  };
  const LOOKALIKE = "Dee Guеst";
  await check("two guests wait; the request card offers Let all 2 in", async () => {
    const sheet = await openPeople(A);
    await sheet.getByRole("switch", { name: /Require approval to join/ }).click();
    await A.keyboard.press("Escape");
    await askAsGuest(E, LOOKALIKE);
    await askAsGuest(F, "Fay Visitor");
    await A.getByRole("button", { name: "Let all 2 in", exact: true }).first().waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "12-ada-two-waiting");
  });

  await check("Check name on the guest who typed Dee's name warns that it looks like Dee, and mixes alphabets", async () => {
    await A.getByRole("button", { name: `Check ${LOOKALIKE} (Guest)’s name`, exact: true }).first().click();
    const box = A.locator("[data-guest-check]");
    await box.getByText(LOOKALIKE, { exact: true }).waitFor({ timeout: T });
    await box.getByRole("alert").getByText(/looks like Dee Guest/).waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "13-ada-guest-check");
    await A.keyboard.press("Escape");
    await box.waitFor({ state: "detached", timeout: T });
  });

  await check("Ada locks the room: everyone in it sees it's locked, and a newcomer can't ask to join", async () => {
    const sheet = await openPeople(A);
    await sheet.getByRole("switch", { name: /Lock this call/ }).click();
    await A.keyboard.press("Escape");
    await A.locator("[data-room-locked]").waitFor({ timeout: T });
    await D.locator("[data-room-locked]").waitFor({ timeout: T });
    await G.goto(url);
    await G.locator("[data-lobby-locked]").waitFor({ timeout: T });
    await G.getByLabel("Your name", { exact: true }).fill("Gus");
    if (!(await G.getByRole("button", { name: "Ask to join", exact: true }).isDisabled())) throw new Error("Ask to join works on a locked call");
    await shot(G, "14-newcomer-locked-phone");
    await shot(D, "15-dee-sees-locked-phone");
  });

  await check("Let all 2 in admits both guests at once, though the room is locked", async () => {
    await A.getByRole("button", { name: "Let all 2 in", exact: true }).first().click();
    await A.getByText("Let 2 people in", { exact: true }).waitFor({ timeout: T });
    await A.locator('[data-peer="Fay (Guest)"]').waitFor({ timeout: T });
    await A.locator('[data-peer="Dee (Guest)"]').waitFor({ timeout: T });
    await E.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await F.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await F.locator("[data-room-locked]").waitFor({ timeout: T });
  });

  await check("Ada unlocks the room from its pill, and it's open to newcomers again", async () => {
    await A.locator("[data-room-locked]").getByRole("button", { name: "Unlock", exact: true }).click();
    await A.locator("[data-room-locked]").waitFor({ state: "detached", timeout: T });
    await D.locator("[data-room-locked]").waitFor({ state: "detached", timeout: T });
    await G.reload();
    await G.getByLabel("Your name", { exact: true }).fill("Gus");
    if (await G.getByRole("button", { name: "Ask to join", exact: true }).isDisabled()) throw new Error("still locked for a newcomer");
    for (const p of [E, F]) await p.close();
  });

  // 9. Call transfer: Ada opens Parley in another tab, where the link shows Join here. Joining there moves her call: the
  // first tab says she joined on another device, and Dee still has her in the call.
  await check("Join here in another tab moves Ada's call there, and the first tab says so", async () => {
    const A2 = await ctxA.newPage();
    A2.on("pageerror", (e) => errors.push(`A2: ${e.message}`));
    await A2.goto(`${BASE}/calls`);
    const joinHere = A2.getByRole("button", { name: "Join here. You’re in this call on another device", exact: true });
    await joinHere.waitFor({ timeout: T });
    await A2.waitForTimeout(300);
    await shot(A2, "10-ada-join-here");
    await joinHere.click();
    await A2.waitForURL(/\/call-room\/cl_/, { timeout: T });
    await A2.locator('[data-peer="Dee"]').waitFor({ timeout: T });
    await A.getByText("You joined this call on another device", { exact: true }).waitFor({ timeout: T });
    await D.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await shot(A, "11-ada-moved");
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B], ["c", C], ["d", D]]) await p.screenshot({ path: path.join(OUT, `end-${n}.png`) }).catch(() => {});
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
