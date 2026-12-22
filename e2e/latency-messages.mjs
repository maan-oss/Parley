// Message send latency, across three browsers (Ada, Ben and Cy, each a device of its own). Ada sends a run of messages to Ben in a
// one-to-one chat, then to Ben and Cy in a group. For each message it measures the time from pressing Enter to the message's words
// appearing on each other screen, and prints the median, 90th percentile and worst of each chat. Nothing is asserted beyond that
// every message arrives: this is the measurement the optimisation work is checked against.
//
// Set LATENCY_RUNS to change how many messages each chat gets (default 12). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "latency-messages");
fs.mkdirSync(OUT, { recursive: true });
const RUNS = Number(process.env.LATENCY_RUNS ?? 12);
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Quick", handle: `adaq${R}`, pw: "quick-pass-1" };
const BEN = { name: "Ben Quick", handle: `benq${R}`, pw: "quick-pass-2" };
const CY = { name: "Cy Quick", handle: `cyq${R}`, pw: "quick-pass-3" };
const T = 25_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const A = await (await browser.newContext(desk)).newPage();
const B = await (await browser.newContext(desk)).newPage();
const C = await (await browser.newContext(desk)).newPage();
// The browser's own timing marks (lib/client-timing.ts), kept beside the test's, on the same clock.
const CLIENT_LOG = path.join(OUT, "client-timing.log");
fs.writeFileSync(CLIENT_LOG, "");
for (const [page, who] of [
  [A, "A"],
  [B, "B"],
  [C, "C"],
]) {
  // Each browser's lines carry its name, so the sender's and the listeners' lines can be told apart.
  await page.addInitScript((name) => {
    window.__parleyTiming = true;
    window.__parleyWho = name;
  }, who);
  page.on("console", (m) => {
    if (m.text().startsWith("[client-timing]")) fs.appendFileSync(CLIENT_LOG, m.text() + "\n");
  });
}

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Waits until the database lists the browser's device, and the browser has saved its registration.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await sleep(200);
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(
        () =>
          new Promise((resolve) => {
            const req = indexedDB.open("parley-e2e", 1);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
              r.onsuccess = () => resolve(!!r.result);
              r.onerror = () => resolve(false);
            };
          }),
      )
      .catch(() => false);
    if (saved) return;
    await sleep(200);
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

const pct = (xs, p) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
};
const stats = (xs) => `median ${pct(xs, 50)} ms, p90 ${pct(xs, 90)} ms, worst ${Math.max(...xs)} ms (${xs.length} messages)`;

// Resolves with the listening page's clock at the moment the text is first added to its DOM: the React commit itself, before the
// locator's polling sees it. The difference from the locator's time is the detection overhead, not the app's.
function domCommit(page, text) {
  return page.evaluate(
    (t) =>
      new Promise((resolve) => {
        const obs = new MutationObserver((muts) => {
          for (const m of muts)
            for (const n of m.addedNodes)
              if (n.textContent?.includes(t)) {
                obs.disconnect();
                resolve(Date.now());
                return;
              }
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }),
    text,
  );
}

// Sends `runs` messages from Ada, and times each until it shows on every listening screen, both as the locator sees it and as the
// DOM commits it.
async function run(label, listeners) {
  const times = [];
  const commits = [];
  let misses = 0;
  for (let i = 0; i < RUNS; i++) {
    const text = `Quick ${label} ${TAG} ${i}`;
    const box = A.getByLabel("Message", { exact: true });
    await box.fill(text);
    // The commit watchers go in before Enter, so no commit is missed.
    const commitAt = listeners.map((page) => domCommit(page, text));
    const t0 = Date.now();
    await box.press("Enter");
    console.log(`[latency] sent ${t0} ${text}`);
    // A group bubble holds its sender's name and time as well as the words, so the words are matched as part of it. The last match is
    // the message in the open chat, since the chat list comes before it on the page.
    const waits = listeners.map((page) => page.getByText(text, { exact: false }).last().waitFor({ timeout: T }).then(() => Date.now() - t0));
    // A message that never arrives is logged and counted as taking the whole wait, so the other messages still get measured.
    const settled = await Promise.allSettled(waits);
    if (settled.some((s) => s.status === "rejected")) {
      log(false, `"${text}" did not reach every other screen within ${T} ms`);
      misses += 1;
      times.push(T);
      commits.push(T);
      continue;
    }
    console.log(`[latency] done ${t0 + Math.max(...settled.map((s) => s.value))} ${text}`);
    times.push(Math.max(...settled.map((s) => s.value)));
    // The commit has happened by the time the locator sees the text, so these resolve at once.
    const at = await Promise.all(commitAt.map((w) => Promise.race([w, sleep(T).then(() => t0 + T)])));
    commits.push(Math.max(...at.map((x) => x - t0)));
    console.log(`[latency] commit ${Math.max(...at)} ${text}`);
  }
  return { times, commits, misses };
}

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]);
  await Promise.all([waitForDevice(ADA, A), waitForDevice(BEN, B), waitForDevice(CY, C)]);
  log(true, "three accounts are ready");

  // Cy writes to Ada first, so Ada can add Cy to a group (as the messages suite does). A group from someone who is not a
  // contact waits on the safety card, and its composer stays hidden.
  await openChatWith(C, ADA);
  await C.getByLabel("Message", { exact: true }).fill("Hi Ada, it's Cy");
  await C.getByLabel("Message", { exact: true }).press("Enter");
  await C.getByText("Hi Ada, it's Cy", { exact: true }).first().waitFor({ timeout: T });

  // One-to-one: Ada and Ben are contacts through their chat.
  // Ben opens the chat himself, as the messages suite does: his copy gets the chat before Ada's first message arrives.
  await openChatWith(A, BEN);
  await openChatWith(B, ADA);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await sleep(1500);
  const one = await run("one", [B]);
  log(one.misses === 0, "every one-to-one message arrives on Ben's screen", stats(one.times));
  console.log(`commit (one-to-one, Ben's DOM): ${stats(one.commits)}`);
  await B.screenshot({ path: path.join(OUT, "one-to-one-ben.png") }).catch(() => {});

  // Group: Ada, Ben and Cy.
  const groupUrl = await newGroup(A, `Quick group ${TAG}`, [BEN, CY]);
  await B.goto(groupUrl);
  await C.goto(groupUrl);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await C.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await sleep(1500);
  const group = await run("group", [B, C]);
  log(group.misses === 0, "every group message arrives on both other screens", stats(group.times));
  console.log(`commit (group, Ben's and Cy's DOM): ${stats(group.commits)}`);
  await C.screenshot({ path: path.join(OUT, "group-cy.png") }).catch(() => {});
} finally {
  await browser.close();
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
