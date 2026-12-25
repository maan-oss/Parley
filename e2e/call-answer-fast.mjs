// A one-to-one call answered from the offer sent while it rang (call-controller.ts sendEarly, answerHeld; lib/server/calls.ts
// respondCall's `answer`): the caller's offer reaches the other person's page while it rings, the answer goes with Accept, and
// the caller connects on it without sending its offer again. Then the same call answered on a second tab of the same browser
// opened while it rings: that tab can't open the offer the first tab opened already, so it answers the way it used to (its yes
// alone, then the caller's offer again), and the call still connects. Both sides must hear each other: the fake microphone's
// beep decoded (totalAudioEnergy), not just packets arriving.
import { chromium } from "playwright-core";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => { if (!ok) process.exitCode = 1; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`); };
const ADA = { name: "Ada Fast", handle: `adf${R}`, pw: "fast-Pass-1" };
const BEN = { name: "Ben Fast", handle: `bef${R}`, pw: "fast-Pass-2" };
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
    const E = window.EventSource;
    window.EventSource = class extends E {
      constructor(...a) {
        super(...a);
        this.addEventListener("message", (e) => { if (/"type":"call","event":\{"kind":"accepted"/.test(e.data) && !window.__acceptedAt) window.__acceptedAt = Date.now(); });
      }
    };
  });
const [A, B] = await Promise.all(ctxs.map((c) => c.newPage()));
// Every call step each page sends (app/api/call): what it was and when.
const steps = new Map();
const watch = (page, who) => page.on("request", (r) => {
  if (r.method() !== "POST" || !r.url().includes("/api/call")) return;
  let body = {};
  try { body = JSON.parse(r.postData() ?? "{}"); } catch {}
  steps.set(who, [...(steps.get(who) ?? []), { at: Date.now(), op: body.op, answer: !!body.answer }]);
});
watch(A, "A");
watch(B, "B");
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
async function bothHear(a, b) {
  const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    const a1 = await energy(a), b1 = await energy(b);
    await a.waitForTimeout(600);
    const a2 = await energy(a), b2 = await energy(b);
    if (a2 - a1 > 1e-6 && b2 - b1 > 1e-6) return true;
  }
  return false;
}
const reset = (pages) => Promise.all(pages.map((p) => p.evaluate(() => { window.__connAt = 0; window.__acceptedAt = 0; })));
try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();

  // 1. Answered from the offer sent while it rang.
  await reset([A, B]);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  // The caller's offer goes once its addresses are found (a second or so) while it rings.
  await B.waitForTimeout(2500);
  steps.clear();
  const tap = Date.now();
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  let heard = await bothHear(A, B);
  const [aConn, aAccepted] = await A.evaluate(() => [window.__connAt, window.__acceptedAt]);
  const bAnswer = (steps.get("B") ?? []).find((s) => s.op === "answer");
  log(!!bAnswer?.answer, "the answer to the caller's offer goes with Accept");
  const aSignalsBetween = (steps.get("A") ?? []).filter((s) => s.op === "signal" && s.at >= aAccepted && s.at <= aConn).length;
  log(aAccepted > 0 && aConn > 0 && aSignalsBetween === 0, "the caller connects on it without sending its offer again", `${aSignalsBetween} signals sent between "accepted" and connected`);
  log(heard, "both hear each other", `connected ${aConn ? aConn - tap : -1} ms after Accept`);
  await A.getByRole("button", { name: "End call", exact: true }).click({ timeout: T });
  await A.waitForTimeout(2500);

  // 2. A second tab of Ben's, opened while it rings, answers. The first tab has opened the caller's offer already.
  await A.goto(chatUrl);
  await B.goto(`${BASE}/chats`);
  await reset([A, B]);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await B.getByRole("dialog", { name: "Incoming call", exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const B2 = await ctxs[1].newPage();
  watch(B2, "B2");
  await B2.goto(`${BASE}/chats`);
  const ring2 = B2.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring2.waitFor({ timeout: T });
  await B2.waitForTimeout(800);
  steps.clear();
  await ring2.getByRole("button", { name: "Accept", exact: true }).click();
  heard = await bothHear(A, B2);
  const b2Answer = (steps.get("B2") ?? []).find((s) => s.op === "answer");
  log(heard, "answered on a second tab opened while it rang, both hear each other", b2Answer?.answer ? "it had the offer" : "the offer came again after the yes");
  // The ring there fades away once it hears the call was answered on the other tab.
  const stopped = await B.getByRole("dialog", { name: "Incoming call", exact: true }).waitFor({ state: "hidden", timeout: 5000 }).then(() => true, () => false);
  log(stopped, "the first tab stopped ringing");
  await A.getByRole("button", { name: "End call", exact: true }).click({ timeout: T });
} catch (e) {
  log(false, "stopped", e.message.split("\n")[0]);
} finally {
  await browser.close();
}
