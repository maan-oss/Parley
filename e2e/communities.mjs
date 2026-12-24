// Communities, past WhatsApp's. Ada makes a group with Ben, then a community, and adds the group to it from Manage groups (as
// WhatsApp's community admins add existing groups): Ben sees a line in the group saying so, and the community it's part of.
// Ada renames the community, and Ben and Cy join it from Discover with the new name. In the announcements Ben sees only the
// admin (Ada) and himself, with a note saying why, while the count says three are in it; and Cy joining didn't send Ben Cy's
// profile. Ada sends an event in the group: the community's page lists it under Coming up, and tapping it opens the group at
// the event. Last, Ada takes the group out of the community, and the group says so. Screenshots go to OUT.
//
// With DATABASE_URL set, it also checks how a join to the announcements spreads: Cy joining rewrote the admin's copy and
// Cy's own, not Ben's.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "communities");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Commune", handle: `adcm${R}`, pw: "community-pass-1" };
const BEN = { name: "Ben Commune", handle: `bncm${R}`, pw: "community-pass-2" };
const CY = { name: "Cy Commune", handle: `cycm${R}`, pw: "community-pass-3" };
const GROUP = `Book club ${R}`;
const COMMUNITY = `Readers ${R}`;
const RENAMED = `Readers Club ${R}`;
const EVENT = `Reading night ${R}`;
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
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
    // What Ben's screen showed when it failed, to see why.
    await B.screenshot({ path: path.join(OUT, `fail-${label.slice(0, 24).replace(/[^\w]+/g, "-")}.png`) }).catch(() => {});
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

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const [A, B, C] = await Promise.all([browser.newContext(desk), browser.newContext(phone), browser.newContext(desk)].map(async (c) => (await c).newPage()));
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const composer = (p) => p.getByLabel("Message", { exact: true });

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  // A group of Ada and Ben, in no community yet.
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const groupId = A.url().match(/\/chats\/([^/?#]+)/)[1];
  await B.goto(`${BASE}/chats/${groupId}`);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await composer(B).waitFor({ timeout: T });

  let communityUrl = "";
  await check("Ada makes a community; as its admin she has Edit community and Manage groups", async () => {
    await A.goto(`${BASE}/communities`);
    await A.getByRole("button", { name: "New community" }).first().click();
    await A.getByLabel("Community name", { exact: true }).fill(COMMUNITY);
    // Listed, so Ben and Cy can find it in Discover (a private one is sealed and stays out of Discover).
    await A.getByRole("switch", { name: "List in Discover", exact: true }).click();
    await A.getByRole("switch", { name: "List in Discover", exact: true, checked: true }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Create community", exact: true }).click();
    await A.waitForURL(/\/communities\/cm_/, { timeout: T });
    communityUrl = A.url();
    await A.getByRole("button", { name: "Edit community", exact: true }).waitFor({ timeout: T });
    await A.getByRole("button", { name: /^Manage groups/ }).waitFor({ timeout: T });
  });

  await check("Manage groups lists Ada's group under Your groups you can add, and Add puts it in the community", async () => {
    await A.getByRole("button", { name: /^Manage groups/ }).click();
    const sheet = A.getByRole("dialog", { name: "Manage groups" });
    await sheet.waitFor({ timeout: T });
    await sheet.getByText("Your groups you can add", { exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "1-manage-groups");
    await sheet.getByRole("button", { name: `Add ${GROUP} to the community`, exact: true }).click();
    await A.getByText(`Added ${GROUP}`, { exact: true }).waitFor({ timeout: T });
    await sheet.getByText("1 group in this community", { exact: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await A.getByRole("link", { name: new RegExp(GROUP) }).first().waitFor({ timeout: T });
  });

  await check("Ben's group says Ada added it to the community, and its info names the community", async () => {
    await B.getByText(`Ada added this group to the community “${COMMUNITY}”`, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    await B.goto(`${BASE}/chats/${groupId}/info`);
    await B.getByText(`Part of ${COMMUNITY}`, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "2-ben-group-in-community-phone");
  });

  await check("Ada renames the community, and Discover shows Ben the new name", async () => {
    await A.goto(communityUrl);
    await A.getByRole("button", { name: "Edit community", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Edit community" });
    await sheet.getByLabel("Community name", { exact: true }).fill(RENAMED);
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await A.getByText("Community updated", { exact: true }).waitFor({ timeout: T });
    await A.getByRole("heading", { name: RENAMED }).waitFor({ timeout: T });
    await B.goto(`${BASE}/communities`);
    await B.getByText(RENAMED, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
  });

  await check("Ben and Cy join from Discover; the page counts three members", async () => {
    for (const p of [B, C]) {
      if (p === C) await C.goto(`${BASE}/communities`);
      const row = p.locator("li").filter({ hasText: RENAMED });
      await row.getByRole("button", { name: "Join", exact: true }).click();
      await p.getByText(`Joined ${RENAMED}`, { exact: true }).waitFor({ timeout: T });
    }
    await A.goto(communityUrl);
    await A.locator("[data-community-count]").filter({ hasText: "3 members" }).waitFor({ timeout: T });
  });

  await check("in the announcements Ben sees only the admin and himself, with why, while the count is three", async () => {
    await B.goto(communityUrl);
    await B.getByRole("link", { name: /Announcements · only admins post/ }).first().click();
    await B.waitForURL(/\/chats\/ann_/, { timeout: T });
    const annId = B.url().match(/\/chats\/(ann_[^/?#]+)/)[1];
    await B.goto(`${BASE}/chats/${annId}/info`);
    await B.getByText("3 members", { exact: false }).first().waitFor({ timeout: T });
    const cyListed = await B.getByText(CY.name, { exact: true }).count();
    if (cyListed > 0) throw new Error("Ben's announcements list Cy");
    await B.getByText(ADA.name, { exact: false }).first().waitFor({ timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "3-ben-announcements-members-phone");
  });

  if (DB_URL) {
    await check("Cy joining wrote the admin's copy of the announcements and Cy's, not Ben's (big communities stay quick)", async () => {
      const { benHasCy, adaHasCy } = await withDb(async (db) => {
        const id = (handle) => db.one("SELECT id FROM users WHERE handle = ?", handle).then((r) => r.id);
        const [ada, ben, cy] = await Promise.all([id(ADA.handle), id(BEN.handle), id(CY.handle)]);
        const doc = async (user) => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", user)).json);
        const ann = (d) => d.chats.find((c) => c.kind === "announcement" && c.name === RENAMED);
        return { benHasCy: !!ann(await doc(ben))?.memberIds.includes(cy) || !!(await doc(ben)).users[cy], adaHasCy: !!ann(await doc(ada))?.memberIds.includes(cy) };
      });
      if (benHasCy) throw new Error("Ben's copy has Cy");
      if (!adaHasCy) throw new Error("Ada's copy doesn't have Cy");
    });
  } else {
    console.log("SKIP announcements fan-out check: set DATABASE_URL to the test server's database");
  }

  await check("an event Ada sends in the group shows on the community's page under Coming up, and opens the group at it", async () => {
    await A.goto(`${BASE}/chats/${groupId}`);
    await composer(A).waitFor({ timeout: T });
    await attach(A, "Event");
    const sheet = A.getByRole("dialog", { name: "New event" });
    await sheet.waitFor({ timeout: T });
    await A.getByPlaceholder("Event name").fill(EVENT);
    await sheet.getByRole("button", { name: "Send event", exact: true }).click();
    await A.getByText(EVENT, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    await B.goto(communityUrl);
    const events = B.locator("[data-community-events]");
    await events.getByText("Coming up in this community", { exact: true }).waitFor({ timeout: T });
    await events.getByText(EVENT, { exact: true }).waitFor({ timeout: T });
    await events.getByText(GROUP, { exact: false }).waitFor({ timeout: T });
    await B.waitForTimeout(300);
    await shot(B, "4-ben-coming-up-phone");
    await events.getByRole("button", { name: new RegExp(EVENT) }).click();
    await B.waitForURL(new RegExp(`/chats/${groupId}`), { timeout: T });
  });

  await check("Ada takes the group out of the community, and the group says so", async () => {
    await A.goto(communityUrl);
    await A.getByRole("button", { name: /^Manage groups/ }).click();
    const sheet = A.getByRole("dialog", { name: "Manage groups" });
    await sheet.getByRole("button", { name: `Take ${GROUP} out of the community`, exact: true }).click();
    await A.getByText(`Took ${GROUP} out`, { exact: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await B.goto(`${BASE}/chats/${groupId}`);
    await B.getByText(`Ada removed this group from the community “${RENAMED}”`, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
  });

  let quietUrl = "";
  await check("a private community's name stays sealed: the group's line says only that Ada added it to a private community", async () => {
    await A.goto(`${BASE}/communities`);
    await A.getByRole("button", { name: "New community" }).first().click();
    await A.getByLabel("Community name", { exact: true }).fill(`Quiet ${R}`);
    await A.getByRole("switch", { name: "List in Discover", exact: true, checked: false }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Create community", exact: true }).click();
    await A.waitForURL(/\/communities\/cm_/, { timeout: T });
    quietUrl = A.url();
    await A.getByText("Private · end-to-end encrypted", { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    await A.getByRole("button", { name: /^Manage groups/ }).click();
    const sheet = A.getByRole("dialog", { name: "Manage groups" });
    await sheet.getByText("Your groups you can add", { exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await sheet.getByRole("button", { name: `Add ${GROUP} to the community`, exact: true }).click();
    await A.getByText(`Added ${GROUP}`, { exact: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await B.goto(`${BASE}/chats/${groupId}`);
    await B.getByText("Ada added this group to a private community", { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    if ((await B.getByText(`Quiet ${R}`, { exact: false }).count()) > 0) throw new Error("Ben's group shows the private community's name");
  });

  await check("Ben, in a private community's group but not in it, sees that it is private, with no Join to press", async () => {
    await B.goto(quietUrl);
    await B.getByText("This community is private. Ask one of its admins to add you.", { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    if ((await B.getByRole("button", { name: "Join community", exact: true }).count()) > 0) throw new Error("a private community has a Join button");
    await shot(B, "6-private-phone");
  });

  await check("a community that isn't there says so, with the way back to the list", async () => {
    await B.goto(`${BASE}/communities/cm_gone${R}`);
    await B.getByRole("heading", { name: "Community not found.", exact: true }).waitFor({ timeout: T });
    await shot(B, "6-not-found-phone");
    await B.getByRole("link", { name: "Communities", exact: true }).click();
    await B.waitForURL(/\/communities\/?$/, { timeout: T });
  });

  await check("someone who isn't an admin has neither Edit community nor Manage groups", async () => {
    await C.goto(communityUrl);
    await C.getByRole("heading", { name: RENAMED }).waitFor({ timeout: T });
    if ((await C.getByRole("button", { name: "Edit community", exact: true }).count()) > 0) throw new Error("Cy can edit the community");
    if ((await C.getByRole("button", { name: /^Manage groups/ }).count()) > 0) throw new Error("Cy can manage its groups");
    await shot(C, "5-cy-member-view");
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 4).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await shot(p, `end-${n}`);
  await browser.close();
  if (failed) process.exitCode = 1;
}
