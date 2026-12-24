// Guest calls, as WhatsApp's: someone without a Parley account joins a call link's call from a browser. Ada makes a video
// call link (approval off) and goes into its call. Gina opens the link signed out: she types her name and asks to join —
// a guest always waits. Ada sees "Gina (Guest) requested to join" and lets her in; they see each other, and Gina's tile
// is named "Gina (Guest)". Ada's sheet for Gina has Remove but no Remove & block and no Message. A guest can't open the
// rest of Parley. Gina leaves: she's told so, with Rejoin, and her guest account is gone. She rejoins as a new guest and
// Ada removes her. Last, with Ada gone and a guest still waiting, the call ends. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "guest-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Host", handle: `adag${R}`, pw: "guest-pass-1" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    await fn();
    log(true, label);
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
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
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Resolves once the picture in the named tile is really playing.
const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

// Guest accounts named Gina made by this run (earlier runs may have left some, swept within a day).
const STARTED = Date.now();
const guestCount = async () => (DB_URL ? Number((await withDb((db) => db.one("SELECT COUNT(*) AS n FROM users WHERE name = 'Gina' AND id LIKE 'gu\\_%' ESCAPE '\\' AND created_at >= ?", STARTED))).n) : -1);

// On a phone a call link opens in a sheet; on a computer, in the Calls page's own pane (a region named by its title).
const panel = (page, name) => page.getByRole("dialog", { name }).or(page.getByRole("region", { name }));
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxG = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
let G = await ctxG.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
G.on("pageerror", (e) => errors.push(`G: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

// Gina, signed out, asks to join through the link.
async function askAsGuest(page, url) {
  await page.goto(url);
  await page.getByLabel("Your name", { exact: true }).fill("Gina");
  await page.getByRole("button", { name: "Ask to join", exact: true }).click();
  await page.waitForURL(/\/guest\/cl_/, { timeout: T });
  await page.getByText("Waiting for Ada to let you in", { exact: true }).waitFor({ timeout: T });
}

try {
  await signUp(A, ADA);
  let url = "";
  await check("Ada makes a video call link and goes into its call", async () => {
    await A.goto(`${BASE}/calls`);
    await A.getByRole("button", { name: "Call log options", exact: true }).first().click();
    await A.getByRole("menuitem", { name: "New call link" }).click();
    await panel(A, "New call link").getByRole("button", { name: "Create link", exact: true }).click();
    await A.locator("[data-share-url]").waitFor({ timeout: T });
    url = (await A.locator("[data-share-url]").getAttribute("data-share-url")) ?? "";
    await panel(A, "Video call link").getByRole("button", { name: "Join call", exact: true }).click();
    await A.waitForURL(/\/call-room\/cl_/, { timeout: T });
    await A.getByText("Waiting for others to join", { exact: true }).first().waitFor({ timeout: T });
  });

  await check("signed out, the link's page asks for a name and offers Ask to join, and signing in instead", async () => {
    await G.goto(url);
    await G.getByLabel("Your name", { exact: true }).waitFor({ timeout: T });
    await G.getByRole("button", { name: "Sign in to Parley instead", exact: true }).waitFor({ timeout: T });
    const disabled = await G.getByRole("button", { name: "Ask to join", exact: true }).isDisabled();
    if (!disabled) throw new Error("Ask to join works without a name");
    await G.waitForTimeout(300);
    await shot(G, "1-guest-lobby");
  });

  await check("Gina asks to join as a guest and waits, even though the link needs no approval", async () => {
    await askAsGuest(G, url);
    await G.waitForTimeout(400);
    await shot(G, "2-guest-waiting");
  });

  await check("Ada sees “Gina (Guest) requested to join”, lets her in, and they see each other", async () => {
    await A.getByRole("group", { name: "Gina (Guest) requested to join" }).waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "3-host-request");
    await A.getByRole("button", { name: "Let Gina (Guest) in", exact: true }).click();
    await A.locator('[data-peer="Gina (Guest)"]').waitFor({ timeout: T });
    await G.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await picture(A, "Gina (Guest)");
    await picture(G, "Ada");
    await A.waitForTimeout(500);
    await shot(A, "4-host-with-guest");
    await shot(G, "5-guest-in-call");
  });

  await check("Ada's sheet for a guest has Remove, but not Remove & block or Message", async () => {
    await A.locator('[data-peer="Gina (Guest)"]').click();
    await A.getByRole("button", { name: "Remove Gina (Guest)", exact: true }).waitFor({ timeout: T });
    if ((await A.getByRole("button", { name: /^Message Gina/ }).count()) > 0) throw new Error("Message offered for a guest");
    await A.getByRole("button", { name: "Remove Gina (Guest)", exact: true }).click();
    const confirm = A.getByRole("dialog", { name: "Remove Gina (Guest) from the call?" }).or(A.getByRole("alertdialog", { name: "Remove Gina (Guest) from the call?" }));
    await confirm.waitFor({ timeout: T });
    if ((await confirm.getByRole("button", { name: "Remove & block", exact: true }).count()) > 0) throw new Error("Remove & block offered for a guest");
    await confirm.getByRole("button", { name: "Cancel", exact: true }).click();
  });

  await check("a guest is kept to the call: the rest of Parley sends them back to it", async () => {
    // Asked without following the redirect: a second tab would join the call itself and move it there.
    const res = await ctxG.request.get(`${BASE}/chats`, { maxRedirects: 0, headers: { accept: "text/html" } });
    const to = res.headers()["location"] ?? "";
    if (!/\/guest\/cl_/.test(to)) throw new Error(`/chats answered ${res.status()} ${to}`);
  });

  await check("Gina leaves: she's told so with Rejoin, and her guest account is gone", async () => {
    await G.mouse.move(400, 300);
    await G.getByRole("button", { name: "Leave call", exact: true }).click();
    await G.getByRole("button", { name: "Done", exact: true }).click();
    await G.waitForURL(/\/guest\/left/, { timeout: T });
    await G.getByText("You left the call", { exact: true }).waitFor({ timeout: T });
    await G.getByRole("link", { name: "Rejoin", exact: true }).waitFor({ timeout: T });
    await G.waitForTimeout(300);
    await shot(G, "6-guest-left");
    if (DB_URL) {
      const n = await guestCount();
      if (n !== 0) throw new Error(`${n} guest accounts named Gina are left`);
    }
  });

  await check("Rejoin asks again as a new guest; Ada lets her in and then removes her", async () => {
    await G.getByRole("link", { name: "Rejoin", exact: true }).click();
    await G.getByLabel("Your name", { exact: true }).fill("Gina");
    await G.getByRole("button", { name: "Ask to join", exact: true }).click();
    await G.waitForURL(/\/guest\/cl_/, { timeout: T });
    await A.getByRole("button", { name: "Let Gina (Guest) in", exact: true }).click();
    await G.locator('[data-peer="Ada"]').waitFor({ timeout: T });
    await A.locator('[data-peer="Gina (Guest)"]').click();
    await A.getByRole("button", { name: "Remove Gina (Guest)", exact: true }).click();
    await A.getByRole("dialog", { name: "Remove Gina (Guest) from the call?" }).or(A.getByRole("alertdialog", { name: "Remove Gina (Guest) from the call?" })).getByRole("button", { name: "Remove", exact: true }).click();
    await G.getByText("You have been removed from the call by Ada Host", { exact: true }).waitFor({ timeout: T });
    await shot(G, "7-guest-removed");
    await G.getByRole("button", { name: "Done", exact: true }).click();
    await G.waitForURL(/\/guest\/left/, { timeout: T });
  });

  await check("with the host gone and a guest still waiting, the call ends for everyone", async () => {
    await G.close();
    G = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
    G.on("pageerror", (e) => errors.push(`G2: ${e.message}`));
    await askAsGuest(G, url);
    await A.getByRole("group", { name: "Gina (Guest) requested to join" }).waitFor({ timeout: T });
    await A.mouse.move(400, 300);
    await A.getByRole("button", { name: "Leave call", exact: true }).click();
    await G.getByText(/The call ended before you were let in|has ended/).first().waitFor({ timeout: T });
    await shot(G, "8-guest-call-ended");
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["g", G]]) await p.screenshot({ path: path.join(OUT, `end-${n}.png`) }).catch(() => {});
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
