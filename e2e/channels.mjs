// Channels: Ada makes a channel and posts; Ben follows it and reads the post, and Ada's post shows that one follower saw it (a
// follower doesn't see that count). A follower's post menu only copies; Ada edits the post (Ben sees it marked edited) and
// deletes it (gone for Ben too).
// Then what WhatsApp's channels don't have: Ada posts a poll, Ben votes and sees the shares while Ada sees the count (the vote
// is a row on the server). Ben comments; Ada, with the thread open, sees his next comment arrive without a reload, deletes
// one, and Ben reports Ada's (kept with its words). Ada makes Ben an admin, Ben posts, and Ada takes it back. Ada schedules a
// post, edits it in the Scheduled strip, and the server posts it at its time; another is cancelled. Ada's insights count the
// followers and list the most seen post. Turning comments off takes the comments row off Ben's posts.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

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
const QUESTION = `Which ferry suits you ${TAG}`;
const FIRST_COMMENT = `The early one works for me ${TAG}`;
const LIVE_COMMENT = `Or the late one on Fridays ${TAG}`;
const OWNER_COMMENT = `Thanks, noted for next week ${TAG}`;
const ADMIN_POST = `Ben here, posting as an admin ${TAG}`;
const LATER = `Tide tables come out later ${TAG}`;
const LATER_EDITED = `Tide tables come out at noon ${TAG}`;
const CANCELLED = `This one never goes out ${TAG}`;
// The sheet is told of a new comment over the event stream; its own timer is 30 seconds, so this is well under that.
const LIVE = 8_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), async (e) => {
  await A.screenshot({ path: path.join(OUT, `fail-a-${failures}.png`) }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, `fail-b-${failures}.png`) }).catch(() => {});
  log(false, label, String(e?.message ?? e).split("\n").slice(0, 4).join(" | "));
});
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


const post = (page, text) => page.locator("[data-channel-post]").filter({ hasText: text }).first();
// A tap on a post's words opens its menu.
const postMenu = (page, text) => post(page, text).getByText(text, { exact: false }).first().click();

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
    // A step at a time: what it is, who can find it, who to tell.
    await sheet.locator("#channel-name").fill(CHANNEL);
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByRole("radio", { name: /^Public/ }).click();
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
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
    await B.locator("[data-channel-main=follow]").click();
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
    await postMenu(B, TEXT).catch(async (e) => {
      await shot(B, "fail-menu.png");
      throw e;
    });
    await B.getByRole("menuitem", { name: "Copy", exact: true }).waitFor({ timeout: T });
    if (await B.getByRole("menuitem", { name: "Edit", exact: true }).count()) throw new Error("a follower can edit");
    await B.keyboard.press("Escape");
  })());
  await check("Ada edits the post, and Ben sees the new words marked edited", (async () => {
    await postMenu(A, TEXT);
    await A.getByRole("menuitem", { name: "Edit", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Edit post" });
    await sheet.getByLabel("Edit post", { exact: true }).fill(EDITED);
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await post(A, EDITED).waitFor({ timeout: T });
    await B.reload();
    await post(B, EDITED).getByText(/^Edited/i).waitFor({ timeout: T });
  })());
  await shot(B, "channel-edited.png");
  await check("Ada deletes the post, and it is gone for Ben", (async () => {
    await postMenu(A, EDITED);
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await A.getByRole("alertdialog", { name: "Delete this post?" }).getByRole("button", { name: "Delete", exact: true }).click();
    await post(A, EDITED).waitFor({ state: "detached", timeout: T });
    await B.reload();
    await B.getByRole("paragraph").filter({ hasText: /^No posts yet$/ }).waitFor({ timeout: T });
  })());

  // ----- Polls -----
  await check("Ada posts a poll; Ben votes and sees the shares, Ada sees the count, and the vote is kept per follower", (async () => {
    await A.getByRole("button", { name: "Add a picture or a poll" }).click();
    await A.getByRole("menuitem", { name: "Add a poll", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "New poll" });
    await sheet.getByLabel("Ask a question", { exact: true }).fill(QUESTION);
    await sheet.getByLabel("Option 1", { exact: true }).fill("Early");
    await sheet.getByLabel("Option 2", { exact: true }).fill("Late");
    await sheet.getByRole("button", { name: "Add to post", exact: true }).click();
    await A.locator("[data-composer-poll]").getByText(QUESTION).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Post", exact: true }).click();
    await post(A, QUESTION).locator("[data-channel-poll]").waitFor({ timeout: T });
    await B.reload();
    await post(B, QUESTION).getByText("Vote to see the results", { exact: true }).waitFor({ timeout: T });
    await post(B, QUESTION).getByRole("radio", { name: /Late/ }).click();
    await post(B, QUESTION).getByText("100%", { exact: true }).waitFor({ timeout: T });
    if ((await post(B, QUESTION).getByRole("radio", { name: /Late/ }).getAttribute("aria-checked")) !== "true") throw new Error("Ben's vote isn't ticked");
    await A.reload();
    await post(A, QUESTION).getByText("1 person voted", { exact: true }).waitFor({ timeout: T });
    const votes = await withDb((db) =>
      db.all("SELECT v.choice FROM channel_votes v JOIN users u ON u.id = v.user_id JOIN channel_posts p ON p.id = v.post_id WHERE u.handle = ? AND p.poll LIKE ?", BEN.handle, `%${QUESTION}%`),
    );
    if (votes.length !== 1 || votes[0].choice !== 1) throw new Error(`stored votes: ${JSON.stringify(votes)}`);
  })());
  await shot(B, "channel-poll.png");

  // ----- Comments -----
  const benThread = B.getByRole("dialog", { name: "Comments" });
  const adaThread = A.getByRole("dialog", { name: "Comments" });
  const comment = (sheet, text) => sheet.locator("[data-comment]").filter({ hasText: text }).first();
  await check("Ben comments on the poll", (async () => {
    await post(B, QUESTION).locator("[data-post-comments]").click();
    await benThread.getByText("No comments yet", { exact: true }).waitFor({ timeout: T });
    await benThread.getByLabel("Write a comment", { exact: true }).fill(FIRST_COMMENT);
    await benThread.getByRole("button", { name: "Send comment", exact: true }).click();
    await comment(benThread, FIRST_COMMENT).waitFor({ timeout: T });
  })());
  await check("Ada, with the thread open, sees Ben's next comment arrive without a reload", (async () => {
    await A.reload();
    await post(A, QUESTION).getByRole("button", { name: "1 comment", exact: true }).click();
    await comment(adaThread, FIRST_COMMENT).waitFor({ timeout: T });
    // The sheet tells the server it is open as it opens; a moment for that to land before Ben writes.
    await A.waitForTimeout(800);
    await benThread.getByLabel("Write a comment", { exact: true }).fill(LIVE_COMMENT);
    await benThread.getByRole("button", { name: "Send comment", exact: true }).click();
    await comment(adaThread, LIVE_COMMENT).waitFor({ timeout: LIVE });
  })());
  await shot(A, "channel-comments.png");
  await check("Ada deletes Ben's first comment, and it goes from Ben's open thread too", (async () => {
    await comment(adaThread, FIRST_COMMENT).getByRole("button", { name: "Comment options" }).click();
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await A.getByRole("alertdialog", { name: "Delete this comment?" }).getByRole("button", { name: "Delete", exact: true }).click();
    await comment(adaThread, FIRST_COMMENT).waitFor({ state: "detached", timeout: T });
    await comment(benThread, FIRST_COMMENT).waitFor({ state: "detached", timeout: LIVE });
  })());
  await check("Ben sees Ada's comment tagged Owner, can't delete it, and reports it with its words kept", (async () => {
    await adaThread.getByLabel("Write a comment", { exact: true }).fill(OWNER_COMMENT);
    await adaThread.getByRole("button", { name: "Send comment", exact: true }).click();
    await comment(benThread, OWNER_COMMENT).getByText("Owner", { exact: true }).waitFor({ timeout: LIVE });
    await comment(benThread, OWNER_COMMENT).getByRole("button", { name: "Comment options" }).click();
    await B.getByRole("menuitem", { name: "Report comment", exact: true }).waitFor({ timeout: T });
    if (await B.getByRole("menuitem", { name: "Delete", exact: true }).count()) throw new Error("a follower can delete the owner's comment");
    await B.getByRole("menuitem", { name: "Report comment", exact: true }).click();
    await B.getByRole("alertdialog", { name: "Report this comment?" }).getByRole("button", { name: "Report", exact: true }).click();
    await B.getByText("Thanks. Your report has been sent.", { exact: true }).waitFor({ timeout: T });
    const kept = await withDb((db) => db.one("SELECT body FROM channel_comment_reports WHERE body = ?", OWNER_COMMENT));
    if (!kept) throw new Error("no report stored");
  })());
  await check("Ben deletes his own comment", (async () => {
    await comment(benThread, LIVE_COMMENT).getByRole("button", { name: "Comment options" }).click();
    await B.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await B.getByRole("alertdialog", { name: "Delete this comment?" }).getByRole("button", { name: "Delete", exact: true }).click();
    await comment(benThread, LIVE_COMMENT).waitFor({ state: "detached", timeout: T });
    await B.keyboard.press("Escape");
    await A.keyboard.press("Escape");
    await post(B, QUESTION).getByRole("button", { name: "1 comment", exact: true }).waitFor({ timeout: T });
  })());

  // ----- Admins -----
  const openInfo = async (page) => {
    await page.locator("[data-channel-head]").click();
    const info = page.getByRole("dialog", { name: "Channel info" });
    await info.waitFor({ timeout: T });
    await page.waitForTimeout(500);
    return info;
  };
  await check("Ada makes Ben an admin; Ben gets the composer and posts", (async () => {
    if (await B.getByPlaceholder("Write a post").count()) throw new Error("a follower has the composer");
    const info = await openInfo(A);
    await info.getByText("Admins", { exact: true }).click();
    const admins = A.getByRole("dialog", { name: "Admins" });
    await admins.getByText("Add admin", { exact: true }).click();
    const pick = A.getByRole("dialog", { name: "Add admin" });
    await pick.getByLabel("Search followers", { exact: true }).fill(BEN.handle);
    await pick.getByRole("button", { name: new RegExp(BEN.name) }).click();
    await A.getByText(`${BEN.name} is now an admin`, { exact: true }).waitFor({ timeout: T });
    await admins.getByText(BEN.name, { exact: true }).waitFor({ timeout: T });
    await pick.waitFor({ state: "detached", timeout: T });
    await A.keyboard.press("Escape");
    await admins.waitFor({ state: "detached", timeout: T });
    await A.keyboard.press("Escape");
    await info.waitFor({ state: "detached", timeout: T });
    await B.reload();
        await B.getByPlaceholder("Write a post").fill(ADMIN_POST);
    await B.getByRole("button", { name: "Post", exact: true }).click();
    await post(B, ADMIN_POST).waitFor({ timeout: T });
    await A.reload();
    await post(A, ADMIN_POST).waitFor({ timeout: T });
  })());
  await check("Ada removes Ben as admin, and his composer goes", (async () => {
    const info = await openInfo(A);
    await info.getByText("Admins", { exact: true }).click();
    const admins = A.getByRole("dialog", { name: "Admins" });
    await admins.getByRole("button", { name: `Remove ${BEN.name} as admin`, exact: true }).click();
    await A.getByRole("alertdialog", { name: `Remove ${BEN.name} as admin?` }).getByRole("button", { name: "Remove", exact: true }).click();
    await A.getByText(`${BEN.name} is no longer an admin`, { exact: true }).waitFor({ timeout: T });
    // The confirmation goes first; Escape then closes the admins sheet, then the channel's page.
    await A.getByRole("alertdialog", { name: `Remove ${BEN.name} as admin?` }).waitFor({ state: "detached", timeout: T });
    await A.keyboard.press("Escape");
    await admins.waitFor({ state: "detached", timeout: T });
    await A.keyboard.press("Escape");
    await info.waitFor({ state: "detached", timeout: T });
    await B.reload();
    await post(B, ADMIN_POST).waitFor({ timeout: T });
    if (await B.getByPlaceholder("Write a post").count()) throw new Error("Ben still has the composer");
  })());

  // ----- Scheduled posts -----
  const strip = A.locator("[data-scheduled-strip]");
  const booked = (text) => strip.locator("[data-scheduled-row]").filter({ hasText: text }).first();
  const schedule = async (text) => {
    await A.getByPlaceholder("Write a post").fill(text);
    await A.getByRole("button", { name: "Schedule post", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Schedule post" });
    await sheet.locator("[data-quick=hour]").click();
    await sheet.getByRole("button", { name: /^Schedule for / }).click();
    await booked(text).waitFor({ timeout: T });
  };
  await check("Ada schedules a post and edits it in the Scheduled strip; Ben doesn't see it yet", (async () => {
    await schedule(LATER);
    await booked(LATER).getByRole("button", { name: "Scheduled post options" }).click();
    await A.getByRole("menuitem", { name: "Edit", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Edit scheduled post" });
    await sheet.getByLabel("Words of the post", { exact: true }).fill(LATER_EDITED);
    await sheet.getByRole("button", { name: /^Save for / }).click();
    await booked(LATER_EDITED).waitFor({ timeout: T });
    await B.reload();
    await post(B, ADMIN_POST).waitFor({ timeout: T });
    if (await post(B, LATER_EDITED).count()) throw new Error("Ben sees a post before its time");
  })());
  await shot(A, "channel-scheduled.png");
  await check("the server posts the scheduled post at its time", (async () => {
    // Its time is brought forward to now; the scheduler's five-second tick posts it.
    await withDb((db) => db.run("UPDATE channel_scheduled SET send_at = ? WHERE body = ?", Date.now(), LATER_EDITED));
    const end = Date.now() + T;
    for (;;) {
      await B.reload();
      await post(B, ADMIN_POST).waitFor({ timeout: T });
      if (await post(B, LATER_EDITED).count()) break;
      if (Date.now() > end) throw new Error("not posted");
      await B.waitForTimeout(1500);
    }
    await A.reload();
    await post(A, LATER_EDITED).waitFor({ timeout: T });
    if (await booked(LATER_EDITED).count()) throw new Error("still in the strip");
  })());
  await check("Ada cancels a scheduled post", (async () => {
    await schedule(CANCELLED);
    await booked(CANCELLED).getByRole("button", { name: "Scheduled post options" }).click();
    await A.getByRole("menuitem", { name: "Cancel post", exact: true }).click();
    await A.getByRole("alertdialog", { name: "Cancel this scheduled post?" }).getByRole("button", { name: "Cancel post", exact: true }).click();
    await booked(CANCELLED).waitFor({ state: "detached", timeout: T });
    // The strip drops the post at once; the server deletes its row when the request lands, so the row is read until it is gone.
    const end = Date.now() + T;
    while (await withDb((db) => db.one("SELECT 1 AS n FROM channel_scheduled WHERE body = ?", CANCELLED))) {
      if (Date.now() > end) throw new Error("the cancelled post is still booked");
      await A.waitForTimeout(250);
    }
  })());

  // ----- Insights -----
  await check("Ada's insights count two followers and list a most seen post", (async () => {
    await A.getByRole("button", { name: "More", exact: true }).last().click();
    await A.getByRole("menuitem", { name: "Insights", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Insights" });
    await sheet.locator("[data-insights-followers]").getByText("2", { exact: true }).waitFor({ timeout: T });
    await sheet.getByRole("tab", { name: "30 days", exact: true }).click();
    await sheet.locator("[data-insights-top]").first().waitFor({ timeout: T });
    await shot(A, "channel-insights.png");
    await A.keyboard.press("Escape");
  })());

  // ----- Comments off -----
  await check("Ada turns comments off, and Ben's posts lose the comments row", (async () => {
    const info = await openInfo(A);
    await info.getByRole("switch", { name: "Allow comments", exact: true }).click();
    await A.waitForTimeout(800);
    await A.keyboard.press("Escape");
    await B.reload();
    await post(B, QUESTION).waitFor({ timeout: T });
    if (await post(B, QUESTION).locator("[data-post-comments]").count()) throw new Error("the comments row is still there");
  })());
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "CHANNELS PASS" : `CHANNELS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
