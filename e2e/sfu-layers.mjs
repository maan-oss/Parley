// A group call through the media server, where each picture is sent in three sizes and each person asks the server for the
// size that fits their tile. With three people, Cy asks for the full size of each picture; with four, the middle size; and
// when Dee leaves, the full size again. The pictures keep playing throughout.
//
// The sizes that come back depend on how much the sender can upload: the browser only sends the full-size layer once it has
// the bitrate for it. This checks the requests (what Cy asks for, and that the server accepts each one); the picture sizes
// are logged for information, not asserted, because a slow uplink never sends the full size.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sfu-layers");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 60000;
const ADA = { name: "Ada Layer", handle: `adal${R}`, pw: "sfu-layer-1" };
const BEN = { name: "Ben Layer", handle: `benl${R}`, pw: "sfu-layer-2" };
const CY = { name: "Cy Layer", handle: `cyl${R}`, pw: "sfu-layer-3" };
const DEE = { name: "Dee Layer", handle: `deel${R}`, pw: "sfu-layer-4" };
const GROUP = `Layers crew ${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in every page before the app: records each peer connection the page opens, for the stats the diagnostics read.
function recordPeers() {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
    }
  };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const people = [ADA, BEN, CY, DEE];
const pages = {};
for (const who of people) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 640 } });
  await ctx.addInitScript(recordPeers);
  pages[who.name.split(" ")[0]] = await ctx.newPage();
}
const A = pages.Ada;
const B = pages.Ben;
const C = pages.Cy;
const D = pages.Dee;
const errors = [];
for (const [n, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

// The size requests a page makes: the group call's server action takes (call, consumer, layer) as JSON, and the layer is
// the size asked for (0 smallest, 2 largest). Each is recorded with the time it was made and the status it came back with.
const asks = [];
function watchAsks(page, who) {
  page.on("request", (req) => {
    if (req.method() !== "POST" || !req.headers()["next-action"]) return;
    let args;
    try {
      args = JSON.parse(req.postData() ?? "");
    } catch {
      return;
    }
    if (!Array.isArray(args) || args.length !== 3) return;
    const [call, consumer, layer] = args;
    if (typeof call !== "string" || typeof consumer !== "string" || ![0, 1, 2].includes(layer)) return;
    asks.push({ who, layer, at: Date.now(), req, status: null });
  });
  page.on("response", (res) => {
    const hit = asks.find((a) => a.req === res.request());
    if (hit) hit.status = res.status();
  });
}
watchAsks(C, "Cy");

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

// Resolves once this person's picture for the named tile is really playing (a frame has arrived).
const picture = (page, who, name) =>
  page
    .waitForFunction(
      (n) => {
        const v = document.querySelector(`[data-peer="${n}"] video`);
        return !!v && v.videoWidth > 0 && !!v.srcObject;
      },
      name,
      { timeout: T },
    )
    .then(
      () => true,
      async () => {
        const tiles = await page
          .evaluate(() => Array.from(document.querySelectorAll("[data-peer]")).map((t) => t.getAttribute("data-peer")))
          .catch(() => ["unreadable"]);
        throw new Error(`${who} never saw ${name}'s picture; tiles: ${tiles.join(", ")}`);
      },
    );

// The width of the picture this page shows for the named tile (0 until a frame arrives).
const widthOf = (page, name) => page.evaluate((n) => document.querySelector(`[data-peer="${n}"] video`)?.videoWidth ?? 0, name);

// Waits until Cy has asked for the given size (and the server answered it), and returns how many such asks there were.
async function askedFor(layer, since) {
  const deadline = Date.now() + T;
  for (;;) {
    const hits = asks.filter((a) => a.who === "Cy" && a.layer === layer && a.at >= since);
    const answered = hits.filter((a) => a.status !== null);
    if (answered.length > 0 || Date.now() > deadline) return { asked: hits.length, ok: answered.filter((a) => a.status === 200).length };
    await C.waitForTimeout(300);
  }
}

// Joins the group call from the banner in the group's chat.
async function joinFromBanner(page, chatId) {
  await page.goto(`${BASE}/chats/${chatId}`);
  const banner = page.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  await banner.click();
  await page.waitForURL(/\/group-call\//, { timeout: T });
}

try {
  await Promise.all(people.map((who) => signUp(pages[who.name.split(" ")[0]], who)));
  log(true, "four people sign up");

  // Ada makes a group with Ben, Cy and Dee.
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY, DEE]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();

  // Ada starts a video call, Cy accepts, and Ben joins from the banner: three people.
  const threeAt = Date.now();
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ringCy = C.getByRole("dialog", { name: "Incoming group call" });
  await ringCy.waitFor({ timeout: T });
  await ringCy.getByRole("button", { name: "Accept", exact: true }).click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await joinFromBanner(B, chatId);
  await picture(A, "Ada", "Cy");
  await picture(C, "Cy", "Ada");
  await picture(B, "Ben", "Cy");
  await picture(C, "Cy", "Ben");
  await picture(A, "Ada", "Ben");
  await picture(B, "Ben", "Ada");
  log(true, "three people in a call through the media server see each other's pictures");
  const threeFull = await askedFor(2, threeAt);
  log(threeFull.ok > 0, "with three people, Cy asks for the full size of each picture", `${threeFull.ok} answered`);
  await C.waitForTimeout(2000);
  const threeWidth = await widthOf(C, "Ben");

  // Dee joins: four people, so Cy asks for the middle size.
  const fourAt = Date.now();
  await joinFromBanner(D, chatId);
  await picture(D, "Dee", "Ben");
  await picture(C, "Cy", "Dee");
  const fourMiddle = await askedFor(1, fourAt);
  log(fourMiddle.ok > 0, "with four people, Cy asks for the middle size of each picture", `${fourMiddle.ok} answered`);
  await C.waitForTimeout(2000);
  const fourWidth = await widthOf(C, "Ben");
  await picture(A, "Ada", "Dee");
  await picture(B, "Ben", "Dee");
  await picture(D, "Dee", "Ada");
  log(true, "with four people, everyone's picture still plays", `Ben's picture on Cy's screen: ${threeWidth}px, then ${fourWidth}px`);

  // Dee leaves: back to three, so Cy asks for the full size again.
  const backAt = Date.now();
  await D.getByRole("button", { name: "Leave call", exact: true }).click();
  await C.locator('[data-peer="Dee"]').waitFor({ state: "detached", timeout: T });
  const backFull = await askedFor(2, backAt);
  log(backFull.ok > 0, "when Dee leaves, Cy asks for the full size again", `${backFull.ok} answered`);
  await picture(C, "Cy", "Ben");
  await picture(A, "Ada", "Ben");
} catch (err) {
  failed += 1;
  console.log(`FAIL stopped — ${err.message.split("\n")[0]}`);
} finally {
  if (errors.length) {
    failed += 1;
    console.log(`FAIL page errors:\n  ${errors.join("\n  ")}`);
  } else {
    console.log("PASS no page errors");
  }
  await browser.close();
  console.log(failed === 0 ? "ALL PASS" : `${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}
