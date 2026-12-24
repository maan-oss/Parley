// A burst: one person sends N messages as fast as the composer takes them while the other has the chat open. Measures how
// long after the last one is sent it shows on the other side, and fails past a budget (bug 1 in the 17 Dec test: 200 in 42 s
// reached the phone 6.4 minutes after the last). Needs PARLEY_URL; N (default 60) and BUDGET_MS (default 10000).
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "burst-latency");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Burst", handle: `annb${R}`, pw: "race-pass-1" };
const BEN = { name: "Ben Burst", handle: `benb${R}`, pw: "race-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const page = async () => {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};
const A = await page();
const B = await page();
// Where each send's time goes on Ann's side (lib/client-timing.ts), when TIMING is set.
const steps = [];
if (process.env.TIMING) {
  await A.addInitScript(() => { window.__parleyTiming = true; window.__parleyWho = "ann"; });
  A.on("console", (m) => { const t = m.text(); if (t.startsWith("[client-timing]")) steps.push(t.split(" ")); });
}

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();
const sendNow = async (p, text) => {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
};
const seen = (p, text) => thread(p).getByText(text, { exact: false }).first().waitFor({ timeout: T });

const N = Number(process.env.N ?? 60);
const BUDGET = Number(process.env.BUDGET_MS ?? 3000);
try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  console.log("signed up");
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await sendNow(A, `hello ${R}`);
  await B.goto(`${BASE}/chats/${chatId}`);
  await seen(B, `hello ${R}`);
  console.log("chat open on both");
  // When each number first shows on Ben's screen, by the page's own clock (a watcher on the chat, not the 250 ms poll).
  await B.evaluate((r) => {
    window.__arrived = {};
    const re = new RegExp(`burst ${r} number (\\d+) end`, "g");
    new MutationObserver(() => {
      const text = (document.querySelector("main") ?? document.body).textContent ?? "";
      for (const m of text.replace(/[\s\u2060\u200b]+/g, " ").matchAll(re)) window.__arrived[m[1]] ??= Date.now();
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }, R);
  // How many bubbles Ann's own page draws afresh while sending (about one per message; many more is the list remounting).
  await A.evaluate(() => {
    window.__added = 0;
    new MutationObserver((list) => {
      window.__addedIds ??= {};
      for (const r of list) for (const n of r.addedNodes) if (n.nodeType === 1) for (const b of [...(n.matches("[data-bubble]") ? [n] : []), ...n.querySelectorAll("[data-bubble]")]) {
        window.__added += 1;
        const k = (b.textContent ?? "").replace(/\s+/g, " ").match(/number (\d+) end/)?.[1] ?? "?";
        window.__addedIds[k] = (window.__addedIds[k] ?? 0) + 1;
      }
    }).observe(document.body, { subtree: true, childList: true });
  });
  const profiles = process.env.PROFILE ? await Promise.all([A, B].map(async (p) => { const c = await p.context().newCDPSession(p); await c.send("Profiler.enable"); await c.send("Profiler.setSamplingInterval", { interval: 500 }); await c.send("Profiler.start"); return c; })) : null;
  const sentTimes = [];
  const commits = [];
  const took = [];
  A.on("request", (r) => r.url().includes("/api/commit") && commits.push(Date.now()));
  A.on("requestfinished", (r) => { if (r.url().includes("/api/commit")) { const t = r.timing(); took.push(t.responseEnd); } });
  const t0 = Date.now();
  if (process.env.FAST) {
    // As fast as a person can't: each message typed and sent from inside the page, GAP ms apart (default 50), so the burst
    // is the receiving side's to keep up with, not the test driver's.
    const gap = Number(process.env.GAP ?? 50);
    const times = await A.evaluate(
      async ([r, n, gap]) => {
        const box = document.querySelector('[aria-label="Message"]');
        const setter = Object.getOwnPropertyDescriptor(box instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set;
        const out = [];
        for (let i = 1; i <= n; i++) {
          box.focus();
          setter.call(box, `burst ${r} number ${i} end`);
          box.dispatchEvent(new Event("input", { bubbles: true }));
          await new Promise((res) => requestAnimationFrame(() => res()));
          box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
          out[i] = Date.now();
          await new Promise((res) => setTimeout(res, gap));
        }
        return out;
      },
      [R, N, gap],
    );
    times.forEach((t, i) => (sentTimes[i] = t));
  } else
  for (let i = 1; i <= N; i++) {
    await composer(A).fill(`burst ${R} number ${i} end`);
    await composer(A).press("Enter");
    sentTimes[i] = Date.now();
  }
  const sentAt = Date.now();
  console.log(`sent ${N} in ${((sentAt - t0) / 1000).toFixed(1)} s`);
  // Every one of them read on the other side (polled on the chat's text; a number is matched whole, so 6 isn't 60).
  const missingOn = () =>
    B.evaluate(([r, n]) => {
      // Each bubble's number (its words end with "end", since its time follows them with no space between).
      const seen = new Set();
      for (const b of document.querySelectorAll("[data-bubble]")) {
        const m = (b.textContent ?? "").replace(/[\s\u2060\u200b]+/g, " ").match(new RegExp(`burst ${r} number (\\d+) end`));
        if (m) seen.add(Number(m[1]));
      }
      const out = [];
      // A long chat draws only its newest messages (the rest as it is scrolled up): the last 25 must all be there.
      for (let i = Math.max(1, n - 24); i <= n; i++) if (!seen.has(i)) out.push(i);
      return out;
    }, [R, N]);
  let missing = await missingOn();
  const limit = Date.now() + 15 * 60_000;
  let snapped = false;
  while (missing.length && Date.now() < limit) {
    await new Promise((r) => setTimeout(r, 250));
    missing = await missingOn();
    if (!snapped && Date.now() - sentAt > 40_000) {
      snapped = true;
      await A.screenshot({ path: path.join(OUT, "a-40s.png") });
      await B.screenshot({ path: path.join(OUT, "b-40s.png") });
      console.log("  shots in", OUT);
    }
    if (Date.now() % 15000 < 260) console.log(`  ${((Date.now() - sentAt) / 1000).toFixed(0)} s: ${missing.length} of the last 25 still to show`);
  }
  const lastAt = Date.now();
  if (profiles) {
    for (const [i, c] of profiles.entries()) fs.writeFileSync(path.join(OUT, `${i ? "ben" : "ann"}.cpuprofile`), JSON.stringify((await c.send("Profiler.stop")).profile));
    console.log("  profiles in", OUT);
  }
  console.log(`  bubbles drawn afresh on Ann's page: ${await A.evaluate(() => window.__added)}`);
  if (process.env.WHO) console.log("  by message:", JSON.stringify(await A.evaluate(() => window.__addedIds)));
  if (steps.length) {
    // Per message: queued wait (seal-start minus previous commit-acked), sealing, the round trip.
    const by = {};
    for (const [, at, , id, step] of steps) if (id !== "-") (by[id] ??= {})[step] = Number(at);
    const rows = Object.values(by).filter((r) => r["seal-start"] && r["commit-acked"]).sort((a, b) => a["seal-start"] - b["seal-start"]);
    const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] ?? 0; };
    const gaps = rows.slice(1).map((r, i) => r["seal-start"] - rows[i]["commit-acked"]);
    console.log(`  per send: seal ${med(rows.map((r) => r.sealed - r["seal-start"]))} ms, sealed→sent ${med(rows.map((r) => r["commit-sent"] - r.sealed))} ms, round trip ${med(rows.map((r) => r["commit-acked"] - r["commit-sent"]))} ms, between ${med(gaps)} ms`);
  }
  if (took.length) { const s = [...took].sort((a, b) => a - b); console.log(`  commit round trip: median ${s[Math.floor(s.length / 2)].toFixed(0)} ms, 90% ${s[Math.floor(s.length * 0.9)].toFixed(0)} ms`); }
  if (commits.length) console.log(`  Ann's commits: ${commits.length}, first ${((commits[0] - t0) / 1000).toFixed(1)} s in, 50% at ${((commits[Math.floor(commits.length / 2)] - t0) / 1000).toFixed(1)} s, last ${((commits[commits.length - 1] - t0) / 1000).toFixed(1)} s`);
  const arrived = await B.evaluate(() => window.__arrived);
  const lags = Object.entries(arrived).map(([n, at]) => [Number(n), at - sentTimes[Number(n)]]).filter(([n]) => sentTimes[n]).sort((a, b) => a[0] - b[0]);
  const q = (k) => lags.filter(([n]) => n <= N * k).slice(-1)[0]?.[1];
  // From reaching the server to showing on Ben's screen: the receiving side alone (the commits go out one at a time, in order).
  const fromServer = Object.entries(arrived).map(([n, at]) => at - (commits[Number(n) - 1] ?? at)).filter((x) => x >= 0).sort((a, b) => a - b);
  if (fromServer.length) console.log(`  server to Ben's screen: median ${fromServer[Math.floor(fromServer.length / 2)]} ms, 90% ${fromServer[Math.floor(fromServer.length * 0.9)]} ms, worst ${fromServer.at(-1)} ms`);
  if (lags.length) console.log(`  lag at 10%/50%/90%/last: ${[0.1, 0.5, 0.9, 1].map((k) => `${((q(k) ?? 0) / 1000).toFixed(1)}s`).join(" / ")}`);
  const waiting = await thread(B).getByText("Waiting for this message", { exact: false }).count();
  const lag = lastAt - sentAt;
  console.log(`last shown ${(lag / 1000).toFixed(1)} s after the last was sent; ${missing.length} not on screen, ${waiting} waiting`);
  fs.writeFileSync(path.join(OUT, "result.json"), JSON.stringify({ n: N, sendMs: sentAt - t0, lagMs: lag, missing: missing.length, waiting }));
  if (process.env.SCROLL) {
    // Bug 4: scrolling up through the long chat, as a wheel does, while the frames are timed. Older rows are drawn as the
    // top comes near; a frame that takes more than 50 ms is a visible stutter.
    await B.mouse.move(800, 400);
    const frames = await B.evaluate(async () => {
      const times = [];
      let last = performance.now();
      let on = true;
      const loop = (t) => {
        times.push(t - last);
        last = t;
        if (on) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const el = document.querySelector("[data-thread-scroll]");
      for (let i = 0; i < 60; i++) {
        el.dispatchEvent(new WheelEvent("wheel", { deltaY: -240, bubbles: true }));
        el.scrollBy({ top: -240 });
        await new Promise((r) => setTimeout(r, 40));
      }
      on = false;
      return times.slice(2);
    });
    const sorted = [...frames].sort((a, b) => a - b);
    const long = frames.filter((x) => x > 50).length;
    console.log(`  scrolling up: ${frames.length} frames, median ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} ms, 95% ${sorted[Math.floor(sorted.length * 0.95)].toFixed(1)} ms, ${long} over 50 ms, worst ${sorted.at(-1).toFixed(0)} ms`);
    fs.writeFileSync(path.join(OUT, "scroll.json"), JSON.stringify({ frames: frames.length, long, p95: sorted[Math.floor(sorted.length * 0.95)] }));
  }
  log(missing.length === 0, "every message arrived", missing.length ? `missing ${missing.slice(0, 8).join(",")}` : "");
  // The receiving side's budget: each message on Ben's screen within BUDGET of reaching the server. (From typing to Ben's
  // screen also counts Ann's own sending, which on one machine running both browsers and the server is the slower part.)
  const worst = fromServer.at(-1) ?? lag;
  log(worst <= BUDGET, `every message of a burst of ${N} shows within ${BUDGET / 1000} s of reaching the server`, `worst ${(worst / 1000).toFixed(1)} s; ${(lag / 1000).toFixed(1)} s from the last typed`);
  log(waiting === 0, "none left waiting");
} catch (e) {
  log(false, "burst run", String(e.message).split("\n")[0]);
} finally {
  await browser.close();
}
if (errors.length) console.log("page errors:", errors.slice(0, 3));
process.exit(failed ? 1 : 0);
