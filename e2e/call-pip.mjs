// Picture in picture on a one-to-one video call (components/parley/call-pip.tsx). Ada calls Ben with video on a computer
// and Ben accepts. Once Ben's picture plays, the Picture in picture key on Ada's call controls floats the call:
//  - Where the browser has the Document Picture-in-Picture API (Chrome), in Parley's own window: Ben's picture playing
//    in it, the call screen's look (its red hang-up key), and mute, camera and hang-up keys. Mute there mutes the call
//    (Ben sees Ada muted), the key on the call screen says Close picture in picture and brings the call back, and the
//    window's hang-up ends the call for both, closing the window.
//  - Otherwise in the browser's own floating video (requestPictureInPicture): the same key brings it back, and ending the
//    call takes the floating video away. Its hang-up is the browser's own button, which a test can't press.
// Needs PARLEY_URL only. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-pip");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Float", handle: `adaflt${R}`, pw: "float-Pass-1" };
const BEN = { name: "Ben Float", handle: `benflt${R}`, pw: "float-Pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
// A step that must happen in time: PASS, or FAIL with the reason and a picture of both screens; the run goes on.
const pages = {};
let shots = 0;
const check = async (label, work) => {
  try {
    const extra = await work();
    log(true, label, typeof extra === "string" ? extra : "");
    return true;
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
    shots += 1;
    for (const [n, p] of Object.entries(pages)) await p.screenshot({ path: path.join(OUT, `fail-${shots}-${n}.png`) }).catch(() => {});
    return false;
  }
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1100, height: 740 } });
const ctxB = await browser.newContext({ viewport: { width: 1100, height: 740 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
Object.assign(pages, { ada: A, ben: B });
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

// What floats now on Ada's page: Parley's own window, the browser's floating video, or nothing.
const floating = () =>
  A.evaluate(() => {
    if (window.documentPictureInPicture?.window) return "document";
    return document.pictureInPictureElement ? "video" : null;
  });
// Clicks a key in Parley's floating window, by its label.
const pressInWindow = (label) =>
  A.evaluate((name) => {
    const button = window.documentPictureInPicture?.window?.document.querySelector(`[data-call-pip] button[aria-label="${name}"]`);
    if (!button) return false;
    button.click();
    return true;
  }, label);

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  // Ada opens a chat with Ben and starts a video call from it.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  log(true, "Ada calls Ben with video, and Ben accepts");

  // The controls fade while the pictures fill the screen; moving the mouse brings them back.
  const wake = async () => A.mouse.move(520 + Math.round(Math.random() * 20), 360);
  const key = (name) => A.getByRole("button", { name, exact: true });
  await check("Ada's call controls have a Picture in picture key once the call is up", async () => {
    const until = Date.now() + T;
    while (!(await key("Picture in picture").count())) {
      if (Date.now() > until) throw new Error("no Picture in picture key on the call's controls");
      await wake();
      await A.waitForTimeout(500);
    }
  });
  // Ben's picture is playing on Ada's screen before it is floated.
  await A.waitForFunction(() => [...document.querySelectorAll("video")].some((v) => v.videoWidth > 0 && v.hasAttribute("data-call-picture")), null, { timeout: T });

  await wake();
  await key("Picture in picture").click();
  const mode = await A.waitForFunction(() => (window.documentPictureInPicture?.window ? "document" : document.pictureInPictureElement ? "video" : null), null, { timeout: 15000 })
    .then((h) => h.jsonValue())
    .catch(() => null);
  log(mode !== null, "the key floats the call in a small window", mode === "document" ? "Parley's own window (Document Picture-in-Picture)" : mode === "video" ? "the browser's floating video (fallback)" : "nothing opened");

  if (mode === "document") {
    await check("Ben's picture plays in the window, filling it", async () => {
      await A.waitForFunction(
        () => {
          const v = window.documentPictureInPicture?.window?.document.querySelector("[data-call-pip] video");
          return !!v && v.videoWidth > 0 && v.srcObject?.getVideoTracks().some((t) => t.readyState === "live") && getComputedStyle(v).objectFit === "cover";
        },
        null,
        { timeout: T },
      );
    });
    await check("the window has the call's keys: Mute, Turn camera off and End call", async () => {
      const labels = await A.evaluate(() => [...(window.documentPictureInPicture?.window?.document.querySelectorAll("[data-call-pip] button") ?? [])].map((b) => b.getAttribute("aria-label")));
      for (const want of ["Mute", "Turn camera off", "End call"]) if (!labels.includes(want)) throw new Error(`keys: ${labels.join(", ")}`);
      return labels.join(", ");
    });
    await check("it has the call screen's look: the page's styles reached the window (the red hang-up key)", async () => {
      const red = await A.evaluate(() => {
        const doc = window.documentPictureInPicture?.window?.document;
        const end = doc?.querySelector('[data-call-pip] button[aria-label="End call"]');
        return end ? doc.defaultView.getComputedStyle(end).backgroundColor : "";
      });
      // The hang-up red (the call screen's --call-end), whatever its exact shade: unstyled, the key would have no background.
      const [r, g, b] = (red.match(/\d+/g) ?? []).map(Number);
      if (!(r > 200 && g < 110 && b < 110)) throw new Error(`End call is ${red || "missing"}`);
    });
    await A.screenshot({ path: path.join(OUT, "1-ada-with-the-call-floating.png") });
    await check("Mute in the window mutes the call: Ben sees Ada muted, and the window's key says Unmute", async () => {
      if (!(await pressInWindow("Mute"))) throw new Error("no Mute key in the window");
      // Over Ada's picture, Ben's screen marks her muted beside her name.
      await B.locator('[aria-label="Muted"]').first().waitFor({ state: "attached", timeout: T });
      await A.waitForFunction(() => !!window.documentPictureInPicture?.window?.document.querySelector('[data-call-pip] button[aria-label="Unmute"]'), null, { timeout: T });
    });
    await pressInWindow("Unmute");
    await B.locator('[aria-label="Muted"]').first().waitFor({ state: "detached", timeout: T }).catch(() => {});
    await check("on the call screen the key says Close picture in picture, and brings the call back", async () => {
      await wake();
      await key("Close picture in picture").click({ timeout: T });
      await A.waitForFunction(() => !window.documentPictureInPicture?.window, null, { timeout: 15000 });
    });
    await check("and floats it again", async () => {
      await wake();
      await key("Picture in picture").click({ timeout: T });
      await A.waitForFunction(() => !!window.documentPictureInPicture?.window?.document.querySelector("[data-call-pip]"), null, { timeout: 15000 });
    });
    await check("End call in the window ends the call for both, and the window closes", async () => {
      if (!(await pressInWindow("End call"))) throw new Error("no End call key in the window");
      await B.getByText("Call ended", { exact: true }).first().waitFor({ timeout: T });
      await A.waitForFunction(() => !window.documentPictureInPicture?.window, null, { timeout: 15000 });
    });
  } else if (mode === "video") {
    await check("Ben's picture is the video floating", async () => {
      const ok = await A.evaluate(() => !!document.pictureInPictureElement?.srcObject?.getVideoTracks().length);
      if (!ok) throw new Error("the floating video has no picture");
    });
    await check("the same key brings it back", async () => {
      await wake();
      await key("Close picture in picture").click({ timeout: T });
      await A.waitForFunction(() => !document.pictureInPictureElement, null, { timeout: 15000 });
    });
    await wake();
    await key("Picture in picture").click({ timeout: T });
    await A.waitForFunction(() => !!document.pictureInPictureElement, null, { timeout: 15000 }).catch(() => {});
    await check("ending the call ends it for both, and the floating video goes", async () => {
      await wake();
      await key("End call").first().click({ timeout: T });
      await B.getByText("Call ended", { exact: true }).first().waitFor({ timeout: T });
      await A.waitForFunction(() => !document.pictureInPictureElement, null, { timeout: 15000 });
    });
  }
  log((await floating()) === null, "nothing floats once the call is over");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-ada.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-ben.png") }).catch(() => {});
} finally {
  for (const e of errors) console.log(`PAGE ERROR ${e}`);
  await browser.close();
}
if (failed > 0) console.log(`${failed} check(s) failed.`);
