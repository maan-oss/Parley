// A group video call across three browser engines. Ada is in Chromium, which encrypts media through the media server. Ben
// (Firefox) and Cy (WebKit, Safari's engine) take the mesh path instead (see lib/call-keys.ts), so the call is mesh for everyone.
// WebKit here has no camera or microphone, so its page is given a generated one, and the connections are real. This
// container's WebKit sends no video frames at all (a bare loopback sends none), so Cy's own picture can't reach the others
// here; the test checks Cy's audio both ways, Cy's view of Ada and Ben, and Cy's tile on their pages.
import { chromium, firefox, webkit } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "engines-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 90000;
const ADA = { name: "Ada Eng", handle: `adae${R}`, pw: "engine-pass-1" };
const BEN = { name: "Ben Eng", handle: `bene${R}`, pw: "engine-pass-2" };
const CY = { name: "Cy Eng", handle: `cye${R}`, pw: "engine-pass-3" };
const GROUP = `Engines ${R}`;
const CHROME_ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in every page before the app: records the peer connections the page opens, for its stats.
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

// Runs in WebKit's page only: no camera or microphone exists on this machine, so getUserMedia gives a generated picture and
// tone when the real devices are missing. Everything after that (the peer connections, the media) is WebKit's own.
function generatedMedia() {
  window.__shim = "installed";
  const md = navigator.mediaDevices;
  const real = md.getUserMedia.bind(md);
  const wrapped = async (constraints) => {
    try {
      const got = await real(constraints);
      console.log("[shim] real ok " + got.getTracks().length);
      return got;
    } catch (err) {
      console.log("[shim] real failed " + err.name + " " + JSON.stringify(constraints));
      if (err.name !== "OverconstrainedError" && err.name !== "NotFoundError" && err.name !== "NotAllowedError") throw err;
    }
    const stream = new MediaStream();
    if (constraints && constraints.video) {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      let n = 0;
      setInterval(() => {
        n += 1;
        ctx.fillStyle = `hsl(${(n * 7) % 360}, 70%, 50%)`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }, 66);
      for (const t of canvas.captureStream(15).getVideoTracks()) stream.addTrack(t);
    }
    if (constraints && constraints.audio) {
      const ac = new AudioContext();
      const osc = ac.createOscillator();
      const dest = ac.createMediaStreamDestination();
      osc.connect(dest);
      osc.start();
      void ac.resume();
      for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
    }
    return stream;
  };
  Object.defineProperty(md, "getUserMedia", { value: wrapped, writable: true, configurable: true });
  window.__shimOwn = Object.getOwnPropertyDescriptor(md, "getUserMedia") !== undefined && md.getUserMedia === wrapped;
}

const chrome = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: CHROME_ARGS });
const firefoxBrowser = await firefox.launch({
  firefoxUserPrefs: { "media.navigator.streams.fake": true, "media.navigator.permission.disabled": true, "media.autoplay.default": 0 },
});
const safari = await webkit.launch({});
const ctxAda = await chrome.newContext({ viewport: { width: 1000, height: 700 } });
const ctxBen = await firefoxBrowser.newContext({ viewport: { width: 1000, height: 700 } });
const ctxCy = await safari.newContext({ viewport: { width: 1000, height: 700 } });
for (const c of [ctxAda, ctxBen, ctxCy]) await c.addInitScript(recordPeers);
await ctxCy.addInitScript(generatedMedia);
const [A, B, C] = await Promise.all([ctxAda.newPage(), ctxBen.newPage(), ctxCy.newPage()]);
const pages = { Ada: A, Ben: B, Cy: C };
// Server actions each page sent, and what came back, so a stalled call shows which request it was waiting on.
const actions = { Ada: [], Ben: [], Cy: [] };
for (const [n, p] of Object.entries(pages)) {
  p.on("response", async (res) => {
    const req = res.request();
    if (req.method() !== "POST" || !req.headers()["next-action"]) return;
    const body = await res.text().catch(() => "");
    actions[n].push(`${res.status()} ${body.replace(/\s+/g, " ").slice(0, 140)}`);
  });
}
const errors = [];
const consoleLines = { Ada: [], Ben: [], Cy: [] };
for (const [n, p] of Object.entries(pages)) {
  p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning" || m.text().startsWith("[shim]")) consoleLines[n].push(m.text().slice(0, 200));
  });
  p.on("crash", () => consoleLines[n].push("PAGE CRASHED"));
  p.on("close", () => consoleLines[n].push("PAGE CLOSED"));
}
// What each page's connections are doing with video and audio, to tell a sender that never sent from a receiver that never got it.
async function mediaReport(page) {
  return page
    .evaluate(async () => {
      const out = [];
      for (const pc of window.__pcs) {
        if (pc.connectionState === "closed") continue;
        const stats = await pc.getStats().catch(() => null);
        if (!stats) {
          out.push(`${pc.connectionState}: stats unavailable`);
          continue;
        }
        const rows = [];
        stats.forEach((r) => {
          const kind = r.kind ?? r.mediaType;
          if (r.type === "outbound-rtp") rows.push(`out ${kind} sent=${r.packetsSent ?? 0} enc=${r.framesEncoded ?? "-"}`);
          if (r.type === "inbound-rtp") rows.push(`in ${kind} recv=${r.packetsReceived ?? 0} dec=${r.framesDecoded ?? "-"} drop=${r.framesDropped ?? "-"}`);
        });
        let locals = 0;
        let pairs = 0;
        const localAddrs = [];
        stats.forEach((r) => {
          if (r.type === "local-candidate") {
            locals++;
            localAddrs.push(`${r.protocol}/${r.candidateType}/${r.address ?? r.ip ?? "?"}:${r.port}`);
          }
          if (r.type === "candidate-pair") pairs++;
        });
        const remoteLines = pc.remoteDescription ? pc.remoteDescription.sdp.split("\n").filter((l) => l.startsWith("a=candidate")).slice(0, 2).map((l) => l.trim().slice(0, 90)) : [];
        out.push(`  local: ${localAddrs.join(" ; ")}  remote: ${remoteLines.join(" ; ")}`);
        const remoteCands = pc.remoteDescription ? pc.remoteDescription.sdp.split("\n").filter((l) => l.startsWith("a=candidate")).length : -1;
        out.push(`${pc.signalingState}/${pc.connectionState}/ice=${pc.iceConnectionState}/gather=${pc.iceGatheringState}/localCands=${locals}/pairs=${pairs}/remoteCands=${remoteCands}/local=${pc.localDescription ? "yes" : "no"}: ${rows.join(", ")}`);
      }
      return out;
    })
    .catch((err) => [`unreadable ${err.message.split("\n")[0]}`]);
}

// Fills a field and checks the value is still there a moment later: switching to "Create account" re-renders the form, and
// a value typed during that re-render can be cleared (seen in Firefox). Filled again until it holds.
async function fillStable(locator, value) {
  for (let tries = 0; tries < 6; tries++) {
    await locator.fill(value);
    await locator.page().waitForTimeout(400);
    if ((await locator.inputValue()) === value) return;
  }
  throw new Error(`a field would not keep "${value}"`);
}

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await fillStable(page.getByLabel("Your name", { exact: true }), who.name);
  await fillStable(page.getByLabel("Username", { exact: true }), who.handle);
  await fillStable(page.getByLabel("Password", { exact: true }), who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The named person's picture is really playing on this page: a frame has arrived for their tile.
// Diagnostics for a picture that doesn't arrive: the tiles on the page, and each connection's state and video frames.
const dumpVideo = (page) =>
  page.evaluate(async () => {
    const tiles = [...document.querySelectorAll("[data-peer]")].map((el) => ({
      peer: el.dataset.peer,
      videos: [...el.querySelectorAll("video")].map((v) => ({ w: v.videoWidth, src: !!v.srcObject, paused: v.paused, ready: v.readyState, net: v.networkState, err: v.error ? v.error.code : null, tracks: v.srcObject ? v.srcObject.getTracks().map((t) => [t.kind, t.readyState, t.muted]) : null })),
    }));
    const pcs = [];
    for (const pc of window.__pcs ?? []) {
      if (pc.connectionState === "closed") continue;
      const stats = await pc.getStats().catch(() => null);
      let vin = null;
      let vout = null;
      if (stats) {
        stats.forEach((r) => {
          if (r.type === "inbound-rtp" && r.kind === "video") vin = { decoded: r.framesDecoded, packets: r.packetsReceived };
          if (r.type === "outbound-rtp" && r.kind === "video") vout = { encoded: r.framesEncoded, packets: r.packetsSent };
        });
      }
      pcs.push({ conn: pc.connectionState, sig: pc.signalingState, vin, vout, recv: pc.getReceivers().map((r) => [r.track.kind, r.track.muted, r.track.readyState]), trans: pc.getTransceivers().map((t) => [t.receiver.track.kind, t.direction, t.currentDirection, t.stopped]) });
    }
    return { tiles, pcs };
  }).catch((e) => "err " + e.message.slice(0, 80));

const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

// How many inbound audio streams on this page have carried packets.
const inboundAudio = (page) =>
  page.evaluate(async () => {
    let n = 0;
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      const stats = await pc.getStats();
      stats.forEach((r) => {
        if (r.type === "inbound-rtp" && (r.kind ?? r.mediaType) === "audio" && r.packetsReceived > 0) n++;
      });
    }
    return n;
  });

async function hearsBoth(name, page, others) {
  const deadline = Date.now() + 60000;
  let n = 0;
  while (Date.now() < deadline && n < others.length) {
    await page.waitForTimeout(1000);
    n = await inboundAudio(page);
  }
  log(n >= others.length, `${name} hears the ${others.length} others`, `${n} carrying audio`);
}

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]);
  log(true, "three people sign up: Chromium, Firefox and WebKit");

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
  log(true, "Ada makes a group with Ben (Firefox) and Cy (WebKit)");

  // Ada starts a video call. Ben joins first, in Firefox: the call is mesh from then on.
  await A.goto(`${BASE}/chats/${chatId}`);
  const videoCall = A.getByRole("button", { name: "Call", exact: true });
  await videoCall.waitFor({ timeout: T });
  await videoCall.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
  await videoCall.click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ringBen = B.getByRole("dialog", { name: /Incoming group/ });
  await ringBen.waitFor({ timeout: T });
  await ringBen.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  log(true, "Ben in Firefox joins, and Ada and Ben see each other's pictures");

  // Cy joins from WebKit, which can't encrypt media through the server: the call moves to mesh for everyone.
  const ringCy = C.getByRole("dialog", { name: /Incoming group/ });
  await ringCy.waitFor({ timeout: T });
  // The media double for the missing camera and microphone, installed again just before the accept: the copy from page start
  // was found reverted by then.
  await C.evaluate(generatedMedia);
  await ringCy.getByRole("button", { name: "Join", exact: true }).click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  // Cy's own video can't be checked here: this container's WebKit encodes no video frames at all (a bare loopback sends none),
  // so Ada and Ben can't get a picture of Cy. Cy's audio does go out. What can be checked: Cy sees Ada and Ben, and both see Cy's tile.
  for (const [n, page] of [["Ada", A], ["Ben", B]]) {
    try {
      await page.waitForFunction(() => !!document.querySelector('[data-peer="Cy"]'), null, { timeout: T });
    } catch (err) {
      console.log(`${n} tile for Cy never appeared; dump: ` + JSON.stringify(await dumpVideo(page)));
      throw err;
    }
  }
  for (const [label, page, name] of [["Cy sees Ada", C, "Ada"], ["Cy sees Ben", C, "Ben"]]) {
    try {
      await picture(page, name);
    } catch (err) {
      console.log(`${label} failed; Cy dump: ` + JSON.stringify(await dumpVideo(C)) + " | Ben dump: " + JSON.stringify(await dumpVideo(B)));
      throw err;
    }
  }
  log(true, "Cy in WebKit joins: Cy sees Ada's and Ben's pictures, and both of them have Cy's tile");

  await hearsBoth("Ada", A, ["Ben", "Cy"]);
  await hearsBoth("Ben", B, ["Ada", "Cy"]);
  await hearsBoth("Cy", C, ["Ada", "Ben"]);
  await A.screenshot({ path: path.join(OUT, "ada.png") });
  await C.screenshot({ path: path.join(OUT, "cy.png") });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of Object.entries(pages)) {
    console.log(`${n} media: ${(await mediaReport(p)).join(" | ")}`);
    console.log(`${n} url: ${p.url().replace(BASE, "")}`);
    console.log(`${n} shim: ${await p.evaluate(() => [window.__shim ?? "none", window.__shimOwn ?? "unset", String(navigator.mediaDevices?.getUserMedia).slice(0, 40)]).catch((e) => e.message.slice(0, 80))}`);
    if (n === "Cy") {
      console.log(`Cy manual: ${await p.evaluate(async () => {
        try { const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: "user" } }); return "ok " + s.getTracks().map((t) => t.kind).join(","); }
        catch (e) { return "fails " + e.name + " " + e.message.slice(0, 80); }
      }).catch((e) => "evaluate " + e.message.slice(0, 80))}`);
    }
    console.log(`${n} actions: ${actions[n].slice(-8).join(" || ")}`);
    if (consoleLines[n].length) console.log(`${n} console: ${consoleLines[n].slice(-8).join(" || ")}`);
    await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
  }
} finally {
  log(errors.length === 0, "no page errors", errors.slice(0, 6).join(" | "));
  await chrome.close();
  await firefoxBrowser.close();
  await safari.close();
  if (failed) process.exitCode = 1;
}
