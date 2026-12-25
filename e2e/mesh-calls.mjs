// Group calls with a browser that can't encrypt media through the media server (Ben, here, with no encoded-frame transforms).
// The call still works, always: in mesh mode, each person connects directly to each other, with WebRTC's own encryption.
// Part 1: Ada and Cy are in a call through the media server. Ben joins from his browser, and the call moves to mesh for
// everyone, so all three see and hear each other. When Cy leaves, Ada and Ben carry on. Part 2: Ben starts a call (mesh
// from the start); Ada and Cy join; Ben reloads and gets back in, and the pictures come back.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "mesh-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Mesh", handle: `adam${R}`, pw: "mesh-Pass-1" };
const BEN = { name: "Ben Mesh", handle: `benm${R}`, pw: "mesh-Pass-2" };
const CY = { name: "Cy Mesh", handle: `cym${R}`, pw: "mesh-Pass-3" };
const GROUP = `Mesh crew ${R}`;
// Who each page is, for the messages below.
const labels = new Map();
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in every page before the app: records each peer connection the page opens, so the test can read its stats.
function recordPeers() {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
      this.addEventListener("track", () => {
        window.__tracks = (window.__tracks ?? 0) + 1;
      });
    }
  };
}

// Runs in the page whose browser can't encrypt media through the media server: no encoded-frame transforms at all.
function withoutFrameTransforms() {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
      this.addEventListener("track", () => {
        window.__tracks = (window.__tracks ?? 0) + 1;
      });
    }
  };
  delete window.RTCRtpScriptTransform;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const ctxs = {};
for (const [who, init] of [[ADA, recordPeers], [BEN, withoutFrameTransforms], [CY, recordPeers]]) {
  ctxs[who.handle] = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  await ctxs[who.handle].addInitScript(init);
}
const [A, B, C] = await Promise.all([ADA, BEN, CY].map((who) => ctxs[who.handle].newPage()));
labels.set(A, "Ada");
labels.set(B, "Ben");
labels.set(C, "Cy");
// Server actions each page sent, and what came back, so a stalled setup shows which request failed.
const actions = new Map([[A, []], [B, []], [C, []]]);
for (const p of [A, B, C]) {
  p.on("response", async (res) => {
    const req = res.request();
    if (req.method() !== "POST" || !req.headers()["next-action"]) return;
    const body = await res.text().catch(() => "");
    actions.get(p).push(`${res.status()} ${body.replace(/\s+/g, " ").slice(0, 160)}`);
  });
}
// The state of each page's peer connections, for a failure message.
const peerStates = (page) =>
  page
    .evaluate(() =>
      (window.__pcs ?? []).map((pc) => {
        const tr = pc.getTransceivers().map((t) => {
          const st = t.sender.track ? `${t.sender.track.kind}:${t.sender.track.readyState}` : "NO-SENDER-TRACK";
          return `${t.receiver.track.kind}:${t.direction}/${t.currentDirection} send=${st} recv=${t.receiver.track.muted ? "muted" : "live"}`;
        });
        return `${pc.signalingState}/${pc.connectionState}/tracks=${window.__tracks ?? 0}/[${tr.join(" | ")}]`;
      }),
    )
    .catch(() => ["unreadable"]);
const errors = [];
for (const [n, p] of [["Ada", A], ["Ben", B], ["Cy", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

// Resolves once this person's picture for the named tile is really playing (a frame has arrived). On a timeout, says whose
// screen it was, and what the tiles on it show.
const picture = (page, name) =>
  page
    .waitForFunction(
      (n) => {
        const v = document.querySelector(`[data-peer="${n}"] video`);
        return !!v && v.videoWidth > 0 && !!v.srcObject;
      },
      name,
      { timeout: T },
    )
    .catch(async () => {
      const tiles = await page
        .evaluate(() =>
          Array.from(document.querySelectorAll("[data-peer]")).map((t) => {
            const v = t.querySelector("video");
            return `${t.getAttribute("data-peer")}(video ${v ? v.videoWidth : "none"}, src ${v && v.srcObject ? "yes" : "no"})`;
          }),
        )
        .catch(() => ["unreadable"]);
      const pcs = await peerStates(page);
      const sent = (actions.get(page) ?? []).slice(-12);
      console.log(`${labels.get(page)} peers: ${pcs.join(", ") || "none"}`);
      for (const other of [A, B, C].filter((q) => q && q !== page)) {
        console.log(`${labels.get(other)} peers: ${(await peerStates(other)).join(", ") || "none"}`);
      }
      console.log(`${labels.get(page)} server actions (last 12):\n  ${sent.join("\n  ")}`);
      throw new Error(`${labels.get(page) ?? "?"} never saw ${name}'s picture; tiles: ${tiles.join(", ")}`);
    });

// Whether the picture is still moving: frames keep being decoded, not just one having arrived.
async function moving(page, name) {
  const count = () =>
    page.evaluate((n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return v?.getVideoPlaybackQuality?.().totalVideoFrames ?? 0;
    }, name);
  const first = await count();
  await page.waitForTimeout(1500);
  return (await count()) > first;
}

// The inbound audio streams on this page that have carried packets, and whether every peer connection's DTLS is up.
const audioAndDtls = (page) =>
  page.evaluate(async () => {
    let streams = 0;
    let dtlsUp = 0;
    let peers = 0;
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      peers++;
      const stats = await pc.getStats();
      stats.forEach((r) => {
        if (r.type === "inbound-rtp" && (r.kind ?? r.mediaType) === "audio" && r.packetsReceived > 0) streams++;
        if (r.type === "transport" && r.dtlsState === "connected") dtlsUp++;
      });
    }
    return { streams, dtlsUp, peers };
  });

// Waits until this page hears the others: one carrying audio per other person in the call.
async function hearsEveryone(page, others, label) {
  const deadline = Date.now() + 60000;
  let got = { streams: 0 };
  while (Date.now() < deadline) {
    got = await audioAndDtls(page);
    if (got.streams >= others) break;
    await page.waitForTimeout(1000);
  }
  log(got.streams >= others, `${label} hears the ${others} others`, `${got.streams} carrying audio`);
  return got;
}

try {
  await Promise.all([[ADA, A], [BEN, B], [CY, C]].map(([who, page]) => signUp(page, who)));
  log(true, "three people sign up");

  // Ada makes a group with Ben and Cy.
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  log(true, "Ada makes a group of three");
  // Ada isn't Ben's or Cy's contact, so the group opens on its safety card for each of them until they choose Stay.
  for (const p of [B, C]) {
    await p.goto(`${BASE}/chats/${chatId}`);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }

  // Part 1. Ada starts a video call through the media server, and Cy accepts. Then Ben joins, from his browser.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ringCy = C.getByRole("dialog", { name: "Incoming group call" });
  await ringCy.waitFor({ timeout: T });
  await ringCy.getByRole("button", { name: "Join", exact: true }).click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Cy");
  await picture(C, "Ada");
  log(true, "Ada and Cy see each other through the media server");

  await B.goto(`${BASE}/chats/${chatId}`);
  const banner = B.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  await banner.click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  await picture(B, "Cy");
  await picture(C, "Ben");
  await picture(A, "Cy");
  await picture(C, "Ada");
  log(true, "Ben joins from a browser that can't encrypt media, and all three see each other: the call is mesh for everyone");

  for (const [n, p] of [["Ada", A], ["Ben", B], ["Cy", C]]) {
    const got = await hearsEveryone(p, 2, n);
    log(got.dtlsUp >= 1, `${n}'s direct connections are encrypted (DTLS up)`, `${got.dtlsUp} transports up`);
  }
  const pictures = [await moving(A, "Ben"), await moving(B, "Cy"), await moving(C, "Ben")];
  log(pictures.every(Boolean), "every picture in the mesh call keeps moving");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "1-mesh-three.png") });

  // Cy leaves. Ada and Ben carry on, still connected directly.
  await C.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.locator('[data-peer="Cy"]').waitFor({ state: "detached", timeout: T });
  await B.locator('[data-peer="Cy"]').waitFor({ state: "detached", timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  log(await moving(A, "Ben"), "after Cy leaves, Ada and Ben still see each other");
  // Ada leaves last: the call ends for Ben too, as it does when one person is left alone.
  await A.getByRole("button", { name: "Leave call", exact: true }).click();
  await B.locator('[data-peer="Ada"]').waitFor({ state: "detached", timeout: T }).catch(() => {});

  // Part 2. Ben starts a call from his browser: mesh from the start. Ada and Cy join, and Ben reloads back into it.
  await A.goto(`${BASE}/chats/${chatId}`);
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.getByRole("button", { name: "Call", exact: true }).click();
  await B.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  const ringAda = A.getByRole("dialog", { name: "Incoming group call" });
  await ringAda.waitFor({ timeout: T });
  await ringAda.getByRole("button", { name: "Join", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  await picture(B, "Ada");
  await picture(A, "Ben");
  log(true, "Ben starts a call from a browser that can't encrypt media, and Ada joins it in mesh");

  await C.goto(`${BASE}/chats/${chatId}`);
  const bannerC = C.locator("button").filter({ hasText: "Group call in progress" });
  await bannerC.waitFor({ timeout: T });
  await bannerC.click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await picture(C, "Ben");
  await picture(B, "Cy");
  await picture(A, "Cy");
  await picture(C, "Ada");
  log(true, "Cy joins the mesh call started from Ben's browser, and all three see each other");

  await B.reload();
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await picture(B, "Ada");
  await picture(B, "Cy");
  await picture(A, "Ben");
  await picture(C, "Ben");
  log(await moving(B, "Ada") && (await moving(A, "Ben")), "Ben reloads mid-call, gets back in, and the pictures come back");
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "2-mesh-rejoined.png") });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  log(errors.length === 0, "no page errors", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
