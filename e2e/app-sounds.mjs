// Interface sounds (components/parley/tones.ts): a tap on a control makes a short sound when "Sounds in the app" is on
// (Settings → Notifications), and makes none when it is off. The page's audio is counted by wrapping createOscillator
// before the app loads, since the sounds are made with the Web Audio API and there is nothing to hear in a test.
// Needs PARLEY_URL.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Sounds", handle: `adas${R}`, pw: "sounds-pass-1" };
const T = 20_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();

// Counts every oscillator the page makes. The app's sounds are oscillators, so a rise in the count is a sound.
await page.addInitScript(() => {
  window.__oscCount = 0;
  const AC = window.AudioContext;
  if (!AC) return;
  const make = AC.prototype.createOscillator;
  AC.prototype.createOscillator = function () {
    window.__oscCount += 1;
    return make.call(this);
  };
});

const count = () => page.evaluate(() => window.__oscCount);
const settle = () => page.waitForTimeout(700);
const switchNamed = (name) => page.getByRole("switch", { name, exact: true });

async function signUp(who) {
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
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

try {
  await check("Ada signs up", signUp(ADA));

  await page.goto(`${BASE}/settings/notifications`);
  await switchNamed("Sounds in the app").waitFor({ timeout: T });

  // A first tap wakes the audio and is not counted, so the checks below start from a page that can sound.
  await switchNamed("Show previews").click();
  await settle();
  await switchNamed("Show previews").click();
  await settle();

  // On: a tap makes a sound.
  await check("with Sounds in the app on, a tap on a control makes a sound", (async () => {
    const before = await count();
    await switchNamed("Show previews").click();
    await settle();
    const after = await count();
    if (after <= before) throw new Error(`no sound made (count ${before} → ${after})`);
    await switchNamed("Show previews").click();
    await settle();
  })());

  // Off: the same tap makes none.
  await switchNamed("Sounds in the app").click();
  await settle();
  await check("with Sounds in the app off, a tap on a control makes no sound", (async () => {
    if (await switchNamed("Sounds in the app").getAttribute("aria-checked") !== "false") throw new Error("the switch did not turn off");
    const before = await count();
    await switchNamed("Show previews").click();
    await settle();
    const after = await count();
    if (after !== before) throw new Error(`a sound was made (count ${before} → ${after})`);
    await switchNamed("Show previews").click();
    await settle();
  })());

  // Back on: the sound returns without reloading the page.
  await switchNamed("Sounds in the app").click();
  await settle();
  await check("turning Sounds in the app back on brings the sound back", (async () => {
    const before = await count();
    await switchNamed("Show previews").click();
    await settle();
    const after = await count();
    if (after <= before) throw new Error(`no sound made (count ${before} → ${after})`);
    await switchNamed("Show previews").click();
    await settle();
  })());

  await check("the setting survives a reload", (async () => {
    await page.reload();
    await switchNamed("Sounds in the app").waitFor({ timeout: T });
    if (await switchNamed("Sounds in the app").getAttribute("aria-checked") !== "true") throw new Error("it reads off after reloading");
  })());

  // A sheet makes its close sound as it starts to leave (ui.tsx, SheetView), so Escape on the QR code sheet is a sound too.
  await check("closing a sheet makes the close sound", (async () => {
    await page.goto(`${BASE}/settings`);
    await page.getByRole("button", { name: "QR code", exact: true }).click();
    await page.getByRole("dialog", { name: "QR code", exact: true }).waitFor({ timeout: T });
    await settle();
    const before = await count();
    await page.keyboard.press("Escape");
    await settle();
    const after = await count();
    if (after <= before) throw new Error(`no close sound (count ${before} → ${after})`);
  })());
} catch (err) {
  log(false, "the app-sounds run", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
  console.log(failures === 0 ? "APP SOUNDS PASS" : `APP SOUNDS ${failures} FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}
