// Linking a new browser by code. Ada shows a QR code and six digits in Settings → Linked devices. A second
// browser scans the QR code with its camera (a fake camera playing a picture of Ada's QR code, made with
// ffmpeg; without ffmpeg it types the digits), waits, and Ada is asked "Allow this device to sign in as
// Ada?" with the browser's name and the time. She allows it and the new browser is signed in as her, with
// its own session. Then: a used code, a wrong code and an expired code are refused, and a request Ada
// doesn't allow leaves the browser signed out. The expiry check edits the test server's database when
// DATABASE_URL is set, and otherwise waits the two minutes out. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "linking");
const CHROME = process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Linked", handle: `adak${R}`, pw: "linking-pass-1" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const hasFfmpeg = (() => {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

const browser = await chromium.launch({ executablePath: CHROME, args: ARGS });
const browsers = [browser];
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxE = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const A = await ctxA.newPage();
const E = await ctxE.newPage();
let D = null;
const errors = [];
for (const [n, p] of [["A", A], ["E", E]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Opens Link a new device on Ada's browser and returns the six digits it shows.
async function showCode() {
  await A.getByRole("button", { name: "Link a new device", exact: true }).click();
  const sheet = A.getByRole("dialog", { name: "Link a new device" });
  await sheet.waitFor({ timeout: T });
  const holder = sheet.locator("[data-link-code]");
  await holder.waitFor({ timeout: T });
  return { sheet, code: await holder.getAttribute("data-link-code") };
}

async function openLinkScreen(page) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Link with a code", exact: true }).click();
  await page.getByRole("heading", { name: "Link with a code" }).waitFor({ timeout: T });
}

async function typeCode(page, code) {
  await page.getByLabel("Six-digit code", { exact: true }).fill(code);
}

// The form's own message (Next's route announcer is an alert too, so it is left out).
const alertText = async (page, has) => {
  const box = page.locator("p[role=alert]").filter({ hasText: has });
  await box.first().waitFor({ timeout: T });
  return (await box.first().innerText()).trim();
};

const sessionsFor = (handle) =>
  withDb(async (db) => {
    return (await db.one("SELECT COUNT(*) AS n FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", handle)).n;
  });

try {
  await signUp(A, ADA);
  await A.goto(`${BASE}/settings/devices`);
  await A.getByRole("button", { name: "Link a new device", exact: true }).waitFor({ timeout: T });
  await A.screenshot({ path: path.join(OUT, "1-linked-devices.png") });

  // 1. Ada shows a code: a QR code and six digits, with two minutes on the clock.
  const first = await showCode();
  log(/^\d{6}$/.test(first.code), "Link a new device shows six digits and a QR code", first.code);
  await A.getByText(/Expires in [12]:\d\d/).waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "2-code-sheet.png") });

  // 2. The new browser scans the QR code with its camera, or types the digits.
  let how = "typed the code";
  if (hasFfmpeg) {
    const png = path.join(OUT, "qr.png");
    const y4m = path.join(OUT, "qr.y4m");
    // The plate as it is drawn, made larger for the picture (as a phone held up to a webcam would fill more of the frame).
    // Widening the plate on the page instead let the sheet, which keeps its height, cut off the top of the code.
    const plate = first.sheet.locator("[data-link-qr]");
    await plate.screenshot({ path: png });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-loop", "1", "-i", png, "-vf", "scale=420:-2:flags=neighbor,pad=640:480:(ow-iw)/2:(oh-ih)/2:color=0xbbbbbb,format=yuv420p", "-frames:v", "10", "-r", "10", y4m]);
    const camera = await chromium.launch({ executablePath: CHROME, args: [...ARGS, `--use-file-for-fake-video-capture=${y4m}`] });
    browsers.push(camera);
    D = await (await camera.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
    D.on("pageerror", (e) => errors.push(`D: ${e.message}`));
    await openLinkScreen(D);
    await D.getByRole("button", { name: "Scan QR code", exact: true }).click();
    how = "scanned the QR code with the camera";
  } else {
    D = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
    await openLinkScreen(D);
    await typeCode(D, first.code);
  }
  await D.getByRole("heading", { name: "Waiting for approval" }).waitFor({ timeout: T });
  log(true, `the new browser ${how} and waits for approval`);
  await D.screenshot({ path: path.join(OUT, "3-new-browser-waiting.png") });

  // 3. Ada is asked, with the browser's name and the time.
  const ask = A.getByRole("alertdialog");
  await ask.waitFor({ timeout: T });
  const askText = await ask.innerText();
  log(askText.includes(`Allow this device to sign in as ${ADA.name}?`) && /Chrome on Linux/.test(askText) && /Asked at \d/.test(askText), "Ada is asked to allow it, with the browser's name and the time", askText.replace(/\s+/g, " ").slice(0, 120));
  await A.waitForTimeout(300);
  await A.screenshot({ path: path.join(OUT, "4-allow-question.png") });

  // 4. She allows it. The new browser is signed in as Ada, with a session of its own.
  const before = DB_URL ? await sessionsFor(ADA.handle) : null;
  await ask.getByRole("button", { name: "Allow", exact: true }).click();
  await D.waitForURL("**/chats", { timeout: T });
  await D.goto(`${BASE}/settings`);
  // The profile card at the top of Settings shows whose account it is.
  await D.getByText(`@${ADA.handle}`, { exact: true }).first().waitFor({ timeout: T });
  log(true, "the new browser is signed in as Ada");
  await A.getByText("Chrome on Linux is signed in", { exact: true }).waitFor({ timeout: T });
  log(true, "Ada's sheet says the new browser is signed in");
  // The new device offers to bring the earlier messages here first (history-share.tsx, EarlierOffer); once it is told to,
  // the first device is asked.
  await D.getByRole("dialog", { name: "Bring your earlier chats here?" }).getByRole("button", { name: "Bring them here", exact: true }).click({ timeout: T });
  // The new browser also asks to see earlier messages. Ada's first browser asks her; this test declines.
  const earlier = A.getByRole("dialog", { name: "Share earlier messages with this device?" });
  await earlier.waitFor({ state: "visible", timeout: T });
  log(true, "Ada's browser asks whether to share earlier messages with the new one");
  await earlier.getByRole("button", { name: "Not now", exact: true }).click();
  await A.waitForTimeout(300);
  await A.screenshot({ path: path.join(OUT, "5-linked.png") });
  await A.getByRole("button", { name: "Done", exact: true }).click();
  const rows = await A.getByText(/^Chrome on Linux/).count();
  log(rows >= 2, "Linked devices lists both browsers", `${rows} rows`);
  if (before !== null) log((await sessionsFor(ADA.handle)) === before + 1, "linking made one new session row");
  await A.screenshot({ path: path.join(OUT, "6-devices-after.png") });

  // 5. The code can't be used again, and a wrong code is refused.
  await openLinkScreen(E);
  await E.screenshot({ path: path.join(OUT, "7-link-screen-phone.png") });
  await typeCode(E, first.code);
  const reused = await alertText(E, "already been used");
  log(/already been used/.test(reused), "a code that has been used is refused", reused);
  const wrong = String((Number(first.code) + 500_001) % 1_000_000).padStart(6, "0");
  await typeCode(E, wrong);
  log(true, "a wrong code is refused", await alertText(E, "isn’t right"));
  await E.screenshot({ path: path.join(OUT, "8-wrong-code-phone.png") });

  // 6. An expired code is refused.
  const second = await showCode();
  if (DB_URL) {
    await withDb(async (db) => {
      await db.run("UPDATE device_links SET expires_at = ? WHERE state = 'open' AND user_id = (SELECT id FROM users WHERE handle = ?)", Date.now() - 1000, ADA.handle);
    });
  } else {
    console.log("(waiting two minutes for the code to expire; set DATABASE_URL to skip the wait)");
    await A.getByText("This code has expired", { exact: true }).waitFor({ timeout: 150_000 });
  }
  await typeCode(E, second.code);
  log(true, "an expired code is refused", await alertText(E, "has expired"));
  await A.keyboard.press("Escape");
  await second.sheet.waitFor({ state: "detached", timeout: T });

  // 7. A request Ada doesn't allow leaves the browser signed out.
  const third = await showCode();
  await typeCode(E, third.code);
  await E.getByRole("heading", { name: "Waiting for approval" }).waitFor({ timeout: T });
  await E.screenshot({ path: path.join(OUT, "9-waiting-phone.png") });
  await A.getByRole("alertdialog").getByRole("button", { name: "Don’t allow", exact: true }).click();
  await A.getByText("Sign-in refused", { exact: true }).waitFor({ timeout: T });
  const denied = await alertText(E, "didn’t allow");
  log(/didn’t allow/.test(denied), "the new browser is told it wasn't allowed", denied);
  await E.screenshot({ path: path.join(OUT, "10-denied-phone.png") });
  await E.goto(`${BASE}/chats`);
  await E.waitForURL("**/welcome**", { timeout: T });
  log(true, "after a refused request the browser is still signed out");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["d", D], ["e", E]]) if (p) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  for (const b of browsers) await b.close();
  if (failed) process.exitCode = 1;
}
