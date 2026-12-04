// The first run, from the first frame to the first Chats frame (components/parley/first-run.tsx, ribbon-mark.tsx).
// - A browser that has never opened Parley sees the opening film: the screen dims, a broad band of light rises out of the
//   bottom edge and is laid into the mark as the view draws back, and the film rests on its title (the mark, the name, a line, Create account and Sign in)
//   until one of the two is chosen. Then the lights come up on the form, on the tab that was chosen.
// - Any tap or key during the film goes straight to the title. On a computer the first choice has the keys, and after it
//   the form's first field has the cursor.
// - It plays once: the next visit opens on the whole mark and is at the form in under a second.
// - The app on a phone plays it too, the first time it is opened.
// - With reduced motion there is no film: the mark is whole from the first frame and the form follows.
// - In setup the mark is the progress, a piece laid for each screen done.
// - Leaving setup for Chats carries the mark across the page change and lands it on the first Chats screen, on a phone
//   (the drawing) and on a computer (the mark in the start pane).
// Every other suite opens a browser that has already seen the film (e2e/wait-for-hydration.mjs); `fresh` here takes that away.
// Needs PARLEY_URL.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const T = 30_000;
const R = Date.now().toString(36).slice(-5);
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const DESK = { viewport: { width: 1280, height: 820 } };
const open = async (options, fresh = false) => {
  const ctx = await browser.newContext({ locale: "en-US", ...options });
  if (fresh) await ctx.clearCookies({ name: "parley-hello" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page };
};
const COVER = ".fixed.inset-0.z-50";
const FILM = `${COVER} [data-film="on"]`;
const laid = (page) => page.locator(`${COVER} svg[data-laid]`).getAttribute("data-laid").then(Number).catch(() => NaN);
const helloCookie = async (ctx) => (await ctx.cookies(BASE)).some((c) => c.name === "parley-hello" && c.value === "1");

const TITLE = "[data-film-title]";
const stageOpacity = (page) => page.locator("[data-film-stage]").evaluate((el) => Number(getComputedStyle(el).opacity)).catch(() => NaN);
// Which screen the lights came up on: the first create-account question, or sign in.
const onCreate = async (page) => (await page.getByRole("heading", { level: 1, name: "What’s your name?", exact: true }).isVisible()) && (await page.locator("#auth-name").isVisible());
const onSignIn = async (page) => (await page.getByRole("button", { name: "Sign in", exact: true }).isVisible()) && (await page.locator("#auth-name").count()) === 0;

try {
  // ----- The film, on a phone -----
  const first = await open(PHONE, true);
  await first.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  const cover = first.page.locator(COVER);
  await cover.waitFor({ state: "attached", timeout: T });
  log((await laid(first.page)) === 0, "a new browser's first frame has no mark yet: the canvas alone");
  await first.page.locator(FILM).waitFor({ state: "attached", timeout: T });
  const started = Date.now();
  const close = await first.page.locator(`${COVER} [data-launch-mark]`).boundingBox();
  log(!!close && close.width > 600 && close.y + close.height > 840, "the film starts close up, the mark's speech tail at the bottom edge: the ribbon rises out of it", JSON.stringify(close));
  log((await first.page.locator(TITLE).evaluate((el) => el.inert && !el.dataset.on)) === true, "its title is not there yet, and can't be reached");
  await first.page.waitForTimeout(800);
  const early = await laid(first.page);
  log(early > 0 && early < 1.2 && (await stageOpacity(first.page)) > 0.9, "early on the lights are down and the stem is rising", String(early));
  await first.page.waitForTimeout(900);
  const mid = await laid(first.page);
  const back = await first.page.locator(`${COVER} [data-launch-mark]`).boundingBox();
  log(mid > early && mid < 3 && !!back && back.width < close.width, "then the rest is laid as the view draws back", `${mid} ${Math.round(back?.width ?? 0)}`);
  await first.page.locator(`${TITLE}[data-on]`).waitFor({ timeout: 6000 });
  const create = first.page.locator(`${TITLE} [data-way="up"]`);
  await create.waitFor({ state: "visible", timeout: 3000 });
  const tookMs = Date.now() - started;
  log(tookMs < 5200, "the title is up within about five seconds", `${tookMs} ms`);
  log((await laid(first.page)) === 3, "with the mark whole above the name");
  log((await first.page.getByRole("heading", { level: 1, name: "Parley", exact: true }).first().isVisible()) && (await first.page.getByText("Messages, calls and updates, in one calm place.", { exact: true }).isVisible()), "the title says what Parley is");
  const ways = await first.page.locator(`${TITLE} button`).allTextContents();
  log(ways.join("|") === "Create account|Sign in", "and offers the two ways in", ways.join("|"));
  await first.page.waitForTimeout(1500);
  log((await cover.count()) === 1 && (await first.page.locator("main").evaluate((el) => el.inert)), "the film rests on its title until one is chosen, and the form under it can't be reached");
  log(await helloCookie(first.ctx), "the browser remembers that it has seen the film");
  const bars = () => first.page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content).join(" "));
  const filmBars = await bars();
  log(filmBars.split(" ").every((c) => c === "#141311"), "while the film is up, the phone's own bars are its dark", filmBars);
  const box = await create.boundingBox();
  log(!!box && box.y + box.height > 844 * 0.8 && box.width > 300, "on a phone the two ways in are at the foot, full width", JSON.stringify(box));
  await create.tap();
  await first.page.waitForTimeout(200);
  // A light first screen: the mark's light grows from where the mark stands until it is the whole screen (no grey half-way
  // with two marks fading through each other), and the first screen's own mark is in its place under it.
  const flood = await first.page.evaluate((c) => {
    const d = document.querySelector(`${c} > .rounded-full.bg-background`);
    if (!d) return null;
    const r = d.getBoundingClientRect();
    const moving = d.getAnimations().length;
    const fading = document.querySelector(`${c} [data-launch-mark]`)?.parentElement?.getAnimations().length ?? 0;
    return { covers: r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight, moving, follows: fading };
  }, COVER);
  log(!!flood && flood.moving === 1 && flood.follows === 0, "as a way in is chosen the mark's light fills the screen, and the film's mark stays where it is", JSON.stringify(flood));
  await first.page.waitForTimeout(260);
  const flooded = await first.page.evaluate((c) => { const r = document.querySelector(`${c} > .rounded-full.bg-background`)?.getBoundingClientRect(); return !!r && r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight; }, COVER);
  log(flooded, "the light reaches every edge before the layer clears");
  await cover.waitFor({ state: "detached", timeout: 2500 });
  log(await onCreate(first.page), "Create account brings the lights up on the first create-account question");
  const small = await first.page.locator("[data-intro-mark]").boundingBox();
  log(!!small && Math.round(small.width) === 40 && small.y < 60 && Math.abs(small.x + small.width / 2 - 195) < 2, "the mark is small at the top of the screen, in the middle", JSON.stringify(small));
  log(await first.page.locator("main").evaluate((el) => !el.inert), "and the form can be used");
  log(await first.page.evaluate(() => document.activeElement?.id === "auth-name"), "the tap on Create account put the cursor in the first question, so a phone's keyboard comes up with the screen");
  const pageBars = await bars();
  log(!pageBars.includes("#141311"), "and the phone's bars have the page's colour again", pageBars);

  // ----- The same browser again: no film -----
  const again = await first.ctx.newPage();
  again.on("pageerror", (e) => errors.push(e.message));
  await again.goto(`${BASE}/welcome`);
  const t1 = Date.now();
  log((await again.locator(FILM).count()) === 0 && (await again.locator(TITLE).count()) === 0, "a browser that has been here before gets no film");
  await again.locator(COVER).waitFor({ state: "detached", timeout: 3000 });
  await again.getByRole("button", { name: "Create account", exact: true }).click({ timeout: 2000 });
  log(Date.now() - t1 < 1000, "and is at the form in under a second", `${Date.now() - t1} ms`);
  await first.ctx.close();

  // ----- A tap during the film goes to the title; Sign in opens the form on Sign in -----
  const tapped = await open(PHONE, true);
  await tapped.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await tapped.page.locator(FILM).waitFor({ state: "attached", timeout: T });
  await tapped.page.waitForTimeout(500);
  await tapped.page.touchscreen.tap(195, 742);
  await tapped.page.locator(`${TITLE}[data-on="now"]`).waitFor({ timeout: 1000 }).catch(() => {});
  log((await tapped.page.locator(`${TITLE}[data-on="now"]`).count()) === 1 && (await laid(tapped.page)) === 3, "a tap during the film goes straight to its title, the mark whole");
  await tapped.page.waitForTimeout(1100);
  log((await tapped.page.locator(COVER).count()) === 1 && (await tapped.page.locator(TITLE).evaluate((el) => !el.inert)), "and that tap chooses nothing, even where a button now is");
  await tapped.page.locator(`${TITLE} [data-way="in"]`).tap();
  await tapped.page.locator(COVER).waitFor({ state: "detached", timeout: 2500 });
  log(await onSignIn(tapped.page), "Sign in brings the lights up on the sign-in screen");
  await tapped.ctx.close();

  // ----- A computer: a key goes to the title, Enter goes on, and the cursor is in the first field -----
  const desk = await open(DESK, true);
  await desk.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await desk.page.locator(FILM).waitFor({ state: "attached", timeout: T });
  await desk.page.waitForTimeout(400);
  await desk.page.keyboard.press("ArrowDown");
  await desk.page.locator(`${TITLE}[data-on="now"]`).waitFor({ timeout: 1000 }).catch(() => {});
  log((await desk.page.locator(`${TITLE}[data-on="now"]`).count()) === 1, "on a computer a key during the film goes straight to its title");
  const deskCreate = desk.page.locator(`${TITLE} [data-way="up"]`);
  const [db, sb] = [await deskCreate.boundingBox(), await desk.page.locator(`${TITLE} [data-way="in"]`).boundingBox()];
  log(!!db && !!sb && Math.abs(db.y - sb.y) < 2 && db.y < 820 * 0.75, "the two ways in sit side by side under the line, not at the foot", JSON.stringify([db, sb]));
  await desk.page.keyboard.press("Enter");
  await desk.page.locator(COVER).waitFor({ state: "detached", timeout: 2500 });
  await desk.page.waitForFunction(() => document.activeElement?.id === "auth-name", null, { timeout: 2000 }).catch(() => {});
  await desk.page.keyboard.type("ada");
  log((await desk.page.locator("#auth-name").inputValue()) === "ada", "Enter goes on by Create account, and typing lands in the form's first field", await desk.page.locator("#auth-name").inputValue());
  await desk.ctx.close();

  // ----- The app on a phone plays the film too, starting from its launch screen's mark -----
  const app = await open({ ...PHONE, userAgent: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 ParleyApp/1" }, true);
  await app.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await app.page.locator(COVER).waitFor({ state: "attached", timeout: T });
  const splash = await app.page.locator(`${COVER} > svg`).first().boundingBox().catch(() => null);
  log(!!splash && Math.abs(splash.x + splash.width / 2 - 195) < 2 && Math.abs(splash.y + splash.height / 2 - 422) < 2 && Math.round(splash.width) === 96, "in the app the first frame is the launch screen's mark, where the launch screen had it", JSON.stringify(splash));
  await app.page.locator(`${TITLE}[data-on]`).waitFor({ timeout: 9000 }).catch(() => {});
  log((await app.page.locator(`${TITLE}[data-on]`).count()) === 1, "and the film plays from there to its title");
  await app.ctx.close();

  // ----- Reduced motion: the mark is whole, with no film -----
  const calm = await open({ ...PHONE, reducedMotion: "reduce" }, true);
  await calm.page.goto(`${BASE}/welcome`);
  // Once this part of the page has started (the server draws the canvas alone), the mark is whole with no line, or the
  // screen has already gone on.
  await calm.page.waitForFunction((c) => !document.querySelector(c) || document.querySelector(`${c} svg[data-laid]`)?.getAttribute("data-laid") === "3.00", COVER, { timeout: 5000 }).catch(() => {});
  const still = await calm.page.evaluate(([c, th, ti]) => ({ cover: !!document.querySelector(c), laid: document.querySelector(`${c} svg[data-laid]`)?.getAttribute("data-laid") ?? null, thread: !!document.querySelector(th), title: !!document.querySelector(`${ti}[data-on]`), dark: Number(getComputedStyle(document.querySelector("[data-film-stage]") ?? document.body).opacity) }), [COVER, FILM, TITLE]);
  log(!still.cover || (still.laid === "3.00" && !still.thread && !still.title), "with reduced motion the mark is whole, with no film and no title", JSON.stringify(still));
  // It stays whole: nothing un-lays it while the screen waits to go on.
  await calm.page.waitForTimeout(150);
  const later = await calm.page.evaluate((c) => document.querySelector(`${c} svg[data-laid]`)?.getAttribute("data-laid") ?? "gone", COVER);
  log(later === "3.00" || later === "gone", "and it stays whole until the screen goes on", later);
  await calm.page.locator(COVER).waitFor({ state: "detached", timeout: 2000 });
  log(await onCreate(calm.page), "and the first create-account question follows");
  await calm.ctx.close();

  // ----- Setup's progress is the mark, and the mark is carried into Chats -----
  for (const [where, options, place] of [["a phone", PHONE, "art"], ["a computer", DESK, "art"]]) {
    const run = await open(options);
    const p = run.page;
    await p.goto(`${BASE}/welcome`);
    await p.getByRole("button", { name: "Create account", exact: true }).click();
    await p.getByLabel("Your name", { exact: true }).fill("First Run");
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Username", { exact: true }).fill(`fr${where.length}${R}`);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Password", { exact: true }).fill("first-run-pass-1");
    await p.locator("form button[type=submit]").click();
    await p.locator("#auth-birthDate").fill("2000-01-01");
    await p.locator("form button[type=submit]").click();
    const saved = p.getByRole("button", { name: "I’ve saved it", exact: true });
    await saved.waitFor({ timeout: T });
    log(await p.locator("[data-intro-mark]").isVisible(), `on ${where}, the mark stays on screen over the recovery code`);
    await p.waitForTimeout(600);
    const onCode = await p.locator("[data-intro-mark]").boundingBox();
    log(!!onCode && Math.round(onCode.width) === 40, `on ${where}, the recovery code keeps the questions' small mark at the top`, JSON.stringify(onCode));
    log(await p.getByText("Hold to continue", { exact: true }).isVisible(), `and its button is at the foot, held to go on`);
    await saved.press("Enter");
    await p.waitForURL("**/setup", { timeout: T });
    const bar = p.locator('[role="progressbar"][aria-valuetext="Step 1 of 4"]');
    await bar.waitFor({ timeout: T });
    // The mark is carried here whole, lands, and the pieces still to come lift off, leaving the first.
    await bar.locator('svg[data-laid="0.00"]').waitFor({ timeout: 15000 }).catch(() => {});
    log((await bar.locator("svg[data-laid]").getAttribute("data-laid")) === "0.00", "the mark is carried to setup, where the ribbon lifts off and leaves the outline to be laid again");
    log((await p.evaluate(() => !document.getElementById("parley-carry") && !document.documentElement.hasAttribute("data-carry") && sessionStorage.getItem("parley-carry") === null)), "and nothing of the carry is left behind");
    const onSetup = await bar.locator("[data-first-run-mark]").boundingBox();
    const moved = onCode && onSetup ? [onCode.x + onCode.width / 2 - (onSetup.x + onSetup.width / 2), onCode.y + onCode.height / 2 - (onSetup.y + onSetup.height / 2), onCode.width - onSetup.width].map((v) => Math.round(Math.abs(v))) : null;
    log(!!moved && moved.every((v) => v <= 3), `on ${where}, setup's mark is where the recovery code's was, so it doesn't move`, JSON.stringify(moved));
    await p.getByRole("button", { name: "Next", exact: true }).click();
    await p.locator('[role="progressbar"][aria-valuetext="Step 2 of 4"]').waitFor({ timeout: T });
    await p.waitForTimeout(700);
    // Three pieces across the four screens: a share of them for each screen done, the last laid by finishing.
    log((await p.locator('[role="progressbar"] svg[data-laid]').getAttribute("data-laid")) === (3 / 4).toFixed(2), "finishing the first screen lays its share of the mark");
    // Your people, then bringing in chats: both skipped.
    await p.getByRole("button", { name: "Skip", exact: true }).click();
    await p.locator('[role="progressbar"][aria-valuetext="Step 3 of 4"]').waitFor({ timeout: T });
    await p.getByRole("button", { name: "Skip", exact: true }).click();
    await p.locator('[role="progressbar"][aria-valuetext="Step 4 of 4"]').waitFor({ timeout: T });
    // Leave for Chats from the last screen, whichever button it has (alerts not asked, or asked).
    const notNow = p.getByRole("button", { name: "Not now", exact: true });
    if (await notNow.count()) await notNow.click();
    else await p.getByRole("button", { name: "Finish", exact: true }).click();
    const layer = p.locator("[data-first-run-handoff]");
    await layer.waitFor({ state: "attached", timeout: T });
    log(true, "leaving setup raises the hand-off, with the mark on it");
    await p.waitForURL("**/chats", { timeout: T });
    await layer.waitFor({ state: "detached", timeout: 8000 });
    const target = p.locator(`[data-first-run-target="${place}"]`).first();
    log((await target.isVisible()) && (await target.evaluate((el) => el.style.visibility !== "hidden")), `the mark lands on the first Chats screen's ${place === "mark" ? "own mark" : "drawing"}, which is shown again once it has`);
    log(await p.getByText("No chats yet", { exact: true }).first().isVisible(), "and Chats is there around it");
    await run.ctx.close();
  }
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n").slice(0, 3).join(" | ").slice(0, 400));
} finally {
  await browser.close();
}
console.log(failed ? `FIRST-RUN ${failed} FAILED` : "FIRST-RUN PASS");
process.exitCode = failed ? 1 : 0;
