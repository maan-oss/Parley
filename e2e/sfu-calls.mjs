// Group calls past six people, through the media server. Ada starts a voice call in a group of seven: the other six
// accept the ring, every page shows seven people, and Ada's connection carries six remote audio streams. Then the
// others leave, and Ada and Ben start a video call through the same server, where each picture plays on the other side.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sfu-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const FIRST = ["Ada", "Ben", "Cy", "Dot", "Eve", "Fin", "Gia"];
const PEOPLE = FIRST.map((first, i) => ({ name: `${first} Sfu`, handle: `${first.toLowerCase()}${R}`, pw: `sfu-pass-${i + 1}` }));
const [ADA, BEN] = PEOPLE;
const OTHERS = PEOPLE.slice(1);
const GROUP = `Crew ${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Resolves once this person's picture for the named tile is really playing (a frame has arrived).
const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

// How many inbound audio streams on this page have carried packets, across every peer connection it has opened.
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

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const ctxs = await Promise.all(PEOPLE.map(() => browser.newContext({ viewport: { width: 1000, height: 700 } })));
// Ada's page keeps every RTCPeerConnection it opens, so the test can read their stats.
await ctxs[0].addInitScript(() => {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
    }
  };
});
const pages = await Promise.all(ctxs.map((c) => c.newPage()));
const [A, B] = pages;
const errors = [];
pages.forEach((p, i) => p.on("pageerror", (e) => errors.push(`${PEOPLE[i].name}: ${e.message}`)));

try {
  await Promise.all(PEOPLE.map((who, i) => signUp(pages[i], who)));
  log(true, "seven people sign up");

  // Ada makes a group with the other six.
  await A.goto(`${BASE}/new/group`);
  for (const who of OTHERS) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  log(true, "Ada makes a group of seven");

  // Part 1: Ada starts a voice call. The other six accept the ring and join.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  await A.getByText("Ringing…", { exact: true }).waitFor({ timeout: T });
  await Promise.all(
    pages.slice(1).map(async (page) => {
      const ring = page.getByRole("dialog", { name: /Incoming group/ });
      await ring.waitFor({ timeout: T });
      await ring.getByRole("button", { name: "Accept", exact: true }).click();
      await page.waitForURL(/\/group-call\//, { timeout: T });
    }),
  );
  log(true, "six people accept the ring and join");

  for (const page of pages) {
    await page.waitForFunction(() => document.querySelectorAll("[data-peer]").length === 7, null, { timeout: T });
  }
  log(true, "every page shows seven people in the call");

  // Ada's connection receives six remote audio streams that carry packets. Give the media a few seconds to settle.
  const deadline = Date.now() + 60000;
  let streams = 0;
  while (Date.now() < deadline && streams < 6) {
    await A.waitForTimeout(1000);
    streams = await inboundAudio(A);
  }
  log(streams === 6, "Ada's connection carries six remote audio streams", `${streams} carrying packets`);
  await A.screenshot({ path: path.join(OUT, "1-seven-in-call.png") });

  // The others leave. Ada is left alone, so the call ends for her.
  for (const page of pages.slice(1)) await page.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.getByRole("button", { name: "Done", exact: true }).waitFor({ timeout: T });
  log(true, "the others leave, and the call ends for Ada once she's alone");

  // Part 2: Ada and Ben start a video call. Each picture plays on the other side.
  await Promise.all(ctxs.slice(2).map((c) => c.close()));
  await B.goto(`${BASE}/chats/${chatId}`);
  await A.goto(`${BASE}/chats/${chatId}`);
  // The button's click handler is attached when the page hydrates, so wait for that: a click before then does nothing.
  const videoCall = A.getByRole("button", { name: "Video call", exact: true });
  await videoCall.waitFor({ timeout: T });
  await videoCall.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
  await videoCall.click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: /Incoming group/ });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, BEN.name.split(" ")[0]);
  await picture(B, ADA.name.split(" ")[0]);
  log(true, "a video call through the server: each side's picture plays on the other");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [i, p] of [A, B].entries()) await p.screenshot({ path: path.join(OUT, `fail-${i}.png`) }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
