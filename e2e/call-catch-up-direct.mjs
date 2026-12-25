// A one-to-one call where the caller's event stream drops just as the other side answers: the answer (and the moment after it)
// never reaches the caller's page, then the stream opens again. The stream sends the call events missed meanwhile
// (lib/server/bus.ts, missedSince, from the hello's or the last call event's id), so the call still connects and each side
// hears the other: the fake microphone's beep decoded on both sides (totalAudioEnergy), not just packets arriving.
import { chromium } from "playwright-core";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => { if (!ok) process.exitCode = 1; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`); };
const ADA = { name: "Ada One", handle: `ado${R}`, pw: "one-Pass-1" };
const BEN = { name: "Ben One", handle: `beo${R}`, pw: "one-Pass-2" };
const ctxs = await Promise.all([1, 2].map(() => browser.newContext({ viewport: { width: 1100, height: 760 } })));
for (const c of ctxs) await c.addInitScript(() => {
  window.__pcs = [];
  const N = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends N { constructor(...a) { super(...a); window.__pcs.push(this); } };
  const E = window.EventSource;
  window.EventSource = class extends E {
    constructor(...a) { super(...a); window.__es = this; window.__esUrls = [...(window.__esUrls ?? []), a[0]]; }
    // A lost event is never seen by the page, so the stream's last event id the page reads stays at the last one it had.
    set onmessage(fn) { super.onmessage = (e) => { const drop = Date.now() < (window.__dropUntil ?? 0) && e.data.includes('"type":"call"'); if (drop) { window.__dropped = (window.__dropped ?? 0) + 1; (window.__lost ??= new Set()).add(e.lastEventId); return; } if (window.__lost?.has(e.lastEventId)) e = new MessageEvent("message", { data: e.data, lastEventId: window.__goodId ?? "" }); else window.__goodId = e.lastEventId; fn(e); }; }
    get onmessage() { return super.onmessage; }
  };
});
const [A, B] = await Promise.all(ctxs.map((c) => c.newPage()));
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
try {
  await signUp(A, ADA); await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  // Ada's stream goes quiet now, for 3 s, then drops and comes back.
  await A.evaluate(() => { window.__dropUntil = Date.now() + 3000; setTimeout(() => { const es = window.__es; es.close(); es.onerror?.(new Event("error")); }, 3000); });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  const t0 = Date.now();
  await B.waitForURL(/\/call\//, { timeout: T });
  let ok = false;
  while (Date.now() - t0 < 25000) {
    const a1 = await energy(A), b1 = await energy(B);
    await A.waitForTimeout(800);
    const a2 = await energy(A), b2 = await energy(B);
    if (a2 - a1 > 1e-6 && b2 - b1 > 1e-6) { ok = true; break; }
  }
  console.log("Ada dropped", await A.evaluate(() => window.__dropped ?? 0), "call events; streams opened:", JSON.stringify(await A.evaluate(() => (window.__esUrls ?? []).map((u) => u.replace(/client=[^&]+&?/, "")))));
  log(ok, "the call connects and both hear each other after Ada's stream dropped as Ben answered", `${Date.now() - t0} ms`);
} catch (e) {
  log(false, "stopped", e.message.split("\n")[0]);
} finally { await browser.close(); }
