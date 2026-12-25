// Status updates across three people. Ada shares a text update and a short video; Ben (on a phone) sees
// both and plays the video; Except… and Only share with… hide Ada's updates from Cy, checked in the page
// the server sends Cy and on the media route as well as on screen; Ben replies (Ada gets the reply quoting
// the update) and reacts (Ada sees it with her viewers); Ben mutes and unmutes Ada; Ada deletes an update
// and it leaves Ben's list live; and a day-old update is gone. The last check edits the test server's
// database, so it runs only when DATABASE_URL points at it. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { DB_URL, withDb } from "./support/db.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "status");
fs.mkdirSync(OUT, { recursive: true });
const CLIP = process.env.CLIP ?? path.join(OUT, "clip.webm");
// A 20-second test clip, made fresh with ffmpeg unless CLIP points at a WebM file of the caller's own. It is never reused from
// an earlier run: a shorter clip left in the folder ends before the viewer's steps do, and the viewer then moves on.
if (!process.env.CLIP) {
  try {
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc=duration=20:size=640x360:rate=30", "-c:v", "libvpx", "-b:v", "400k", "-deadline", "realtime", "-cpu-used", "8", CLIP]);
  } catch {
    console.log("SKIP status: needs ffmpeg with libvpx on the PATH, or set CLIP to a WebM file");
    process.exit(0);
  }
}
// A still photo for a photo update, made with the same ffmpeg.
const PHOTO = path.join(OUT, "photo.png");
if (!fs.existsSync(PHOTO)) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "gradients=s=900x1200:c0=0x2f6f8f:c1=0xe1a36b:seed=7", "-frames:v", "1", PHOTO]);
}

const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Moreau", handle: `adast${R}`, pw: "status-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `benst${R}`, pw: "status-Pass-2" };
const CY = { name: "Cy Tanaka", handle: `cyst${R}`, pw: "status-Pass-3" };
const TEXT = "Morning from the lab";
const CAPTION = "Lab tour";
const REPLY = "Love the light in there";
const T = 25000;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});
let passed = 0;
let failed = 0;
const log = (ok, label, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
  if (ok) passed += 1;
  else {
    failed += 1;
    process.exitCode = 1;
  }
};
// Waits for something; logs PASS or FAIL rather than stopping the run.
const check = (promise, label) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

// Ada's card in someone's Updates list. Its name says what the newest update is and how many there are.
const adaTile = (page) => page.getByRole("button", { name: new RegExp(`^${ADA.name}: `) });
const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });
const fetchStatus = (page, src) => page.evaluate(async (u) => (await fetch(u, { cache: "no-store" })).status, src);
// The page the server sends this person: the whole state they're given is in it.
const pageHtml = async (page) => (await page.request.get(`${BASE}/updates`)).text();

async function setAudience(page, option, person) {
  await page.goto(`${BASE}/settings/privacy#status`);
  await page.getByRole("dialog").first().getByRole("radio", { name: option, exact: true }).click();
  if (!person) return;
  const sheet = page.getByRole("dialog", { name: option === "My contacts except…" ? "Hide updates from…" : "Share updates with…" });
  await sheet.waitFor({ timeout: T });
  await sheet.locator("button[aria-pressed]").filter({ hasText: person.name }).click();
  await sheet.locator("button[aria-pressed=true]").filter({ hasText: person.name }).waitFor({ timeout: T });
  return sheet;
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  // A chat each has said yes to makes them contacts for each other's updates (a request left waiting doesn't).
  const adaBen = await openChatWith(A, BEN);
  const adaCy = await openChatWith(A, CY);
  for (const [page, url] of [[B, adaBen], [C, adaCy]]) {
    await page.goto(url);
    await page.getByRole("button", { name: "Accept", exact: true }).click();
    await page.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  }

  // 1. Ada shares a text update and a video update.
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: "Add to my updates" }).click();
  await A.getByRole("textbox", { name: "Update text", exact: true }).fill(TEXT);
  // The colour button opens the colour panel; Ada turns the colour round to a red of her own.
  await A.getByRole("button", { name: "Backgrounds", exact: true }).click();
  await A.getByRole("slider", { name: "Colour", exact: true }).focus();
  await A.keyboard.press("Home");
  await A.getByRole("button", { name: "Done", exact: true }).click();
  await A.waitForTimeout(400);
  const adaColour = await A.locator("[data-colour-toggle] span > span").first().evaluate((el) => getComputedStyle(el).backgroundColor);
  await A.getByRole("button", { name: "Share update" }).click();
  await A.getByText("1 update ·", { exact: false }).waitFor({ timeout: T });
  await A.getByRole("button", { name: "Add to my updates" }).click();
  await A.locator('input[type=file][accept^="image/*,"]').setInputFiles(CLIP);
  await A.getByLabel("Caption", { exact: true }).fill(CAPTION);
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "1-ada-video-composer.png") });
  await A.getByRole("button", { name: "Share video" }).click();
  await check(A.getByText("2 updates ·", { exact: false }).waitFor({ timeout: T }), "Ada shares a text update and a video update");

  // 2. Ben and Cy both see them, as one card for Ada with two updates.
  await B.goto(`${BASE}/updates`);
  await check(B.getByRole("button", { name: `${ADA.name}: video update, 2 updates`, exact: true }).waitFor({ timeout: T }), "Ben sees both of Ada's updates in his Updates list");
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "2-ben-list-phone.png") });
  await C.goto(`${BASE}/updates`);
  await check(adaTile(C).waitFor({ timeout: T }), "Cy, also Ada's contact, sees them too before any privacy change");
  await C.waitForTimeout(600);
  await C.screenshot({ path: path.join(OUT, "2b-cy-list-desktop.png") });

  // 3. Ben opens Ada's card: the text first, then the video, which plays with a tap and mutes.
  await adaTile(B).click();
  await check(viewer(B).getByText(TEXT, { exact: true }).waitFor({ timeout: T }), "the viewer opens on Ada's first unseen update, the text");
  // Ada made her own colour: the update is drawn on it, a flat bold colour with the gentlest wash.
  await check(
    B.waitForFunction((rgb) => [...document.querySelectorAll("[role=dialog] *")].some((el) => getComputedStyle(el).backgroundImage.includes(rgb)), adaColour, { timeout: T }),
    "the text update shows on the colour Ada made",
  );
  await B.getByRole("button", { name: "Next update" }).click();
  await B.getByRole("button", { name: "Play video" }).waitFor({ timeout: T });
  await B.waitForTimeout(400);
  await B.screenshot({ path: path.join(OUT, "3-ben-video-poster.png") });
  await B.getByRole("button", { name: "Play video" }).click();
  await B.waitForTimeout(1800);
  const playing = await B.evaluate(() => {
    const v = document.querySelector("[role=dialog] video");
    return v ? { t: Number(v.currentTime.toFixed(2)), paused: v.paused, w: v.videoWidth, src: v.getAttribute("src"), poster: v.getAttribute("poster") } : null;
  });
  log(!!playing && playing.t > 0.3 && !playing.paused && playing.w > 0, "the video update plays in the viewer", JSON.stringify(playing && { t: playing.t, paused: playing.paused, w: playing.w }));
  await B.screenshot({ path: path.join(OUT, "4-ben-video-playing.png") });
  // Two seconds into a playing video the viewer puts its controls away (status-viewer.tsx); a tap on the picture brings
  // them back. Whether that has happened yet depends on how long the screenshot above took, so both are allowed for.
  const mute = B.getByRole("button", { name: "Mute", exact: true });
  if (!(await mute.click({ trial: true, timeout: 700 }).then(() => true, () => false))) await B.locator("[data-story-reveal]").click();
  await mute.click();
  const mutedNow = await B.evaluate(() => document.querySelector("[role=dialog] video")?.muted ?? null);
  log(mutedNow === true, "the mute button mutes the video", `muted ${mutedNow}`);
  const videoSrc = playing?.src;
  const posterSrc = playing?.poster;
  // The viewer closes by itself when its last item ends (status-viewer.tsx), so the clip is long enough for these steps to
  // finish first. The close is checked anyway, in case the viewer has closed.
  const close = B.getByRole("button", { name: "Close updates" });
  if ((await close.count()) > 0) await close.click();
  await viewer(B).waitFor({ state: "detached", timeout: T });

  // 4. Ben reacts to the text update, then replies to it.
  await adaTile(B).click();
  await viewer(B).getByText(TEXT, { exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "React to update" }).click();
  await B.getByRole("group", { name: "Quick reactions" }).waitFor({ timeout: T });
  await B.waitForTimeout(350);
  await B.screenshot({ path: path.join(OUT, "5-ben-reactions.png") });
  // The quick-reaction row is scoped: the heart in the viewer's bottom bar has the same name.
  await B.getByRole("group", { name: "Quick reactions" }).getByRole("button", { name: "React with ❤️" }).click();
  await check(B.getByRole("button", { name: "React to update (you reacted ❤️)" }).waitFor({ timeout: T }), "Ben reacts ❤️ to Ada's text update");
  // The reply box opens from the reply pill (redesign: it is not shown by default).
  await B.getByRole("button", { name: `Reply to ${ADA.name.split(" ")[0]}`, exact: true }).click();
  await B.getByLabel("Reply to update", { exact: true }).fill(REPLY);
  await B.getByLabel("Reply to update", { exact: true }).press("Enter");
  await check(B.getByText(`Reply sent to ${ADA.name.split(" ")[0]}`, { exact: true }).waitFor({ timeout: T }), "Ben's reply is sent from the viewer");
  await B.getByRole("button", { name: "Close updates" }).click();
  await viewer(B).waitFor({ state: "detached", timeout: T });

  // 5. Ada gets the reply in her chat with Ben, quoting her update.
  await A.goto(adaBen);
  const replyRow = A.locator("div[id^='m-']").filter({ hasText: REPLY }).first();
  await check(replyRow.waitFor({ timeout: T }), "Ada receives Ben's reply in their chat");
  const quote = replyRow.locator("[data-status-quote]");
  await check(quote.getByText("You · Update", { exact: true }).waitFor({ timeout: T }).then(() => quote.getByText(TEXT, { exact: true }).first().waitFor({ timeout: T })), "the reply carries a quote of Ada's update");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "6-ada-reply-quote.png") });

  // 6. Ada's viewers list shows Ben, when he looked, and his reaction.
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: /^My updates/ }).click();
  await viewer(A).getByText(TEXT, { exact: true }).waitFor({ timeout: T });
  const views = A.getByRole("button", { name: "1 view, 1 reaction", exact: true });
  await check(views.waitFor({ timeout: T }), "Ada's update shows 1 view and 1 reaction");
  await views.click();
  const who = A.getByRole("dialog", { name: "Viewed by 1" });
  await who.waitFor({ timeout: T });
  await check(
    who.getByText(BEN.name, { exact: true }).waitFor({ timeout: T }).then(() => who.getByRole("img", { name: "Reacted ❤️" }).waitFor({ timeout: T })),
    "Ada's viewers list names Ben with his ❤️ reaction",
  );
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "7-ada-viewers.png") });
  await A.keyboard.press("Escape");
  await who.waitFor({ state: "detached", timeout: T });
  await A.keyboard.press("Escape");
  await viewer(A).waitFor({ state: "detached", timeout: T });

  // 7. Except… Cy: Cy loses Ada's updates at once, and the server sends Cy nothing of them.
  await C.goto(`${BASE}/updates`);
  await adaTile(C).waitFor({ timeout: T });
  const sheet = await setAudience(A, "My contacts except…", CY);
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "8-ada-except-sheet.png") });
  await sheet.getByRole("button", { name: "Done", exact: true }).click();
  await check(A.getByRole("radio", { name: "My contacts except…", exact: true, checked: true }).waitFor({ timeout: T }), "Ada chooses My contacts except… Cy");
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "9-ada-privacy.png") });
  await check(adaTile(C).waitFor({ state: "detached", timeout: T }), "Cy's open Updates list loses Ada's card live");
  await C.reload();
  await C.getByRole("button", { name: /^My updates/ }).first().waitFor({ timeout: T });
  log((await adaTile(C).count()) === 0, "after a reload Cy still has no card for Ada");
  let html = await pageHtml(C);
  const leaks = [TEXT, CAPTION, videoSrc, posterSrc].filter((x) => x && html.includes(x));
  log(leaks.length === 0 && !!videoSrc, "the page the server sends Cy holds none of Ada's updates", leaks.length ? `found ${leaks.join(", ")}` : "");
  const files = videoSrc && posterSrc ? [await fetchStatus(C, videoSrc), await fetchStatus(C, posterSrc)] : [];
  log(files.length === 2 && files.every((s) => s === 404), "the media route refuses Cy the video and its still frame", files.join(", "));
  await B.goto(`${BASE}/updates`);
  await check(adaTile(B).waitFor({ timeout: T }), "Ben still sees Ada's updates");
  log((await fetchStatus(B, videoSrc)) === 200, "the media route still serves Ben the video");

  // 8. Only share with… Ben: Ben still sees them, Cy doesn't.
  const only = await setAudience(A, "Only share with…", BEN);
  await only.getByRole("button", { name: "Done", exact: true }).click();
  await check(A.getByRole("radio", { name: "Only share with…", exact: true, checked: true }).waitFor({ timeout: T }), "Ada chooses Only share with… Ben");
  await B.reload();
  await check(adaTile(B).waitFor({ timeout: T }), "Ben, on the list, still sees Ada's updates");
  await C.reload();
  await C.getByRole("button", { name: /^My updates/ }).first().waitFor({ timeout: T });
  html = await pageHtml(C);
  log((await adaTile(C).count()) === 0 && !html.includes(TEXT), "Cy, not on the list, gets none of them");

  // 9. Ben mutes Ada's updates: her card leaves the row for Muted updates, and Unmute brings it back. On a phone the cards
  // have no … button (as WhatsApp's): holding one, or a right-click, gives its menu.
  await adaTile(B).click({ button: "right" });
  await B.getByRole("menuitem", { name: "Mute updates" }).click();
  const mutedRow = B.getByRole("button", { name: "Muted updates" });
  await check(mutedRow.waitFor({ timeout: T }).then(() => adaTile(B).waitFor({ state: "detached", timeout: T })), "muting Ada takes her card out of Ben's list");
  await mutedRow.click();
  await adaTile(B).waitFor({ timeout: T });
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "10-ben-muted.png") });
  await B.reload();
  await B.getByRole("button", { name: "Muted updates" }).waitFor({ timeout: T });
  log((await adaTile(B).count()) === 0, "the mute holds after a reload");
  await B.getByRole("button", { name: "Muted updates" }).click();
  await adaTile(B).click({ button: "right" });
  await B.getByRole("menuitem", { name: "Unmute updates" }).click();
  await check(
    B.getByRole("button", { name: "Muted updates" }).waitFor({ state: "detached", timeout: T }).then(() => adaTile(B).waitFor({ timeout: T })),
    "Unmute brings Ada's card back",
  );
  // Seen, she comes back in the Viewed list, after the people with something new.
  await B.locator(`[data-flip="seen"] [data-status-thumb]`).first().waitFor({ timeout: T });

  // 10. Ada deletes the video update. It leaves Ben's open list at once, and its file is gone.
  await B.getByRole("button", { name: `${ADA.name}: video update, 2 updates`, exact: true }).waitFor({ timeout: T });
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: /^My updates/ }).click();
  await viewer(A).getByText(TEXT, { exact: true }).waitFor({ timeout: T });
  await A.keyboard.press("ArrowRight");
  await A.getByRole("button", { name: "Play video" }).waitFor({ timeout: T });
  // Delete is under the viewer's More options menu (redesign).
  await A.getByRole("button", { name: "More options", exact: true }).click();
  await A.getByRole("menuitem", { name: "Delete update", exact: true }).click();
  const confirm = A.getByRole("dialog", { name: "Delete this update?" }).or(A.getByRole("alertdialog", { name: "Delete this update?" }));
  await confirm.waitFor({ timeout: T });
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "11-ada-delete-confirm.png") });
  await confirm.getByRole("button", { name: "Delete" }).click();
  await check(viewer(A).getByText(TEXT, { exact: true }).waitFor({ timeout: T }), "after deleting, Ada's viewer moves to her remaining update");
  await check(B.getByRole("button", { name: `${ADA.name}: ${TEXT}`, exact: true }).waitFor({ timeout: T }), "Ben's list loses the deleted update live");
  log((await fetchStatus(B, videoSrc)) === 404, "the deleted video's file is gone from the server");
  await A.keyboard.press("Escape");
  await check(A.getByText("1 update ·", { exact: false }).waitFor({ timeout: T }), "Ada's own list counts one update");

  // 11. Back to My contacts: Cy, on the Updates screen, gets Ada's update again without reloading.
  await C.goto(`${BASE}/updates`);
  await C.getByRole("button", { name: /^My updates/ }).first().waitFor({ timeout: T });
  await A.goto(`${BASE}/settings/privacy#status`);
  await A.getByRole("dialog").first().getByRole("radio", { name: "My contacts", exact: true }).click();
  await check(adaTile(C).waitFor({ timeout: T }), "switching back to My contacts gives Cy the update live");

  // 12. Photo updates still work: Ada shares one with a caption, Ben opens it.
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: "Add to my updates" }).click();
  await A.locator('input[type=file][accept^="image/*,"]').setInputFiles(PHOTO);
  await A.getByLabel("Caption", { exact: true }).fill("Bench view");
  await A.getByRole("button", { name: "Share photo" }).click();
  await A.getByText("2 updates ·", { exact: false }).waitFor({ timeout: T });
  await check(B.getByRole("button", { name: `${ADA.name}: photo update, 2 updates`, exact: true }).waitFor({ timeout: T }), "Ben gets Ada's photo update live");
  await B.getByRole("button", { name: `${ADA.name}: photo update, 2 updates`, exact: true }).click();
  const photo = viewer(B).getByRole("img", { name: "Bench view" });
  await check(photo.waitFor({ timeout: T }), "the photo update opens with its caption");
  const photoSrc = await photo.getAttribute("src");
  await B.waitForTimeout(500);
  await B.screenshot({ path: path.join(OUT, "12-ben-photo.png") });
  await B.getByRole("button", { name: "Close updates" }).click();
  log((await fetchStatus(B, photoSrc)) === 200, "the media route serves Ben the photo while it lasts");

  // 12b. The colours for a text update, on Ben's phone: one colour button at the top of the tools opens a picker with the ready
  // colours (Teal first, Cream the one light colour) over a square for any shade, and the rainbow under it.
  await B.goto(`${BASE}/updates`);
  await B.getByRole("button", { name: "Add to my updates" }).first().click();
  // The panel is named by what it colours: the background first (a switch at its head turns it to the words).
  const colours = B.getByRole("dialog", { name: "Background" });
  await check(
    (async () => {
      await B.getByRole("button", { name: "Backgrounds", exact: true }).click();
      await colours.waitFor({ timeout: T });
      const sliders = await colours.getByRole("slider").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
      if (sliders.join() !== "Colour,Darkness") throw new Error(sliders.join());
      const hue = Number(await colours.getByRole("slider", { name: "Colour" }).getAttribute("aria-valuenow"));
      if (hue < 58 || hue > 64) throw new Error(`starts at ${hue}`);
    })(),
    "a text update's colour is made on two sliders, Colour and Darkness, starting from Midnight",
  );
  await check(
    (async () => {
      const box = await colours.boundingBox();
      const vw = await B.evaluate(() => innerWidth);
      if (!box || box.x < 0 || box.x + box.width > vw + 1) throw new Error(JSON.stringify({ box, vw }));
    })(),
    "on a 390-pixel phone the colour picker stays inside the screen",
  );
  await colours.getByRole("slider", { name: "Darkness" }).focus();
  await B.keyboard.press("Home");
  await B.getByRole("button", { name: "Done", exact: true }).click();
  await B.getByRole("textbox", { name: "Update text", exact: true }).fill("Chai at four?");
  await check(
    B.waitForFunction(() => getComputedStyle(document.querySelector('textarea[aria-label="Update text"]')).color === "rgb(29, 27, 24)", null, { timeout: 5000 }),
    "a colour made light takes dark words",
  );
  await B.waitForTimeout(500);
  await B.screenshot({ path: path.join(OUT, "12b-ben-cream-composer.png") });
  await B.getByRole("button", { name: "Close without sharing", exact: true }).click();
  await B.getByRole("textbox", { name: "Update text", exact: true }).waitFor({ state: "detached", timeout: T });

  // 12. A day later the update is gone everywhere.
  if (DB_URL) {
    await withDb(async (db) => {
      await db.run("UPDATE statuses SET created_at = created_at - 25 * 3600000 WHERE user_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle);
    });
    await B.goto(`${BASE}/updates`);
    await B.getByRole("button", { name: /^My updates/ }).first().waitFor({ timeout: T });
    // The list draws from this browser's copy first; the server's answer, which drops the old update, comes with the next sync.
    for (let i = 0; i < 30 && (await adaTile(B).count()) > 0; i++) await B.waitForTimeout(1000);
    log((await adaTile(B).count()) === 0, "updates more than a day old are gone from Ben's list");
    log((await fetchStatus(B, photoSrc)) === 404, "and the media route stops serving their files");
    // Cy has no reply quoting it, so nothing of it may be left in the page the server sends him.
    await C.goto(`${BASE}/updates`);
    await C.getByRole("button", { name: /^My updates/ }).first().waitFor({ timeout: T });
    for (let i = 0; i < 30 && (await adaTile(C).count()) > 0; i++) await C.waitForTimeout(1000);
    html = await pageHtml(C);
    log((await adaTile(C).count()) === 0 && !html.includes(TEXT), "and from Cy's list and what the server sends him");
    await A.goto(`${BASE}/updates`);
    // With nothing left, My updates is its name alone (the + on the picture says how to add one).
    await check(A.getByRole("button", { name: "My updates: add an update", exact: true }).waitFor({ timeout: T }), "and from Ada's own My updates");
  } else {
    console.log("SKIP expiry check: set DATABASE_URL to the test server's database");
  }
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
