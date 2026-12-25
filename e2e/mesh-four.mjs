// A four-person group call in mesh mode. Ada, Cy and Dee can encrypt media through the media server; Ben is set up as a
// browser that can't (no encoded-frame transforms), so the call moves to mesh when he joins. Dee joins after that, from
// her own browser, so the call is mesh with four people: every pair of people connects directly, and everyone should see
// and hear everyone else.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "mesh-four");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 60000;
const ADA = { name: "Ada Four", handle: `adaf${R}`, pw: "Mesh-four-1" };
const BEN = { name: "Ben Four", handle: `benf${R}`, pw: "Mesh-four-2" };
const CY = { name: "Cy Four", handle: `cyf${R}`, pw: "Mesh-four-3" };
const DEE = { name: "Dee Four", handle: `deef${R}`, pw: "Mesh-four-4" };
const GROUP = `Four crew ${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in every page before the app: records each peer connection the page opens, for its stats.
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

// Runs in the page of the browser that can't encrypt media through the media server: no encoded-frame transforms. Its
// peer connections are recorded the same way (each page's init script is serialized on its own, so it can't call recordPeers).
function withoutFrameTransforms() {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
    }
  };
  delete window.RTCRtpScriptTransform;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const people = [ADA, BEN, CY, DEE];
const pages = {};
for (const who of people) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 640 } });
  await ctx.addInitScript(who === BEN ? withoutFrameTransforms : recordPeers);
  pages[who.name.split(" ")[0]] = await ctx.newPage();
}
const A = pages.Ada;
const B = pages.Ben;
const C = pages.Cy;
const D = pages.Dee;
const errors = [];
for (const [n, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

// Resolves once this person's picture of the named tile is really playing (a frame has arrived).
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

// Inbound audio streams on this page that have carried packets, and how many of its connections are up (ICE and DTLS).
const audioAndDtls = (page) =>
  page.evaluate(async () => {
    let streams = 0;
    let connected = 0;
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      if (pc.connectionState === "connected") connected++;
      const stats = await pc.getStats();
      stats.forEach((r) => {
        if (r.type === "inbound-rtp" && (r.kind ?? r.mediaType) === "audio" && r.packetsReceived > 0) streams++;
      });
    }
    return { streams, connected };
  });

// Waits until this page hears the others: one carrying audio per other person in the call.
async function hearsEveryone(page, who, others) {
  const deadline = Date.now() + 90000;
  let got = { streams: 0, connected: 0 };
  while (Date.now() < deadline) {
    got = await audioAndDtls(page);
    if (got.streams >= others) break;
    await page.waitForTimeout(1000);
  }
  log(got.streams >= others, `${who} hears the ${others} others`, `${got.streams} carrying audio, ${got.connected} connections up`);
  return got;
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
  log(true, "Ada makes a group of four");
  // Ada isn't anyone's contact here, so the group opens on its safety card for each of them until they choose Stay.
  for (const p of [B, C, D]) {
    await p.goto(`${BASE}/chats/${chatId}`);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }

  // Ada starts a video call through the media server, and Cy accepts.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ringCy = C.getByRole("dialog", { name: "Incoming group call" });
  await ringCy.waitFor({ timeout: T });
  await ringCy.getByRole("button", { name: "Join", exact: true }).click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Ada", "Cy");
  await picture(C, "Cy", "Ada");
  log(true, "Ada and Cy see each other through the media server");

  // Ben joins from a browser that can't encrypt media: the call moves to mesh for everyone.
  await B.goto(`${BASE}/chats/${chatId}`);
  const bannerB = B.locator("button").filter({ hasText: "Group call in progress" });
  await bannerB.waitFor({ timeout: T });
  await bannerB.click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(B, "Ben", "Ada");
  await picture(A, "Ada", "Ben");
  log(true, "Ben joins from a browser that can't encrypt media, and the call is mesh for everyone");

  // Dee joins from her own browser, which can encrypt, but the call is mesh now: she connects to everyone directly.
  await D.goto(`${BASE}/chats/${chatId}`);
  const bannerD = D.locator("button").filter({ hasText: "Group call in progress" });
  await bannerD.waitFor({ timeout: T });
  await bannerD.click();
  await D.waitForURL(/\/group-call\//, { timeout: T });
  log(true, "Dee joins the mesh call from her own browser");

  // Every pair of the four: each person's picture of each other person arrives.
  const everyone = [["Ada", A], ["Ben", B], ["Cy", C], ["Dee", D]];
  for (const [n, p] of everyone) {
    for (const [m] of everyone) {
      if (m === n) continue;
      await picture(p, n, m);
    }
  }
  log(true, "all four see each other's pictures: every pair of people is connected");

  for (const [n, p] of everyone) {
    const got = await hearsEveryone(p, n, 3);
    log(got.connected >= 3, `${n} has a connected direct connection to each of the three others`, `${got.connected} connections up`);
  }
  await A.waitForTimeout(800);
  await A.screenshot({ path: path.join(OUT, "ada-four.png") });

  // Dee leaves. The other three carry on, still connected directly.
  await D.getByRole("button", { name: "Leave call", exact: true }).click();
  for (const [n, p] of everyone.filter(([m]) => m !== "Dee")) {
    await p.locator('[data-peer="Dee"]').waitFor({ state: "detached", timeout: T });
    log(true, `${n} drops Dee's tile when she leaves`);
  }
  await picture(A, "Ada", "Ben");
  await picture(B, "Ben", "Cy");
  log(true, "after Dee leaves, the other three still see each other");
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
