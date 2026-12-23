// Call links across three browsers (one a phone). Ada makes a video call link from Calls and copies it.
// Ben opens it while signed out, signs up, lands back on the link, joins, and the two see each other.
// Ben minimises and comes back. Ada revokes the link mid-call: the call ends for both, and Cy (and Ben
// again) are refused with a clear message. A second link past its time is refused as expired (this
// part edits the test server's database: set DATABASE_URL). Then a link made to work for a week, and one
// made for a call at a set time, with its reminder, Add to calendar and the page Cy sees. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-links");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Link", handle: `adal${R}`, pw: "link-pass-1" };
const BEN = { name: "Ben Link", handle: `benl${R}`, pw: "link-pass-2" };
const CY = { name: "Cy Link", handle: `cyl${R}`, pw: "link-pass-3" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// A new call link is made from the ⋯ at the top of Calls.
const newLink = async () => {
  await A.getByRole("button", { name: "Call log options", exact: true }).first().click();
  await A.getByRole("menuitem", { name: "New call link" }).click();
};

// On a phone a call link opens in a sheet; on a computer, in the Calls page's own pane (a region named by its title).
const panel = (page, name) => page.getByRole("dialog", { name }).or(page.getByRole("region", { name }));

async function createAccount(page, who) {
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
}

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await createAccount(page, who);
  await page.waitForURL("**/chats", { timeout: T });
}

// Resolves once this person's picture for the named tile is really playing.
const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
await ctxA.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
const [A, B, C] = await Promise.all([ctxA.newPage(), ctxB.newPage(), ctxC.newPage()]);
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(C, CY);

  // 1. Ada makes a video call link from Calls.
  await A.goto(`${BASE}/calls`);
  await newLink();
  const sheet = panel(A, "New call link");
  await sheet.waitFor({ timeout: T });
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "1-new-link-sheet.png") });
  await sheet.getByRole("button", { name: "Create link", exact: true }).click();
  const field = A.locator("[data-share-url]");
  await field.waitFor({ timeout: T });
  const url = await field.getAttribute("data-share-url");
  const token = url.split("/call-link/")[1] ?? "";
  log(/^[A-Za-z0-9_-]{12}$/.test(token) && url.startsWith(`${BASE}/call-link/`), "a new call link is a long random token under /call-link/", url);
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "2-link-made.png") });

  // Copy puts the link on the clipboard.
  await A.locator("[data-share-card]").click();
  await A.locator("[data-share-card]").getByText("Copied", { exact: true }).first().waitFor({ timeout: T });
  const copied = await A.evaluate(() => navigator.clipboard.readText());
  log(copied === url, "pressing the link's card puts the link on the clipboard");

  // The server keeps only a hash of the token, nowhere in plain text.
  if (DB_URL) {
    const { hashed, plain } = await withDb(async (db) => ({
      hashed: (await db.one("SELECT COUNT(*) AS n FROM call_links WHERE token_hash = ?", createHash("sha256").update(token).digest("hex"))).n,
      plain: (await db.one("SELECT (SELECT COUNT(*) FROM call_links WHERE token_hash = ?) + (SELECT COUNT(*) FROM docs WHERE strpos(json, ?) > 0) AS n", token, token)).n,
    }));
    log(hashed === 1 && plain === 0, "the database holds the link's hash and never the link itself", `hash rows ${hashed}, plain copies ${plain}`);
  } else {
    console.log("SKIP token storage check: set DATABASE_URL to the test server's database");
  }

  // 2. The Calls log shows it as a "Call link" entry, and Ada joins its call from the sheet.
  await A.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached", timeout: T });
  const entry = A.getByRole("button", { name: /^Call link, works until/ });
  await entry.waitFor({ timeout: T });
  log(true, "the Calls log shows the link as a Call link entry");
  await entry.click();
  await panel(A, "Video call link").getByRole("button", { name: "Join call", exact: true }).click();
  await A.waitForURL(/\/call-room\/cl_/, { timeout: T });
  const roomUrl = A.url();
  await A.getByText("Waiting for others to join", { exact: true }).first().waitFor({ timeout: T });
  log(true, "Ada opens the link's room and waits there for others");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "3-ada-waiting.png") });

  // 3. Ben opens the link while signed out: it offers joining as a guest, or signing in; he signs up and lands back on it.
  await B.goto(url);
  await B.getByRole("button", { name: "Sign in to Parley instead", exact: true }).click();
  await B.waitForURL(/\/welcome\?next=/, { timeout: T });
  log(true, "someone signed out can sign in first");
  await createAccount(B, BEN);
  await B.waitForURL(`**/call-link/${token}`, { timeout: T });
  await B.getByRole("heading", { name: `${ADA.name}’s call` }).waitFor({ timeout: T });
  await B.getByText("Ada is in the call", { exact: true }).waitFor({ timeout: T });
  log(true, "after signing up Ben is back on the link, which shows whose call it is and who's in it");
  await B.waitForTimeout(500);
  await B.screenshot({ path: path.join(OUT, "4-ben-lobby-phone.png") });

  // 4. Ben joins. Each gets the other's picture.
  await B.getByRole("button", { name: "Join call", exact: true }).click();
  await B.waitForURL(/\/call-room\/cl_/, { timeout: T });
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await A.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  log(true, "Ben joins, and Ada and Ben see each other");
  await A.waitForTimeout(800);
  await A.screenshot({ path: path.join(OUT, "5-ada-in-call.png") });
  await B.screenshot({ path: path.join(OUT, "6-ben-in-call-phone.png") });

  // Ben minimises: the call keeps going in the bar, and the bar brings him back.
  await B.getByRole("button", { name: "Minimise call", exact: true }).click();
  const mini = B.getByRole("region", { name: "Ongoing call link call" });
  await mini.waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await B.screenshot({ path: path.join(OUT, "7-ben-minimised-phone.png") });
  await mini.getByRole("button", { name: /Return to the call/ }).click();
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await picture(B, "Ada");
  log(true, "a minimised call link call stays in a bar, and tapping it returns to the call");

  // Ben's call log has the link too, from Ada.
  // (Checked after the call, below.)

  // 5. Ada revokes the link mid-call. The call ends for both of them.
  await A.getByRole("button", { name: "Call link details", exact: true }).click();
  const details = panel(A, "Video call link");
  await details.waitFor({ timeout: T });
  await A.waitForTimeout(300);
  await A.screenshot({ path: path.join(OUT, "8-details-in-call.png") });
  await details.getByRole("button", { name: "Revoke link", exact: true }).click();
  await A.getByRole("alertdialog", { name: "Revoke this call link?" }).getByRole("button", { name: "Revoke link", exact: true }).click();
  await A.getByText("The call link was revoked", { exact: true }).waitFor({ timeout: T });
  await B.getByText("The call link was revoked", { exact: true }).waitFor({ timeout: T });
  log(true, "revoking ends the call for everyone in it, with a message saying why");
  await B.screenshot({ path: path.join(OUT, "9-ben-revoked-phone.png") });

  // 6. Cy opens the revoked link: refused, with a clear message. The room itself refuses him too.
  await C.goto(url);
  await C.getByText("This call link was revoked", { exact: true }).waitFor({ timeout: T });
  const cyLobby = await C.getByRole("button", { name: "Join call" }).count();
  log(cyLobby === 0, "Cy opening the revoked link is told it was revoked, with no way to join");
  await C.screenshot({ path: path.join(OUT, "10-cy-revoked-phone.png") });
  await C.goto(roomUrl);
  await C.getByText("You can’t join this call", { exact: true }).waitFor({ timeout: T });
  log(true, "the room refuses Cy, who never had a working link");

  // Ben held the link, but it's revoked now: he can't get back in either.
  await B.getByRole("button", { name: "Done", exact: true }).click();
  await B.goto(roomUrl);
  const benAlert = B.locator("p[role=alert]").filter({ hasText: "revoked" });
  await benAlert.waitFor({ timeout: T });
  const benText = await benAlert.innerText();
  log(/revoked/.test(benText), "Ben can't rejoin through the revoked link", benText);

  // Both call logs show the link as revoked, with the call's length.
  await A.getByRole("button", { name: "Done", exact: true }).click();
  await A.waitForURL("**/calls", { timeout: T });
  await A.getByRole("button", { name: /^Call link, revoked/ }).waitFor({ timeout: T });
  await B.goto(`${BASE}/calls`);
  await B.getByRole("button", { name: /^Call link from Ada Link, revoked/ }).waitFor({ timeout: T });
  log(true, "both call logs show the link as revoked");
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "11-ada-calls-log.png") });
  await B.screenshot({ path: path.join(OUT, "12-ben-calls-log-phone.png") });

  // 7. A link past its 24 hours is refused as expired.
  if (DB_URL) {
    await newLink();
    const sheet2 = panel(A, "New call link");
    await sheet2.getByRole("tab", { name: "Voice", exact: true }).click();
    await sheet2.getByRole("button", { name: "Create link", exact: true }).click();
    await A.locator("[data-share-url]").waitFor({ timeout: T });
    const url2 = await A.locator("[data-share-url]").getAttribute("data-share-url");
    const token2 = url2.split("/call-link/")[1];
    await withDb(async (db) => {
      await db.run("UPDATE call_links SET expires_at = ? WHERE token_hash = ?", Date.now() - 1000, createHash("sha256").update(token2).digest("hex"));
    });
    await C.goto(url2);
    await C.getByText("This call link has expired", { exact: true }).waitFor({ timeout: T });
    log(true, "a link past its 24 hours is refused as expired");
    await C.screenshot({ path: path.join(OUT, "13-cy-expired-phone.png") });
  } else {
    console.log("SKIP expiry check: set DATABASE_URL to the test server's database");
  }

  // 8. How long a link works is Ada's to choose: a week here, named by its date.
  try {
    await A.goto(`${BASE}/calls`);
    await newLink();
    const sheet3 = panel(A, "New call link");
    await sheet3.getByRole("radio", { name: "1 week", exact: true }).click();
    const picked = await sheet3.getByRole("radio", { name: "1 week", exact: true }).getAttribute("aria-checked");
    await A.waitForTimeout(300);
    await A.screenshot({ path: path.join(OUT, "14-new-link-week.png") });
    await sheet3.getByRole("button", { name: "Create link", exact: true }).click();
    await A.locator("[data-share-url]").waitFor({ timeout: T });
    const status = await panel(A, "Video call link").getByRole("status").first().innerText();
    const weekDay = String(new Date(Date.now() + 7 * 86_400_000).getDate());
    log(picked === "true" && /^Works until /.test(status) && !/tomorrow/.test(status) && new RegExp(`\\b${weekDay}\\b`).test(status), "a link made to work for a week says it works until the date a week away", status);
    if (DB_URL) {
      const url3 = await A.locator("[data-share-url]").getAttribute("data-share-url");
      const row = await withDb((db) => db.one("SELECT expires_at, created_at FROM call_links WHERE token_hash = ?", createHash("sha256").update(url3.split("/call-link/")[1]).digest("hex")));
      const days = (Number(row.expires_at) - Number(row.created_at)) / 86_400_000;
      log(Math.abs(days - 7) < 0.05, "the server keeps the week-long link working for seven days", `${days.toFixed(2)} days`);
    }
    await A.keyboard.press("Escape");
  } catch (err) {
    log(false, "a week-long link", err.message.split("\n")[0]);
  }

  // 9. A link made for a call at a set time: Ada schedules it with a reminder; its details say when it starts and add it to a
  // calendar (a .ics file with the time, the link and an alarm, made on the device); Cy's page for it says when it starts.
  try {
    await A.goto(`${BASE}/calls`);
    await newLink();
    const sheet4 = panel(A, "New call link");
    await sheet4.getByRole("switch", { name: "Schedule the call", exact: true }).click();
    await sheet4.getByRole("radio", { name: "15 minutes before", exact: true }).waitFor({ timeout: T });
    log((await sheet4.getByRole("radio", { name: "15 minutes before", exact: true }).getAttribute("aria-checked")) === "true", "scheduling offers a reminder, a quarter of an hour before by default");
    await A.waitForTimeout(400);
    await A.screenshot({ path: path.join(OUT, "15-new-link-scheduled.png") });
    await sheet4.getByRole("button", { name: "Create scheduled link", exact: true }).click();
    const details = panel(A, "Video call link");
    const card = details.locator("[data-link-scheduled]");
    await card.getByText("Call starts", { exact: true }).waitFor({ timeout: T });
    const reminderOn = await card.getByRole("radio", { name: "15 minutes before", exact: true }).getAttribute("aria-checked");
    log(reminderOn === "true", "the scheduled link's details show when it starts, with Ada's reminder set");
    const url4 = await A.locator("[data-share-url]").getAttribute("data-share-url");
    const google = await card.locator("[data-calendar-google]").getAttribute("href");
    log(/^https:\/\/calendar\.google\.com\/calendar\/render\?/.test(google ?? "") && /dates=\d{8}T\d{6}Z/.test(google ?? ""), "Google Calendar's page gets the call's time", google ?? "");
    const [download] = await Promise.all([A.waitForEvent("download", { timeout: T }), card.locator("[data-calendar-file]").click()]);
    // Long lines are folded (RFC 5545): unfolded first, so the link reads whole.
    const ics = fs.readFileSync(await download.path(), "utf8").replace(/\r\n /g, "");
    log(/BEGIN:VEVENT/.test(ics) && /DTSTART:\d{8}T\d{6}Z/.test(ics) && ics.includes(`URL:${url4}`) && /TRIGGER:-PT15M/.test(ics), "the calendar file has the time, the link and the 15-minute alarm");
    await A.waitForTimeout(300);
    await A.screenshot({ path: path.join(OUT, "16-scheduled-details.png") });
    await A.keyboard.press("Escape");
    await A.getByRole("button", { name: /^Call link, starts / }).first().waitFor({ timeout: T });
    log(true, "the Calls log says when the scheduled link's call starts");
    if (DB_URL) {
      const row = await withDb((db) => db.one("SELECT starts_at, expires_at FROM call_links WHERE token_hash = ?", createHash("sha256").update(url4.split("/call-link/")[1]).digest("hex")));
      log(Number(row.starts_at) > Date.now() && Number(row.expires_at) >= Number(row.starts_at) + 6 * 3_600_000 - 1000, "the server keeps the start, and the link works until hours after it");
    }
    await C.goto(url4);
    const lobby = C.locator("[data-lobby-scheduled]");
    await lobby.getByText("Call starts", { exact: true }).waitFor({ timeout: T });
    await lobby.locator("[data-calendar-file]").waitFor({ timeout: T });
    await C.getByRole("button", { name: "Join now", exact: true }).waitFor({ timeout: T });
    log(true, "Cy's page for the scheduled link says when it starts, with Add to calendar and Join now");
    await C.waitForTimeout(300);
    await C.screenshot({ path: path.join(OUT, "17-cy-scheduled-lobby-phone.png") });
  } catch (err) {
    log(false, "a scheduled link", err.message.split("\n")[0]);
  }

  // 10. A made-up link is refused too.
  await C.goto(`${BASE}/call-link/${"x".repeat(43)}`);
  await C.getByText("This call link isn’t valid", { exact: true }).waitFor({ timeout: T });
  log(true, "a link that doesn't exist is refused as not valid");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
