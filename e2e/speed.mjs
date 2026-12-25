// How fast Parley feels, measured: opening the app signed in (to the chat list on screen), opening a chat from the list, a
// message from Enter to the other screen (one at a time, as people write), and a call from the tap to the other phone ringing
// and from Accept to both hearing each other. Prints medians and the worst; SPEED_OUT writes them as JSON. Run before and after
// a change to see what moved. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ROUNDS = Number(process.env.ROUNDS ?? 3);
const MESSAGES = Number(process.env.MESSAGES ?? 15);
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ARGS });
const ctxs = await Promise.all([1, 2].map(() => browser.newContext({ viewport: { width: 1100, height: 760 } })));
for (const c of ctxs)
  await c.addInitScript(() => {
    window.__pcs = [];
    const N = window.RTCPeerConnection;
    window.RTCPeerConnection = class extends N {
      constructor(...a) {
        super(...a);
        window.__pcs.push(this);
        this.addEventListener("connectionstatechange", () => { if (this.connectionState === "connected" && !window.__connAt) window.__connAt = Date.now(); });
      }
    };
  });
const [A, B] = await Promise.all(ctxs.map((c) => c.newPage()));
// TIMING: where the time goes (lib/client-timing.ts), as the first time each step is seen after the start of each measure.
const steps = [];
if (process.env.TIMING) {
  for (const [p, who] of [[A, "ann"], [B, "ben"]]) {
    await p.addInitScript((w) => { window.__parleyTiming = true; window.__parleyWho = w; }, who);
    p.on("console", (m) => { const t = m.text(); if (t.startsWith("[client-timing]")) { const [, at, w, , step, label] = t.split(" "); steps.push({ at: Number(at), who: w, step: step + (label && step.startsWith("call.") ? ":" + label : "") }); } });
  }
}
const breakdown = (name, starts) => {
  if (!process.env.TIMING) return;
  const by = {};
  starts.forEach((t0, i) => {
    const end = starts[i + 1] ?? Infinity;
    const seen = new Set();
    for (const s of steps) {
      const k = `${s.who} ${s.step}`;
      if (s.at < t0 || s.at >= end || seen.has(k)) continue;
      seen.add(k);
      (by[k] ??= []).push(s.at - t0);
    }
  });
  console.log(`-- ${name}`);
  for (const [k, v] of Object.entries(by).sort((a, b) => med(a[1]) - med(b[1]))) console.log(`  ${String(med(v)).padStart(6)} ms  ${k}  (${v.length})`);
};
const ANN = { name: "Ann Speed", handle: `anns${R}`, pw: "speed-Pass-1" };
const BEN = { name: "Ben Speed", handle: `bens${R}`, pw: "speed-Pass-2" };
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
const energy = (page) => page.evaluate(async () => {
  let e = 0;
  for (const pc of window.__pcs) { if (pc.connectionState === "closed") continue; for (const r of pc.getReceivers()) { if (r.track.kind !== "audio") continue; (await r.getStats()).forEach((s) => { if (s.type === "inbound-rtp") e += s.totalAudioEnergy ?? 0; }); } }
  return e;
});
async function bothHearAt(a, b) {
  const t0 = Date.now();
  let lastA = await energy(a), lastB = await energy(b);
  let aAt = 0, bAt = 0;
  while (Date.now() - t0 < 25000 && !(aAt && bAt)) {
    await a.waitForTimeout(100);
    const ea = await energy(a), eb = await energy(b);
    if (!aAt && ea - lastA > 1e-6) aAt = Date.now();
    if (!bAt && eb - lastB > 1e-6) bAt = Date.now();
    lastA = ea; lastB = eb;
  }
  return aAt && bAt ? Math.max(aAt, bAt) : 0;
}
const med = (xs) => { const s = [...xs].filter((x) => x > 0).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : -1; };
const worst = (xs) => Math.max(...xs);
const out = {};
const composer = (p) => p.getByLabel("Message", { exact: true });
try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();
  await composer(A).fill(`hello ${R}`);
  await composer(A).press("Enter");
  await B.goto(chatUrl);
  await B.locator("[data-bubble]", { hasText: `hello ${R}` }).waitFor({ timeout: T });
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  if (await accept.count()) await accept.click();

  // 1. Opening the app, signed in: from the start of the load to the chat list on screen.
  const loads = [];
  for (let i = 0; i < ROUNDS; i++) {
    await B.goto(`${BASE}/chats`, { waitUntil: "commit" });
    await B.locator("a[data-row]").first().waitFor({ timeout: T });
    loads.push(Math.round(await B.evaluate(() => performance.now())));
  }
  out.openApp = { median: med(loads), worst: worst(loads) };
  // 2. A chat opened from the list: tap to its messages on screen.
  const opens = [];
  for (let i = 0; i < ROUNDS; i++) {
    await B.goto(`${BASE}/chats`);
    await B.locator("a[data-row]").first().waitFor({ timeout: T });
    await B.waitForTimeout(800);
    const t = Date.now();
    await B.locator("a[data-row]").first().click();
    await B.locator("[data-bubble]").first().waitFor({ timeout: T });
    opens.push(Date.now() - t);
  }
  out.openChat = { median: med(opens), worst: worst(opens) };
  // 3. Messages one at a time, both chats open: Enter to the other screen.
  await B.goto(chatUrl);
  await B.locator("[data-bubble]").first().waitFor({ timeout: T });
  await B.evaluate((r) => {
    window.__got = {};
    const re = new RegExp(`speed ${r} (\\d+) end`, "g");
    new MutationObserver(() => {
      for (const m of (document.querySelector("main") ?? document.body).textContent.replace(/\s+/g, " ").matchAll(re)) window.__got[m[1]] ??= Date.now();
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }, R);
  const sent = {};
  for (let i = 1; i <= MESSAGES; i++) {
    await composer(A).fill(`speed ${R} ${i} end`);
    sent[i] = Date.now();
    await composer(A).press("Enter");
    await A.waitForTimeout(1200);
  }
  await B.waitForTimeout(3000);
  const got = await B.evaluate(() => window.__got);
  const lat = Object.keys(sent).map((i) => (got[i] ? got[i] - sent[i] : 99999));
  out.message = { median: med(lat), worst: worst(lat), missing: lat.filter((x) => x === 99999).length };
  for (const t of Object.values(got)) steps.push({ at: t, who: "ben", step: "on-screen" });
  steps.sort((a, b) => a.at - b.at);
  breakdown("message", Object.values(sent));
  // 4. Calls: the tap to Ben's phone ringing, and Accept to both hearing each other. (SKIP_CALLS=1 leaves them out.)
  const rings = [], connects = [], hears = [], taps = [], yeses = [];
  if (!process.env.SKIP_CALLS) {
  for (let i = 0; i < ROUNDS; i++) {
    await A.goto(chatUrl);
    await B.goto(`${BASE}/chats`);
    await B.locator("a[data-row]").first().waitFor({ timeout: T });
    await B.waitForTimeout(1500);
    const tap = Date.now();
    taps.push(tap);
    await A.getByRole("button", { name: "Call", exact: true }).click();
    await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
    const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
    await ring.waitFor({ timeout: T });
    rings.push(Date.now() - tap);
    await B.waitForTimeout(1500);
    await Promise.all([A, B].map((p) => p.evaluate(() => (window.__connAt = 0))));
    const yes = Date.now();
    yeses.push(yes);
    await ring.getByRole("button", { name: "Accept", exact: true }).click();
    const heard = await bothHearAt(A, B);
    hears.push(heard ? heard - yes : 99999);
    // Connected: both sides' connections up (the stand-in microphone only beeps now and then, so "heard" rounds up to it).
    const [ca, cb] = await Promise.all([A, B].map((p) => p.evaluate(() => window.__connAt)));
    connects.push(ca && cb ? Math.max(ca, cb) - yes : 99999);
    await A.getByRole("button", { name: "End call", exact: true }).click({ timeout: T });
    await A.waitForTimeout(2500);
  }
  out.callRings = { median: med(rings), worst: worst(rings) };
  out.callConnects = { median: med(connects), worst: worst(connects) };
  out.callHeard = { median: med(hears), worst: worst(hears) };
  breakdown("call from the tap", taps);
  breakdown("call from Accept", yeses);
  }
} catch (e) {
  out.error = e.message.split("\n")[0];
} finally {
  await browser.close();
}
for (const [k, v] of Object.entries(out)) console.log(`${k}: ${JSON.stringify(v)}`);
if (process.env.SPEED_OUT) fs.writeFileSync(process.env.SPEED_OUT, JSON.stringify(out, null, 1));
process.exit(out.error ? 1 : 0);
