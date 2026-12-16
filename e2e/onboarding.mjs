// First-run setup: four screens, as a messenger's first run should be. Ada (desktop) walks them: a name and photo,
// the import screen she skips, and alerts, then sees a short all-set moment and lands on Chats. A reload and a second device never show the setup
// again. Ben (phone) skips it all. Cy (phone) leaves partway and gets it back on the next visit, then skips each
// screen, which saves nothing. Ada replays it from Settings → Help, only what she changes is saved, and it ends back
// in Help. Dee's account is made to look like one from before the setup existed, and signing in goes straight to Chats.
// Reads and edits the test server's database (DATABASE_URL). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "onboarding");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Onboard", handle: `adao${R}`, pw: "setup-pass-1" };
const BEN = { name: "Ben Onboard", handle: `beno${R}`, pw: "setup-pass-2" };
const CY = { name: "Cy Onboard", handle: `cyo${R}`, pw: "setup-pass-3" };
const DEE = { name: "Dee Before", handle: `deeo${R}`, pw: "setup-pass-4" };
const NAME2 = "Ada Lovelace";
const TOTAL = 4; // name (and photo), your people (your link), chats (optional import), alerts
const NAME_Q = "What should people call you?";
// A first run has just been asked the name, so its first screen greets by it and asks for the photo instead.
// The first setup screen greets by the name just given, over its heading: the profile, to be made now.
const HELLO = (first) => `Nice to meet you, ${first}.`;
const PROFILE = "Your profile";
const greeted = (page, first) => page.getByText(HELLO(first), { exact: true }).waitFor({ timeout: T });
const PEOPLE_Q = "Bring your people over";
const CHATS_Q = "Bring in your chats?";
const ALERTS_Q = "Get alerts?";
const T = 20000;

// The Get alerts step needs the browser to be asked, not refused: the bundled headless shell refuses notifications
// by default, so this suite uses the full Chromium the other suites use when CHROME_PATH isn't set.
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));

// ----- The database: each person's saved copy, and their Meet people columns -----

const docOf = (handle) =>
  withDb(async (db) => {
    const row = await db.one("SELECT d.json FROM docs d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", handle);
    return row ? JSON.parse(row.json) : null;
  });
const photoOf = (d) => d.me.photo || (d.me.sealed && d.me.sealed.photo) || "";
const userOf = (handle) =>
  withDb(async (db) => db.one("SELECT languages, interests, area_label FROM users WHERE handle = ?", handle));
const meetUntouched = (u) => !u.area_label && (!u.interests || u.interests === "[]");
// Saves reach the database a moment after the screen changes, so wait for them there.
async function waitDoc(handle, test, label) {
  for (let i = 0; i < 40; i++) {
    const doc = await docOf(handle);
    if (doc && test(doc)) return doc;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`database never showed: ${label}`);
}

// ----- Pages -----

async function createAccount(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  // The recovery code, drawn as its plate (auth-screen.tsx, RecoveryPlate).
  await page.locator("[role=group]:has(> ol)").first().waitFor({ timeout: T });
  // Going on from the recovery code is a hold for a mouse; the keyboard confirms it at once.
  const saved = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await saved.focus();
  await page.keyboard.press("Enter");
}

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
}

const heading = (page) => page.locator("h1").first();
// The progress has one role, progressbar, whose value text names the step: three dots on a phone, three bars on a computer.
const progress = (page) => page.locator('section[aria-label^="Set up Parley"] [role="progressbar"]');
// A new account's theme is light. The app is white only, so it stays light (the setup never changes it).
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function atStep(page, n, title) {
  await progress(page).and(page.locator(`[aria-valuetext="Step ${n} of ${TOTAL}"]`)).waitFor({ timeout: T });
  await heading(page).filter({ hasText: title }).waitFor({ timeout: T });
  await page.waitForTimeout(450);
}

// Stays on a page for a moment, to be sure nothing sends it elsewhere.
async function staysOn(page, pathname) {
  await page.waitForTimeout(1500);
  return new URL(page.url()).pathname === pathname;
}

const isDark = (page) => page.evaluate(() => document.documentElement.classList.contains("dark"));

async function makePhoto(page) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 1000;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 1400, 1000);
    grad.addColorStop(0, "hsl(28 70% 58%)");
    grad.addColorStop(1, "hsl(210 50% 24%)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 1400, 1000);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath();
    g.arc(700, 420, 200, 0, Math.PI * 2);
    g.fill();
    g.fillRect(420, 660, 560, 400);
    return c.toDataURL("image/png");
  });
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(phone);
const ctxC = await browser.newContext(phone);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
let C = await ctxC.newPage();
const errors = [];
const watch = (name, page) => page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
watch("A", A);
watch("B", B);
watch("C", C);

try {
  // 1. A new account lands on the setup after the recovery code, not on Chats. Its first screen asks for a name.
  await createAccount(A, ADA);
  await A.waitForURL("**/setup", { timeout: T });
  await atStep(A, 1, PROFILE);
  await greeted(A, "Ada");
  log(true, "after the recovery code, a new account opens on the setup's first screen, which greets by the name just given");
  log((await A.getByText("Add a photo, so people know it’s you.", { exact: true }).count()) === 1, "and asks for a photo");
  await shot(A, "1-desktop-name.png");

  // 2. Ben skips everything on his phone and lands on Chats, with nothing changed.
  await createAccount(B, BEN);
  await B.waitForURL("**/setup", { timeout: T });
  await atStep(B, 1, PROFILE);
  await greeted(B, "Ben");
  await shot(B, "2-phone-name.png");
  await button(B, "Skip setup").click();
  await check("Skip setup on the first screen lands on Chats", B.waitForURL("**/chats", { timeout: T }));
  const benDoc = await waitDoc(BEN.handle, (d) => d.onboarding === "done" && d.settings.theme === "light", "Ben marked done");
  const s = benDoc.settings;
  log(s.theme === "light" && s.lastSeen === "everyone" && s.photoVisibility === "everyone" && s.aboutVisibility === "everyone" && s.readReceipts && s.textScale === 1, "skipping everything leaves every setting at its default");
  await B.reload();
  log(await staysOn(B, "/chats"), "after a reload Ben stays on Chats, with no setup");

  // 3. Ada's photo, on the name screen: it's saved at once, through the cropper.
  await button(A, "Change profile photo").click();
  const chooser = A.waitForEvent("filechooser", { timeout: T });
  await A.getByRole("menuitem", { name: /^Upload (new )?photo$/ }).click();
  await (await chooser).setFiles({ name: "me.png", mimeType: "image/png", buffer: await makePhoto(A) });
  const cropper = A.getByRole("dialog", { name: "Profile photo: move and scale" });
  await cropper.waitFor({ timeout: T });
  await cropper.getByLabel("Zoom", { exact: true }).fill("1.4");
  await A.waitForTimeout(300);
  await cropper.getByRole("button", { name: "Save photo", exact: true }).click();
  await cropper.waitFor({ state: "detached", timeout: T });
  await check(
    "a photo uploaded on the name screen shows at once",
    A.waitForFunction(() => {
      const img = document.querySelector('button[aria-label="View profile photo"] img');
      return !!img && img.complete && img.naturalWidth === 512;
    }, null, { timeout: T }),
  );
  const photoDoc = (await waitDoc(ADA.handle, (d) => !!photoOf(d), "Ada's photo"));
  const photoSrc = photoOf(photoDoc);
  await A.waitForTimeout(300);
  await shot(A, "3-desktop-name-photo.png");
  await button(A, "Next").click();
  await atStep(A, 2, PEOPLE_Q);
  await button(A, "Skip").click();
  await atStep(A, 3, CHATS_Q);
  await shot(A, "4-desktop-chats.png");
  await button(A, "Skip").click();
  await atStep(A, 4, ALERTS_Q);
  const adaMid = await docOf(ADA.handle);
  log(adaMid.me.about === "" && adaMid.settings.lastSeen === "everyone" && meetUntouched(await userOf(ADA.handle)), "the setup asks nothing about the about line, privacy or Meet people, so they keep their defaults");

  // 4. Alerts: the browser hasn't been asked yet. Ada allows notifications when it asks, and alerts are on.
  await ctxA.grantPermissions(["notifications"]);
  await button(A, "Get alerts").click();
  await check("Get alerts asks the browser and reports that alerts are on", A.getByText("Alerts are on for messages and calls", { exact: true }).waitFor({ timeout: T }));
  const alertsDoc = await waitDoc(ADA.handle, (d) => d.settings.notifications.messages && d.settings.notifications.calls, "alerts on");
  log(alertsDoc.settings.notifications.groups === true, "message, group and call alerts are switched on");
  await A.waitForTimeout(300);
  await shot(A, "5-desktop-alerts.png");

  // 5. The last screen's button opens Chats. A reload keeps it, and the setup never returns.
  await button(A, "Finish").click();
  await check("the last screen ends on an all-set beat with the name", A.getByRole("heading", { level: 1, name: /You’re all set, / }).waitFor({ timeout: T }));
  await A.waitForTimeout(400); // Back leaves with a short fade
  log((await button(A, "Back").count()) === 0 && (await button(A, "Skip").count()) === 0, "the all-set beat has no Back or Skip, and goes on to Chats by itself");
  await A.waitForTimeout(1000); // the beat's own entrance has finished by now (it leaves itself after about 1.8s)
  await shot(A, "10-desktop-all-set.png");
  await check("the all-set beat goes on to Chats", A.waitForURL("**/chats", { timeout: T }));
  const adaDone = await waitDoc(ADA.handle, (d) => d.onboarding === "done", "Ada done");
  log(adaDone.settings.theme === "light" && adaDone.settings.textScale === 1, "finishing leaves the theme and text size as they were");
  await A.reload();
  log(await staysOn(A, "/chats"), "after a reload: Chats, and no setup");

  // 6. A second device signs in straight to Chats.
  const ctxA2 = await browser.newContext(desk);
  const A2 = await ctxA2.newPage();
  watch("A2", A2);
  await signIn(A2, ADA);
  await A2.waitForURL("**/chats", { timeout: T });
  log(await staysOn(A2, "/chats"), "a second sign-in on another device goes straight to Chats");
  await ctxA2.close();

  // 7. Cy leaves partway. The next visit opens the setup again, with what was saved kept.
  await createAccount(C, CY);
  await C.waitForURL("**/setup", { timeout: T });
  await atStep(C, 1, PROFILE);
  await greeted(C, "Cy");
  // An empty name isn't saved. The field shakes and says why, and Next stays pressable.
  await C.getByLabel("Name", { exact: true }).fill("");
  await button(C, "Next").click();
  const blocked = (await C.getByRole("alert").filter({ hasText: "Add your name" }).count()) === 1 && !(await button(C, "Next").isDisabled());
  log(blocked, "an empty name isn't saved: Next says why, and stays pressable");
  await C.getByLabel("Name", { exact: true }).fill("Cy Partway");
  await shot(C, "6-phone-name.png");
  await button(C, "Next").click();
  await atStep(C, 2, PEOPLE_Q);
  await button(C, "Skip").click();
  await atStep(C, 3, CHATS_Q);
  await waitDoc(CY.handle, (d) => d.me.name === "Cy Partway", "Cy's name");
  await shot(C, "7-phone-chats.png");
  await C.close();
  C = await ctxC.newPage();
  watch("C", C);
  await C.goto(`${BASE}/chats`);
  await check("leaving partway brings the setup back on the next visit", C.waitForURL("**/setup", { timeout: T }));
  await atStep(C, 1, PROFILE);
  await greeted(C, "Cy");
  log((await C.getByLabel("Name", { exact: true }).inputValue()) === "Cy Partway", "the setup starts again with the name saved before leaving");

  // 8. Skip on the import screen keeps nothing from it, and goes on to alerts.
  await button(C, "Next").click();
  await atStep(C, 2, PEOPLE_Q);
  await button(C, "Skip").click();
  await atStep(C, 3, CHATS_Q);
  await button(C, "Skip").click();
  await atStep(C, 4, ALERTS_Q);
  // Cy's browser hasn't allowed notifications. The screen says so plainly, and the setup carries on.
  await button(C, "Get alerts").click();
  await check(
    "with notifications refused, the alerts screen says so plainly",
    C.getByRole("status").getByText(/Your browser has blocked alerts|Alerts are still off|This browser can’t show alerts/).waitFor({ timeout: T }),
  );
  await shot(C, "8-phone-alerts-refused.png");
  // Refused alerts leave Finish as the only button here: the screen has said why, and nothing else is left to skip.
  await button(C, "Finish").click();
  await check("the all-set beat shows after refused alerts", C.getByRole("heading", { level: 1, name: /You’re all set, / }).waitFor({ timeout: T }));
  await C.waitForTimeout(1000);
  await shot(C, "10-phone-all-set.png");
  await check("Open chats after refused alerts lands on Chats", C.waitForURL("**/chats", { timeout: T }));
  const cyDoc = await waitDoc(CY.handle, (d) => d.onboarding === "done", "Cy done");
  log(cyDoc.me.name === "Cy Partway" && cyDoc.me.about === "" && cyDoc.settings.lastSeen === "everyone" && cyDoc.settings.theme === "light" && !(await isDark(C)), "skipped screens leave the profile, privacy and theme as they were");
  await C.waitForTimeout(500);
  await shot(C, "9-phone-chats.png");

  // 9. Ada replays the setup from Settings → Help. It starts from her values; only the name changes, and finishing
  // goes back to Help.
  const before = await docOf(ADA.handle);
  // Help no longer lists the setup; its address still replays it.
  await A.goto(`${BASE}/setup`);
  await A.waitForURL("**/setup", { timeout: T });
  await atStep(A, 1, NAME_Q);
  log((await button(A, "Close setup").count()) === 1, "the replay opens with a way to close it");
  await shot(A, "10-desktop-replay.png");
  const name = await A.getByLabel("Name", { exact: true }).inputValue();
  const hasPhoto = await A.locator('button[aria-label="View profile photo"] img').count();
  log(name === ADA.name && hasPhoto === 1, "the replay shows the current name and photo", name);
  await A.getByLabel("Name", { exact: true }).fill(NAME2);
  await button(A, "Next").click();
  await atStep(A, 2, PEOPLE_Q);
  await button(A, "Skip").click();
  await atStep(A, 3, CHATS_Q);
  await button(A, "Skip").click();
  await atStep(A, 4, ALERTS_Q);
  log((await A.getByText("Alerts are on for messages and calls", { exact: true }).count()) === 1, "the replay shows alerts already on");
  await shot(A, "11-desktop-replay-alerts.png");
  await button(A, "Finish").click();
  await check("finishing the replay goes back to Settings → Help", A.waitForURL("**/settings/help", { timeout: T }));
  const after = await waitDoc(ADA.handle, (d) => d.me.name === NAME2, "Ada's new name");
  log(JSON.stringify(after.settings) === JSON.stringify(before.settings), "finishing the replay leaves every setting as it was");
  log(after.me.about === before.me.about && photoOf(after) === photoSrc, "and the about line and photo too");

  // 10. An account from before the setup existed signs in straight to Chats.
  const ctxD = await browser.newContext(desk);
  const D = await ctxD.newPage();
  watch("D", D);
  await createAccount(D, DEE);
  await D.waitForURL("**/setup", { timeout: T });
  await ctxD.close();
  // SQLite's json_remove(json, '$.onboarding') on the text column, as jsonb minus the key, written back as text.
  await withDb(async (db) => {
    await db.run("UPDATE docs SET json = (json::jsonb - 'onboarding')::text WHERE user_id = (SELECT id FROM users WHERE handle = ?)", DEE.handle);
  });
  log(!("onboarding" in (await docOf(DEE.handle))), "Dee's saved copy now looks like one made before the setup existed");
  const ctxD2 = await browser.newContext(desk);
  const D2 = await ctxD2.newPage();
  watch("D2", D2);
  await signIn(D2, DEE);
  await D2.waitForURL("**/chats", { timeout: T });
  log((await staysOn(D2, "/chats")) && (await button(D2, "Skip setup").count()) === 0, "an account made before the setup existed signs in to Chats, with no setup");
  await ctxD2.close();
} catch (err) {
  // The first line alone says only "Timeout exceeded"; the lines after it say what the click was waiting for.
  const why = err.message.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 8).join(" | ");
  log(false, "stopped", why.slice(0, 900));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
} finally {
  if (errors.length) {
    console.log("page errors:", errors.slice(0, 4).join(" | "));
    log(false, "no page errors", `${errors.length}`);
  }
  if (failed) process.exitCode = 1;
  await browser.close();
}
