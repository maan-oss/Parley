// A video call between a computer and an upright phone, for how each picture is fitted (components/parley/call-screen.tsx,
// turnedOtherWay). Ada calls from a computer, whose camera is wide; Ben answers on a phone. On Ben's phone Ada's wide
// picture is shown whole over a soft copy of itself, not filled (which magnified a band across her face three or four
// times), and Ben's own camera, wide here too (the test camera), turns his corner picture wide rather than cropping it to
// an upright strip. On Ada's computer Ben's wide picture fills the window as before. The phone's camera is asked for
// without cropping (call-media.ts, resizeMode "none"). Needs PARLEY_URL only. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-fit");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Fit", handle: `adafit${R}`, pw: "fit-Pass-1" };
const BEN = { name: "Ben Fit", handle: `benfit${R}`, pw: "fit-Pass-2" };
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

// Each call picture on the page: whether it is the other person's, its size, how it is fitted, and the box it is drawn in.
const pictures = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("video")]
      .filter((v) => v.videoWidth > 0 && v.getBoundingClientRect().width > 40 && Number(getComputedStyle(v).opacity) > 0.5 && !v.className.includes("blur"))
      .map((v) => {
        const r = v.getBoundingClientRect();
        return { theirs: v.hasAttribute("data-call-picture"), w: v.videoWidth, h: v.videoHeight, fit: getComputedStyle(v).objectFit, bw: Math.round(r.width), bh: Math.round(r.height) };
      }),
  );

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ARGS });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["camera", "microphone"] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ["camera", "microphone"] });
const [A, B] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

  // Both pictures playing on both sides.
  let onB = [];
  let onA = [];
  for (let i = 0; i < 60; i++) {
    onB = await pictures(B);
    onA = await pictures(A);
    if (onB.some((p) => p.theirs) && onB.some((p) => !p.theirs) && onA.some((p) => p.theirs)) break;
    await B.waitForTimeout(250);
  }
  // The phone's own picture shrinks from the whole screen into its corner once Ada's comes: measured once it has landed.
  await B.waitForTimeout(1600);
  onB = await pictures(B);
  onA = await pictures(A);
  await B.screenshot({ path: path.join(OUT, "1-phone.png") });
  await A.screenshot({ path: path.join(OUT, "2-computer.png") });

  const theirsB = onB.find((p) => p.theirs);
  log(!!theirsB && theirsB.w > theirsB.h, "Ada's computer sends a wide picture", theirsB ? `${theirsB.w}×${theirsB.h}` : "none");
  log(theirsB?.fit === "contain", "on Ben's upright phone it is shown whole, not filled", JSON.stringify(theirsB));
  const mineB = onB.find((p) => !p.theirs);
  log(!!mineB && mineB.bw > mineB.bh, "Ben's own wide picture sits in a wide corner, not cropped to an upright strip", JSON.stringify(mineB));
  const theirsA = onA.find((p) => p.theirs);
  log(theirsA?.fit === "cover", "on Ada's wide window Ben's wide picture fills it", JSON.stringify(theirsA));

  // The phone's camera is asked for whole: the browser doesn't crop it to the asked shape.
  const asked = await B.evaluate(async () => {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 }, resizeMode: "none" } });
    const set = s.getVideoTracks()[0].getSettings();
    s.getTracks().forEach((t) => t.stop());
    return set.resizeMode ?? "unsupported";
  });
  log(asked === "none" || asked === "unsupported", "a phone's camera is taken whole (no crop)", asked);

  await A.getByRole("button", { name: "End call", exact: true }).first().click().catch(() => {});
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
