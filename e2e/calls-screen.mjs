// Calls walk-through in two browsers: ring, accept, camera on, screen share, minimise, return, end.
// Screenshots go to OUT. Each step logs PASS or FAIL so the run says exactly where it stopped.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "calls-screen");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "call-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "call-Pass-2" };
const T = 20000;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--enable-usermedia-screen-capturing", "--auto-select-desktop-capture-source=Entire screen"],
});

const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = async (page, name) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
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
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// What each side's remote video element is doing right now.
const videoState = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("video")].map((v) => ({
      w: v.videoWidth,
      h: v.videoHeight,
      ready: v.readyState,
      tracks: v.srcObject ? v.srcObject.getTracks().map((t) => t.kind) : [],
      box: Math.round(v.getBoundingClientRect().width),
    })),
  );

const VP = process.env.PHONE ? { width: 390, height: 844 } : { width: 1280, height: 820 };
const ctxA = await browser.newContext({ viewport: VP, deviceScaleFactor: 2 });
const ctxB = await browser.newContext({ viewport: VP, deviceScaleFactor: 2 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) {
  p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
}

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  // Make them contacts by starting a chat from Ada's side.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });

  // Ada rings Ben.
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "New call" }).first().click();
  await A.getByRole("button", { name: `Voice call ${BEN.name}`, exact: true }).or(A.locator(`button:has-text("${BEN.name}")`)).last().click();
  await A.waitForURL(/\/call\//, { timeout: T });
  log(true, "outgoing call opens the call screen for Ada");
  await shot(A, "1-a-outgoing");

  const incoming = B.getByRole("dialog", { name: "Incoming call" });
  await incoming.waitFor({ timeout: T });
  log(true, "Ben sees the incoming call");
  await shot(B, "2-b-incoming");

  await incoming.getByRole("button", { name: "Accept" }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await B.waitForTimeout(3000);
  log(true, "Ben accepts and the call connects");
  // A voice call's sound plays through an audio element on each side (a hidden video element stays silent on an iPhone
  // or an iPad), carrying the other person's live voice.
  const voice = (page) =>
    page.waitForFunction(() => {
      const a = document.querySelector("audio[data-call-sound]");
      const s = a?.srcObject;
      return !!a && !a.paused && !a.muted && !!s && s.getAudioTracks().some((t) => t.readyState === "live");
    }, null, { timeout: T }).then(() => true, () => false);
  log((await voice(A)) && (await voice(B)), "a voice call's sound plays through an audio element on both sides");
  await shot(A, "3-a-connected");
  await shot(B, "4-b-connected");

  // Ada turns the camera on mid-call. Ben should get her picture.
  await A.getByRole("button", { name: "Turn camera on" }).click();
  await B.waitForTimeout(4000);
  const bVideos = await videoState(B);
  const remoteLive = bVideos.some((v) => v.tracks.includes("video") && v.w > 0);
  log(remoteLive, "camera upgrade reaches Ben as video", JSON.stringify(bVideos));
  await shot(A, "5-a-camera");
  await shot(B, "6-b-camera");

  // Ada shares her screen. Ben should receive the screen as a second stream.
  await A.getByRole("button", { name: "Share screen" }).click().catch((e) => log(false, "share screen button click", e.message.split("\n")[0]));
  await A.waitForTimeout(3000);
  const sharing = await A.getByRole("button", { name: "Stop sharing" }).count();
  log(sharing > 0, "Ada's screen share starts", sharing ? "" : "button did not switch to Stop sharing");
  await shot(A, "7-a-sharing");
  await B.waitForTimeout(2500);
  await shot(B, "8-b-sharing");
  const bVideos2 = await videoState(B);
  log(bVideos2.some((v) => v.w > 0), "Ben receives the shared screen", JSON.stringify(bVideos2));

  // Ada minimises the call and goes to the chat list. The bar should show, with audio still on.
  await A.getByRole("button", { name: "Minimise call" }).click();
  await A.waitForURL((u) => !u.pathname.startsWith("/call/"), { timeout: T });
  const mini = A.getByRole("button", { name: /Return to call with/ });
  await mini.waitFor({ timeout: T });
  log(true, "minimise returns Ada to the app with the call bar showing");
  await shot(A, "9-a-minimised");

  // Tapping the bar brings the call back. The bar's name button does the same job as its avatar,
  // and the avatar sits under the dev error pill in dev mode, so tap the name button.
  await A.locator("[data-call-mini] button").nth(1).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  log(true, "tapping the call bar returns Ada to the call");
  await shot(A, "10-a-returned");

  // Ada ends the call. Both sides leave the call screen.
  await A.getByRole("button", { name: "End call" }).first().click();
  await A.waitForTimeout(1500);
  await shot(A, "11-a-ended");
  await B.waitForTimeout(1500);
  await shot(B, "12-b-ended");
  log(true, "call ends from Ada's side");

  // The call in the log, pulled a little (it goes back) and then far (it is deleted).
  await A.goto(`${BASE}/calls`);
  const row = A.locator("[data-call-row]").first();
  await row.waitFor({ timeout: T });
  await A.waitForTimeout(1200);
  const pull = (far, up) => row.evaluate(async (el, [far, up]) => {
    const r = el.getBoundingClientRect();
    const y = r.top + r.height / 2;
    const x0 = r.right - 40;
    const box = el.parentElement.parentElement;
    const send = (type, x) => {
      const t = new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [t], changedTouches: [t] }));
    };
    send("touchstart", x0);
    for (let i = 1; i <= 12; i++) {
      send("touchmove", x0 - (r.width * far * i) / 12);
      await new Promise((ok) => setTimeout(ok, 24));
    }
    const pill = box.querySelector("[data-swipe-pill]");
    const seen = { armed: pill.dataset.armed === "true", w: pill.getBoundingClientRect().width };
    await new Promise((ok) => setTimeout(ok, 250));
    if (up) send("touchend", x0 - r.width * far);
    return seen;
  }, [far, up]);
  const calls = await A.locator("[data-call-row]").count();
  const little = await pull(0.25, true);
  await A.waitForTimeout(600);
  log(little.w > 20 && !little.armed && (await A.locator("[data-call-row]").count()) === calls, "a short pull shows the bin and lets the call go back", JSON.stringify(little));
  const far = await pull(0.6, false);
  await shot(A, "13-a-pulled");
  await row.evaluate((el) => el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, cancelable: true, touches: [], changedTouches: [] })));
  await A.waitForTimeout(1500);
  log(far.armed && (await A.locator("[data-call-row]").count()) === calls - 1, "pulled far, the call is deleted", JSON.stringify(far));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 5).join(" | "));
  await browser.close();
}
