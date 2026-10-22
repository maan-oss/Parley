// Video call effects, as WhatsApp's. Ada video-calls Ben. From the wand chip she opens the effects tray and picks Black &
// white: Ben's picture of her loses its colour. Blur goes behind her from Backgrounds, and Remove all effects gives the
// colour back. With Allow camera effects off (Settings → Privacy), the chip is gone. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-effects");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Fx", handle: `adafx${R}`, pw: "effects-pass-1" };
const BEN = { name: "Ben Fx", handle: `benfx${R}`, pw: "effects-pass-2" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--enable-unsafe-swiftshader"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    const extra = await fn();
    log(true, label, typeof extra === "string" ? extra : "");
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
}

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// How colourful the other person's picture is on this page: the average spread between a pixel's red, green and blue
// (0 for black and white). Read from the playing video that carries sound (the remote one; your own is muted).
const colour = (page) =>
  page.evaluate(() => {
    const v = [...document.querySelectorAll("video")].find((x) => !x.muted && x.videoWidth > 0);
    if (!v) return -1;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 36;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(v, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
    return sum / (d.length / 4);
  });

// Waits until the picture's colour passes the test, reading it a few times a second.
async function colourUntil(page, test, what) {
  const until = Date.now() + T;
  let last = -1;
  while (Date.now() < until) {
    last = await colour(page);
    if (last >= 0 && test(last)) return last;
    await page.waitForTimeout(300);
  }
  throw new Error(`${what} (colour ${last.toFixed(1)})`);
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1100, height: 760 } });
const [A, B] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN)]);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });

  // A video call, answered.
  await A.getByRole("button", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call" });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  let before = 0;
  await check("Ben sees Ada's picture in colour", async () => {
    before = await colourUntil(B, (c) => c > 12, "Ada's picture never showed in colour");
    return `colour ${before.toFixed(1)}`;
  });

  // The wand chip opens the tray, with Ada's own picture large and the looks under it.
  const tray = A.getByRole("dialog", { name: "Effects" });
  await check("the Effects chip opens the effects tray", async () => {
    await A.mouse.move(400, 300);
    await A.getByRole("button", { name: "Effects", exact: true }).click();
    await tray.waitFor({ timeout: T });
    await tray.getByRole("radio", { name: "None" }).first().waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "1-tray-filters");
  });

  await check("Black & white takes the colour out of Ben's picture of Ada", async () => {
    await tray.getByRole("radio", { name: "Black & white", exact: true }).click();
    const after = await colourUntil(B, (c) => c < Math.max(3, before * 0.2), "the picture kept its colour");
    await A.waitForTimeout(300);
    await shot(A, "2-black-and-white");
    await shot(B, "3-ben-sees-bw");
    return `colour ${after.toFixed(1)}`;
  });

  await check("Blur goes behind Ada from Backgrounds", async () => {
    await tray.getByRole("tab", { name: "Backgrounds", exact: true }).click();
    await tray.getByRole("radio", { name: "Blur", exact: true }).click();
    const picked = await tray.getByRole("radio", { name: "Blur", exact: true }).getAttribute("aria-checked");
    if (picked !== "true") throw new Error("Blur isn't picked");
    await A.waitForTimeout(1500);
    await shot(A, "4-blur");
    await shot(B, "5-ben-sees-blur");
  });

  await check("Effects has looks on and round the face; Confetti (no face needed) is picked and kept", async () => {
    await tray.getByRole("tab", { name: "Effects", exact: true }).click();
    for (const name of ["Puppy ears", "Cat ears", "Sunglasses", "Crown", "Hearts", "Tears", "Underwater", "Karaoke", "Sunny day", "Confetti"]) {
      await tray.getByRole("radio", { name, exact: true }).waitFor({ timeout: T });
    }
    await tray.getByRole("radio", { name: "Confetti", exact: true }).click();
    if ((await tray.getByRole("radio", { name: "Confetti", exact: true }).getAttribute("aria-checked")) !== "true") throw new Error("Confetti isn't picked");
    const kept = await A.evaluate(() => JSON.parse(localStorage.getItem("parley:call-effects") ?? "{}").effect);
    if (kept !== "confetti") throw new Error(`kept ${kept}`);
    await A.waitForTimeout(2000);
    await shot(A, "4b-confetti");
    await shot(B, "5b-ben-sees-confetti");
  });

  await check("Remove all effects gives Ben the colour back", async () => {
    await tray.getByRole("button", { name: "Remove all effects", exact: true }).click();
    const back = await colourUntil(B, (c) => c > before * 0.6, "the colour didn't come back");
    return `colour ${back.toFixed(1)}`;
  });

  await check("Done closes the tray, and the call goes on", async () => {
    await tray.getByRole("button", { name: "Done", exact: true }).click();
    await tray.waitFor({ state: "detached", timeout: T });
    await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  });

  // Allow camera effects off: the chip goes, in the call too.
  await check("with Allow camera effects off, the Effects chip is gone", async () => {
    const settings = await ctxA.newPage();
    await settings.goto(`${BASE}/settings/privacy`);
    const toggle = settings.getByRole("switch", { name: "Allow camera effects", exact: true });
    await toggle.click();
    if ((await toggle.getAttribute("aria-checked")) !== "false") throw new Error("the switch didn't turn off");
    // The change is saved before the tab closes.
    await settings.waitForLoadState("networkidle").catch(() => {});
    await settings.waitForTimeout(1500);
    await settings.close();
    await A.mouse.move(420, 320);
    await A.getByRole("button", { name: "Effects", exact: true }).waitFor({ state: "detached", timeout: T });
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B]]) await p.screenshot({ path: path.join(OUT, `end-${n}.png`) }).catch(() => {});
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
