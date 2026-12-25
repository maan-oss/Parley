// Group invite links: make one, join with it, see the member added, reset it, and join from a
// signed-out browser (sign-up returns to the invite). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "invite");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Invite", handle: `ada${R}`, pw: "invite-Pass-1" };
const BEN = { name: "Ben Invite", handle: `ben${R}`, pw: "invite-Pass-2" };
const CY = { name: "Cy Invite", handle: `cy${R}`, pw: "invite-Pass-3" };
const DEE = { name: "Dee Invite", handle: `dee${R}`, pw: "invite-Pass-4" };
const EVE = { name: "Eve Invite", handle: `eve${R}`, pw: "invite-Pass-5" };
const GROUP = `Invite Club ${R}`;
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

// Opens the invite sheet from the group's info page and reads the link out of it.
async function readInviteLink(page, chatId) {
  await page.goto(`${BASE}/chats/${chatId}/info`);
  await page.getByText("Invite via link", { exact: true }).click();
  const dlg = page.getByRole("dialog", { name: "Invite via link" });
  await dlg.waitFor({ timeout: T });
  const text = (await dlg.locator("span[dir=ltr]").first().innerText()).trim();
  await page.keyboard.press("Escape");
  await dlg.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  return text;
}

const ctx = async () => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const p = await c.newPage();
  return { c, p, errors: [] };
};
const sessions = { A: await ctx(), B: await ctx(), C: await ctx(), D: await ctx(), E: await ctx() };
const [A, B, C, D, E] = [sessions.A, sessions.B, sessions.C, sessions.D, sessions.E].map((s) => s.p);
for (const [n, s] of Object.entries(sessions)) s.p.on("pageerror", (e) => s.errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  await signUp(D, DEE);

  // Ada starts a group with Ben.
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  log(true, "Ada creates a group with Ben");

  // Ada makes the link and sees it in the sheet.
  const link = await readInviteLink(A, chatId);
  log(/\/join\/[A-Za-z0-9_-]+$/.test(new URL(link).pathname), "the info page makes an invite link", link);
  await A.goto(`${BASE}/chats/${chatId}/info`);
  await A.getByText("Invite via link", { exact: true }).click();
  await A.getByRole("dialog", { name: "Invite via link" }).waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "1-invite-sheet.png") });
  await A.keyboard.press("Escape");

  // Cy opens the link and joins.
  await C.goto(link);
  await C.getByRole("heading", { name: GROUP }).waitFor({ timeout: T });
  await C.getByText("1 member", { exact: false }).or(C.getByText("2 members", { exact: false })).first().waitFor({ timeout: T });
  await C.waitForTimeout(500);
  await C.screenshot({ path: path.join(OUT, "2-join-page.png") });
  await C.getByRole("button", { name: "Join group", exact: true }).click();
  await C.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await C.getByText(GROUP, { exact: false }).first().waitFor({ timeout: T });
  log(true, "Cy joins from the link and lands in the group");

  // Ada sees Cy arrive, in the chat and in the member list.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByText("Cy joined using an invite link", { exact: false }).first().waitFor({ timeout: T });
  log(true, "the group shows that Cy joined by link");
  await A.goto(`${BASE}/chats/${chatId}/info`);
  await A.getByText("3 members", { exact: false }).first().waitFor({ timeout: T });
  log(true, "the member count goes up to three");

  // Ben is already in the group, so the page says so.
  await B.goto(link);
  await B.getByText("already in this group", { exact: false }).waitFor({ timeout: T });
  log(true, "a member opening the link is told they're already in");

  // Ada resets the link. The old one stops working.
  await A.goto(`${BASE}/chats/${chatId}/info`);
  await A.getByText("Invite via link", { exact: true }).click();
  const dlg = A.getByRole("dialog", { name: "Invite via link" });
  await dlg.waitFor({ timeout: T });
  await dlg.getByRole("button", { name: "Reset link", exact: true }).click();
  await A.getByText("New link made", { exact: false }).waitFor({ timeout: T });
  await A.keyboard.press("Escape");
  await D.goto(link);
  await D.getByText("isn’t valid anymore", { exact: false }).waitFor({ timeout: T });
  log(true, "the old link stops working after a reset");
  const fresh = await readInviteLink(A, chatId);
  log(fresh !== link, "a reset makes a different link");

  // Dee is signed in. Eve is not: she has to sign up first, and lands back on the invite.
  await E.goto(fresh);
  await E.waitForURL(/\/welcome\?next=/, { timeout: T });
  log(true, "a signed-out visitor is sent to sign in, with the invite kept");
  await E.getByRole("button", { name: "Create account", exact: true }).click();
  await E.locator("#auth-birthDate").fill("2000-01-01");
  await E.locator("form button[type=submit]").click();
  await E.getByLabel("First name", { exact: true }).fill(EVE.name);
  await E.locator("form button[type=submit]").click();
  await E.getByLabel("Username", { exact: true }).fill(EVE.handle);
  await E.locator("form button[type=submit]").click();
  await E.getByLabel("Password", { exact: true }).fill(EVE.pw);
  await E.locator("form button[type=submit]").click();
  await E.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  // A new account opens on the first-run setup, which keeps the invite to return to afterwards.
  await E.waitForURL(/\/setup\?next=%2Fjoin%2F/, { timeout: T });
  await E.getByRole("button", { name: "Skip setup", exact: true }).click();
  // An encrypted group's link carries its key after the #, and it comes back with it.
  await E.waitForURL(/\/join\/[A-Za-z0-9_-]+(#[A-Za-z0-9_-]+)?$/, { timeout: T });
  log(true, "after signing up, Eve returns to the invite");
  await E.getByRole("button", { name: "Join group", exact: true }).click();
  await E.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await E.getByText(GROUP, { exact: false }).first().waitFor({ timeout: T });
  log(true, "Eve joins once signed up");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  for (const [n, s] of Object.entries(sessions)) if (s.errors.length) console.log(`page errors ${n}:`, s.errors.slice(0, 3).join(" | "));
  await browser.close();
}
