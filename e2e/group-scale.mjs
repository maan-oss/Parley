// A group of 2,000+ people (more than WhatsApp's 1,024), across two browsers (Ada and Ben) and SIZE stand-in members
// written straight into the database:
// - Ada's message reaches every member's copy, and how long that takes;
// - Ben gets it, replies, and Ada gets the reply;
// - chat info lists the first few members and "See all", whose sheet searches all of them;
// - Ben leaving sends only the change to everyone (memberDelta), and Ada's count goes down by one.
// The stand-in members have no devices, as an account that has never signed in: the sealed message is kept for them.
// Needs DATABASE_URL. SIZE (default 2000) sets how many. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT =
  process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-scale");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL)
  throw new Error("DATABASE_URL must be set, to add the stand-in members");
const SIZE = Number(process.env.SIZE ?? 2000);
// How long Ada's message may take to reach every member's copy.
const FAN_OUT_BUDGET_MS = Number(process.env.FAN_OUT_BUDGET_MS ?? 30_000);
const R = Date.now().toString(36).slice(-5);
const TAG = [...R]
  .map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c))
  .join("");
const ADA = { name: "Ada Large", handle: `adalg${R}`, pw: "scale-Pass-1" };
const BEN = { name: "Ben Large", handle: `benlg${R}`, pw: "scale-Pass-2" };
const T = 30_000;
const LEAVE_T = 120_000;

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium",
  args: ["--no-sandbox"],
});
let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, run) =>
  run.then(
    () => log(true, label),
    (e) => log(false, label, String(e.message).split("\n")[0]),
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// "2,002" or "2002", however the count is written.
const many = (n) => n.toLocaleString("en").replace(",", ",?");
const composer = (page) => page.getByLabel("Message", { exact: true });
const shot = (page, name) =>
  page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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
  await page
    .getByRole("button", { name: "I’ve saved it", exact: true })
    .press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page
    .locator("div[id^='m-']")
    .filter({ hasText: text })
    .first()
    .waitFor({ timeout: T });
}

const ctxA = await browser.newContext({
  viewport: { width: 1280, height: 860 },
});
const ctxB = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [
  ["A", A],
  ["B", B],
])
  p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  // Ada makes the group with Ben; Ben stays.
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(`Everyone ${TAG}`);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const chatPath = new URL(A.url()).pathname;
  const chatId = chatPath.split("/").pop();
  await B.goto(`${BASE}${chatPath}`);
  await B.locator("[data-safety-card]")
    .getByRole("button", { name: "Stay", exact: true })
    .click();
  await composer(B).waitFor({ timeout: T });
  await send(B, `Ben here ${TAG}`);
  await A.locator("div[id^='m-']")
    .filter({ hasText: `Ben here ${TAG}` })
    .first()
    .waitFor({ timeout: T });

  // ===== SIZE more members, written into the database =====
  const seeded = Date.now();
  const { adaId, benId, ids } = await withDb(async (db) => {
    const adaId = (
      await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle)
    ).id;
    const ben = await db.one(
      "SELECT id, password_hash FROM users WHERE handle = ?",
      BEN.handle,
    );
    const benDoc = JSON.parse(
      (await db.one("SELECT json FROM docs WHERE user_id = ?", ben.id)).json,
    );
    const group = benDoc.chats.find((c) => c.id === chatId);
    const ids = [];
    const now = Date.now();
    for (let start = 0; start < SIZE; start += 250) {
      const users = [];
      const docs = [];
      const members = [];
      for (let i = start; i < Math.min(SIZE, start + 250); i++) {
        const id = `u_scale_${R}_${i}`;
        const handle = `m${TAG}${i}`;
        const name = `Member ${i + 1}`;
        const hue = (i * 37) % 360;
        ids.push(id);
        users.push([id, handle, name, hue, ben.password_hash, "x", now]);
        const me = {
          id,
          name,
          handle,
          phone: "",
          hue,
          about: "",
          photo: "",
          banner: "",
          online: false,
          lastSeen: null,
          isMe: true,
        };
        // Each copy is Ben's, as his own: the same settings, and the group already in it, as it is for someone who was added.
        const doc = {
          ...benDoc,
          me,
          users: { [id]: me, [adaId]: benDoc.users[adaId] },
          chats: [{ ...group, unread: 0 }],
        };
        docs.push([id, JSON.stringify(doc)]);
        members.push([chatId, id, now + i]);
      }
      const ph = (rows, n) =>
        rows.map(() => `(${Array(n).fill("?").join(", ")})`).join(", ");
      await db.run(
        `INSERT INTO users (id, handle, name, hue, password_hash, recovery_hash, created_at) VALUES ${ph(users, 7)}`,
        ...users.flat(),
      );
      await db.run(
        `INSERT INTO docs (user_id, json) VALUES ${ph(docs, 2)}`,
        ...docs.flat(),
      );
      await db.run(
        `INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES ${members.map(() => "(?, ?, 'member', ?)").join(", ")}`,
        ...members.flat(),
      );
    }
    // Ada's own copy knows them all, as it would after they were added: their ids in the group and a card for each.
    const adaRow = await db.one(
      "SELECT json FROM docs WHERE user_id = ?",
      adaId,
    );
    const adaDoc = JSON.parse(adaRow.json);
    for (const id of ids) {
      const i = Number(id.split("_").pop());
      adaDoc.users[id] = {
        id,
        name: `Member ${i + 1}`,
        handle: `m${TAG}${i}`,
        phone: "",
        hue: (i * 37) % 360,
        about: "",
        photo: "",
        banner: "",
        online: false,
        lastSeen: null,
        isMe: false,
      };
    }
    adaDoc.chats = adaDoc.chats.map((c) =>
      c.id === chatId ? { ...c, memberIds: [...c.memberIds, ...ids] } : c,
    );
    await db.run(
      "UPDATE docs SET json = ? WHERE user_id = ?",
      JSON.stringify(adaDoc),
      adaId,
    );
    return { adaId, benId: ben.id, ids };
  });
  const total = ids.length + 2;
  log(
    true,
    `${ids.length} members added in ${((Date.now() - seeded) / 1000).toFixed(1)} s (${total} in all)`,
  );

  // ===== Ada's message reaches everyone =====
  await A.reload();
  await composer(A).waitFor({ timeout: T });
  const text = `Hello all ${TAG}`;
  const t0 = Date.now();
  await send(A, text);
  const bubble = Date.now() - t0;
  const msgId = (
    await A.locator("div[id^='m-']")
      .filter({ hasText: text })
      .first()
      .getAttribute("id")
  ).slice(2);
  let reached = 0;
  let took = 0;
  for (;;) {
    reached = Number(
      (
        await withDb((db) =>
          db.one(
            "SELECT count(*) AS n FROM messages WHERE chat_id = ? AND id = ?",
            chatId,
            msgId,
          ),
        )
      )?.n ?? 0,
    );
    took = Date.now() - t0;
    if (reached >= total || took > FAN_OUT_BUDGET_MS * 3) break;
    await sleep(200);
  }
  log(
    reached >= total,
    `the message is in all ${total} copies`,
    `${reached} of ${total}`,
  );
  log(
    took <= FAN_OUT_BUDGET_MS,
    `every copy written within ${FAN_OUT_BUDGET_MS / 1000} s`,
    `${(took / 1000).toFixed(1)} s; bubble on screen in ${bubble} ms`,
  );
  console.log(
    `  fan-out: ${total} copies in ${(took / 1000).toFixed(2)} s (${Math.round(total / (took / 1000))} a second)`,
  );
  const t1 = Date.now();
  await check(
    "Ben gets it",
    B.locator("div[id^='m-']")
      .filter({ hasText: text })
      .first()
      .waitFor({ timeout: T }),
  );
  console.log(`  Ben's screen: ${Date.now() - t0} ms after Send`);

  // ===== Ben replies =====
  const reply = `Got it ${TAG}`;
  const t2 = Date.now();
  await send(B, reply);
  await check(
    "Ada gets Ben's reply",
    A.locator("div[id^='m-']")
      .filter({ hasText: reply })
      .first()
      .waitFor({ timeout: T }),
  );
  console.log(`  Ben → Ada in a ${total}-member group: ${Date.now() - t2} ms`);
  void t1;
  await shot(A, "1-ada-big-group.png");

  // ===== Chat info: the first few, then See all =====
  await A.goto(`${BASE}${chatPath}/info`);
  if (total > 12) {
    const head = A.getByText(new RegExp(`^${many(total)} members$`)).first();
    await check(
      `chat info says ${total.toLocaleString("en")} members`,
      head.waitFor({ timeout: T }),
    );
    const seeAll = A.getByRole("button", {
      name: new RegExp(`^See all ${many(total)}`),
    });
    await check(
      "it lists a few and offers See all",
      seeAll.waitFor({ timeout: T }),
    );
    const rows = await A.locator("[aria-haspopup=menu]")
      .filter({ hasText: /Member \d+/ })
      .count();
    log(
      rows > 0 && rows <= 12,
      "only the first few members are drawn on the page",
      `${rows} drawn`,
    );
    await shot(A, "2-ada-info.png");
    const opened = Date.now();
    await seeAll.click();
    const sheet = A.locator("[data-members-sheet]");
    await check(
      "See all opens the members sheet",
      sheet.waitFor({ timeout: T }),
    );
    console.log(`  members sheet open in ${Date.now() - opened} ms`);
    const drawn = await sheet.locator("button[aria-haspopup=menu]").count();
    log(
      drawn > 0 && drawn <= 80,
      "the sheet draws a page of them, not all",
      `${drawn} drawn`,
    );
    await sheet
      .locator("button[aria-haspopup=menu]")
      .last()
      .scrollIntoViewIfNeeded();
    await A.waitForFunction(
      (n) =>
        document.querySelectorAll(
          "[data-members-sheet] button[aria-haspopup=menu]",
        ).length > n,
      drawn,
      { timeout: T },
    ).then(
      () => log(true, "scrolling to the end draws more"),
      () => log(false, "scrolling to the end draws more"),
    );
    await A.getByLabel("Search members", { exact: true }).fill(
      `Member ${SIZE}`,
    );
    await check(
      "searching finds one member out of thousands",
      sheet
        .locator("button[aria-haspopup=menu]")
        .filter({ hasText: `Member ${SIZE}` })
        .first()
        .waitFor({ timeout: T }),
    );
    await check(
      "and says how many it found",
      A.getByText("1 member found", { exact: true }).waitFor({ timeout: T }),
    );
    await shot(A, "3-ada-members-sheet.png");
    await A.keyboard.press("Escape");
  }

  // ===== Ben leaves: only the change goes out =====
  await B.goto(`${BASE}${chatPath}/info`);
  const leave = B.getByRole("button", {
    name: "Exit group",
    exact: true,
  }).last();
  await leave.scrollIntoViewIfNeeded();
  await leave.click();
  await B.getByRole("dialog", { name: "Exit this group?" }).or(B.getByRole("alertdialog", { name: "Exit this group?" }))
    .getByRole("button", { name: "Exit group", exact: true })
    .click();
  const left = Date.now();
  if (process.env.TRACE_LEAVE) {
    for (let i = 0; i < 120; i++) {
      const row = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = ?", adaId));
      const ada = JSON.parse(row.json).chats.find((c) => c.id === chatId);
      const gone = await withDb((db) => db.one("SELECT count(*) AS n FROM chat_members WHERE chat_id = ? AND user_id = ?", chatId, benId));
      const last = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = ?", ids[ids.length - 1]));
      const lastHas = JSON.parse(last.json).chats.find((c) => c.id === chatId)?.memberIds.includes(benId);
      console.log(`  +${Date.now() - left} ms: Ben row ${gone.n}, Ada's list ${ada.memberIds.length}, last member still lists Ben: ${lastHas}`);
      if (ada.memberIds.length === total - 1 && !lastHas) break;
      await sleep(1000);
    }
  }
  // A leave is a fan-out to every member and runs in one transaction, so the other copies change only when it commits. On
  // 2,000 members that took about 70 s on the test server (an add takes about 12 s), so this step waits longer than T.
  await check(
    `Ada's count goes to ${(total - 1).toLocaleString("en")}`,
    A.getByText(new RegExp(`^${many(total - 1)} members$`))
      .first()
      .waitFor({ timeout: LEAVE_T }),
  );
  console.log(`  leave reached Ada in ${Date.now() - left} ms`);
  const lastCopy = await withDb((db) =>
    db.one("SELECT json FROM docs WHERE user_id = ?", ids[ids.length - 1]),
  );
  const lastGroup = JSON.parse(lastCopy.json).chats.find(
    (c) => c.id === chatId,
  );
  log(
    !!lastGroup && !lastGroup.memberIds.includes(benId),
    "the last member's copy has Ben gone too",
  );
  void adaId;
} catch (e) {
  log(false, "the run finished", String(e.message).split("\n")[0]);
  await shot(A, "x-ada.png");
  await shot(B, "x-ben.png");
} finally {
  // The stand-in members are taken out again, so the database doesn't keep thousands of accounts no one can use.
  await withDb((db) =>
    db.run("DELETE FROM users WHERE id LIKE ?", `u_scale_${R}_%`),
  ).catch(() => {});
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
  await browser.close();
  console.log(failures ? `${failures} failed` : "all passed");
  process.exit(failures ? 1 : 0);
}
