// Picture in picture on a one-to-one video call. Ada calls Ben with video and Ben accepts. Once Ben's picture is playing,
// Ada's Picture in picture button floats it in a small window, and the same button brings it back.
// Group calls have no such button; only the one-to-one call screen does. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "pip-call");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Pip", handle: `adapip${R}`, pw: "pip-pass-1" };
const BEN = { name: "Ben Pip", handle: `benpip${R}`, pw: "pip-pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const ctxB = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
A.on("pageerror", (e) => errors.push(`Ada: ${e.message}`));
B.on("pageerror", (e) => errors.push(`Ben: ${e.message}`));

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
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

  // Ada opens a chat with Ben and starts a video call from it.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Video call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });

  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  log(true, "Ada calls Ben with video, and Ben accepts");

  // Picture in picture is in the call's ••• menu, and only once Ben's picture is playing on Ada's screen. The controls
  // fade while the pictures fill the screen; moving the mouse brings them back, so the menu can be opened.
  const more = A.getByRole("button", { name: "More options", exact: true });
  const pip = A.getByRole("dialog", { name: "More options", exact: true }).getByRole("button", { name: "Picture in picture", exact: true });
  const openPip = async () => {
    for (let i = 0; i < 20; i++) {
      await A.mouse.move(500, 350 + (i % 2));
      if (await more.getAttribute("aria-expanded") !== "true") await more.click();
      if (await pip.count()) return;
      await A.keyboard.press("Escape");
      await A.waitForTimeout(1000);
    }
    throw new Error("no Picture in picture in the call menu");
  };
  await more.waitFor({ timeout: T });
  await openPip();
  await pip.click();
  await A.waitForFunction(() => !!document.pictureInPictureElement, null, { timeout: 15000 }).then(
    () => log(true, "Picture in picture floats Ben's picture in a small window"),
    () => log(false, "Picture in picture floats Ben's picture in a small window", "the browser did not open it"),
  );
  await openPip();
  await pip.click();
  await A.waitForFunction(() => !document.pictureInPictureElement, null, { timeout: 15000 }).then(
    () => log(true, "the same button brings the picture back"),
    () => log(false, "the same button brings the picture back", "the picture is still floating"),
  );
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-ada.png") }).catch(() => {});
} finally {
  for (const e of errors) console.log(`PAGE ERROR ${e}`);
  await browser.close();
}
if (failed > 0) console.log(`${failed} check(s) failed.`);
