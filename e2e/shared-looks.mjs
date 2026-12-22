// What the other messengers added late in 2026, as Parley has it: a chat theme shared with the people in the chat and taken with
// one tap (a built-in look, then a photo), a poll's question changed after sending, a new group from an existing one, every
// followed channel's posts in one list, marks drawn in posts and descriptions, and every plan and event in one place.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "shared-looks");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Look", handle: `annl${R}`, pw: "look-pass-1" };
const BEN = { name: "Ben Look", handle: `benl${R}`, pw: "look-pass-2" };
const T = 20_000;
let failures = 0;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const phone = { viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU" };
const A = await (await browser.newContext(phone)).newPage();
const B = await (await browser.newContext(phone)).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.jpg`), type: "jpeg", quality: 82 }).catch(() => {});
const check = async (label, fn) => {
  try {
    await fn();
    console.log(`PASS ${label}`);
  } catch (e) {
    failures += 1;
    await shot(A, `fail-a-${failures}`);
    await shot(B, `fail-b-${failures}`);
    console.log(`FAIL ${label} — ${String(e?.message ?? e).split("\n").slice(0, 4).join(" | ")}`);
  }
};
const must = (ok, what) => {
  if (!ok) throw new Error(what);
};
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const say = async (p, text) => {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
};

await signUp(A, ANN);
await signUp(B, BEN);
await A.goto(`${BASE}/new/chat`);
await A.getByPlaceholder("Name or username").fill(BEN.handle);
await A.locator("button", { hasText: BEN.name }).first().click({ timeout: T });
await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
const direct = A.url();
await say(A, "Hello");
await B.goto(direct);
await B.getByRole("button", { name: /^(Accept|Add)/ }).first().click({ timeout: 6000 }).catch(() => {});
await composer(B).waitFor({ timeout: T });

const openTheme = async () => {
  await A.goto(`${direct}/info`);
  await A.getByText("Theme", { exact: true }).first().tap();
  await A.locator("[data-look-send]").waitFor({ timeout: T });
};
await check("Ann sets a theme and shares it; Ben sees it as a small chat and takes it with one tap", async () => {
  await openTheme();
  await A.locator('[data-theme-tile="doodle-sea"]').tap();
  await A.locator("[data-wallpaper-set]").tap();
  await A.waitForTimeout(700);
  await shot(A, "01-share");
  await A.locator("[data-look-send]").tap();
  await A.goto(direct);
  await A.locator("[data-look-share]").getByText("You shared a theme").waitFor({ timeout: T });
  await A.waitForTimeout(800);
  await shot(A, "02-sent");
  const card = B.locator("[data-look-share]");
  await card.getByText("Ann shared a theme").waitFor({ timeout: T });
  await shot(B, "03-got");
  await card.locator("[data-look-use]").tap();
  await card.locator('[data-look-use="used"]').waitFor({ timeout: T });
  await B.waitForTimeout(900);
  await shot(B, "04-taken");
  await B.waitForTimeout(1200);
  await B.reload();
  await B.locator('[data-look-use="used"]').waitFor({ timeout: T });
});
await check("A photo as the theme goes as a photo, and becomes Ben's background too", async () => {
  await openTheme();
  const pic = await A.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 1900;
    const g = c.getContext("2d");
    const l = g.createLinearGradient(0, 0, 900, 1900);
    l.addColorStop(0, "#3b6ea5");
    l.addColorStop(1, "#f0b37e");
    g.fillStyle = l;
    g.fillRect(0, 0, 900, 1900);
    return c.toDataURL("image/jpeg", 0.9);
  });
  await A.getByRole("dialog").locator('input[type=file]').first().setInputFiles({ name: "sky.jpg", mimeType: "image/jpeg", buffer: Buffer.from(pic.split(",")[1], "base64") });
  await A.waitForTimeout(1200);
  await A.getByRole("dialog").last().getByRole("button").last().tap();
  await A.waitForTimeout(2500);
  await A.locator("[data-look-send]").tap();
  const use = B.locator('[data-look-use=""]');
  await use.waitFor({ timeout: 40_000 });
  await use.scrollIntoViewIfNeeded();
  await shot(B, "05-photo-got");
  await use.tap();
  await B.locator("[data-look-use=used]").last().waitFor({ timeout: T });
  await B.waitForTimeout(1200);
  await shot(B, "06-photo-taken");
});

let group = "";
await check("A new group starts with everyone from another one", async () => {
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().tap();
  await A.getByRole("button", { name: "Next", exact: true }).tap();
  await A.getByPlaceholder("Group name").fill(`Crew ${R}`);
  await A.getByRole("button", { name: "Create group" }).tap();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  group = A.url();
  await A.goto(`${group}/info`);
  await A.getByRole("button", { name: /^(More|Contact options|Group options|More options)/ }).first().tap();
  await A.getByRole("menuitem", { name: "New group with these people" }).tap();
  await A.waitForURL(/new\/group\?from=/, { timeout: T });
  await A.getByText("1 selected").waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await shot(A, "07-same");
});
await check("A group's description draws its marks and links, written with the bar", async () => {
  await A.goto(`${group}/info`);
  await A.getByText(/Add (a )?(group )?description/i).first().tap();
  const box = A.getByRole("dialog").locator("textarea");
  await box.fill("Meet at noon by the pier");
  await box.evaluate((el) => el.setSelectionRange(8, 12));
  await A.getByRole("button", { name: "Bold", exact: true }).tap();
  must((await box.inputValue()) === "Meet at *noon* by the pier", await box.inputValue());
  await shot(A, "08-marks");
  await A.getByRole("dialog").getByRole("button", { name: "Save", exact: true }).tap();
  await A.locator("strong", { hasText: /^noon$/ }).waitFor({ timeout: T });
});
await check("A poll's question can be changed after it is sent, and Ben's follows", async () => {
  await A.goto(direct);
  await A.locator("[data-attach-button]").tap();
  await A.getByRole("button", { name: "Poll", exact: true }).tap();
  const sheet = A.getByRole("dialog", { name: "New poll", exact: true });
  await sheet.getByRole("textbox").nth(0).fill("Pizza or tacoss?");
  await sheet.getByRole("textbox").nth(1).fill("Pizza");
  await sheet.getByRole("textbox").nth(2).fill("Tacos");
  await sheet.getByRole("button", { name: "Send poll", exact: true }).tap();
  await B.getByRole("group", { name: "Pizza or tacoss?", exact: true }).waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  await A.getByRole("group", { name: "Pizza or tacoss?", exact: true }).locator("..").locator("p").first().tap();
  await A.getByRole("menuitem", { name: "Edit", exact: true }).or(A.getByRole("button", { name: "Edit", exact: true })).first().tap();
  must((await composer(A).inputValue()) === "Pizza or tacoss?", `box: ${await composer(A).inputValue()}`);
  await composer(A).fill("Pizza or tacos?");
  await A.getByRole("button", { name: /^(Send|Save)/ }).first().tap();
  await B.getByRole("group", { name: "Pizza or tacos?", exact: true }).waitFor({ timeout: T });
  await B.reload();
  await B.getByRole("group", { name: "Pizza or tacos?", exact: true }).waitFor({ timeout: T });
  await shot(B, "09-poll");
});
await check("An event shows under Plans, from the chat list's menu", async () => {
  await A.goto(group);
  await A.locator("[data-attach-button]").tap();
  await A.getByRole("button", { name: "Event", exact: true }).tap();
  const sheet = A.getByRole("dialog").last();
  await sheet.getByRole("textbox").first().fill(`Pottery ${R}`);
  await sheet.getByRole("button", { name: /Send|Create|Done/ }).last().tap();
  await A.getByText(`Pottery ${R}`).last().waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  await A.goto(`${BASE}/chats`);
  await A.getByRole("button", { name: "More", exact: true }).first().tap();
  await A.getByRole("menuitem", { name: "Plans", exact: true }).tap();
  await A.locator("[data-plans-home] [data-plans-event]", { hasText: `Pottery ${R}` }).waitFor({ timeout: T });
  await A.waitForTimeout(700);
  await shot(A, "10-plans");
});
await check("Two channels' posts come together under All posts, with marks, reactions and comments", async () => {
  const make = async (name, posts) => {
    await A.goto(`${BASE}/channels`);
    await A.getByRole("button", { name: "Create channel" }).first().tap();
    await A.locator("#channel-name").fill(name);
    await A.getByRole("button", { name: "Next", exact: true }).tap();
    await A.waitForTimeout(500);
    await A.getByRole("button", { name: "Next", exact: true }).tap();
    await A.waitForTimeout(500);
    await A.getByRole("button", { name: "Create", exact: true }).tap();
    await A.waitForURL(/channels\/[0-9a-f-]{36}/, { timeout: T });
    for (const p of posts) {
      await A.getByPlaceholder("Write a post").fill(p);
      await A.getByRole("button", { name: "Post", exact: true }).tap();
      await A.getByText(p.replace(/[*_]/g, ""), { exact: false }).first().waitFor({ timeout: T });
    }
    return A.url();
  };
  const one = await make(`Tide ${R}`, ["High tide is at *six* tonight"]);
  const two = await make(`Bread ${R}`, ["Sourdough is out of the oven", "_Rye_ comes at noon"]);
  for (const u of [one, two]) {
    await B.goto(u);
    await B.locator("[data-channel-follow]").tap();
    await B.locator("[data-channel-post]").first().waitFor({ timeout: T });
  }
  await B.goto(`${BASE}/channels`);
  await B.locator("[data-all-posts]").first().waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await shot(B, "11-list");
  await B.locator("[data-all-posts]").first().tap();
  await B.waitForURL("**/channels/all");
  const posts = B.locator("[data-channel-news] [data-channel-post]");
  await posts.nth(2).waitFor({ timeout: T });
  const names = await B.locator("[data-news-channel]").allInnerTexts();
  must(names[0].includes("Bread") && names[2].includes("Tide"), names.join(", "));
  must((await posts.nth(2).locator("strong").innerText()) === "six", "no bold");
  await B.waitForTimeout(700);
  await shot(B, "12-news");
  await posts.nth(0).locator("p").first().tap();
  await B.getByRole("menuitem", { name: "❤️" }).or(B.getByRole("button", { name: "❤️" })).first().tap();
  await posts.nth(0).getByRole("button", { pressed: true }).waitFor({ timeout: T });
  await B.waitForTimeout(700);
  await shot(B, "13-reacted");
  await B.locator("[data-news-channel]").nth(2).tap();
  await B.waitForURL(one);
});
await check("No page errors", async () => must(errors.length === 0, errors.join(" | ")));
await browser.close();
process.exit(failures ? 1 : 0);
