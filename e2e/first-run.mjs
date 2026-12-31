// The first run, from the first frame to the first Chats frame (components/parley/first-run.tsx, night.tsx).
// - A browser that has never opened Parley sees the opening: the mark alone, which goes as light comes in from the top in
//   rings and three lines of large words stack up; then Create account and Sign in at the foot, and the mark small over the words.
//   It rests there until one of the two is chosen, and the dark clears onto the form, on the way in that was chosen.
// - Any tap or key during it goes straight to its end. On a computer the first choice has the keys, and after it the form's first
//   field has the cursor.
// - It plays once: the next visit opens on the whole mark and is at the form in under a second.
// - The app on a phone plays it too, the first time it is opened.
// - With reduced motion there is no opening: the form follows.
// - All of it is on the app's own page, light or dark as the theme is.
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
const helloCookie = async (ctx) => (await ctx.cookies(BASE)).some((c) => c.name === "parley-hello" && c.value === "1");

const TITLE = "[data-film-title]";
// Which screen the lights came up on: the first create-account question, or sign in.
const onCreate = async (page) => (await page.getByRole("heading", { level: 1, name: "When’s your birthday?", exact: true }).isVisible()) && (await page.locator("#auth-birthDate").isVisible());
const onSignIn = async (page) => (await page.getByRole("button", { name: "Sign in", exact: true }).isVisible()) && (await page.locator("#auth-birthDate").count()) === 0;

try {
  // ----- The film, on a phone -----
  const first = await open(PHONE, true);
  await first.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  const cover = first.page.locator(COVER);
  await cover.waitFor({ state: "attached", timeout: T });
  await first.page.locator(FILM).waitFor({ state: "attached", timeout: T });
  const started = Date.now();
  const alone = await first.page.locator(FILM).boundingBox();
  log(!!alone && Math.abs(alone.x + alone.width / 2 - 195) < 3 && Math.abs(alone.y + alone.height / 2 - 422) < 3, "it opens on the mark alone, in the middle", JSON.stringify(alone));
  log((await first.page.locator(TITLE).evaluate((el) => el.inert && !el.dataset.on)) === true, "its words and buttons are not there yet, and can't be reached");
  log(await first.page.evaluate(() => [...document.querySelectorAll("html, .app-canvas, main, [data-film-stage]")].every((n) => getComputedStyle(n).backgroundImage === "none")), "on one plain colour");
  await first.page.locator(`${TITLE}[data-on]`).waitFor({ timeout: 6000 });
  const create = first.page.locator(`${TITLE} [data-way="up"]`);
  await create.waitFor({ state: "visible", timeout: 3000 });
  const tookMs = Date.now() - started;
  log(tookMs < 3200, "the ways in are up within about three seconds", `${tookMs} ms`);
  log(await first.page.getByRole("heading", { level: 1, name: "Talk freely on Parley", exact: true }).first().isVisible(), "the large words are up");
  const ways = await first.page.locator(`${TITLE} button`).allTextContents();
  log(ways.join("|") === "Create account|Sign in", "and offers the two ways in", ways.join("|"));
  await first.page.waitForTimeout(1500);
  log((await cover.count()) === 1 && (await first.page.locator("main").evaluate((el) => el.inert)), "the film rests on its title until one is chosen, and the form under it can't be reached");
  log(await helloCookie(first.ctx), "the browser remembers that it has seen the film");
  const bars = () => first.page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content).join(" "));
  const filmBars = await bars();
  log(filmBars.split(" ").every((c) => c === "#f5f1e8"), "while the opening is up, the phone's own bars are the page's cream", filmBars);
  const box = await create.boundingBox();
  log(!!box && box.y + box.height > 844 * 0.8 && box.width > 300, "on a phone the two ways in are at the foot, full width", JSON.stringify(box));
  await create.tap();
  await cover.waitFor({ state: "detached", timeout: 2500 });
  log(await onCreate(first.page), "Create account brings the lights up on the first create-account question");
  log((await first.page.locator("[data-intro-mark]").count()) === 0, "the question stands alone, with no mark");
  log(await first.page.locator("main").evaluate((el) => !el.inert), "and the form can be used");
  log(await first.page.evaluate(() => document.activeElement?.id !== "auth-birthDate"), "a phone's keyboard stays down until the field is tapped, so the whole screen is seen first");
  const pageBars = await bars();
  log(pageBars.split(" ").every((c) => c === "#f5f1e8"), "and the phone's bars stay with it", pageBars);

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
  log((await tapped.page.locator(`${TITLE}[data-on="now"]`).count()) === 1, "a tap during the opening goes straight to its end");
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
  await desk.page.waitForFunction(() => document.activeElement?.id === "auth-birthDate", null, { timeout: 2000 }).catch(() => {});
  await desk.page.keyboard.type("03");
  log((await desk.page.locator("#auth-birthDate").inputValue()) === "03", "Enter goes on by Create account, and typing lands in the form's first field", await desk.page.locator("#auth-birthDate").inputValue());
  await desk.ctx.close();

  // ----- The app on a phone plays the film too, starting from its launch screen's mark -----
  const app = await open({ ...PHONE, userAgent: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 ParleyApp/1" }, true);
  await app.page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await app.page.locator(COVER).waitFor({ state: "attached", timeout: T });
  const splash = await app.page.locator(FILM).first().boundingBox().catch(() => null);
  log(!!splash && Math.abs(splash.x + splash.width / 2 - 195) < 2 && Math.abs(splash.y + splash.height / 2 - 422) < 3 && splash.width > 84 && splash.width < 97, "in the app the first frame is the launch screen's mark, where the launch screen had it", JSON.stringify(splash));
  await app.page.locator(`${TITLE}[data-on]`).waitFor({ timeout: 9000 }).catch(() => {});
  log((await app.page.locator(`${TITLE}[data-on]`).count()) === 1, "and the film plays from there to its title");
  await app.ctx.close();

  // ----- Reduced motion: the mark is whole, with no film -----
  const calm = await open({ ...PHONE, reducedMotion: "reduce" }, true);
  await calm.page.goto(`${BASE}/welcome`);
  log((await calm.page.locator(`${TITLE}[data-on]`).count()) === 0, "with reduced motion nothing plays");
  await calm.page.locator(COVER).waitFor({ state: "detached", timeout: 2000 });
  log(await onCreate(calm.page), "and the first create-account question follows");
  await calm.ctx.close();

  // ----- Setup follows, with the same bars, and goes on to Chats -----
  for (const [where, options, place] of [["a phone", PHONE, "art"], ["a computer", DESK, "art"]]) {
    const run = await open(options);
    const p = run.page;
    await p.goto(`${BASE}/welcome`);
    await p.getByRole("button", { name: "Create account", exact: true }).click();
    await p.locator("#auth-birthDate").fill("2000-01-01");
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("First name", { exact: true }).fill("First Run");
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Username", { exact: true }).fill(`fr${where.length}${R}`);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Password", { exact: true }).fill("first-run-Pass-1");
    await p.locator("form button[type=submit]").click();
    const saved = p.getByRole("button", { name: "I’ve saved it", exact: true });
    await saved.waitFor({ timeout: T });
    log(await p.getByText("Hold to continue", { exact: true }).isVisible(), `and its button is at the foot, held to go on`);
    await saved.press("Enter");
    await p.waitForURL("**/setup", { timeout: T });
    const bar = p.locator('[role="progressbar"][aria-valuetext="Step 1 of 3"]');
    await bar.waitFor({ timeout: T });
    log((await bar.locator("> span").count()) === 3, `on ${where}, setup shows its three screens as the same bars sign-up has`);
    await p.getByRole("button", { name: "Next", exact: true }).click();
    await p.locator('[role="progressbar"][aria-valuetext="Step 2 of 3"]').waitFor({ timeout: T });
    // Bringing in chats is skipped.
    await p.getByRole("button", { name: "Skip", exact: true }).click();
    await p.locator('[role="progressbar"][aria-valuetext="Step 3 of 3"]').waitFor({ timeout: T });
    // Leave for Chats from the last screen, whichever button it has (alerts not asked, or asked).
    const notNow = p.getByRole("button", { name: "Not now", exact: true });
    if (await notNow.count()) await notNow.click();
    else await p.getByRole("button", { name: "Finish", exact: true }).click();
    await p.waitForURL("**/chats", { timeout: T });
    await p.locator("[data-first-run-handoff]").waitFor({ state: "detached", timeout: 8000 });
    const target = p.locator(`[data-first-run-target="${place}"]`).first();
    await target.waitFor({ timeout: T });
    log(await target.evaluate((el) => el.style.visibility !== "hidden"), "leaving setup goes to Chats, with its drawing shown");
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
