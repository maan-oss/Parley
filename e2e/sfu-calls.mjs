// Group calls past six people, through the media server (and a reload back into a call on the server). Ada starts a voice call in a group of seven: the other six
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

// How many remote audio streams on this page are still live and have carried packets, across every peer connection it has opened.
// A consumer that closed (its sender left) stops its track but keeps its transceiver, and the transceiver keeps the counters it
// had, so only receivers whose track is still live count.
const inboundAudio = (page) =>
  page.evaluate(async () => {
    let n = 0;
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      for (const receiver of pc.getReceivers()) {
        if (receiver.track.kind !== "audio" || receiver.track.readyState !== "live") continue;
        const stats = await receiver.getStats();
        let carried = false;
        stats.forEach((r) => {
          if (r.type === "inbound-rtp" && r.packetsReceived > 0) carried = true;
        });
        if (carried) n++;
      }
    }
    return n;
  });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const ctxs = await Promise.all(PEOPLE.map(() => browser.newContext({ viewport: { width: 1000, height: 700 } })));
// Every page keeps the RTCPeerConnections it opens, so the test can read their stats.
for (const c of ctxs) {
  await c.addInitScript(() => {
    window.__pcs = [];
    const Native = window.RTCPeerConnection;
    window.RTCPeerConnection = class extends Native {
      constructor(...args) {
        super(...args);
        window.__pcs.push(this);
      }
    };
  });
}
const pages = await Promise.all(ctxs.map((c) => c.newPage()));
const [A, B] = pages;
const errors = [];
pages.forEach((p, i) => p.on("pageerror", (e) => errors.push(`${PEOPLE[i].name}: ${e.message}`)));
// Warnings and errors each page logs, so a join that stalls shows what the browser said about it.
const consoleLines = pages.map(() => []);
pages.forEach((p, i) => p.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") consoleLines[i].push(m.text().slice(0, 240));
}));
// Requests each page has started and not yet finished, so a join that stalls shows what it was still waiting on.
const inFlight = pages.map(() => new Map());
pages.forEach((p, i) => {
  p.on("request", (r) => inFlight[i].set(r, Date.now()));
  p.on("requestfinished", (r) => inFlight[i].delete(r));
  p.on("requestfailed", (r) => inFlight[i].delete(r));
});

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
  // Ada isn't the others' contact, so the group opens on its safety card for each and stays quiet (no ring) until they
  // choose Stay.
  await Promise.all(
    pages.slice(1).map(async (page) => {
      await page.goto(`${BASE}/chats/${chatId}`);
      await page.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
      await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
    }),
  );

  // Part 1: Ada starts a voice call. The other six accept the ring and join.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  await A.getByText("Ringing…", { exact: true }).waitFor({ timeout: T });
  await Promise.all(
    pages.slice(1).map(async (page, j) => {
      const ring = page.getByRole("dialog", { name: /Incoming group/ });
      await ring.waitFor({ timeout: T });
      const accepted = Date.now();
      await ring.getByRole("button", { name: "Join", exact: true }).click();
      // Diagnostic: if the call screen hasn't opened after 8 s, show what this page is still waiting on.
      const slow = setTimeout(() => {
        const now = Date.now();
        console.log(`slow ${PEOPLE[j + 1].name}: still on ${page.url().replace(BASE, "")} after ${now - accepted} ms`);
        for (const [r, at] of inFlight[j + 1]) console.log(`  waiting ${PEOPLE[j + 1].name}: ${r.method()} ${r.url().replace(BASE, "").slice(0, 120)} for ${now - at} ms`);
      }, 8000);
      await page.waitForURL(/\/group-call\//, { timeout: T }).finally(() => clearTimeout(slow));
      console.log(`accept ${PEOPLE[j + 1].name}: call screen open ${Date.now() - accepted} ms after accepting`);
    }),
  );
  log(true, "six people accept the ring and join");

  for (const page of pages) {
    await page.waitForFunction(() => document.querySelectorAll("[data-peer]").length === 7, null, { timeout: T });
  }
  console.log(`seven shown ${Date.now() % 1000000}`);
  log(true, "every page shows seven people in the call");

  // Ada's connection receives six remote audio streams that carry packets. Give the media a few seconds to settle.
  const deadline = Date.now() + 60000;
  let streams = 0;
  // The clock is printed with each change in the count, so a slow stream shows when it arrived.
  console.log(`media wait starts ${Date.now() % 1000000}`);
  let shown = -1;
  while (Date.now() < deadline && streams < 6) {
    await A.waitForTimeout(1000);
    streams = await inboundAudio(A);
    if (streams !== shown) { console.log(`streams ${streams} at ${Date.now() % 1000000}`); shown = streams; }
  }
  log(streams === 6, "Ada's connection carries six remote audio streams", `${streams} carrying packets`);
  if (streams !== 6) {
    // Diagnostic: what each page sent and received on audio, to tell a sender that never sent from a receiver that never got it.
    for (const [i, page] of pages.entries()) {
      const report = await page.evaluate(async () => {
        const out = [];
        for (const pc of window.__pcs) {
          const stats = await pc.getStats();
          const rows = [];
          stats.forEach((r) => {
            if ((r.kind ?? r.mediaType) !== "audio") return;
            if (r.type === "outbound-rtp") rows.push(`out sent=${r.packetsSent ?? 0}`);
            if (r.type === "inbound-rtp") rows.push(`in recv=${r.packetsReceived ?? 0}`);
          });
          out.push(`${pc.connectionState}: ${rows.join(", ")}`);
        }
        return out;
      }).catch((err) => [`error ${err.message.split("\n")[0]}`]);
      console.log(`audio ${PEOPLE[i].name}: ${report.join(" | ")}`);
    }
  }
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
  const videoCall = A.getByRole("button", { name: "Call", exact: true });
  await videoCall.waitFor({ timeout: T });
  await videoCall.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
  await videoCall.click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: /Incoming group/ });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, BEN.name.split(" ")[0]);
  await picture(B, ADA.name.split(" ")[0]);
  log(true, "a video call through the server: each side's picture plays on the other");

  // Ben reloads mid-call: he is back in the same call, and both pictures come back.
  await B.reload();
  await picture(B, ADA.name.split(" ")[0]);
  await picture(A, BEN.name.split(" ")[0]);
  log(true, "Ben reloads mid-call through the server, gets back in, and both pictures come back");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  console.log("urls:", pages.map((p) => p.url().replace(BASE, "")).join(" | "));
  consoleLines.forEach((lines, i) => {
    if (lines.length) console.log(`console ${PEOPLE[i].name}:`, lines.slice(-4).join(" || "));
  });
  inFlight.forEach((reqs, i) => {
    for (const [r, at] of reqs) console.log(`in flight ${PEOPLE[i].name}: ${r.method()} ${r.url().replace(BASE, "").slice(0, 140)} for ${Date.now() - at} ms`);
  });
  for (const [i, p] of [A, B].entries()) await p.screenshot({ path: path.join(OUT, `fail-${i}.png`) }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
