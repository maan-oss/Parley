// First-run setup, one question a screen. Ada (desktop) walks every screen: a name and photo, an about line, a
// language, a place she skips, a privacy choice and alerts, then reaches the finish screen and opens Chats. A reload
// and a second device never show the setup again. Ben (phone) skips it all. Cy (phone) leaves partway and gets it
// back on the next visit, then skips each screen, which saves nothing. Ada replays it from Settings → Help, and only
// what she changes is saved. Dee's account is made to look like one from before the setup existed, and signing in
// goes straight to Chats.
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
const ABOUT = "Tuning the difference engine";
const ABOUT2 = "Back from the workshop";
const TOTAL = 8; // name, about, chats (optional import), languages, interests, nearby, privacy, alerts (then the finish screen)
const NAME_Q = "What should people call you?";
const ABOUT_Q = "Say a little about you";
const CHATS_Q = "Bring in your chats?";
const SPEAK_Q = "What languages do you speak?";
const INTERESTS_Q = "What are you into?";
const NEARBY_Q = "Where are you?";
const PRIVACY_Q = "Who sees what?";
const ALERTS_Q = "Get alerts?";
const DONE_Q = "You’re all set";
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
const userOf = (handle) =>
  withDb(async (db) => db.one("SELECT languages, interests, area_label FROM users WHERE handle = ?", handle));
// Saves reach the database a moment after the screen changes, so wait for them there.
async function waitDoc(handle, test, label) {
  for (let i = 0; i < 40; i++) {
    const doc = await docOf(handle);
    if (doc && test(doc)) return doc;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`database never showed: ${label}`);
}
async function waitUser(handle, test, label) {
  for (let i = 0; i < 40; i++) {
    const row = await userOf(handle);
    if (row && test(row)) return row;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`database never showed: ${label}`);
}

// ----- Pages -----

async function createAccount(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("code").first().waitFor({ timeout: T });
  // Going on from the recovery code is a hold for a mouse; the keyboard confirms it at once.
  const saved = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await saved.focus();
  await page.keyboard.press("Enter");
}

async function signIn(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
}

const heading = (page) => page.locator("h1").first();
const progress = (page) => page.locator('section[aria-label^="Set up Parley"] ol[aria-label^="Step"]');
// A new account's theme is light. The app is white only, so it stays light (the setup never changes it).
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function atStep(page, n, title) {
  await progress(page).and(page.locator(`[aria-label="Step ${n} of ${TOTAL}"]`)).waitFor({ timeout: T });
  await heading(page).filter({ hasText: title }).waitFor({ timeout: T });
  await page.waitForTimeout(450);
}

// The languages screen's quick picks: a language leaves them once picked, and its Remove button shows it was kept.
async function pickLanguage(page, name) {
  const remove = page.getByRole("button", { name: `Remove ${name}`, exact: true });
  for (let i = 0; i < 4 && !(await remove.count()); i++) {
    await page.getByRole("button", { name, exact: true }).click();
    await remove.waitFor({ timeout: 3000 }).catch(() => {});
  }
  await remove.waitFor({ timeout: T });
}

// Stays on a page for a moment, to be sure nothing sends it elsewhere.
async function staysOn(page, pathname) {
  await page.waitForTimeout(1500);
  return new URL(page.url()).pathname === pathname;
}

const isDark = (page) => page.evaluate(() => document.documentElement.classList.contains("dark"));
const tabSelected = async (page, list, tab) => (await page.getByRole("tablist", { name: list }).getByRole("tab", { name: tab, exact: true }).getAttribute("aria-selected")) === "true";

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
  await atStep(A, 1, NAME_Q);
  log(true, "after the recovery code, a new account opens on the setup's first screen, which asks for a name");
  await shot(A, "1-desktop-name.png");

  // 2. Ben skips everything on his phone and lands on Chats, with nothing changed.
  await createAccount(B, BEN);
  await B.waitForURL("**/setup", { timeout: T });
  await atStep(B, 1, NAME_Q);
  await shot(B, "2-phone-name.png");
  await button(B, "Skip setup").click();
  await check("Skip setup on the first screen lands on Chats", B.waitForURL("**/chats", { timeout: T }));
  const benDoc = await waitDoc(BEN.handle, (d) => d.onboarding === "done" && d.settings.theme === "light", "Ben marked done");
  const s = benDoc.settings;
  log(s.theme === "light" && s.lastSeen === "everyone" && s.photoVisibility === "everyone" && s.aboutVisibility === "everyone" && s.readReceipts && s.textScale === 1, "skipping everything leaves every setting at its default");
  await B.reload();
  log(await staysOn(B, "/chats"), "after a reload Ben stays on Chats, with no setup");

  // 3. Ada's photo, on the name screen: it's saved at once, through the cropper. Then her about line.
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
  const photoSrc = (await waitDoc(ADA.handle, (d) => !!d.me.photo, "Ada's photo")).me.photo;
  await button(A, "Next").click();
  await atStep(A, 2, ABOUT_Q);
  await A.getByLabel("About", { exact: true }).fill(ABOUT);
  await A.waitForTimeout(300);
  await shot(A, "3-desktop-about.png");
  await button(A, "Next").click();
  await atStep(A, 3, CHATS_Q);
  await button(A, "Skip").click();
  await atStep(A, 4, SPEAK_Q);
  await check("Next saves the about line", waitDoc(ADA.handle, (d) => d.me.about === ABOUT, "Ada's about"));

  // Languages: English from the quick picks, kept on Next.
  await pickLanguage(A, "English");
  await shot(A, "3b-desktop-languages.png");
  await button(A, "Next").click();
  await atStep(A, 5, INTERESTS_Q);
  await check("Next saves the language Ada picked", waitUser(ADA.handle, (u) => u.languages.includes('"en"'), "Ada's language"));

  // Interests: skipped, so none are saved. Nearby: skipped, so no area is saved.
  await button(A, "Skip").click();
  await atStep(A, 6, NEARBY_Q);
  await button(A, "Skip").click();
  await atStep(A, 7, PRIVACY_Q);
  const skipped = await userOf(ADA.handle);
  log(!skipped.area_label && (!skipped.interests || skipped.interests === "[]"), "Skip on interests and nearby saves neither");

  // 4. Privacy: last seen for My contacts. The preview shows who sees "online".
  await A.getByRole("tablist", { name: "Who can see when you were last online" }).getByRole("tab", { name: "My contacts", exact: true }).click();
  const contacts = await A.locator('[data-seen-as="Your contacts see"]').innerText();
  const others = await A.locator('[data-seen-as="Everyone else sees"]').innerText();
  log(contacts.includes("online") && !others.includes("online") && others.includes(ABOUT), "the privacy preview shows contacts see online and strangers don't", `${contacts.replace(/\s+/g, " ")} | ${others.replace(/\s+/g, " ")}`);
  await A.waitForTimeout(300);
  await shot(A, "4-desktop-privacy.png");
  await button(A, "Next").click();
  await atStep(A, 8, ALERTS_Q);
  await check("Next saves the privacy choice, and only that", waitDoc(ADA.handle, (d) => d.settings.lastSeen === "contacts" && d.settings.photoVisibility === "everyone" && d.settings.readReceipts === true, "lastSeen contacts"));

  // 5. Alerts: the browser hasn't been asked yet. Ada allows notifications when it asks, and alerts are on.
  await ctxA.grantPermissions(["notifications"]);
  await button(A, "Get alerts").click();
  await check("Get alerts asks the browser and reports that alerts are on", A.getByText("Alerts are on for messages and calls", { exact: true }).waitFor({ timeout: T }));
  const alertsDoc = await waitDoc(ADA.handle, (d) => d.settings.notifications.messages && d.settings.notifications.calls, "alerts on");
  log(alertsDoc.settings.notifications.groups === true, "message, group and call alerts are switched on");
  await A.waitForTimeout(300);
  await shot(A, "5-desktop-alerts.png");

  // 6. Finish shows the finish screen; its button opens Chats. A reload keeps it, and the setup never returns.
  await button(A, "Finish").click();
  await check("Finish shows the finish screen", A.getByRole("heading", { name: DONE_Q, exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(900);
  await shot(A, "6-desktop-finish.png");
  await button(A, "Open chats").click();
  await check("Open chats lands on Chats", A.waitForURL("**/chats", { timeout: T }));
  const adaDone = await waitDoc(ADA.handle, (d) => d.onboarding === "done" && d.settings.lastSeen === "contacts", "Ada done");
  log(adaDone.settings.theme === "light" && adaDone.settings.textScale === 1, "finishing leaves the theme and text size as they were");
  await A.reload();
  log(await staysOn(A, "/chats"), "after a reload: Chats, and no setup");

  // 7. A second device signs in straight to Chats.
  const ctxA2 = await browser.newContext(desk);
  const A2 = await ctxA2.newPage();
  watch("A2", A2);
  await signIn(A2, ADA);
  await A2.waitForURL("**/chats", { timeout: T });
  log(await staysOn(A2, "/chats"), "a second sign-in on another device goes straight to Chats");
  await ctxA2.close();

  // 8. Cy leaves partway. The next visit opens the setup again, with what was saved kept.
  await createAccount(C, CY);
  await C.waitForURL("**/setup", { timeout: T });
  await atStep(C, 1, NAME_Q);
  // An empty name isn't saved. The field shakes and says why, and Next stays pressable.
  await C.getByLabel("Name", { exact: true }).fill("");
  await button(C, "Next").click();
  const blocked = (await C.getByRole("alert").filter({ hasText: "Add your name" }).count()) === 1 && !(await button(C, "Next").isDisabled());
  log(blocked, "an empty name isn't saved: Next says why, and stays pressable");
  await C.getByLabel("Name", { exact: true }).fill("Cy Partway");
  await shot(C, "7-phone-name.png");
  await button(C, "Next").click();
  await atStep(C, 2, ABOUT_Q);
  await button(C, "Next").click();
  await atStep(C, 3, CHATS_Q);
  await button(C, "Skip").click();
  await atStep(C, 4, SPEAK_Q);
  await button(C, "Next").click();
  await atStep(C, 5, INTERESTS_Q);
  await button(C, "Next").click();
  await atStep(C, 6, NEARBY_Q);
  await button(C, "Next").click();
  await atStep(C, 7, PRIVACY_Q);
  await waitDoc(CY.handle, (d) => d.me.name === "Cy Partway", "Cy's name");
  await shot(C, "8-phone-privacy.png");
  await C.close();
  C = await ctxC.newPage();
  watch("C", C);
  await C.goto(`${BASE}/chats`);
  await check("leaving partway brings the setup back on the next visit", C.waitForURL("**/setup", { timeout: T }));
  await atStep(C, 1, NAME_Q);
  log((await C.getByLabel("Name", { exact: true }).inputValue()) === "Cy Partway", "the setup starts again with the name saved before leaving");

  // 9. Skip on each screen saves nothing: a privacy choice picked, then skipped. Skip on the last screen finishes.
  await button(C, "Next").click();
  await atStep(C, 2, ABOUT_Q);
  await button(C, "Skip").click();
  await atStep(C, 3, CHATS_Q);
  await button(C, "Skip").click();
  await atStep(C, 4, SPEAK_Q);
  await button(C, "Skip").click();
  await atStep(C, 5, INTERESTS_Q);
  await button(C, "Skip").click();
  await atStep(C, 6, NEARBY_Q);
  await button(C, "Skip").click();
  await atStep(C, 7, PRIVACY_Q);
  await C.getByRole("tablist", { name: "Who can see when you were last online" }).getByRole("tab", { name: "Nobody", exact: true }).click();
  await button(C, "Skip").click();
  await atStep(C, 8, ALERTS_Q);
  // Cy's browser hasn't allowed notifications. The screen says so plainly, and the setup carries on.
  await button(C, "Get alerts").click();
  await check(
    "with notifications refused, the alerts screen says so plainly",
    C.getByRole("status").getByText(/Your browser has blocked alerts|Alerts are still off|This browser can’t show alerts/).waitFor({ timeout: T }),
  );
  await shot(C, "9-phone-alerts-refused.png");
  // Refused alerts leave Finish as the only button here: the screen has said why, and nothing else is left to skip.
  await button(C, "Finish").click();
  await check("Finish after refused alerts shows the finish screen", C.getByRole("heading", { name: DONE_Q, exact: true }).waitFor({ timeout: T }));
  await button(C, "Open chats").click();
  await check("Open chats after skipping lands on Chats", C.waitForURL("**/chats", { timeout: T }));
  const cyDoc = await waitDoc(CY.handle, (d) => d.onboarding === "done", "Cy done");
  log(cyDoc.me.about === "" && cyDoc.settings.lastSeen === "everyone" && cyDoc.settings.theme === "light" && !(await isDark(C)), "skipped screens leave the about line, privacy and theme as they were");
  await C.waitForTimeout(500);
  await shot(C, "10-phone-chats.png");

  // 10. Ada replays the setup from Settings → Help. It starts from her values; only the about line changes.
  const before = await docOf(ADA.handle);
  await A.goto(`${BASE}/settings/help`);
  await A.getByText("Set up Parley again", { exact: true }).click();
  await A.waitForURL("**/setup", { timeout: T });
  await atStep(A, 1, NAME_Q);
  log((await button(A, "Close setup").count()) === 1, "the replay opens from Settings → Help with a way to close it");
  await shot(A, "11-desktop-replay.png");
  const name = await A.getByLabel("Name", { exact: true }).inputValue();
  const hasPhoto = await A.locator('button[aria-label="View profile photo"] img').count();
  log(name === ADA.name && hasPhoto === 1, "the replay shows the current name and photo", name);
  await button(A, "Next").click();
  await atStep(A, 2, ABOUT_Q);
  log((await A.getByLabel("About", { exact: true }).inputValue()) === ABOUT, "the replay shows the saved about line");
  await A.getByLabel("About", { exact: true }).fill(ABOUT2);
  await button(A, "Next").click();
  await atStep(A, 3, CHATS_Q);
  await button(A, "Skip").click();
  await atStep(A, 4, SPEAK_Q);
  log((await A.getByRole("button", { name: "Remove English", exact: true }).count()) === 1, "the replay shows the language already picked");
  await button(A, "Skip").click();
  await atStep(A, 5, INTERESTS_Q);
  await button(A, "Skip").click();
  await atStep(A, 6, NEARBY_Q);
  await button(A, "Skip").click();
  await atStep(A, 7, PRIVACY_Q);
  log(await tabSelected(A, "Who can see when you were last online", "My contacts"), "the replay shows the saved privacy choice");
  await button(A, "Next").click();
  await atStep(A, 8, ALERTS_Q);
  log((await A.getByText("Alerts are on for messages and calls", { exact: true }).count()) === 1, "the replay shows alerts already on");
  await shot(A, "12-desktop-replay-alerts.png");
  await button(A, "Finish").click();
  await A.getByRole("heading", { name: DONE_Q, exact: true }).waitFor({ timeout: T });
  await button(A, "Open chats").click();
  await A.waitForURL("**/chats", { timeout: T });
  const after = await waitDoc(ADA.handle, (d) => d.me.about === ABOUT2, "Ada's new about");
  log(JSON.stringify(after.settings) === JSON.stringify(before.settings), "finishing the replay leaves every setting as it was");
  log(after.me.name === before.me.name && after.me.photo === photoSrc, "and the name and photo too");

  // 11. An account from before the setup existed signs in straight to Chats.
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
