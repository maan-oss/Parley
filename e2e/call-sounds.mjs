// The sounds of a call (components/parley/call-sounds.tsx, tones.ts). Ada calls Ben by voice. Ada hears a pulse while the
// call is placed and then the ringing tone; Ben hears his ring. Ben accepts: both hear the two notes of connecting. Ada hangs
// up: both hear the two notes of the end. Ada calls again and Ben declines: Ada hears "declined". There is nothing to hear
// in a test, so each page's oscillators are recorded with their pitch (the sounds are made with the Web Audio API) and each
// sound is known by its pitches. Then the same with the caller's audio left asleep, and left stalled, before the call: the
// ringing tone must come all the same. Needs PARLEY_URL only.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Tone", handle: `adatone${R}`, pw: "tone-Pass-1" };
const BEN = { name: "Ben Tone", handle: `bentone${R}`, pw: "tone-Pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Every oscillator the page starts, with its first pitch, when it was made, and which of the page's audio contexts it is on
// (they are kept in the order they were made).
const SPY = () => {
  window.__tones = [];
  window.__audio = [];
  const AC = window.AudioContext;
  if (!AC) return;
  window.AudioContext = class extends AC {
    constructor(...args) {
      super(...args);
      window.__audio.push(this);
    }
  };
  const make = AC.prototype.createOscillator;
  AC.prototype.createOscillator = function () {
    const osc = make.call(this);
    const entry = { f: 0, at: performance.now(), on: window.__audio.indexOf(this) };
    window.__tones.push(entry);
    const set = osc.frequency.setValueAtTime.bind(osc.frequency);
    osc.frequency.setValueAtTime = (v, t) => {
      if (!entry.f) entry.f = Math.round(v);
      return set(v, t);
    };
    const start = osc.start.bind(osc);
    osc.start = (t) => {
      if (!entry.f) entry.f = Math.round(osc.frequency.value);
      return start(t);
    };
    return osc;
  };
  // A ringtone is a recording now (ringtone-sounds.ts), played from a buffer, not notes: each one started counts as RING.
  const buffer = AC.prototype.createBufferSource;
  AC.prototype.createBufferSource = function () {
    const src = buffer.call(this);
    const start = src.start.bind(src);
    src.start = (...args) => {
      window.__tones.push({ f: 1, at: performance.now(), on: window.__audio.indexOf(this) });
      return start(...args);
    };
    return src;
  };
};
const RING = 1;
const mark = (page) => page.evaluate(() => window.__tones.length);
const since = (page, from) => page.evaluate((n) => window.__tones.slice(n).map((t) => t.f), from);
// Waits until the page has made every one of these pitches since `from`.
async function hears(page, from, pitches, ms = 8000) {
  const until = Date.now() + ms;
  let got = [];
  while (Date.now() < until) {
    got = await since(page, from);
    if (pitches.every((p) => got.includes(p))) return { ok: true, got };
    await page.waitForTimeout(150);
  }
  return { ok: false, got };
}
const check = (label, r) => log(r.ok, label, r.ok ? "" : `heard ${[...new Set(r.got)].join(", ") || "nothing"}`);
// The page's audio as a phone can leave it under a call. "asleep": suspended, and asking it to wake does nothing.
// "stalled": it says it is running, but it is suspended and its clock stands still. Returns how many contexts the page
// has made so far: a sound on one made after that is a sound that can be heard.
const stick = (page, how) =>
  page.evaluate(async (how) => {
    for (const c of window.__audio) {
      if (c.__stuck || c.state === "closed") continue;
      c.__stuck = true;
      await c.suspend().catch(() => {});
      c.resume = () => Promise.resolve();
      if (how === "stalled") {
        const at = c.currentTime;
        Object.defineProperty(c, "state", { get: () => "running" });
        Object.defineProperty(c, "currentTime", { get: () => at });
      }
    }
    return window.__audio.length;
  }, how);
// Waits until the page has made every one of these pitches, since `from`, on audio made after the first `stuck` contexts.
async function hearsAfresh(page, from, stuck, pitches, ms = 9000) {
  const until = Date.now() + ms;
  let got = [];
  while (Date.now() < until) {
    got = await page.evaluate(([n, stuck]) => window.__tones.slice(n).filter((t) => t.on >= stuck).map((t) => t.f), [from, stuck]);
    if (pitches.every((p) => got.includes(p))) return { ok: true, got };
    await page.waitForTimeout(150);
  }
  return { ok: false, got };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const ctxA = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const ctxB = await browser.newContext({ viewport: { width: 1000, height: 700 } });
await ctxA.addInitScript(SPY);
await ctxB.addInitScript(SPY);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(`Ada: ${e.message}`));
B.on("pageerror", (e) => errors.push(`Ben: ${e.message}`));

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

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  // Ben has tapped his page (signing up), so its audio is awake and his ring can sound.
  await B.goto(`${BASE}/chats`);
  await B.locator("body").click({ position: { x: 500, y: 350 } });

  // 1. Ada calls. The pulse while it is placed (392), then the ringing tone (400 and 450 together).
  await A.goto(`${BASE}/chats/${chatId}`);
  let a0 = await mark(A);
  let b0 = await mark(B);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  check("the caller hears the ringing tone once the other phone rings", await hears(A, a0, [400, 450], 15000));
  const placed = await since(A, a0);
  log(placed.indexOf(392) >= 0 ? placed.indexOf(392) < placed.indexOf(400) : true, "a pulse sounds first if the call takes a moment to place", placed.includes(392) ? "pulse heard" : "the call was placed at once");
  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  check("the one being called hears the ring", await hears(B, b0, [RING]));

  // 2. Ben accepts: both hear the call connect (two notes up).
  a0 = await mark(A);
  b0 = await mark(B);
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  check("the caller hears the call connect", await hears(A, a0, [523, 784], 15000));
  check("the one called hears the call connect", await hears(B, b0, [523, 784], 15000));
  await A.waitForTimeout(3200);
  const stillRinging = (await since(A, a0)).filter((f) => f === 400 || f === 450).length;
  a0 = await mark(A);
  await A.waitForTimeout(3200);
  log((await since(A, a0)).every((f) => f !== 400 && f !== 450), "the ringing tone has stopped once the call is on", `${stillRinging} ring pitches just after answering`);

  // 3. Ada hangs up: both hear the end (two notes down).
  a0 = await mark(A);
  b0 = await mark(B);
  await A.getByRole("button", { name: "End call", exact: true }).click();
  check("the one who hangs up hears the call end", await hears(A, a0, [587, 392]));
  check("the other one hears the call end", await hears(B, b0, [587, 392]));

  // 4. Ada calls again and Ben declines: Ada hears it turned down (440, then 330).
  await A.goto(`${BASE}/chats/${chatId}`);
  await B.goto(`${BASE}/chats`);
  await B.locator("body").click({ position: { x: 500, y: 350 } });
  a0 = await mark(A);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  const again = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await again.waitFor({ timeout: T });
  await hears(A, a0, [400, 450], 15000);
  a0 = await mark(A);
  await again.getByRole("button", { name: "Decline", exact: true }).click();
  check("the caller hears the call turned down", await hears(A, a0, [440, 330]));

  // 5 and 6. The first call on a phone sometimes rang without a sound: the page's audio was left asleep, or awake in name
  // only, when the call began. Ada's audio is put in each of those states before she calls; the ringing tone must still
  // come, on audio the page makes afresh (tones.ts, awake).
  for (const how of ["asleep", "stalled"]) {
    await A.goto(`${BASE}/chats/${chatId}`);
    await B.goto(`${BASE}/chats`);
    await B.locator("body").click({ position: { x: 500, y: 350 } });
    // A tap, so the page has its audio before the call (it is made at the first quiet moment after a tap).
    await A.locator("body").click({ position: { x: 500, y: 350 } });
    await A.waitForFunction(() => window.__audio.length > 0, null, { timeout: 8000 }).catch(() => {});
    const stuck = await stick(A, how);
    a0 = await mark(A);
    await A.getByRole("button", { name: "Call", exact: true }).click();
    await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
    await A.waitForURL(/\/call\//, { timeout: T });
    const ringing = B.getByRole("dialog", { name: "Incoming call", exact: true });
    await ringing.waitFor({ timeout: T });
    const r = await hearsAfresh(A, a0, stuck, [400, 450]);
    log(stuck > 0 && r.ok, `with the page's audio ${how} before the call, the caller still hears the ringing tone`, stuck === 0 ? "the page had no audio to put to sleep" : r.ok ? "" : `on fresh audio: ${[...new Set(r.got)].join(", ") || "nothing"}`);
    a0 = await mark(A);
    await ringing.getByRole("button", { name: "Decline", exact: true }).click();
    const d = await hearsAfresh(A, a0, stuck, [440, 330]);
    log(d.ok, `and, ${how}, the call turned down`, d.ok ? "" : `on fresh audio: ${[...new Set(d.got)].join(", ") || "nothing"}`);
  }

  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (err) {
  log(false, "the call-sounds run", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
}
console.log(process.exitCode ? "CALL-SOUNDS FAILED" : "CALL-SOUNDS OK");
