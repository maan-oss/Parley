// Message times are drawn in the browser's own time zone, whatever zone the server is in: a person in India using a
// server in Australia sees their own clock on every bubble, from the first page load and after a reload, and the
// page hydrates without a text mismatch. Run with a server whose zone differs from Asia/Kolkata (the default here).
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const ZONE = process.env.ZONE ?? "Asia/Kolkata";
const R = Date.now().toString(36).slice(-5);
const ME = { name: "Tara Zone", handle: `tz${R}`, pw: "zone-Pass-1" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, timezoneId: ZONE, locale: "en-AU" });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && /418|hydrat/i.test(m.text())) errors.push(m.text());
});

// The clock as this browser writes it now, in en-AU (Parley's English), give or take a minute.
const clocks = () =>
  page.evaluate(() => {
    const f = new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit" });
    const now = Date.now();
    return [f.format(now - 60_000), f.format(now), f.format(now + 60_000)];
  });
// The newest bubble's text, once it holds the note: the bubble draws a moment after the words appear elsewhere on the page.
const bubbleTime = async () => {
  for (let i = 0; i < 100; i++) {
    const text = await page.locator("[data-message]").last().innerText();
    if (text.includes("What time is it here?")) return text;
    await page.waitForTimeout(200);
  }
  return page.locator("[data-message]").last().innerText();
};

try {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(ME.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(ME.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(ME.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });

  // A note to self: a chat with a text message in it.
  await page.goto(`${BASE}/new/chat`);
  await page.getByText("Notes and reminders for yourself", { exact: true }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const box = page.getByLabel("Message", { exact: true });
  await box.fill("What time is it here?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText("What time is it here?").first().waitFor({ timeout: T });

  const fresh = await bubbleTime();
  const want = await clocks();
  log(want.some((c) => fresh.includes(c)), `a new message shows the browser's clock (${ZONE})`, `bubble “${fresh.replace(/\s+/g, " ")}”, clock ${want[1]}`);

  // A reload draws the page on the server first: the times must still be this browser's.
  await page.reload();
  await page.getByText("What time is it here?").first().waitFor({ timeout: T });
  await page.waitForTimeout(800);
  const again = await bubbleTime();
  const want2 = await clocks();
  log(want2.some((c) => again.includes(c)), "after a reload, the time is still the browser's", `bubble “${again.replace(/\s+/g, " ")}”, clock ${want2[1]}`);

  const cookie = (await ctx.cookies()).find((c) => c.name === "parley_tz");
  // The browser may name the zone by an older alias (Asia/Calcutta for Asia/Kolkata): any name for it will do.
  const named = cookie ? decodeURIComponent(cookie.value) : "";
  const same = named ? await page.evaluate(({ a, b }) => {
    const at = (tz) => new Intl.DateTimeFormat("en-AU", { timeZone: tz, hour: "numeric", minute: "2-digit", day: "numeric" }).format(Date.now());
    return at(a) === at(b);
  }, { a: named, b: ZONE }) : false;
  log(same, "the browser's zone is kept for the server", named || "no cookie");
  log(errors.length === 0, "no page or hydration errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  await page.screenshot({ path: `${process.env.OUT ?? "/tmp"}/time-zone.png` }).catch(() => {});
  await browser.close();
  if (failed) process.exitCode = 1;
}
