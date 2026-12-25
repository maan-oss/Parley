// A phone's upright picture on a computer (components/parley/call-screen.tsx, framed). Ada calls from a computer; Ben answers
// on a phone whose camera gives an upright picture (drawn here: the test browser's own camera is wide). On Ada's wide window
// Ben's picture stands as a card of its own shape, a phone's size at most, between the name and the keys, and is not made as
// tall as the window. A window stood upright fills with it as before, and so does one too low for a card. Folded into the
// call bar and opened again, it is the card from the first moment. Needs PARLEY_URL only. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-upright");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Wide", handle: `adawide${R}`, pw: "wide-Pass-1" };
const BEN = { name: "Ben Upright", handle: `benup${R}`, pw: "wide-Pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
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

// A camera that gives an upright picture, 720 by 1280: someone drawn, moving a little so there are always new frames.
const UPRIGHT_CAMERA = () => {
  const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async (c) => {
    const s = await real(c);
    if (!c || !c.video) return s;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    const g = canvas.getContext("2d");
    let t = 0;
    const draw = () => {
      t += 1;
      const bob = Math.sin(t / 24) * 8;
      g.fillStyle = "#cfcbc4";
      g.fillRect(0, 0, 720, 1280);
      g.fillStyle = "#8fa6bd";
      g.beginPath();
      g.ellipse(360, 1330 + bob, 330, 360, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#a9795a";
      g.fillRect(310, 800 + bob, 100, 150);
      g.beginPath();
      g.ellipse(360, 620 + bob, 185, 240, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1c1917";
      g.beginPath();
      g.ellipse(360, 470 + bob, 205, 170, 0, Math.PI, 0);
      g.fill();
      requestAnimationFrame(draw);
    };
    draw();
    const picture = canvas.captureStream(24).getVideoTracks()[0];
    for (const track of s.getVideoTracks()) {
      s.removeTrack(track);
      track.stop();
    }
    s.addTrack(picture);
    return s;
  };
};

// The other person's picture on the page: its own size, the box it is drawn in, how it is fitted, and the card round it.
const theirs = (page) =>
  page.evaluate(() => {
    const v = document.querySelector("video[data-call-picture]");
    if (!v || !v.videoWidth) return null;
    const r = v.getBoundingClientRect();
    const card = v.closest("[data-call-frame]");
    const keys = document.querySelector('button[aria-label="End call"]')?.getBoundingClientRect();
    return {
      w: v.videoWidth,
      h: v.videoHeight,
      left: Math.round(r.left),
      top: Math.round(r.top),
      bw: Math.round(r.width),
      bh: Math.round(r.height),
      fit: getComputedStyle(v).objectFit,
      card: !!card,
      round: card ? parseFloat(getComputedStyle(card).borderTopLeftRadius) : 0,
      keysTop: keys ? Math.round(keys.top) : null,
      ww: innerWidth,
      wh: innerHeight,
    };
  });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ARGS });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["camera", "microphone"] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ["camera", "microphone"] });
await ctxB.addInitScript(UPRIGHT_CAMERA);
const [A, B] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
A.on("pageerror", (e) => errors.push(`Ada: ${e.message}`));
B.on("pageerror", (e) => errors.push(`Ben: ${e.message}`));

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN)]);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call" });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });

  let p = null;
  for (let i = 0; i < 80; i++) {
    p = await theirs(A);
    if (p && p.w > 0 && p.card) break;
    await A.waitForTimeout(250);
  }
  await A.waitForTimeout(600);
  p = await theirs(A);
  await A.screenshot({ path: path.join(OUT, "1-computer.png") });
  log(!!p && p.w < p.h, "Ben's phone sends an upright picture", p ? `${p.w}×${p.h}` : "none");
  log(!!p && p.card && p.round >= 20, "on Ada's wide window it stands in a card with round corners", JSON.stringify(p));
  log(!!p && p.bh <= 720 && p.bh >= 380 && p.bh < p.wh - 150, "the card is a phone's size at most, not the window's height", p ? `${p.bw}×${p.bh} in ${p.ww}×${p.wh}` : "");
  log(!!p && Math.abs(p.bw / p.bh - p.w / p.h) < 0.02 && p.fit === "cover", "it has the picture's own shape, so nothing is cut or stretched", p ? `box ${(p.bw / p.bh).toFixed(3)}, picture ${(p.w / p.h).toFixed(3)}, ${p.fit}` : "");
  log(!!p && Math.abs(p.left + p.bw / 2 - p.ww / 2) <= 2 && p.top >= 70 && p.keysTop !== null && p.top + p.bh <= p.keysTop - 12, "it is in the middle, clear of the name and the keys", JSON.stringify(p));

  await A.setViewportSize({ width: 2560, height: 1271 });
  await A.waitForTimeout(700);
  p = await theirs(A);
  await A.screenshot({ path: path.join(OUT, "2-big-screen.png") });
  log(!!p && p.card && p.bh === 720, "on a big screen it stays a phone's height (720)", p ? `${p.bw}×${p.bh}` : "");

  await A.setViewportSize({ width: 820, height: 1100 });
  await A.waitForTimeout(700);
  p = await theirs(A);
  log(!!p && !p.card && p.bw === 820 && p.bh === 1100 && p.fit === "cover", "a window stood upright fills with the upright picture, as before", JSON.stringify(p));

  await A.setViewportSize({ width: 900, height: 420 });
  await A.waitForTimeout(700);
  p = await theirs(A);
  log(!!p && !p.card && p.fit === "contain", "a window too low for a card shows it whole, as before", JSON.stringify(p));

  // Folded into the call bar and opened again: the card from the first moment, never the picture filling the window.
  await A.setViewportSize({ width: 1440, height: 900 });
  await A.waitForTimeout(700);
  await A.getByRole("button", { name: "Minimise call", exact: true }).click();
  await A.getByRole("button", { name: /^Return to call with/ }).waitFor({ timeout: T });
  await A.waitForTimeout(900);
  await A.evaluate(() => {
    window.__filled = 0;
    const look = () => {
      const v = document.querySelector("video[data-call-picture]");
      const r = v?.getBoundingClientRect();
      if (r && r.width > innerWidth * 0.9 && r.height > innerHeight * 0.9) window.__filled += 1;
      if (performance.now() < window.__until) requestAnimationFrame(look);
    };
    window.__until = performance.now() + 2500;
    requestAnimationFrame(look);
  });
  await A.getByRole("button", { name: /^Return to call with/ }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  await A.waitForTimeout(2600);
  p = await theirs(A);
  const filled = await A.evaluate(() => window.__filled);
  await A.screenshot({ path: path.join(OUT, "3-back.png") });
  log(!!p && p.card && filled === 0, "back from the call bar it is the card at once", `${filled} frames with the picture filling the window`);
  const copies = await A.evaluate(() => [...document.body.children].filter((el) => el instanceof HTMLElement && el.inert && el.style.position === "fixed").length);
  log(copies === 0, "nothing of the fold is left on the page", `${copies} left`);

  await A.getByRole("button", { name: "End call", exact: true }).first().click().catch(() => {});
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0]);
  for (const [n, pg] of [["a", A], ["b", B]]) await pg.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
