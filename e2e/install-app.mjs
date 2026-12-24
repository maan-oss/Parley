// Installing Parley as an app (lib/install.ts, components/parley/install.tsx). The manifest is one Chrome can install
// (Page.getInstallabilityErrors is empty). Where the browser offers its own install (Chrome, Edge), Get the app shows beside
// the language on sign-in; pressing it opens the browser's install window, and once installed it goes. Safari on an iPhone
// is shown Share then Add to Home Screen, and Safari on a Mac File then Add to Dock. Firefox on a computer, which can't
// install, shows nothing. Signed in, Settings → Linked devices has the same as a card. Needs PARLEY_URL only.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Install", handle: `adai${R}`, pw: "install-pass-1" };
const T = 30_000;
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const MAC_SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0";

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, run) => run().then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

// What Chrome and Edge send once Parley can be installed. Its prompt() and userChoice stand for the browser's window.
const offerInstall = (page, outcome = "accepted") =>
  page.evaluate((outcome) => {
    const e = new Event("beforeinstallprompt", { cancelable: true });
    e.prompt = () => {
      window.__promptShown = (window.__promptShown ?? 0) + 1;
      return Promise.resolve();
    };
    e.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(e);
  }, outcome);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const watch = (page, who) => page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));

try {
  const desk = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await desk.newPage();
  watch(page, "desktop");

  await check("the manifest is one Chrome can install, with its id and start", async () => {
    await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await page.goto(`${BASE}/welcome`);
    const cdp = await desk.newCDPSession(page);
    // Chrome has named this list both ways.
    const answer = await cdp.send("Page.getInstallabilityErrors");
    const installErrors = answer.installabilityErrors ?? answer.errors ?? [];
    const blocking = installErrors.filter((e) => e.errorId !== "in-incognito");
    if (blocking.length) throw new Error(blocking.map((e) => e.errorId).join(", "));
    const res = await page.request.get(`${BASE}/manifest.webmanifest`);
    const m = await res.json();
    if (m.id !== "/chats" || m.start_url !== "/chats" || m.display !== "standalone") throw new Error(JSON.stringify({ id: m.id, start: m.start_url, display: m.display }));
    if (!m.icons?.some((i) => i.sizes === "512x512") || !m.icons?.some((i) => i.sizes === "192x192")) throw new Error("icons");
  });

  await check("no Get the app before the browser offers an install", async () => {
    await page.getByRole("button", { name: "Create account", exact: true }).waitFor({ timeout: T });
    if (await page.locator("[data-install]").count()) throw new Error("shown with nothing to install");
  });

  await check("Get the app shows beside the language once Chrome offers it, and opens Chrome's install", async () => {
    await offerInstall(page);
    const chip = page.getByRole("button", { name: "Get the app", exact: true });
    await chip.waitFor({ timeout: T });
    if ((await chip.getAttribute("data-install")) !== "prompt") throw new Error("not the browser's install");
    const lang = await page.locator("[aria-haspopup=dialog]").filter({ hasText: "English" }).first().boundingBox();
    const box = await chip.boundingBox();
    if (!lang || !box || Math.abs(lang.y - box.y) > 4) throw new Error("not on the language's line");
    await page.screenshot({ path: `${process.env.OUT ?? "/tmp"}/install-welcome.png` });
    await chip.click();
    await page.waitForFunction(() => window.__promptShown === 1, null, { timeout: T });
    await chip.waitFor({ state: "detached", timeout: T });
  });

  await check("turned down, the button comes back when the browser offers again", async () => {
    await page.reload();
    await page.getByRole("button", { name: "Create account", exact: true }).waitFor({ timeout: T });
    await offerInstall(page, "dismissed");
    const chip = page.getByRole("button", { name: "Get the app", exact: true });
    await chip.click();
    await page.waitForFunction(() => window.__promptShown === 1, null, { timeout: T });
    await chip.waitFor({ state: "detached", timeout: T });
    await offerInstall(page);
    await chip.waitFor({ timeout: T });
  });

  await check("Safari on an iPhone is shown Share, then Add to Home Screen", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: IPHONE });
    const p = await ctx.newPage();
    watch(p, "iphone");
    await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await p.goto(`${BASE}/welcome`);
    const chip = p.getByRole("button", { name: "Get the app", exact: true });
    await chip.waitFor({ timeout: T });
    if ((await chip.getAttribute("data-install")) !== "phone") throw new Error("not the iPhone way");
    await chip.click();
    await p.getByRole("dialog").getByText("Tap Share, then Add to Home Screen.", { exact: true }).waitFor({ timeout: T });
    await p.screenshot({ path: `${process.env.OUT ?? "/tmp"}/install-iphone.png` });
    await ctx.close();
  });

  await check("Safari on a Mac is shown File, then Add to Dock", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, userAgent: MAC_SAFARI });
    const p = await ctx.newPage();
    watch(p, "mac");
    await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await p.goto(`${BASE}/welcome`);
    const chip = p.getByRole("button", { name: "Get the app", exact: true });
    await chip.waitFor({ timeout: T });
    await chip.click();
    await p.getByRole("dialog").getByText("In the menu bar, choose File, then Add to Dock.", { exact: true }).waitFor({ timeout: T });
    await ctx.close();
  });

  await check("Firefox on a computer, which can't install, shows nothing", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, userAgent: FIREFOX });
    const p = await ctx.newPage();
    await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await p.goto(`${BASE}/welcome`);
    await p.getByRole("button", { name: "Create account", exact: true }).waitFor({ timeout: T });
    await p.waitForTimeout(800);
    if (await p.locator("[data-install]").count()) throw new Error("shown where it can't install");
    await ctx.close();
  });

  await check("signed in, Linked devices offers this computer as an app", async () => {
    const p = await desk.newPage();
    watch(p, "settings");
    await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    await p.goto(`${BASE}/welcome`);
    await p.getByRole("button", { name: "Create account", exact: true }).click();
    await p.locator("#auth-birthDate").fill("2000-01-01");
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("First name", { exact: true }).fill(ADA.name);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Username", { exact: true }).fill(ADA.handle);
    await p.locator("form button[type=submit]").click();
    await p.getByLabel("Password", { exact: true }).fill(ADA.pw);
    await p.locator("form button[type=submit]").click();
    await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
    await p.waitForURL("**/setup", { timeout: T });
    await p.getByRole("button", { name: "Skip setup", exact: true }).click();
    await p.waitForURL("**/chats", { timeout: T });
    await p.goto(`${BASE}/settings/devices`);
    await p.getByText("Use Parley on another browser", { exact: true }).waitFor({ timeout: T });
    if (await p.locator("section[data-install]").count()) throw new Error("card shown with nothing to install");
    await offerInstall(p);
    const card = p.locator("section[data-install=prompt]");
    await card.getByText("Install Parley on this computer", { exact: true }).waitFor({ timeout: T });
    await p.screenshot({ path: `${process.env.OUT ?? "/tmp"}/install-settings.png` });
    await card.getByRole("button", { name: "Install", exact: true }).click();
    await p.getByText("Parley is installed", { exact: true }).waitFor({ timeout: T });
    await card.waitFor({ state: "detached", timeout: T });
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
}
console.log(failures ? `${failures} failed` : "all passed");
process.exit(failures ? 1 : 0);
