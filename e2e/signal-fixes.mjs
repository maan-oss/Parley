// The fixes for what Signal users complain about, checked end to end. Ada's app lock asks for her own PIN after Parley
// has been away, and a wrong PIN is refused. Ben's Parley is closed when Ada calls: the call rings, and Ben sees the
// ring when he opens Parley again, then answers it. Ada's alerts show no words by default. Photos go up at full size
// when the setting is on, and at a reduced size when it's off. A device clock three hours behind still stamps the
// message it sends with the right time, and says so once. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "signal-fixes");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Numbers of this run's own: a number stays on the account that kept it (from India it can't be removed), so a fixed one
// would be taken by an earlier run's account.
const TAIL = String(Date.now()).slice(-7);
const PHONE_1 = `+61 4${TAIL.slice(0, 2)} ${TAIL.slice(2, 5)} ${TAIL.slice(5)}1`;
const PHONE_2 = `+61 4${TAIL.slice(0, 2)} ${TAIL.slice(2, 5)} ${TAIL.slice(5)}2`;
const ADA = { name: "Ada Signal", handle: `ada${R}`, pw: "signal-pass-1" };
const BEN = { name: "Ben Signal", handle: `ben${R}`, pw: "signal-pass-2" };
const DAN = { name: "Dan Signal", handle: `dan${R}`, pw: "signal-pass-3" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ARGS });
const results = [];
const log = (ok, label, extra = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, promise) => {
  try {
    await promise;
    log(true, label);
  } catch (err) {
    // Keep Playwright's wait log too: its first line alone ("Timeout exceeded") hides what it was waiting for.
    const lines = String(err?.message ?? err).split("\n").map((l) => l.trim()).filter(Boolean);
    log(false, label, lines.slice(0, 6).join(" | ").slice(0, 600));
  }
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

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Sign in", exact: true }).waitFor(); // sign in is the first screen
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

const composer = (page) => page.getByLabel("Message", { exact: true });

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
}

// A PNG of the given size, drawn in the page and written to OUT.
async function makePng(page, name, w, h) {
  const dataUrl = await page.evaluate(
    ([W, H]) => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#1d4ed8");
      g.addColorStop(1, "#fde047");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = `hsl(${(i * 37) % 360} 80% 50%)`;
        ctx.fillRect((i * 97) % W, (i * 53) % H, 9, 9);
      }
      return c.toDataURL("image/png");
    },
    [w, h],
  );
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// Hides and shows the page, as switching away from the app and back does.
async function awayAndBack(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

// Clicks once the page is interactive. A click before React has attached to the element does nothing, and React
// marks each element it has attached to with a __reactProps key, so wait for that first.
async function clickReady(locator) {
  await locator.waitFor({ timeout: T });
  await locator.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
  await locator.click();
}

// Flips a switch and waits until the server has saved it, so a page reload after this sees the new value. The save is a
// server action whose body names the setting.
async function saveSetting(page, name, want, key) {
  const sw = page.getByRole("switch", { name, exact: true });
  if ((await sw.getAttribute("aria-checked")) !== want) {
    const saved = page.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes(key) && r.status() < 400, { timeout: T });
    await clickReady(sw);
    await saved;
  }
  // The switch shows the saved value once the server's answer has been applied, which can take a moment after the response.
  await page.waitForFunction((args) => document.querySelector(`button[role=switch][aria-label="${args.name}"]`)?.getAttribute("aria-checked") === args.want, { name, want }, { timeout: T });
}

const errors = [];
const watch = (name, page) => page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));

// A device whose clock is three hours behind. Date.now is moved for this page only, before any script runs.
const BEHIND_MS = 3 * 60 * 60 * 1000;
const behind = (ctx) =>
  ctx.addInitScript((shift) => {
    const real = Date.now.bind(Date);
    Date.now = () => real() - shift;
  }, BEHIND_MS);

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxD = await browser.newContext({ viewport: { width: 1280, height: 820 } });
await behind(ctxD);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const D = await ctxD.newPage();
watch("A", A);
watch("B", B);
watch("D", D);

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  // ===== 1. Alerts show the words by default, a choice to hide them is kept, and reactions are a separate switch =====
  // (Previews were off by default until December 2026. An "off" nobody chose is not kept, lib/defaults.ts previewsChosen;
  // one the person sets is.)
  await check("alerts show the words by default, and Show previews switched off stays off", (async () => {
    await A.goto(`${BASE}/settings/notifications`);
    const previews = A.getByRole("switch", { name: "Show previews", exact: true });
    await previews.waitFor({ timeout: T });
    if ((await previews.getAttribute("aria-checked")) !== "true") throw new Error("Show previews starts off");
    const reactions = A.getByRole("switch", { name: "Reactions", exact: true });
    await reactions.waitFor({ timeout: T });
    if ((await reactions.getAttribute("aria-checked")) !== "false") throw new Error("Reactions alerts start on");
    await previews.click();
    await A.waitForTimeout(1500);
    await A.reload();
    await previews.waitFor({ timeout: T });
    if ((await previews.getAttribute("aria-checked")) !== "false") throw new Error("Show previews came back on after it was switched off");
    await previews.click();
    await A.waitForTimeout(1200);
  })());

  // ===== 2. App lock with its own PIN =====
  await check("app lock: a PIN of its own turns on, and Parley asks for it after being away", (async () => {
    await A.goto(`${BASE}/settings/privacy`);
    await A.getByRole("switch", { name: "App lock", exact: true }).click();
    // Where a camera can be had, the lock offers the face first; the PIN is one tap away.
    const pinInstead = A.getByRole("button", { name: "Use a PIN instead", exact: true });
    const sheet = A.getByRole("dialog", { name: "Turn on app lock", exact: true });
    await pinInstead.or(sheet).first().waitFor({ timeout: T });
    if (await pinInstead.isVisible().catch(() => false)) await pinInstead.click();
    await sheet.waitFor({ timeout: T });
    await sheet.getByLabel("New PIN", { exact: true }).fill("1234");
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByLabel("Enter it again", { exact: true }).fill("1234");
    await sheet.getByRole("button", { name: "Turn on", exact: true }).click();
    await A.getByText("App lock is on", { exact: true }).waitFor({ timeout: T });
    // Asking for the PIN right away when Parley is away (the default is a minute).
    const after = A.getByRole("button", { name: /Lock after/ });
    await after.click();
    await after.click();
    await A.getByText("Right away", { exact: true }).waitFor({ timeout: T });
    await A.screenshot({ path: path.join(OUT, "app-lock-settings.png") });
    // On a computer, going to another window and back (alt-tab) is not being away: no PIN.
    await awayAndBack(A);
    await A.waitForTimeout(1000);
    if (await A.getByRole("dialog", { name: "Parley is locked", exact: true }).isVisible()) throw new Error("the computer locked on switching windows");
    // Away for longer than a computer's quarter of an hour (lib/app-lock.ts): opened again, it asks.
    await A.evaluate(() => {
      for (const k of Object.keys(localStorage)) if (k.startsWith("parley.appLock.seen")) localStorage.setItem(k, String(Date.now() - 20 * 60_000));
    });
    await A.reload();
    await A.getByRole("dialog", { name: "Parley is locked", exact: true }).waitFor({ timeout: T });
    const dialog = A.getByRole("dialog", { name: "Parley is locked", exact: true });
    await dialog.getByLabel("Enter your PIN", { exact: true }).fill("9999");
    await dialog.getByRole("button", { name: "Unlock", exact: true }).click();
    await dialog.getByText(/Wrong PIN/).waitFor({ timeout: T });
    await A.screenshot({ path: path.join(OUT, "app-lock-wrong.png") });
    await dialog.getByLabel("Enter your PIN", { exact: true }).fill("1234");
    await dialog.getByRole("button", { name: "Unlock", exact: true }).click();
    await A.getByRole("dialog", { name: "Parley is locked", exact: true }).waitFor({ state: "detached", timeout: T });
    // Turned off again. Opened afresh just after it was unlocked, a computer doesn't ask again.
    await A.goto(`${BASE}/settings/privacy`);
    await A.getByRole("switch", { name: "App lock", exact: true }).waitFor({ timeout: T });
    if (await A.getByRole("dialog", { name: "Parley is locked", exact: true }).isVisible()) throw new Error("the computer asked again right after it was unlocked");
    await A.getByRole("switch", { name: "App lock", exact: true }).click();
    const off = A.getByRole("dialog", { name: "Turn off app lock", exact: true });
    await off.waitFor({ timeout: T });
    await off.getByLabel("Enter your PIN", { exact: true }).fill("1234");
    await off.getByRole("button", { name: "Turn off app lock", exact: true }).click();
    await A.getByText("App lock is off", { exact: true }).waitFor({ timeout: T });
  })());

  // ===== 3. A call to Ben, whose Parley is closed, rings, and rings for him when he opens it =====
  const bensChat = await openChatWith(A, BEN);
  await B.close();
  await check("a call to someone with Parley closed rings for Ada, not 'unavailable'", (async () => {
    await A.getByRole("button", { name: "Voice call", exact: true }).click();
    await A.waitForURL(/\/call\//, { timeout: T });
    await A.getByText("Ringing…", { exact: true }).waitFor({ timeout: T });
  })());
  const B2 = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
  watch("B2", B2);
  await check("Ben opens Parley after the ring started, and sees the incoming call", (async () => {
    await signIn(B2, BEN);
    await B2.getByRole("dialog", { name: "Incoming call", exact: true }).waitFor({ timeout: T });
    await B2.getByRole("dialog", { name: "Incoming call", exact: true }).getByRole("button", { name: "Accept", exact: true }).click();
    await B2.waitForURL(/\/call\//, { timeout: T });
    // Ben ends it, so Ada is free to start a group call in step 7 (a busy person can't start one).
    const end = B2.getByRole("button", { name: "End call" }).first();
    await end.waitFor({ timeout: T });
    await end.click();
    await B2.waitForTimeout(1500);
  })());
  void bensChat;

  // ===== 4. Full-quality photos: the same 1600 px picture goes up whole when the setting is on, reduced when off =====
  await openChatWith(A, BEN);
  await check("with full quality on, a 1600 px photo goes up at its full size", (async () => {
    await A.goto(`${BASE}/settings/chats`);
    // Wait for the server to accept the change (a settings save is a server action, a POST) before reloading the chat.
    await saveSetting(A, "Send photos in full quality", "true", "fullQualityPhotos");
    await openChatWith(A, BEN);
    const photo = await makePng(A, "full-1600.png", 1600, 1000);
    // Counted first, once the chat's earlier photos are on screen: the new photo's picture is the one after these (while it
    // uploads it shows from this device instead).
    await A.waitForTimeout(1200);
    const before = await A.locator("img[src^='/media/']").count();
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await A.waitForFunction((n) => document.querySelectorAll("img[src^='/media/']").length > n, before, { timeout: T });
    const img = A.locator("img[src^='/media/']").nth(before);
    await img.waitFor({ state: "visible", timeout: T });
    await A.waitForFunction((el) => el && el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
    const width = await img.evaluate((el) => el.naturalWidth);
    if (width !== 1600) throw new Error(`the photo is ${width} px wide, not 1600`);
  })());

  await check("with full quality off, the same photo is reduced to 1280 px", (async () => {
    await A.goto(`${BASE}/settings/chats`);
    await saveSetting(A, "Send photos in full quality", "false", "fullQualityPhotos");
    await openChatWith(A, BEN);
    const photo = await makePng(A, "reduced-1600.png", 1600, 1000);
    // Counted first, once the chat's earlier photos are on screen: the new photo's picture is the one after these (while it
    // uploads it shows from this device instead).
    await A.waitForTimeout(1200);
    const before = await A.locator("img[src^='/media/']").count();
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await A.waitForFunction((n) => document.querySelectorAll("img[src^='/media/']").length > n, before, { timeout: T });
    const img = A.locator("img[src^='/media/']").nth(before);
    await img.waitFor({ state: "visible", timeout: T });
    // If the picture never loads, say what the image was (its address, whether it finished, its size), not just a timeout.
    await A.waitForFunction((el) => el && el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T }).catch(async (e) => {
      const state = await img.evaluate((el) => ({ src: el.getAttribute("src"), complete: el.complete, width: el.naturalWidth })).catch(() => null);
      throw new Error(`the reduced photo never loaded: ${JSON.stringify(state)} (${e.message.split("\n")[0]})`);
    });
    const width = await img.evaluate((el) => el.naturalWidth);
    if (width !== 1280) throw new Error(`the photo is ${width} px wide, not 1280`);
  })());

  await check("Send original on one photo sends it at its full 1600 px, with full quality still off", (async () => {
    // Full quality is off from the step above. The editor's Send original switch sends this one photo as it was taken.
    await openChatWith(A, BEN);
    const photo = await makePng(A, "original-1600.png", 1600, 1000);
    // Counted first, once the chat's earlier photos are on screen: the new photo's picture is the one after these (while it
    // uploads it shows from this device instead).
    await A.waitForTimeout(1200);
    const before = await A.locator("img[src^='/media/']").count();
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    const original = editor.getByRole("button", { name: "Send original", exact: true });
    await original.click();
    if ((await original.getAttribute("aria-pressed")) !== "true") throw new Error("Send original did not switch on");
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await A.waitForFunction((n) => document.querySelectorAll("img[src^='/media/']").length > n, before, { timeout: T });
    const img = A.locator("img[src^='/media/']").nth(before);
    await img.waitFor({ state: "visible", timeout: T });
    await A.waitForFunction((el) => el && el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
    const width = await img.evaluate((el) => el.naturalWidth);
    if (width !== 1600) throw new Error(`the photo is ${width} px wide, not 1600`);
  })());

  // ===== 5. A device whose clock is three hours behind stamps its message with the right time, and says so =====
  await check("a device clock three hours behind: the message it sends has the right time, and it is told once", (async () => {
    await signUp(D, DAN);
    await openChatWith(D, BEN);
    await D.getByText(/clock is \d+ minutes off/).waitFor({ timeout: T });
    await D.screenshot({ path: path.join(OUT, "clock-warning.png") });
    await send(D, "Clock check");
    const stamp = D.locator("time[datetime]").last();
    await stamp.waitFor({ timeout: T });
    const sentAt = Date.parse(await stamp.getAttribute("datetime"));
    const gap = Math.abs(sentAt - Date.now());
    if (!(gap < 120_000)) throw new Error(`the message is stamped ${Math.round(gap / 60000)} minutes from the real time`);
  })());
  // ===== 6. Dan signed up with no phone number. A number can be added, and removed again after sign-up =====
  await check("Dan signed up with no phone, adds one, then removes it", (async () => {
    // Settings has a place for a number only where one does something (components/parley/numbers.ts).
    await D.route("**/api/phone-proof", (r) => r.fulfill({ json: { required: true, web: null, providers: [] } }));
    await D.goto(`${BASE}/settings/account`);
    const field = D.getByLabel("Phone number", { exact: true });
    await field.waitFor({ timeout: T });
    if ((await field.inputValue()) !== "") throw new Error("the phone field is not empty after a sign-up without one");
    await field.fill(PHONE_1);
    await D.getByRole("button", { name: "Save number", exact: true }).click();
    await D.getByText("Phone number saved", { exact: true }).waitFor({ timeout: T });
    await field.fill("");
    await D.getByRole("button", { name: "Save number", exact: true }).click();
    await D.getByText("Phone number removed", { exact: true }).waitFor({ timeout: T });
  })());
  // ===== 6b. From India, as at sign-up, an account keeps a number: removing it in Settings is refused =====
  await check("from an Indian browser, removing the phone number is refused", (async () => {
    // The browser's region is read from its languages (lib/region.ts).
    await D.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "languages", { configurable: true, get: () => ["en-IN"] });
      Object.defineProperty(Navigator.prototype, "language", { configurable: true, get: () => "en-IN" });
    });
    await D.goto(`${BASE}/settings/account`);
    const field = D.getByLabel("Phone number", { exact: true });
    await field.waitFor({ timeout: T });
    await field.fill(PHONE_2);
    await D.getByRole("button", { name: "Save number", exact: true }).click();
    await D.getByText("Phone number saved", { exact: true }).waitFor({ timeout: T });
    await field.fill("");
    await D.getByRole("button", { name: "Save number", exact: true }).click();
    await D.getByText("Add your phone number. Accounts made in India need one.", { exact: true }).waitFor({ timeout: T });
    await D.reload();
    await field.waitFor({ timeout: T });
    if (!(await field.inputValue()).replace(/\D/g, "").endsWith(PHONE_2.replace(/\D/g, "").slice(2))) throw new Error(`the number went anyway: "${await field.inputValue()}"`);
  })());
  // ===== 7. A group call to someone whose Parley is closed rings for them when they open it =====
  // Ada makes a group with Ben and Dan. Ada isn't Dan's contact, so it opens on its safety card for him and stays quiet
  // until he chooses Stay; he does. Ada's 1:1 call ends first (she is busy until it does). Dan's Parley is then closed, and
  // the group call rings for him when he opens it.
  const GROUP = `Signal crew ${R}`;
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, DAN]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await clickReady(A.getByRole("button", { name: "Next", exact: true }));
  await A.getByPlaceholder("Group name").fill(GROUP);
  await clickReady(A.getByRole("button", { name: "Create group" }));
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const groupChat = new URL(A.url()).pathname.split("/").pop();
  await D.goto(`${BASE}/chats/${groupChat}`);
  const card = D.locator("[data-safety-card]");
  if (await card.waitFor({ timeout: 8000 }).then(() => true, () => false)) await card.getByRole("button", { name: "Stay", exact: true }).click();
  await D.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await D.close();
  await check("a group call to someone with Parley closed rings for them when they open it", (async () => {
    // A failure says where Ada was, which tells a missed navigation from a refused call.
    try {
      await A.goto(`${BASE}/chats/${groupChat}`);
      await clickReady(A.getByRole("button", { name: "Call", exact: true }));
      await A.getByRole("button", { name: "Video call", exact: true }).click();
      await A.waitForURL(/\/group-call\//, { timeout: T });
      await A.getByText("Ringing…", { exact: true }).waitFor({ timeout: T });
      const D2 = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
      watch("D2", D2);
      await signIn(D2, DAN);
      const ring = D2.getByRole("dialog", { name: "Incoming group call" });
      await ring.waitFor({ timeout: T });
      // The ring names who started it and offers Accept.
      const text = await ring.innerText();
      if (!text.includes(ADA.name)) throw new Error(`the ring does not say who started the call: ${text.slice(0, 160)}`);
      await ring.getByRole("button", { name: "Join", exact: true }).waitFor({ timeout: T });
    
    } catch (err) {
      throw new Error(`${err.message.split("\n")[0]} (Ada is at ${A.url()})`);
    }
  })());

} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
} finally {
  for (const e of errors) console.log(`PAGE ERROR ${e}`);
  log(errors.length === 0, "no uncaught page errors");
  await browser.close();
  const failed = results.filter((ok) => !ok).length;
  console.log(`${results.length - failed} PASS, ${failed} FAIL`);
  process.exitCode = failed ? 1 : 0;
}
