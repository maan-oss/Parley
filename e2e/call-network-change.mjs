// A one-to-one voice call whose route dies mid-call, as when a phone walks out of Wi-Fi: the ports of the route in use are
// blocked for good (iptables; the test needs root, and says so and stops without it). Ben's page is then told its network
// changed, as a phone's is (call-network.ts): Ben, the side that didn't place the call, asks Ada for a fresh route ("restart"),
// Ada restarts ICE, and both must hear each other again within a few seconds, where waiting for the browser to notice took
// eight. Also prints how long the ring took to reach Ben and how long after Accept both heard each other.
// NOTIFY=A tells Ada's page instead (the side that placed the call restarts at once); NOTIFY=none tells nobody.
import { chromium } from "playwright-core";
import { execSync } from "node:child_process";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => { if (!ok) process.exitCode = 1; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`); };
const ctxs = await Promise.all([1, 2].map(() => browser.newContext({ viewport: { width: 1100, height: 760 } })));
for (const c of ctxs) await c.addInitScript(() => { window.__pcs = []; const N = window.RTCPeerConnection; window.RTCPeerConnection = class extends N { constructor(...a) { super(...a); window.__pcs.push(this); } }; });
const [A, B] = await Promise.all(ctxs.map((c) => c.newPage()));
const rules = [];
const block = (port) => { for (const r of [`INPUT -p udp --dport ${port} -j DROP`, `OUTPUT -p udp --sport ${port} -j DROP`, `INPUT -p udp --sport ${port} -j DROP`, `OUTPUT -p udp --dport ${port} -j DROP`]) { execSync(`iptables -I ${r}`); rules.push(r); } };
const unblock = () => { for (const r of rules.splice(0)) try { execSync(`iptables -D ${r}`); } catch {} };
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
const energy = (page) => page.evaluate(async () => { let e = 0; for (const pc of window.__pcs) { if (pc.connectionState === "closed") continue; for (const r of pc.getReceivers()) { if (r.track.kind !== "audio") continue; (await r.getStats()).forEach((s) => { if (s.type === "inbound-rtp") e += s.totalAudioEnergy ?? 0; }); } } return e; });
const ports = (page) => page.evaluate(async () => { const out = []; for (const pc of window.__pcs) { if (pc.connectionState === "closed") continue; const st = await pc.getStats(); let pair = null; st.forEach((s) => { if (s.type === "transport" && s.selectedCandidatePairId) pair = st.get(s.selectedCandidatePairId); }); if (pair) { const l = st.get(pair.localCandidateId); const r = st.get(pair.remoteCandidateId); out.push({ l: l?.port, lp: l?.protocol, r: r?.port, ct: l?.candidateType }); } } return out; });
async function bothHear(timeout) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const a1 = await energy(A), b1 = await energy(B); await A.waitForTimeout(600); const a2 = await energy(A), b2 = await energy(B);
    if (a2 - a1 > 1e-6 && b2 - b1 > 1e-6) return Date.now() - t0;
  }
  return -1;
}
try {
  try { execSync("iptables -S", { stdio: "ignore" }); } catch { console.log("SKIP needs root and iptables to cut a route"); process.exit(0); }
  const ADA = { name: "Ada Net", handle: `adn${R}`, pw: "net-Pass-1" }, BEN = { name: "Ben Net", handle: `ben${R}`, pw: "net-Pass-2" };
  await signUp(A, ADA); await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const tCall = Date.now();
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  const tRing = Date.now();
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  const tAcc = Date.now();
  const hearAt = await bothHear(20000);
  console.log(`tap to ring ${tRing - tCall} ms; accept to both hearing ${hearAt < 0 ? "never" : Date.now() - tAcc} ms`);
  const pa = await ports(A), pb = await ports(B);
  console.log("routes", JSON.stringify(pa), JSON.stringify(pb));
  for (const p of [...pa, ...pb]) if (p.lp === "udp") block(p.l);
  const tDrop = Date.now();
  const NOTIFY = process.env.NOTIFY ?? "B";
  if (NOTIFY !== "none") await (NOTIFY === "B" ? B : A).evaluate(() => window.dispatchEvent(new Event("online")));
  const back = await bothHear(35000);
  const took = Date.now() - tDrop;
  log(back >= 0 && (NOTIFY === "none" || took < 5000), `both hear each other again after the route died (${NOTIFY === "none" ? "nobody told" : `${NOTIFY === "B" ? "Ben" : "Ada"} told the network changed`})`, back < 0 ? "never" : `${took} ms after the drop`);
  console.log("new routes", JSON.stringify(await ports(A)), JSON.stringify(await ports(B)));
  log((await A.locator("text=/Call ended|Call failed|Couldn.t connect/").count()) === 0, "the call is still on, never ended");
} catch (e) {
  log(false, "stopped", e.message.split("\n")[0]);
} finally { unblock(); await browser.close(); }
