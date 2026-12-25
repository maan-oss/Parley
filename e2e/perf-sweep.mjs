// Every screen and the main things people do, timed on a slow phone's CPU (Chrome's CPU throttled RATE times, default 4).
// For each step: how long from the action until its content is on screen ("shown"), until the page is quiet again ("settled":
// no task over 50 ms for 300 ms), and the blocking time in between (the part of each long task over 50 ms, which is what
// makes taps and typing lag). Prints a table, slowest first; SWEEP_OUT writes it as JSON. Run before and after a change.
// Needs PARLEY_URL and CHROME_PATH. MESSAGES (default 120) is how much history the chat has.
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const RATE = Number(process.env.RATE ?? 4);
const R = Date.now().toString(36).slice(-5);
const T = 60000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const ctxA = await browser.newContext({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const ctxB = await browser.newContext({ viewport: { width: 1100, height: 760 } });
for (const c of [ctxA, ctxB])
  await c.addInitScript(() => {
    // Long tasks, in wall-clock time (so they line up across a reload).
    window.__long = [];
    window.__now = () => performance.timeOrigin + performance.now();
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__long.push([performance.timeOrigin + e.startTime, e.duration]);
      }).observe({ type: "longtask", buffered: true });
    } catch {}
  });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));
const ANN = { name: "Ann Sweep", handle: `anw${R}`, pw: "sweep-Pass-1" };
const BEN = { name: "Ben Sweep", handle: `bnw${R}`, pw: "sweep-Pass-2" };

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
const composer = (p) => p.getByLabel("Message", { exact: true });
const rows = [];
let cdp = null;
async function throttle(on) {
  cdp ??= await ctxA.newCDPSession(A);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: on ? RATE : 1 });
}
// Runs `act`, waits for `shown`, then for the page to settle; records the three numbers.
// PROFILE=<words>: a CPU profile of each step whose name has those words, summed by function (self time), the top 25 printed.
const profiles = [];
async function step(name, act, shown) {
  const prof = process.env.PROFILE && name.includes(process.env.PROFILE);
  const trace = process.env.TRACE && name.includes(process.env.TRACE);
  const events = [];
  try {
    if (trace) {
      cdp ??= await ctxA.newCDPSession(A);
      cdp.removeAllListeners("Tracing.dataCollected");
      cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
      await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline" + (process.env.INVALIDATIONS ? ",disabled-by-default-devtools.timeline.invalidationTracking,disabled-by-default-devtools.timeline.stack" : ""), transferMode: "ReportEvents" });
    }
    if (prof) {
      cdp ??= await ctxA.newCDPSession(A);
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
      await cdp.send("Profiler.start");
    }
    await A.evaluate(() => (window.__long = []));
    const t0 = Date.now();
    await act();
    if (shown) await shown();
    const seen = Date.now();
    // Settled: 300 ms with no long task starting or running.
    const settled = await A.evaluate(async () => {
      const start = window.__now();
      for (;;) {
        await new Promise((r) => setTimeout(r, 100));
        const last = window.__long.reduce((m, [s, d]) => Math.max(m, s + d), 0);
        const now = window.__now();
        if (now - Math.max(last, start) >= 300 || now - start > 15000) return Math.max(last, start);
      }
    });
    const tbt = await A.evaluate((t0) => window.__long.filter(([s]) => s >= t0 - 5).reduce((sum, [, d]) => sum + Math.max(0, d - 50), 0), t0);
    const worst = await A.evaluate((t0) => window.__long.filter(([s]) => s >= t0 - 5).reduce((m, [, d]) => Math.max(m, d), 0), t0);
    rows.push({ name, shown: Math.round(seen - t0), settled: Math.round(settled - t0), blocking: Math.round(tbt), longest: Math.round(worst) });
    if (trace) {
      const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
      await cdp.send("Tracing.end");
      await done;
      // The main thread's rendering work by kind: style recalculation, layout, paint, and what each covered.
      const main = events.find((e) => e.name === "TracingStartedInBrowser")?.args?.data?.frames?.[0]?.processId;
      const by = new Map();
      for (const e of events) {
        if (e.ph !== "X" || !e.dur) continue;
        if (main && e.pid !== main) continue;
        const k = e.name;
        const cur = by.get(k) ?? { ms: 0, n: 0, els: 0, max: 0 };
        cur.ms += e.dur / 1000;
        cur.n += 1;
        cur.max = Math.max(cur.max, e.dur / 1000);
        cur.els += e.args?.elementCount ?? e.args?.beginData?.dirtyObjects ?? 0;
        by.set(k, cur);
      }
      if (process.env.INVALIDATIONS) {
        // What set off style work: each invalidation's kind, reason, the attribute or class and the element.
        const inv = new Map();
        for (const e of events) {
          if (!/Invalidation|ScheduleStyleRecalculation/.test(e.name)) continue;
          const d = e.args?.data ?? {};
          const k = `${e.name} | ${d.reason ?? ""} ${d.changedAttribute ?? ""} ${d.changedClass ?? ""} ${d.changedPseudo ?? ""} ${d.changedId ?? ""} | ${(d.nodeName ?? "").slice(0, 60)} | ${(d.stackTrace?.[0]?.functionName ?? "")} ${(d.stackTrace?.[0]?.url ?? "").split("/").pop()}:${d.stackTrace?.[0]?.lineNumber ?? ""}:${d.stackTrace?.[0]?.columnNumber ?? ""}`;
          inv.set(k, (inv.get(k) ?? 0) + 1);
        }
        profiles.push(`-- invalidations: ${name}\n` + [...inv].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `  ${String(v).padStart(5)}  ${k}`).join("\n"));
      }
      profiles.push(`-- trace: ${name}\n` + [...by].filter(([k]) => /Layout|Style|Paint|Composite|Layerize|PrePaint|Raster|RunTask|FunctionCall|EventDispatch|TimerFire|FireAnimationFrame|ParseHTML|HitTest|Recalc|UpdateLayer/.test(k)).sort((a, b) => b[1].ms - a[1].ms).slice(0, 18).map(([k, v]) => `  ${v.ms.toFixed(1).padStart(8)} ms  ${String(v.n).padStart(5)}x  max ${v.max.toFixed(1).padStart(6)}  ${k}${v.els ? `  (${v.els} elements)` : ""}`).join("\n"));
    }
    if (prof) {
      const { profile } = await cdp.send("Profiler.stop");
      fs.writeFileSync(`/tmp/sweep-${name.replace(/\W+/g, "-")}.cpuprofile`, JSON.stringify(profile));
      const dt = new Map();
      profile.samples.forEach((id, i) => dt.set(id, (dt.get(id) ?? 0) + (profile.timeDeltas[i] ?? 0)));
      const by = new Map();
      for (const n of profile.nodes) {
        const f = n.callFrame;
        if (!dt.get(n.id)) continue;
        const key = `${f.functionName || "(anon)"} ${f.url.split("/").pop()}:${f.lineNumber + 1}:${f.columnNumber + 1}`;
        by.set(key, (by.get(key) ?? 0) + dt.get(n.id) / 1000);
      }
      profiles.push(`-- ${name}\n` + [...by].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `  ${v.toFixed(1).padStart(7)} ms  ${k}`).join("\n"));
    }
  } catch (e) {
    rows.push({ name, error: e.message.split("\n")[0].slice(0, 120) });
  }
}
const tab = (href) => A.locator(`a[href="${href}"]:visible`).first();
const main = () => A.locator("main").first();

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  // Ben writes to Ann: a chat with history to open and scroll.
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ANN.handle);
  await B.locator(`button:has-text("${ANN.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = B.url();
  const N = Number(process.env.MESSAGES ?? 120);
  await composer(B).fill(`hello ${R}`);
  await composer(B).press("Enter");
  await B.waitForTimeout(800);
  await B.evaluate(
    async ([r, n]) => {
      const box = document.querySelector('[aria-label="Message"]');
      const setter = Object.getOwnPropertyDescriptor(box instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
      const words = ["sure", "on my way", "that sounds good to me, let us do it tomorrow after lunch", "ha", "did you see the photos from the weekend? the lake was unreal", "ok", "call you later"];
      for (let i = 1; i <= n; i++) {
        box.focus();
        setter.call(box, `${words[i % words.length]} ${r} ${i}`);
        box.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((res) => requestAnimationFrame(() => res()));
        box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
        await new Promise((res) => setTimeout(res, 60));
      }
    },
    [R, N],
  );
  await B.waitForTimeout(4000);
  await A.goto(`${BASE}/chats`);
  await A.locator("a[data-row]").first().waitFor({ timeout: T });
  // The chat accepted, so it is an ordinary chat.
  await A.locator("a[data-row]").first().click();
  const accept = A.getByRole("button", { name: "Accept", exact: true });
  await accept.waitFor({ timeout: 5000 }).then(() => accept.click()).catch(() => {});
  await A.waitForTimeout(3000);
  await A.goto(`${BASE}/chats`);
  await A.locator("a[data-row]").first().waitFor({ timeout: T });
  await A.waitForTimeout(9000);

  await throttle(true);
  await step("open the app (reload on Chats)", () => A.reload(), () => A.locator("a[data-row]").first().waitFor({ timeout: T }));
  await step("open a chat with history", () => A.locator("a[data-row]").first().click(), () => A.locator("[data-bubble]").last().waitFor({ timeout: T }));
  await step("scroll up through the chat", async () => {
    const box = await A.locator("[data-bubble]").last().boundingBox();
    for (let i = 0; i < 12; i++) await A.mouse.wheel(0, -700).catch(() => {}), await A.waitForTimeout(60);
    void box;
  });
  await step("type 20 letters", () => composer(A).pressSequentially("quick brown fox jump", { delay: 30 }));
  await step("send a message", () => A.getByRole("button", { name: "Send", exact: true }).click(), () => A.locator("[data-bubble]", { hasText: "quick brown fox jump" }).last().waitFor({ timeout: T }));
  await step("open the emoji panel", () => A.getByRole("button", { name: /Emoji/i }).first().click(), () => A.getByRole("dialog").or(A.locator("[data-emoji-panel]")).first().waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await A.waitForTimeout(500);
  await step("open the attach menu", () => A.getByRole("button", { name: "Attach", exact: true }).first().click(), () => A.locator("[role=group][aria-label=Attach], [data-dock] button").first().waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await A.waitForTimeout(500);
  await step("open the chat's info", () => A.locator("header button, header a").filter({ hasText: BEN.name }).first().click(), () => A.getByText(BEN.handle).first().waitFor({ timeout: T }));
  await A.goBack();
  await A.waitForTimeout(800);
  await step("back to Chats", () => A.goBack(), () => A.locator("a[data-row]").first().waitFor({ timeout: T }));
  await step("search chats", () => A.getByPlaceholder(/Search/).first().click().then(() => A.keyboard.type("ben", { delay: 40 })));
  await A.goto(`${BASE}/chats`);
  await A.locator("a[data-row]").first().waitFor({ timeout: T });
  await A.waitForTimeout(2500);
  for (const [href, label] of [
    ["/updates", "Updates tab"],
    ["/calls", "Calls tab"],
    ["/people", "Connect tab"],
    ["/settings", "Settings"],
  ]) {
    await step(label, () => tab(href).click(), () => A.waitForURL(`**${href}*`, { timeout: T }).then(() => main().waitFor({ timeout: T })));
  }
  for (const href of ["/settings/privacy", "/settings/chats", "/settings/notifications", "/settings/storage", "/settings/account"]) {
    await A.goto(`${BASE}/settings`);
    await A.waitForTimeout(1500);
    await step(`Settings ${href.split("/").pop()}`, () => A.locator(`a[href="${href}"]:visible`).first().click(), () => A.waitForURL(`**${href}`, { timeout: T }));
  }
  await A.goto(`${BASE}/chats`);
  await A.waitForTimeout(2000);
  await step("new chat page", () => A.goto(`${BASE}/new/chat`), () => A.getByPlaceholder("Name or username").waitFor({ timeout: T }));
  await step("new group page", () => A.goto(`${BASE}/new/group`), () => main().waitFor({ timeout: T }));
  await A.goto(chatUrl);
  await A.locator("[data-bubble]").last().waitFor({ timeout: T });
  await A.waitForTimeout(6000);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await step("call: tap Voice call to the call screen", () => A.getByRole("menuitem", { name: "Voice call", exact: true }).click(), () => A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T }));
  await A.getByRole("button", { name: "End call", exact: true }).click().catch(() => {});
  await A.waitForTimeout(2000);
} catch (e) {
  rows.push({ name: "setup", error: e.message.split("\n")[0] });
} finally {
  await throttle(false).catch(() => {});
  await browser.close();
}
const sorted = [...rows].sort((a, b) => (b.settled ?? 1e9) - (a.settled ?? 1e9));
console.log(`CPU ${RATE}x slower. shown / settled / blocking / longest task, ms`);
for (const r of sorted) console.log(r.error ? `  ERROR  ${r.name}: ${r.error}` : `  ${String(r.shown).padStart(6)} ${String(r.settled).padStart(7)} ${String(r.blocking).padStart(7)} ${String(r.longest).padStart(6)}  ${r.name}`);
if (errors.length) console.log("page errors:", errors.slice(0, 5));
for (const p of profiles) console.log(p);
if (process.env.SWEEP_OUT) fs.writeFileSync(process.env.SWEEP_OUT, JSON.stringify(rows, null, 1));
