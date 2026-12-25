// Settings, watched as it moves (pictures, frame by frame): the photo melting into the camera, the status tray, the theme
// switches, the QR screen, the theme and colour drawers, languages. Pictures go to $SHOTS; ONLY=qr,theme runs some of it.
import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.SHOTS ?? "/tmp/settings-web";
fs.mkdirSync(OUT, { recursive: true });
const only = (process.env.ONLY ?? "").split(",").filter(Boolean);
const R = Date.now().toString(36).slice(-5);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU", permissions: ["camera"], colorScheme: "light" });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
const next = () => page.locator("form button[type=submit]").click();
await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await page.goto(`${BASE}/welcome`);
await page.getByRole("button", { name: "Create account", exact: true }).click(); await page.waitForTimeout(700);
await page.locator("#auth-birthDate").fill("2000-01-01");
await next();
await page.getByLabel("First name", { exact: true }).fill("Tyler"); await page.getByLabel("Last name", { exact: true }).fill("Brooks");
await next();
await page.getByLabel("Username", { exact: true }).fill(`tyler${R}`);
await page.locator("form button[type=submit]").click();
await page.getByLabel("Password", { exact: true }).fill("stm-pass-9"); await next();
// A tap doesn't go on: it shows it wants a hold.
if (!only.length || only.includes("hold")) {
  const b = await page.getByRole("button", { name: "I’ve saved it", exact: true }).boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  for (const i of [0, 1, 2, 3]) { await page.waitForTimeout(110); await page.screenshot({ path: `${OUT}/w15-tap-${i}.png` }); }
  await page.waitForTimeout(1500);
  console.log(page.url().endsWith("/setup") ? "fail hold: a tap went on" : "ok hold: a tap stays");
}
await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await page.waitForURL("**/setup", { timeout: 20000 }); await page.waitForTimeout(3300);
await page.getByRole("button", { name: "Skip setup", exact: true }).click(); await page.waitForURL("**/chats", { timeout: 20000 });
const cdp = await ctx.newCDPSession(page);
const w = (ms) => page.waitForTimeout(ms);
const shot = (n) => page.screenshot({ path: `${OUT}/${n}.png` });
// A film: the page's own frames as the browser draws them, for `ms`.
async function film(name, ms, run) {
  const frames = [];
  const on = (f) => { frames.push(f); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); };
  cdp.on("Page.screencastFrame", on);
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 70, maxWidth: 393, maxHeight: 852, everyNthFrame: 1 });
  await w(60);
  try { await run(); await w(ms); } finally {
  await cdp.send("Page.stopScreencast"); cdp.off("Page.screencastFrame", on);
  }
  const t0 = frames[0]?.metadata.timestamp ?? 0;
  for (const f of fs.readdirSync(OUT)) if (f.startsWith(`${name}-`)) fs.unlinkSync(`${OUT}/${f}`);
  frames.forEach((f, i) => fs.writeFileSync(`${OUT}/${name}-${String(i).padStart(2, "0")}-${Math.round((f.metadata.timestamp - t0) * 1000)}.jpg`, Buffer.from(f.data, "base64")));
  console.log("ok", name, frames.length, "frames");
}
const step = async (n, fn) => { if (only.length && !only.includes(n)) return; try { await fn(); console.log("ok", n); } catch (e) { console.log("fail", n, String(e.message).split("\n").slice(0, 3).join(" | ")); await shot(`fail-${n}`); } };
const tap = (role, name) => page.getByRole(role, { name, exact: true }).first().click();

const choose = (n) => page.getByText(n, { exact: true }).first().click({ timeout: 4000 });

await step("photo", async () => {
  await page.goto(`${BASE}/settings/account`); await w(1500);
  await page.locator('input[type="file"][accept*="image"]').last().setInputFiles("/home/claude/work/portrait.jpg"); await w(1500);
  await shot("w0-photo");
  const save = page.getByRole("button", { name: /^(Save photo|Save|Done|Use photo|Set photo|Apply)$/ }).first();
  if (await save.count()) await save.click();
  await w(2500);
});
await step("melt", async () => {
  await page.goto(`${BASE}/settings`); await w(1800); await shot("w1-rest");
  const to = (y) => page.evaluate((y) => { document.querySelector("[data-settings-hero]").closest("[data-scroll-page]").scrollTop = y; }, y);
  for (let i = 0; i <= 22; i++) { await to(i * 9); await w(60); await page.screenshot({ path: `${OUT}/w1-up-${String(i).padStart(2, "0")}.png`, clip: { x: 0, y: 0, width: 393, height: 300 } }); }
  await to(0); await w(300);
  const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 200, y }] });
  await touch("touchStart", 420);
  for (let i = 1; i <= 14; i++) { await touch("touchMove", 420 + i * 14); await w(16); if (i % 2 === 0) await shot(`w1-down-${String(i).padStart(2, "0")}`); }
  await touch("touchEnd"); await w(700); await shot("w1-open");
});
await step("status", async () => {
  await page.goto(`${BASE}/settings`); await w(1500);
  await film("w2-open", 700, () => page.locator("[data-mode-picker] [aria-checked=true]").click()); await shot("w2-tray");
  await film("w2-pick", 900, () => tap("radio", "Do Not Disturb")); await shot("w2-done");
  await film("w2-again", 700, () => page.locator("[data-mode-picker] [aria-checked=true]").click()); await shot("w2-dnd");
  await tap("radio", "Online");
});
await step("theme", async () => {
  await page.goto(`${BASE}/settings/appearance`); await w(1800); await shot("w4-page");
  for (const [a, b] of [["Light", "Dark"], ["Dark", "Light"], ["Light", "Automatic"], ["Automatic", "Dark"], ["Dark", "Automatic"], ["Automatic", "Light"]]) await film(`w4-${a}-${b}`, 800, () => choose(b));
  await film("w4-fast", 1200, async () => { for (const n of ["Dark", "Automatic", "Dark", "Light", "Dark"]) { await choose(n); await w(130); } });
  await choose("Light"); await w(800);
});
await step("qr", async () => {
  await page.goto(`${BASE}/settings`); await w(3000);
  await film("w3-open", 900, () => tap("button", "QR code")); await w(1500); await shot("w3-code");
  await film("w3-colours", 800, () => tap("button", "Colours"));
  await film("w3-red", 900, () => tap("radio", "#c9373f")); await shot("w3-panel");
  await film("w3-shut", 700, () => page.touchscreen.tap(20, 330));
  await film("w3-night", 900, () => tap("button", "Dark colours")); await shot("w3-dark");
  await film("w3-scan", 1200, () => tap("button", "Scan QR")); await shot("w3-scanner");
  await film("w3-back", 700, () => tap("button", "Back"));
  await film("w3-close", 800, () => page.getByRole("button", { name: "Close", exact: true }).last().click());
});
await step("fast", async () => {
  // Eight taps as a thumb makes them, a quarter of a second apart: something moves from each one on.
  await page.goto(`${BASE}/settings/appearance`); await w(2500);
  const at = {};
  for (const n of ["Light", "Dark", "Automatic"]) { const b = await page.getByText(n, { exact: true }).first().boundingBox(); at[n] = [b.x + b.width / 2, b.y + b.height / 2]; }
  await page.evaluate(() => { window.__taps = []; for (const k of ["pointerdown", "click"]) addEventListener(k, (e) => window.__taps.push(`${Math.round(performance.now())} ${k} ${e.target.tagName} ${(e.target.textContent || "").slice(0, 12)}`), true); new MutationObserver(() => window.__taps.push(`${Math.round(performance.now())} page ${document.documentElement.classList.contains("dark") ? "dark" : "light"}`)).observe(document.documentElement, { attributeFilter: ["class"] }); });
  await film("w4f", 1200, async () => { for (const n of ["Dark", "Light", "Dark", "Automatic", "Dark", "Light", "Dark", "Light"]) { await page.touchscreen.tap(...at[n]); await w(250); } });
  await shot("w4f-end"); console.log((await page.evaluate(() => window.__taps)).join("\n"));
  await film("w4g", 1300, () => page.touchscreen.tap(...at.Dark)); await film("w4h", 1300, () => page.touchscreen.tap(...at.Automatic));
});
await step("plus", async () => { await page.goto(`${BASE}/settings/plus`); await w(2500); await shot("w11-plus"); });
await step("drawers", async () => {
  await page.goto(`${BASE}/settings/appearance`); await w(1500);
  await page.getByText("Chat theme", { exact: true }).or(page.getByText("Chat wallpaper", { exact: true })).first().click(); await w(3500); await shot("w5-themes");
  const sheet = page.getByRole("dialog").last();
  console.log("broken pictures", await sheet.evaluate((el) => [...el.querySelectorAll("img")].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src).join(" ")));
  await page.keyboard.press("Escape"); await w(700);
  await page.getByText("Chat colour", { exact: true }).first().click(); await w(1500); await shot("w6-colour");
});
await step("language", async () => { await page.goto(`${BASE}/settings/appearance`); await w(1500); const l = page.getByText("Language", { exact: true }).last(); await l.scrollIntoViewIfNeeded(); await l.click(); await w(1200); await shot("w10-language"); });
await step("dock", async () => {
  await page.goto(`${BASE}/settings`); await w(2500);
  await page.evaluate(() => { document.querySelector("[data-settings-hero]").closest("[data-scroll-page]").scrollTop = 400; }); await w(500);
  console.log(await page.evaluate(() => { const p = document.querySelector("[data-hero-veil]"); const n = p.parentElement.querySelector(":scope > span[dir=auto]"); const r = (e) => { const b = e.getBoundingClientRect(); return [b.top, b.height, b.top + b.height / 2].join(" "); }; return `bar ${r(p.parentElement)} | veil ${r(p)} ${getComputedStyle(p).opacity} | name ${r(n)} | ${n.style.transform} | words ${r(n.firstElementChild)}`; }));
  await page.goto(`${BASE}/settings/parley-ai`); await w(2000); await shot("k9-ai");
});
// A message sent in each bubble style, as it comes down (the style put on the chat by hand, so no Plus account is needed).
await step("landing", async () => {
  await page.goto(`${BASE}/chats`); await w(2500); await page.getByRole("button", { name: "New chat", exact: true }).first().click(); await w(1500); await shot("w16-new");
  await page.getByText("Notes and reminders for yourself").first().click(); await page.waitForURL(/\/chats\/(?!new)/, { timeout: 15000 }); await w(2500);
  for (const st of ["soft", "glass", "pill", "sticker", "pop"]) {
    await page.evaluate((st) => { document.querySelector("[data-chat-bubble]").dataset.chatBubble = st; window.__land = 0; const a = Element.prototype.animate; if (!window.__was) { window.__was = a; Element.prototype.animate = function (...x) { if (this.closest?.("[data-bubble-face]")) window.__land++; return window.__was.apply(this, x); }; } }, st);
    await page.locator("textarea, [contenteditable=true]").last().fill("See you at nine"); await w(300);
    await film(`w16-${st}`, 1700, () => page.getByRole("button", { name: "Send", exact: true }).last().click());
    console.log("landed", st, await page.evaluate(() => window.__land));
  }
});
// Every page of Settings, whole, for judging margins and spacing.
await step("pages", async () => {
  for (const n of ["", "account", "privacy", "safety", "family", "devices", "chats", "notifications", "storage", "appearance", "plus", "help", "business", "chat-backup", "ai"]) {
    await page.goto(`${BASE}/settings${n ? `/${n}` : ""}`); await w(1900); await shot(`k9-${n || "home"}`);
    if (await page.evaluate(() => { const p = [...document.querySelectorAll("[data-scroll-page]")].pop(); if (!p || p.scrollHeight < p.clientHeight + 40) return false; p.scrollTop = p.clientHeight - 120; return true; })) { await w(600); await shot(`k9-${n || "home"}-2`); }
  }
});
await browser.close();
