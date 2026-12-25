// Switching tabs (components/parley/tab-reveal.ts, shell.tsx's tab bar): on a phone the tapped tab's screen shows at the
// tap, not when the router catches up; taps in quick succession each land, in order, with a screen up in every frame and the
// last one tapped left showing; a list scrolled down is where it was when its tab comes back; and on a computer the rail's
// clicks change the area without the page fading.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "tab-switch");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Tabs", handle: `tabs${R}`, pw: "tabs-Pass-1" };
const T = 20000;
const UA = "Mozilla/5.0 (Linux; Android 15; SM-S901B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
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
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The area each tab's address draws in (tab-reveal.ts, screenArea).
const area = (href) => (href.startsWith("/settings") ? "settings" : href.startsWith("/chats") ? "chats" : href.slice(1));

// A finger's tap on a tab, as the bar takes one: down, then up and the click a moment later (the lift on the tab itself, as a
// finger's is, so a tap on Settings is not taken for a hold).
const TAP = `(href) => {
  const a = document.querySelector('[data-tab-bar] a[href="' + href + '"]');
  const b = a.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, pointerId: 11, isPrimary: true, pointerType: "touch", clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
  window.__trace.push({ t: performance.now(), tap: href });
  a.dispatchEvent(new PointerEvent("pointerdown", o));
  setTimeout(() => { a.dispatchEvent(new PointerEvent("pointerup", o)); a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: o.clientX, clientY: o.clientY })); }, 60);
}`;

const errors = [];
try {
  // ----- A phone -----
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, userAgent: UA });
  const A = await ctx.newPage();
  A.on("pageerror", (e) => errors.push(e.message));
  await signUp(A, ADA);
  await A.locator("[data-tab-bar]").waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  const tabs = await A.evaluate(() => [...document.querySelectorAll("[data-tab-bar] a[href]")].map((a) => a.getAttribute("href")));
  log(tabs.length >= 4 && tabs.includes("/settings") && tabs.includes("/calls"), "the phone's tab bar has its tabs", tabs.join(" "));
  // Each tab once, so each screen is kept, as on a phone in use.
  for (const h of [...tabs.slice(1), tabs[0]]) {
    await A.locator(`[data-tab-bar] a[href="${h}"]`).tap();
    await A.waitForURL(`**${h}`, { timeout: T });
    await A.waitForTimeout(900);
  }

  // Every frame from here: which screen shows (by area) and the address.
  await A.evaluate(() => {
    const out = (window.__trace = []);
    const tick = () => {
      const shown = [...document.querySelectorAll("main[data-screens] > [data-screen]")].filter((e) => e.style.display !== "none" && !e.hasAttribute("data-screen-covered") && e.getBoundingClientRect().height > 0).map((e) => e.getAttribute("data-screen"));
      out.push({ t: performance.now(), shown, path: location.pathname });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // One tap: the screen is up within a couple of frames of the finger leaving, not when the router has drawn it.
  const one = tabs.find((h) => h === "/calls") ?? tabs[2];
  await A.evaluate(`(${TAP})(${JSON.stringify(one)})`);
  await A.waitForTimeout(1200);
  const single = await A.evaluate(() => window.__trace.splice(0));
  const tapAt = single.find((f) => f.tap)?.t ?? 0;
  const shownAt = single.find((f) => !f.tap && f.t > tapAt && f.shown.length === 1 && f.shown[0] === "calls")?.t;
  const routedAt = single.find((f) => !f.tap && f.t > tapAt && f.path === one)?.t;
  log(shownAt !== undefined && shownAt - tapAt < 60 + 80, "a tapped tab's screen shows at the tap", `shown ${shownAt === undefined ? "never" : Math.round(shownAt - tapAt) + " ms"} after the press, the address ${routedAt === undefined ? "never" : Math.round(routedAt - tapAt) + " ms"}`);

  // Taps in quick succession, as a thumb runs along the bar.
  const seq = ["/updates", "/people", "/calls", "/settings", "/people", "/chats", "/updates", "/settings"].filter((h) => tabs.includes(h));
  for (const h of seq) {
    await A.evaluate(`(${TAP})(${JSON.stringify(h)})`);
    await A.waitForTimeout(140);
  }
  await A.waitForTimeout(2000);
  const fast = await A.evaluate(() => window.__trace.splice(0));
  const frames = fast.filter((f) => !f.tap);
  const blank = frames.filter((f) => f.shown.length !== 1);
  log(blank.length === 0, "one screen, and only one, shows in every frame of the quick taps", blank.length ? `${blank.length} frames, e.g. [${blank[0].shown}] at ${blank[0].path}` : `${frames.length} frames`);
  // Each tap's screen shows before the next tap.
  const taps = fast.filter((f) => f.tap);
  const missed = taps.filter((tp, i) => {
    const until = taps[i + 1]?.t ?? Infinity;
    return !frames.some((f) => f.t > tp.t && f.t < until && f.shown[0] === area(tp.tap));
  });
  log(missed.length === 0, "every tap in the run shows its own screen before the next", missed.length ? `missed ${missed.map((m) => m.tap).join(", ")}` : `${taps.length} taps`);
  const last = seq[seq.length - 1];
  const end = frames[frames.length - 1];
  log(end?.path === last && end.shown[0] === area(last), "the last tab tapped is the one left showing, address and screen", `${end?.path} showing [${end?.shown}]`);
  const lensAt = await A.evaluate(() => {
    const lens = document.querySelector("[data-tab-lens]");
    const links = [...document.querySelectorAll("[data-tab-bar] a[href]")];
    if (!lens) return null;
    const l = lens.getBoundingClientRect();
    const mid = l.left + l.width / 2;
    const under = links.find((a) => { const b = a.getBoundingClientRect(); return mid >= b.left && mid <= b.right; });
    return under?.getAttribute("href") ?? null;
  });
  log(lensAt === null || lensAt === last, "the bar's lens comes to rest under the last tab tapped", String(lensAt));
  await A.screenshot({ path: path.join(OUT, "1-after-quick-taps.png") });

  // A list scrolled down is where it was when its tab comes back, from its first frame.
  await A.locator('[data-tab-bar] a[href="/settings"]').tap();
  await A.waitForURL("**/settings", { timeout: T });
  await A.waitForTimeout(800);
  const scroller = 'main[data-screens] > [data-screen="settings"] [data-scroll-page], main[data-screens] > [data-screen="settings"] .edge-top';
  const scrolled = await A.evaluate((sel) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.scrollHeight > e.clientHeight + 200);
    if (!el) return -1;
    el.scrollTop = 220;
    el.setAttribute("data-test-scroller", "");
    return el.scrollTop;
  }, scroller);
  await A.waitForTimeout(400);
  log(scrolled > 100, "Settings' list scrolls down", `scrollTop ${scrolled}`);
  await A.locator('[data-tab-bar] a[href="/chats"]').tap();
  await A.waitForURL("**/chats", { timeout: T });
  await A.waitForTimeout(900);
  await A.evaluate(`(${TAP})("/settings")`);
  const back = await A.evaluate(async () => {
    const seen = [];
    const t0 = performance.now();
    await new Promise((done) => {
      const look = () => {
        const screen = document.querySelector('main[data-screens] > [data-screen="settings"]');
        const shown = screen && screen.style.display !== "none" && !screen.hasAttribute("data-screen-covered");
        const el = document.querySelector("[data-test-scroller]");
        if (shown) seen.push(el ? Math.round(el.scrollTop) : -1);
        if (performance.now() - t0 < 900) requestAnimationFrame(look);
        else done();
      };
      requestAnimationFrame(look);
    });
    return seen;
  });
  log(back.length > 0 && Math.abs(back[0] - scrolled) <= 2 && back.every((v) => Math.abs(v - scrolled) <= 2), "Settings comes back scrolled where it was, from its first frame", `${back.slice(0, 6).join(", ")}${back.length > 6 ? "…" : ""} (was ${scrolled})`);
  // Tapping the tab that's open takes its list back to the top, as a phone's tab bar does.
  await A.waitForTimeout(600);
  await A.locator('[data-tab-bar] a[href="/settings"]').tap();
  await A.waitForTimeout(1200);
  const top = await A.evaluate(() => Math.round(document.querySelector("[data-test-scroller]")?.scrollTop ?? -1));
  log(top <= 2, "tapping the open tab takes its list back to the top", `scrollTop ${top}`);
  await ctx.close();

  // ----- A computer -----
  const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const D = await dctx.newPage();
  D.on("pageerror", (e) => errors.push(e.message));
  await signUp(D, { name: "Bea Tabs", handle: `tabsd${R}`, pw: "tabs-Pass-2" });
  await D.waitForTimeout(1500);
  const rail = await D.evaluate(() => [...document.querySelectorAll("nav[data-hover-glide] a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("/settings")));
  log(rail.includes("/calls") && rail.includes("/people"), "the computer's rail has its areas", rail.join(" "));
  for (const h of rail.slice(1)) {
    await D.locator(`nav[data-hover-glide] a[href="${h}"]`).click();
    await D.waitForTimeout(800);
  }
  await D.locator('nav[data-hover-glide] a[href="/chats"]').click();
  await D.waitForTimeout(800);
  await D.evaluate(() => {
    const out = (window.__rail = []);
    const main = document.querySelector("main[data-screens]");
    const t0 = performance.now();
    const tick = () => {
      const shown = [...main.children].filter((e) => e.hasAttribute("data-screen") && e.style.display !== "none" && !e.hasAttribute("data-screen-covered")).map((e) => e.getAttribute("data-screen"));
      const faded = main.getAnimations().some((a) => a.effect?.getKeyframes?.().some((k) => k.opacity !== undefined && Number(k.opacity) < 1));
      out.push({ shown: shown.join(","), faded, path: location.pathname });
      if (performance.now() - t0 < 2600) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  for (const h of ["/calls", "/people", "/calls", "/chats"]) {
    await D.locator(`nav[data-hover-glide] a[href="${h}"]`).click();
    await D.waitForTimeout(160);
  }
  await D.waitForTimeout(1800);
  const railFrames = await D.evaluate(() => window.__rail);
  log(!railFrames.some((f) => f.faded), "the rail's quick clicks change the area without the page fading", `${railFrames.length} frames`);
  log(railFrames.every((f) => f.shown.split(",").filter(Boolean).length === 1), "one area shows in every frame of the rail's quick clicks", railFrames.filter((f) => f.shown.split(",").filter(Boolean).length !== 1).slice(0, 2).map((f) => `[${f.shown}] ${f.path}`).join("; "));
  const lastRail = railFrames[railFrames.length - 1];
  log(lastRail?.path === "/chats" && lastRail.shown === "chats", "the rail ends on the last area clicked", `${lastRail?.path} [${lastRail?.shown}]`);
  await dctx.close();
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "tab-switch run", String(err.message).split("\n")[0]);
} finally {
  await browser.close();
}
