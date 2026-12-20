import { chromium } from "playwright-core";
import fs from "node:fs"; import path from "node:path";
const BASE = "http://localhost:3100"; const OUT = "/home/claude/work/probe/webcalls3"; fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5); const T = 45000;
const P = [{ name: "Ana Silva", handle: `ana${R}`, pw: "pass-ana-1" }, { name: "Ben Okafor", handle: `ben${R}`, pw: "pass-ben-1" }, { name: "Cy Tan", handle: `cy${R}`, pw: "pass-cy-1" }];
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name); await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle); await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw); await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01"); await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T }); await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ARGS });
const ctx = () => b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ["camera", "microphone"] });
const [A, B] = await Promise.all([ctx().then(c => c.newPage()), ctx().then(c => c.newPage())]);
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + ".png") });
try {
  await Promise.all([signUp(A, P[0]), signUp(B, P[1])]);
  await A.goto(`${BASE}/new/chat`); await A.getByPlaceholder("Name or username").fill(P[1].handle);
  await A.locator(`button:has-text("${P[1].name}")`).first().click(); await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T }); const chatUrl = A.url();
  await A.getByRole("button", { name: "Voice call", exact: true }).click(); await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call" }); await ring.waitFor({ timeout: T });
  await A.waitForTimeout(1500); await shot(A, "1-outgoing"); await shot(B, "2-incoming");
  await ring.getByRole("button", { name: "Accept", exact: true }).click(); await B.waitForURL(/\/call\//, { timeout: T });
  await B.waitForTimeout(4000); await shot(A, "3-voice-live-a"); await shot(B, "4-voice-live-b");
  await A.getByRole("button", { name: "End call", exact: true }).first().click().catch(() => {});
  await A.waitForTimeout(1500); await shot(A, "5-ended");
  await A.waitForTimeout(3000);
  await A.goto(chatUrl); await A.waitForTimeout(2000);
  await A.getByRole("button", { name: "Video call", exact: true }).click(); await A.waitForURL(/\/call\//, { timeout: T });
  await ring.waitFor({ timeout: T }); await B.waitForTimeout(1200); await shot(B, "6-incoming-video"); await shot(A, "6b-outgoing-video");
  await ring.getByRole("button", { name: "Accept", exact: true }).click(); await B.waitForTimeout(5000);
  await shot(A, "7-video-live-a"); await shot(B, "8-video-live-b");
  await B.mouse.click(195, 400); await B.waitForTimeout(800); await shot(B, "9-video-tapped");
} catch (e) { console.log("ERR", e.message.split("\n")[0]); await shot(A, "fail-a"); await shot(B, "fail-b"); }
await b.close();
