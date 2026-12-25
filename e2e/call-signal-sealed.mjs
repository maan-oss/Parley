// Call setup, sealed end to end. Ada calls Ben by voice and Ben accepts. The setup messages (the offer, the answer and the
// network candidates) go through the server only as ciphertext, so no request either of them sends carries a session
// description or a candidate in the clear. The call still connects. Then Settings → Storage: "Use less data for calls"
// turns on, stays on after a reload, and the network usage counts are shown. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-signal-sealed");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Seal", handle: `adaseal${R}`, pw: "seal-Pass-1" };
const BEN = { name: "Ben Seal", handle: `benseal${R}`, pw: "seal-Pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
// What a session description or a candidate looks like in the clear. None may reach the server.
const CLEAR = ["a=fingerprint", "a=ice-ufrag", "candidate:", "o=- "];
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

// Every server action request a page makes, with its body, from before the call starts, and every step of a call sent straight
// to the server (app/api/call: the offer, the answer and the candidates, components/parley/call-route.ts).
const bodies = [];
for (const page of [A, B]) {
  page.on("request", (req) => {
    if (req.headers()["next-action"] || new URL(req.url()).pathname === "/api/call") bodies.push(req.postData() ?? "");
  });
}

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

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.goto(`${BASE}/chats/${chatId}`);
  bodies.length = 0;
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });

  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  // Give the candidates a moment to cross in both directions.
  await A.waitForTimeout(4000);
  log(true, "the call connects with both sides in it");

  // Signals are sealed: at least the offer and the answer went through as ciphertext, and nothing in the clear.
  const sealed = bodies.filter((b) => b.includes('"sealed"'));
  log(sealed.length >= 2, "the setup messages cross as sealed ciphertext", `${sealed.length} sealed requests`);
  const leaks = bodies.filter((b) => CLEAR.some((token) => b.includes(token)));
  log(leaks.length === 0, "no request carries a session description or a candidate in the clear", leaks.length ? `${leaks.length} leaking` : "");

  await A.getByRole("button", { name: "End call", exact: true }).click();
  await A.waitForTimeout(1000);

  // Settings → Storage: the less-data switch turns on and stays on across a reload, and the network counts are shown.
  await A.goto(`${BASE}/settings/storage`);
  const lessData = A.getByRole("switch", { name: "Use less data for calls", exact: true });
  await lessData.waitFor({ timeout: T });
  log((await lessData.getAttribute("aria-checked")) === "false", "the less-data switch starts off");
  await lessData.click();
  await A.waitForTimeout(800);
  await A.reload();
  const again = A.getByRole("switch", { name: "Use less data for calls", exact: true });
  await again.waitFor({ timeout: T });
  log((await again.getAttribute("aria-checked")) === "true", "the less-data switch stays on after a reload");
  await again.click();
  await A.waitForTimeout(800);

  await A.getByText("Network usage", { exact: true }).first().waitFor({ timeout: T });
  await A.getByText("Reset statistics", { exact: true }).first().waitFor({ timeout: T });
  log(true, "Storage shows network usage and the reset row");
  await A.screenshot({ path: path.join(OUT, "storage.png") }).catch(() => {});
} catch (err) {
  log(false, "the run completed", String(err?.message ?? err).split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "failure-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "failure-b.png") }).catch(() => {});
} finally {
  await browser.close();
}

log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
if (failed > 0) console.log(`${failed} failed`);
else console.log("all passed");
