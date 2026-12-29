// Nothing moves at load. The layout is chosen from the window's width, and the first draw (from the server) must already
// be the layout the page settles into. Each screen is sampled from the first frame until the page is hydrated: the
// positions of its controls must not change between frames. Checked on a phone, on a desktop, and on a desktop in its
// wide three-column layout, first visit and second visit. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "layout-load");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Lay", handle: `adalay${R}`, pw: "lay-Pass-1" };
const BEN = { name: "Ben Lay", handle: `benlay${R}`, pw: "lay-Pass-2" };
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const ARGS = ["--no-sandbox"];
// A control may move this far between two frames: a phone's bottom bar rises into place on load (a deliberate entrance).
// Anything bigger is a jump.
const MAX_MOVE = 40;
// The scrolling area may not change height by more than this between two frames once it is drawn. Rows that arrive
// with their data are drawn at their height in advance, so none of them changes it.
const GROW_MAX = 2;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Records the position of the controls shown on the first screen (above the fold) on every frame, from the first frame
// of the document. Rows further down a long screen are drawn when their data arrives; they are not part of the first look.
const RECORDER = () => {
  window.__frames = [];
  const sig = () =>
    [...document.querySelectorAll("button, a, h1, h2, input, [role=tab], [role=switch]")]
      .filter((e) => e.getBoundingClientRect().top < window.innerHeight)
      .slice(0, 60)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
      });
  // The height of the screen's scrolling area, on every frame that shows the screen: a row below the first screen that is
  // drawn only when its data arrives changes it. (The app scrolls inside one region, not the page.) Measured from the first
  // frame with controls, not from the ready mark: the ready mark can come a frame before the screen's content is drawn,
  // and that first drawing is not a change to a page the person has already seen.
  window.__heights = [];
  const scroller = () => {
    let best = 0;
    document.querySelectorAll("main, section, div").forEach((e) => {
      const oy = getComputedStyle(e).overflowY;
      if ((oy === "auto" || oy === "scroll") && e.scrollHeight > best) best = e.scrollHeight;
    });
    return best;
  };
  const tick = () => {
    const s = sig();
    if (s.length) window.__frames.push(s);
    if (s.length) window.__heights.push(scroller());
    if (window.__frames.length < 400) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// The largest change in the height of the scrolling area between two frames.
function biggestGrowth(heights) {
  // No scrolling area found: nothing can be measured, which is a failure, not a pass.
  if (!heights.some((h) => h > 0)) return Infinity;
  let worst = 0;
  for (let f = 1; f < heights.length; f++) worst = Math.max(worst, Math.abs(heights[f] - heights[f - 1]));
  return worst;
}

// The largest move any control makes between two frames. An entrance animation moves a control a little each frame; a
// jump moves it a lot in one. A layout that is drawn once and kept has no move at all.
function biggestMove(frames) {
  let worst = 0;
  for (let f = 1; f < frames.length; f++) {
    const a = frames[f - 1], b = frames[f];
    if (a.length !== b.length) return { worst: Infinity, why: `${a.length} controls became ${b.length}` };
    for (let i = 0; i < a.length; i++) for (let k = 0; k < 4; k++) worst = Math.max(worst, Math.abs(a[i][k] - b[i][k]));
  }
  return { worst, why: "" };
}

async function sampleLoad(page, url) {
  await page.addInitScript(RECORDER);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true", null, { timeout: T });
  await page.waitForTimeout(900);
  const frames = await page.evaluate(() => window.__frames);
  const heights = await page.evaluate(() => window.__heights);
  const { worst, why } = biggestMove(frames);
  return { worst, why, frames: frames.length, grow: biggestGrowth(heights) };
}

async function signUp(page, who = ADA) {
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
  await page.locator("button", { hasText: /^I’ve saved it$/ }).focus({ timeout: T });
  await page.keyboard.press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
try {
  // Desktop, wide three-column layout (1280 px). The first visit has no saved width, so the server guesses from the browser.
  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const d = await desk.newPage();
  await signUp(d);
  const deskChats1 = await sampleLoad(d, `${BASE}/chats`);
  log(deskChats1.worst <= MAX_MOVE, "desktop chats: nothing jumps at load", `biggest move ${deskChats1.worst}px over ${deskChats1.frames} frames`);
  const deskAcc1 = await sampleLoad(d, `${BASE}/settings/account`);
  log(deskAcc1.worst <= MAX_MOVE, "desktop account screen: nothing jumps at load", `biggest move ${deskAcc1.worst}px over ${deskAcc1.frames} frames ${deskAcc1.why}`);
  log(deskAcc1.grow <= GROW_MAX, "desktop account screen: the whole page keeps its height as its rows load", `biggest change ${deskAcc1.grow}px`);
  const deskChats2 = await sampleLoad(d, `${BASE}/chats`);
  log(deskChats2.worst <= MAX_MOVE, "desktop chats, again: nothing jumps at load", `biggest move ${deskChats2.worst}px over ${deskChats2.frames} frames`);
  const cookies = (await desk.cookies()).filter((c) => c.name !== "parley-vw" && c.name !== "parley-rm");
  await desk.close();

  // Desktop, two-column layout (1000 px), signed in with the same account. The width of the first visit is not saved yet,
  // so the server may guess the wide layout there; the second visit has the saved width and draws the right one at once.
  const mid = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  await mid.addCookies(cookies);
  const m = await mid.newPage();
  await sampleLoad(m, `${BASE}/chats`);
  const midSecond = await sampleLoad(m, `${BASE}/settings/account`);
  log(midSecond.worst <= MAX_MOVE, "a 1000 px window: after its first visit, nothing jumps at load", `biggest move ${midSecond.worst}px over ${midSecond.frames} frames ${midSecond.why}`);
  log(midSecond.grow <= GROW_MAX, "a 1000 px window: the whole account page keeps its height on a later visit", `biggest change ${midSecond.grow}px`);
  const midThird = await sampleLoad(m, `${BASE}/chats`);
  log(midThird.worst <= MAX_MOVE, "a 1000 px window: chats on a later visit, nothing jumps at load", `biggest move ${midThird.worst}px over ${midThird.frames} frames`);
  await mid.close();

  // Phone (390 px, a phone's user agent). The first visit guesses the phone from the user agent.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: IPHONE, isMobile: true, hasTouch: true });
  const p = await phone.newPage();
  await signUp(p, BEN);
  const phoneChats = await sampleLoad(p, `${BASE}/chats`);
  log(phoneChats.worst <= MAX_MOVE, "phone chats: nothing jumps at load", `biggest move ${phoneChats.worst}px over ${phoneChats.frames} frames ${phoneChats.why}`);
  const phoneAcc = await sampleLoad(p, `${BASE}/settings/account`);
  log(phoneAcc.worst <= MAX_MOVE, "phone account screen: nothing jumps at load", `biggest move ${phoneAcc.worst}px over ${phoneAcc.frames} frames ${phoneAcc.why}`);
  log(phoneAcc.grow <= GROW_MAX, "phone account screen: the whole page keeps its height as its rows load", `biggest change ${phoneAcc.grow}px`);
  await phone.close();
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  await browser.close();
}
if (failed) console.log(`${failed} check(s) failed`);
