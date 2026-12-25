// Group call catch-up: someone who joins is heard by everyone, even by a page that missed their arrival. Ada starts a group
// voice call, Ben answers, and Cy joins later from the chat's banner while Ada's event stream is down (its group events are
// lost for 6 seconds, then the stream drops and opens again). Ada must still seat Cy and hear him: the stream sends the call
// events she missed once it is back (lib/server/bus.ts, missedSince), and the call checks itself against the server every few
// seconds (GroupCallController.resync). Hearing is measured from each live audio receiver's totalAudioEnergy (the fake
// microphone's beep decoded), not just packets arriving, so media that arrives but can't be decrypted counts as silence.
// DROP (default A) and RECONNECT (default 1) choose who loses events and whether their stream drops; PLAIN makes those
// browsers unable to encrypt frames, so the call moves to direct connections (mesh) when they join.
import { chromium } from "playwright-core";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Hear", handle: `adah${R}`, pw: "hear-Pass-1" };
const BEN = { name: "Ben Hear", handle: `benh${R}`, pw: "hear-Pass-2" };
const CY = { name: "Cy Hear", handle: `cyh${R}`, pw: "hear-Pass-3" };
const GROUP = `Hear ${R}`;
const T = 45000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => { if (!ok) process.exitCode = 1; console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`); };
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
const ctxs = await Promise.all([1, 2, 3].map(() => browser.newContext({ viewport: { width: 1280, height: 820 } })));
for (const c of ctxs) await c.addInitScript(() => {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native { constructor(...a) { super(...a); window.__pcs.push(this); } };
});
const PLAIN = process.env.PLAIN ?? "";
const DROP = process.env.DROP ?? "A";
for (const [i, c] of ctxs.entries()) if (DROP.includes("ABC"[i])) await c.addInitScript(() => {
  const Native = window.EventSource;
  window.EventSource = class extends Native {
    constructor(...a) { super(...a); window.__es = this; }
    // A lost event is never seen by the page, so the stream's last event id the page reads stays at the last one it had.
    set onmessage(fn) { super.onmessage = (e) => { if (Date.now() < (window.__dropUntil ?? 0) && e.data.includes('"type":"group"')) { window.__dropped = (window.__dropped ?? 0) + 1; (window.__lost ??= new Set()).add(e.lastEventId); return; } if (window.__lost?.has(e.lastEventId)) e = new MessageEvent("message", { data: e.data, lastEventId: window.__goodId ?? "" }); else window.__goodId = e.lastEventId; fn(e); }; }
    get onmessage() { return super.onmessage; }
  };
});
for (const [i, c] of ctxs.entries()) if (PLAIN.includes("ABC"[i])) await c.addInitScript(() => { delete window.RTCRtpScriptTransform; });
const [A, B, C] = await Promise.all(ctxs.map((c) => c.newPage()));
const t0 = Date.now();
const energy = (page) => page.evaluate(async () => {
  const out = [];
  for (const pc of window.__pcs) {
    if (pc.connectionState === "closed") continue;
    for (const r of pc.getReceivers()) {
      if (r.track.kind !== "audio" || r.track.readyState !== "live") continue;
      let e = 0, pk = 0, conc = 0, samples = 0;
      (await r.getStats()).forEach((s) => { if (s.type === "inbound-rtp") { e = s.totalAudioEnergy ?? 0; pk = s.packetsReceived ?? 0; conc = s.concealedSamples ?? 0; samples = s.totalSamplesReceived ?? 0; } });
      out.push({ id: r.track.id.slice(0, 6), e, pk, conc, samples });
    }
  }
  return out;
});
async function heard(page, who, want) {
  const a = await energy(page);
  await page.waitForTimeout(2000);
  const b = await energy(page);
  const rows = b.map((x) => { const p = a.find((y) => y.id === x.id); return { id: x.id, de: p ? x.e - p.e : x.e, dpk: p ? x.pk - p.pk : x.pk, dconc: p ? x.conc - p.conc : x.conc, dsamp: p ? x.samples - p.samples : x.samples }; });
  const loud = rows.filter((r) => r.de > 1e-6).length;
  log(loud >= want, `${who} hears ${want} others`, JSON.stringify(rows));
  return loud;
}
try {
  await signUp(A, ADA); await signUp(B, BEN); await signUp(C, CY);
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) { await A.getByPlaceholder("Search people").fill(who.handle); await A.getByText(who.name, { exact: false }).first().click(); }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  for (const P of [B, C]) { await P.goto(`${BASE}/chats/${chatId}`); await P.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click(); await P.locator("[data-safety-card]").waitFor({ state: "detached", timeout: T }); }
  await C.goto(`${BASE}/chats`);
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming group call" });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await A.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  const ringC = C.getByRole("dialog", { name: "Incoming group call" });
  // Cy ignores the ring and joins later from the chat's banner.
  await ringC.waitFor({ timeout: T }).catch(() => {});
  if (await ringC.count()) await ringC.getByRole("button", { name: /Decline|Not now|Ignore/ }).first().click().catch(() => {});
  await A.waitForTimeout(2500);
  console.log("t", Date.now() - t0, "two in call");
  await heard(A, "Ada (2 in call)", 1);
  await heard(B, "Ben (2 in call)", 1);
  await C.goto(`${BASE}/chats/${chatId}`);
  const banner = C.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  for (const [i, P] of [A, B, C].entries()) if (DROP.includes("ABC"[i])) await P.evaluate((re) => { window.__dropUntil = Date.now() + 6000; if (re) setTimeout(() => { const es = window.__es; es.close(); es.onerror?.(new Event("error")); }, 6000); }, (process.env.RECONNECT ?? "1") === "1");
  const joinAt = Date.now();
  await banner.click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await C.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  // How soon each hears the newcomer: poll for up to 15 s.
  for (const [P, n] of [[A, "Ada"], [B, "Ben"], [C, "Cy"]]) {
    let got = 0;
    const start = Date.now();
    while (Date.now() - start < 25000) {
      const a = await energy(P); await P.waitForTimeout(700); const b = await energy(P);
      got = b.filter((x) => { const p = a.find((y) => y.id === x.id); return p && x.e - p.e > 1e-6; }).length;
      if (got >= 2) break;
    }
    log(got >= 2, `${n} hears both others after Cy joins`, `${got} loud, ${Date.now() - joinAt} ms after Cy tapped join`);
  }
  for (const [i, P] of [A, B, C].entries()) if (DROP.includes("ABC"[i])) console.log("ABC"[i], "dropped", await P.evaluate(() => window.__dropped ?? 0), "events; Cy tile:", await P.locator('[data-peer="Cy"]').count());
  await heard(A, "Ada final", 2); await heard(B, "Ben final", 2); await heard(C, "Cy final", 2);
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  process.exitCode = 1;
} finally { await browser.close(); }
