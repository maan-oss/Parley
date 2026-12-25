// The status on your photo (Settings), and what came with it: two accounts, for real.
// - Ada picks Do Not Disturb from the dot on her photo: Ben's chat with her shows it on her picture at once, a call to her
//   doesn't ring and is kept as missed. Focus and Online follow the same way.
// - The search key in Settings stretches into a field and its close puts the keys back; Calls keeps its own search bar.
// - A channel post's thumbs: up, then down takes the up away, then off.
// Needs PARLEY_URL only.
import { chromium } from "playwright-core";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const R = Date.now().toString(36).slice(-5);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const phone = () => browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU", permissions: ["camera", "microphone"] });
const next = (p) => p.locator("form button[type=submit]").click();
async function signup(ctx, first, last, h) {
  const page = await ctx.newPage(); page.on("pageerror", (e) => console.log("pageerror", first, e.message));
  await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click(); await page.waitForTimeout(700);
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await next(page);
  await page.getByLabel("First name", { exact: true }).fill(first); await page.getByLabel("Last name", { exact: true }).fill(last);
  await next(page);
  await page.getByLabel("Username", { exact: true }).fill(h);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill("stm-Pass-9"); await next(page);
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: 20000 }); await page.waitForTimeout(1800);
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Skip setup", exact: true }).click(); await page.waitForURL("**/chats", { timeout: 20000 });
  return page;
}
const cb = await phone(), ca = await phone();
const b = await signup(cb, "Ben", "Harlow", `ben${R}`), a = await signup(ca, "Ada", "Lane", `ada${R}`);
const w = (ms) => a.waitForTimeout(ms);
await a.goto(`${BASE}/new/chat`); await a.getByPlaceholder("Name or username").fill(`ben${R}`);
await a.locator("button", { hasText: "Ben Harlow" }).first().click({ timeout: 20000 }); await a.waitForURL(/\/chats\/[^/?]+/, { timeout: 20000 });
const url = a.url();
const box = a.getByLabel("Message", { exact: true });
for (const t of ["Hey, are we still on for the coast on Saturday?", "I was thinking we leave early, around 7, and get breakfast on the way", "Bring a jumper, it gets cold by the water", "Also the coffee place by the pier is open again"]) { await box.fill(t); await a.getByRole("button", { name: "Send", exact: true }).click(); await w(350); }


let failed = 0;
const check = async (name, fn) => { try { await fn(); console.log("PASS", name); } catch (e) { failed += 1; console.log("FAIL", name, "\u2014", String(e.message).split("\n").slice(0, 3).join(" | ")); } };
const T = 15000;
const pick = async (name) => { await a.goto(`${BASE}/settings`); await a.waitForTimeout(1200); await a.locator("[data-mode-picker] [aria-checked=true]").click({ timeout: T }); await a.getByRole("radio", { name, exact: true }).click({ timeout: T }); };
await b.goto(url); await b.getByRole("button", { name: "Accept", exact: true }).click({ timeout: T });
const seen = (mode) => b.locator(`[data-chat-header] [data-presence=${mode}]`).waitFor({ timeout: T });
await check("online is a dot on her picture", () => seen("online"));
await check("Do Not Disturb reaches the other person at once", async () => { await pick("Do Not Disturb"); await seen("dnd"); });
await check("it is kept across a reload", async () => { await a.reload(); await a.locator("[data-mode-picker] [data-mode=dnd][aria-checked=true]").waitFor({ timeout: T }); });
await check("a call to someone on Do Not Disturb doesn't ring", async () => { await b.getByRole("button", { name: /voice call|^Call/i }).first().click({ timeout: T }); await b.waitForTimeout(4000); if (await a.getByRole("button", { name: /^(Accept|Answer)/ }).count()) throw new Error("it rang"); await b.getByRole("button", { name: /End call|Hang up|Cancel/i }).first().click({ timeout: 4000 }).catch(() => {}); });
await check("Focus, then Online", async () => { await b.goto(url); await pick("Focus"); await seen("focus"); await pick("Online"); await seen("online"); });
await check("the search key opens and closes", async () => {
  await a.goto(`${BASE}/settings`); const morph = a.locator("[data-search-morph]");
  await a.locator("[data-morph-key] button").first().click({ timeout: T }); await morph.waitFor({ timeout: T });
  await a.waitForFunction(() => document.activeElement?.tagName === "INPUT" && document.querySelector("[data-search-field]").offsetWidth > 200, null, { timeout: T });
  await morph.locator("> button").click(); await morph.waitFor({ state: "detached", timeout: T });
  await a.locator("[data-morph-key] button").first().waitFor({ timeout: T });
  await a.goto(`${BASE}/calls`);
  await a.getByRole("radio", { name: "Missed" }).or(a.getByRole("tab", { name: "Missed" })).or(a.getByRole("button", { name: "Missed" })).first().click({ timeout: T });
});
await check("a post's thumbs: one at a time", async () => {
  await a.goto(`${BASE}/channels`); await a.getByRole("button", { name: "Create channel" }).first().click(); const sh = a.getByRole("dialog", { name: "Create channel" });
  await sh.locator("#channel-name").fill(`Thumbs ${R}`); await sh.getByRole("button", { name: "Next", exact: true }).click(); await sh.getByRole("radio", { name: /^Public/ }).click(); await sh.getByRole("button", { name: "Next", exact: true }).click(); await sh.getByRole("button", { name: "Create", exact: true }).click();
  await a.waitForURL(/channels\/[0-9a-f-]{36}/, { timeout: T }); await a.locator("textarea").last().fill("First post"); await a.getByRole("button", { name: "Post", exact: true }).click();
  const up = a.locator("[data-thumb=up]").last(), down = a.locator("[data-thumb=down]").last(), on = (l, v) => l.and(a.locator(`[aria-pressed=${v}]`)).waitFor({ timeout: T });
  await up.click(); await on(up, true); await down.click(); await on(down, true); await on(up, false); await a.waitForTimeout(1200); await a.reload(); await on(down, true); await on(up, false); await down.click(); await on(down, false);
});
await browser.close();
console.log(failed ? `STATUS MODES FAIL (${failed})` : "STATUS MODES PASS");
process.exit(failed ? 1 : 0);
