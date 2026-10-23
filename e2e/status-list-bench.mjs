// How the Updates list holds up with many people's updates. One viewer (a browser) and PEOPLE contacts made in the database,
// each with UPDATES text updates (stored as updates from before encryption, which the server and the screen still read as
// they are). Measures, on the test server:
//   - the server's work for the updates in the page a reload gets: the statements lib/server/statuses.ts runs for them, both
//     the way it reads them now (a handful of statements for all the updates and all the people) and the way it read them
//     before (four for each contact, then two for each update), replayed on the database;
//   - the page: from navigating to /updates until every row is drawn, and from a tap on the first person until the viewer is
//     open; and how long the page's main thread is busy while ten messages arrive with the list open (each one changes the
//     app's state, and before, every row drew again for it).
// The people it makes stay in the database (handles start with "bench"). PEOPLE=150 UPDATES=2 REPS=3 by default.
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const PEOPLE = Number(process.env.PEOPLE ?? 150);
const UPDATES = Number(process.env.UPDATES ?? 2);
const REPS = Number(process.env.REPS ?? 3);
const T = 60_000;
const R = Date.now().toString(36).slice(-5);
const VIEWER = { name: "Vee Bench", handle: `vbench${R}`, pw: "bench-pass-1" };
const SENDER = { name: "Sam Bench", handle: `sbench${R}`, pw: "bench-pass-2" };
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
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

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const ctxS = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const sender = await ctxS.newPage();
try {
  await signUp(page, VIEWER);
  await signUp(sender, SENDER);
  await sender.goto(`${BASE}/new/chat`);
  await sender.getByPlaceholder("Name, username or phone").fill(VIEWER.handle);
  await sender.locator(`button:has-text("${VIEWER.name}")`).first().click();
  await sender.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = sender.url();

  // ----- The people and their updates -----
  const viewerId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", VIEWER.handle)).id);
  const now = Date.now();
  const bgs = ["teal", "green", "blue", "indigo", "violet", "magenta", "rose", "coral", "orange", "amber", "slate", "midnight"];
  await withDb(async (db) => {
    for (let i = 0; i < PEOPLE; i++) {
      const id = randomUUID();
      await db.run("INSERT INTO users (id, handle, name, hue, password_hash, recovery_hash, created_at) VALUES (?, ?, ?, ?, 'x', 'x', ?)", id, `bench${R}${i}`, `Bench Person ${i + 1}`, (i * 37) % 360, now);
      await db.run("INSERT INTO contacts (user_id, contact_id, created_at) VALUES (?, ?, ?)", id, viewerId, now);
      for (let u = 0; u < UPDATES; u++) {
        await db.run("INSERT INTO statuses (id, user_id, kind, body, bg, meta, created_at) VALUES (?, ?, 'text', ?, ?, '{}', ?)", randomUUID(), id, `Update ${u + 1} from person ${i + 1}`, bgs[(i + u) % bgs.length], now - (PEOPLE - i) * 60_000 - u * 1000);
      }
    }
  });
  const total = PEOPLE * UPDATES;
  console.log(`seeded ${PEOPLE} people with ${UPDATES} updates each (${total} updates)`);

  // ----- The server's statements for the updates, now and before -----
  const replay = async (way) =>
    withDb(async (db) => {
      const t0 = performance.now();
      let statements = 0;
      const q = async (text, ...args) => {
        statements += 1;
        return db.all(text, ...args);
      };
      const listed = (await q("SELECT user_id AS id FROM contacts WHERE contact_id = ?", viewerId)).map((r) => r.id);
      const cutoff = Date.now() - 24 * 3_600_000;
      if (way === "before") {
        // Each contact asked in turn (their choice, blocks, whether they're a contact), then their updates, then each update's
        // view and reaction.
        for (const owner of listed) {
          await q("SELECT json FROM docs WHERE user_id = ?", owner);
          await q("SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)", owner, viewerId, viewerId, owner);
          await q(
            "SELECT 1 FROM chat_members a JOIN chat_members b ON b.chat_id = a.chat_id JOIN chats c ON c.id = a.chat_id WHERE a.user_id = ? AND b.user_id = ? AND c.kind IN ('direct', 'group') AND a.screen IS NULL LIMIT 1",
            owner,
            viewerId,
          );
          await q("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", owner, viewerId);
          const rows = await q("SELECT * FROM statuses WHERE user_id = ? AND created_at > ? ORDER BY created_at", owner, cutoff);
          for (const row of rows) {
            await q("SELECT 1 FROM status_views WHERE status_id = ? AND viewer_id = ?", row.id, viewerId);
            await q("SELECT emoji FROM status_reactions WHERE status_id = ? AND user_id = ?", row.id, viewerId);
          }
        }
      } else {
        // As lib/server/statuses.ts reads them now: the live updates of everyone listed, in one query; then, for the few people
        // who have one, their choices and blocks together (two queries); then each kept update's views, reactions and votes.
        const marks = (n) => Array.from({ length: n }, () => "?").join(",");
        const owners = [viewerId, ...listed];
        const rows = await q(`SELECT * FROM statuses WHERE user_id IN (${marks(owners.length)}) AND created_at > ? ORDER BY created_at`, ...owners, cutoff);
        const posting = [...new Set(rows.map((r) => r.user_id))].filter((id) => id !== viewerId);
        await q(`SELECT user_id, json FROM docs WHERE user_id IN (${marks(posting.length)})`, ...posting);
        await q(
          `SELECT blocked_id AS id FROM blocks WHERE user_id = ? AND blocked_id IN (${marks(posting.length)}) UNION SELECT user_id AS id FROM blocks WHERE blocked_id = ? AND user_id IN (${marks(posting.length)})`,
          viewerId,
          ...posting,
          viewerId,
          ...posting,
        );
        const ids = rows.filter((r) => r.user_id === viewerId || posting.includes(r.user_id)).map((r) => r.id);
        await q(`SELECT status_id FROM status_views WHERE viewer_id = ? AND status_id IN (${marks(ids.length)})`, viewerId, ...ids);
        await q(`SELECT status_id, emoji FROM status_reactions WHERE user_id = ? AND status_id IN (${marks(ids.length)})`, viewerId, ...ids);
        await q(`SELECT status_id, self FROM status_votes WHERE user_id = ? AND status_id IN (${marks(ids.length)})`, viewerId, ...ids);
      }
      return { ms: performance.now() - t0, statements };
    });
  for (const way of ["before", "now"]) {
    const runs = [];
    let statements = 0;
    for (let i = 0; i < 5; i++) {
      const r = await replay(way);
      runs.push(r.ms);
      statements = r.statements;
    }
    console.log(`server, ${way}: ${statements} statements, ${median(runs).toFixed(0)} ms (median of 5)`);
  }

  // ----- The page -----
  const loads = [];
  for (let i = 0; i < REPS; i++) {
    await page.goto(`${BASE}/updates`);
    await page.waitForFunction((n) => document.querySelectorAll('li [data-status-thumb]').length >= n, PEOPLE, { timeout: T });
    loads.push(await page.evaluate(() => performance.now()));
  }
  console.log(`page: /updates with every row drawn in ${median(loads).toFixed(0)} ms (median of ${REPS}, from navigation)`);
  const ttfb = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    const res = await page.request.get(`${BASE}/updates`);
    await res.body();
    ttfb.push(performance.now() - t0);
  }
  console.log(`page: the server's answer for /updates in ${median(ttfb).toFixed(0)} ms (median of 5, whole page)`);

  const opens = [];
  for (let i = 0; i < REPS; i++) {
    await page.goto(`${BASE}/updates`);
    await page.waitForFunction((n) => document.querySelectorAll('li [data-status-thumb]').length >= n, PEOPLE, { timeout: T });
    const first = page.getByRole("button", { name: /^Bench Person \d+: / }).first();
    const t0 = await page.evaluate(() => performance.now());
    await first.click();
    await page.getByRole("dialog", { name: /’s update$/ }).waitFor({ timeout: T });
    opens.push((await page.evaluate(() => performance.now())) - t0);
    await page.getByRole("button", { name: "Close updates" }).click();
    await page.getByRole("dialog", { name: /’s update$/ }).waitFor({ state: "detached", timeout: T });
  }
  console.log(`page: a tap opens the viewer in ${median(opens).toFixed(0)} ms (median of ${REPS})`);

  // Ten messages arrive while the list is open: how long the main thread is busy drawing for them.
  await page.goto(`${BASE}/updates`);
  await page.waitForFunction((n) => document.querySelectorAll('li [data-status-thumb]').length >= n, PEOPLE, { timeout: T });
  await page.evaluate(() => {
    window.__busy = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__busy += e.duration;
    }).observe({ type: "longtask", buffered: false });
  });
  await sender.goto(chatUrl);
  const boxS = sender.getByLabel("Message", { exact: true });
  await boxS.waitFor({ timeout: T });
  const before = await page.evaluate(() => performance.now());
  for (let i = 0; i < 10; i++) {
    await boxS.fill(`ping ${i}`);
    await boxS.press("Enter");
    await sender.waitForTimeout(300);
  }
  await page.waitForTimeout(1500);
  const busy = await page.evaluate(() => window.__busy);
  const span = (await page.evaluate(() => performance.now())) - before;
  console.log(`page: ${busy.toFixed(0)} ms of long tasks on the Updates page while ten messages arrived (over ${(span / 1000).toFixed(1)} s)`);
} finally {
  await browser.close();
}
