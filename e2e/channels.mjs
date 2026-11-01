// Channels: Ada makes a channel and posts; Ben follows it and reads the post, and Ada's post shows that one follower saw it (a
// follower doesn't see that count). A follower's post menu only copies; Ada edits the post (Ben sees it marked edited) and
// deletes it (gone for Ben too).
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "channels");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Channel", handle: `adach${R}`, pw: "channel-pass-1" };
const BEN = { name: "Ben Channel", handle: `bench${R}`, pw: "channel-pass-2" };
const CHANNEL = `Harbour notes ${TAG}`;
const T = 20_000;

const TEXT = `Ferry times change on Monday ${TAG}`;
const EDITED = `Ferry times change on Tuesday ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}


const post = (page, text) => page.locator("article").filter({ hasText: text }).first();

try {
  await check("Ada and Ben sign up", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
  })());
  let channelUrl = "";
  await check("Ada makes a discoverable channel and posts to it", (async () => {
    await A.goto(`${BASE}/channels`);
    await A.getByRole("button", { name: "Create channel" }).first().click();
    const sheet = A.getByRole("dialog", { name: "Create channel" });
    await sheet.getByLabel("Channel name", { exact: true }).fill(CHANNEL);
    await sheet.getByRole("radio", { name: /^Discoverable/ }).click();
    await sheet.getByRole("button", { name: "Create", exact: true }).click();
    await A.waitForURL(/\/channels\/[0-9a-f-]{36}/, { timeout: T });
    channelUrl = A.url();
    await A.getByPlaceholder("Write a post").fill(TEXT);
    await A.getByRole("button", { name: "Post", exact: true }).click();
    await post(A, TEXT).waitFor({ timeout: T });
  })());
  await check("Ben follows it and reads the post; Ada's post says one follower saw it", (async () => {
    await B.goto(channelUrl);
    // The open channel's own Follow (the list beside it offers other channels to follow too).
    await B.getByText("Follow this channel to read its posts.").locator("xpath=..").getByRole("button", { name: "Follow", exact: true }).click();
    await post(B, TEXT).waitFor({ timeout: T });
    // The count is read when Ada's feed loads; it is loaded again until Ben's visit has been counted.
    const end = Date.now() + T;
    for (;;) {
      await A.reload();
      await post(A, TEXT).waitFor({ timeout: T });
      if (await post(A, TEXT).getByLabel("Seen by 1 follower", { exact: true }).count()) break;
      if (Date.now() > end) throw new Error(`views: ${await post(A, TEXT).locator("[data-post-views]").innerText().catch(() => "none")}`);
      await A.waitForTimeout(700);
    }
    if (await post(B, TEXT).locator("[data-post-views]").count()) throw new Error("a follower sees the views");
  })());
  await shot(A, "channel-views.png");
  await check("a follower's post menu only copies the words", (async () => {
    await post(B, TEXT).getByRole("button", { name: "Post options" }).click().catch(async (e) => {
      await shot(B, "fail-menu.png");
      throw e;
    });
    await B.getByRole("menuitem", { name: "Copy", exact: true }).waitFor({ timeout: T });
    if (await B.getByRole("menuitem", { name: "Edit", exact: true }).count()) throw new Error("a follower can edit");
    await B.keyboard.press("Escape");
  })());
  await check("Ada edits the post, and Ben sees the new words marked edited", (async () => {
    await post(A, TEXT).getByRole("button", { name: "Post options" }).click();
    await A.getByRole("menuitem", { name: "Edit", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Edit post" });
    await sheet.getByLabel("Edit post", { exact: true }).fill(EDITED);
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await post(A, EDITED).waitFor({ timeout: T });
    await B.reload();
    await post(B, EDITED).getByText(/^Edited · /).waitFor({ timeout: T });
  })());
  await shot(B, "channel-edited.png");
  await check("Ada deletes the post, and it is gone for Ben", (async () => {
    await post(A, EDITED).getByRole("button", { name: "Post options" }).click();
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await A.getByRole("dialog", { name: "Delete this post?" }).getByRole("button", { name: "Delete", exact: true }).click();
    await post(A, EDITED).waitFor({ state: "detached", timeout: T });
    await B.reload();
    await B.getByText("Nothing has been posted yet.", { exact: true }).waitFor({ timeout: T });
  })());
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "CHANNELS PASS" : `CHANNELS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
