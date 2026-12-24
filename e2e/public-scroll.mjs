// Every page outside the app is read to its very end, at a phone's size and a computer's: a wheel over the middle of it (and
// a finger, on the phone) must bring its last line into view. A page that is cut off and can't be scrolled fails here.
import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PAGES = ["/", "/welcome", "/privacy", "/terms", "/grievance", "/features", "/faq", "/contact", "/get", "/how-it-works", "/languages", "/guest/left", "/plan/none", "/board/none", "/join/none", "/add/none", "/c/none", "/call-link/none", "/no-such-page"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let bad = 0;
const measure = () => {
  // The furthest thing anyone could read, and how far below the foot of the window it still is.
  let low = 0;
  let what = "";
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement.checkVisibility({ opacityProperty: false, visibilityProperty: true })) continue;
    if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(n.parentElement.tagName)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.bottom > low) { low = r.bottom; what = n.textContent.trim().slice(0, 40); }
  }
  return { over: Math.round(low - innerHeight), what };
};
for (const [size, opts] of [["phone", { viewport: { width: 393, height: 740 }, hasTouch: true, isMobile: true }], ["computer", { viewport: { width: 1280, height: 720 } }]]) {
  const ctx = await browser.newContext({ ...opts, locale: "en-AU", reducedMotion: "reduce" });
  await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  for (const path of PAGES) {
    const page = await ctx.newPage();
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.waitForTimeout(500);
    const before = await page.evaluate(measure);
    const { width, height } = opts.viewport;
    if (size === "phone") {
      const cdp = await ctx.newCDPSession(page);
      for (let i = 0, last = null; i < 60; i++) {
        // A finger's own path up the screen (the browser's made-up scroll gesture moves nothing inside a page's own scroller).
        const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: width / 2, y }] });
        await touch("touchStart", height * 0.75);
        for (let k = 1; k <= 12; k++) await touch("touchMove", height * (0.75 - k * 0.05));
        await touch("touchEnd");
        await page.waitForTimeout(120);
        const now = (await page.evaluate(measure)).over;
        if (now === last) break;
        last = now;
      }
    } else {
      await page.mouse.move(width / 2, height / 2);
      for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(30); }
    }
    await page.waitForTimeout(250);
    const after = await page.evaluate(measure);
    const ok = after.over <= 0;
    if (!ok) bad++;
    console.log(`${ok ? "ok" : "fail"} ${size} ${path} -> ${new URL(page.url()).pathname}: ${before.over > 0 ? `${before.over}px more than the window` : "fits"}, at the end ${after.over}px ("${after.what}")`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${size}${path.replaceAll("/", "_")}.png` });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
