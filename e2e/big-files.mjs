// Big files that stop and carry on (README "Files"). Ada sends Ben random 18 MB documents: five sealed parts of 4 MiB, the
// last one short. Each part's upload is slowed a little, so the test can step in part way:
// 1. Pause after a part: the ring says so (Resume, "Paused · 4 MB of 18 MB"), no part starts while it is paused, and Resume
//    carries on. Then the network is cut (context.setOffline) part way: the bubble says Waiting for network, nothing is
//    marked as failed, and once the network is back the upload carries on by itself from the next missing part. No part the
//    server had is sent again.
// 2. The page is reloaded part way. Before it, what the send needs is in IndexedDB: its record (the message, the file's id,
//    the parts done) in the encryption store, the file's key with the other file keys, and the file itself in
//    parley-outgoing; none of it is in localStorage. After the reload the bubble is back, and the upload carries on from the
//    next missing part and finishes: the server's owner-only part list says every part is in. Once it has gone, the copies
//    kept for it are cleared.
// 3. Cancel part way: the bubble goes, and the server clears the parts at once (the part list answers 404).
// Ben's side: his downloads are slowed the same way, and his network is cut part way through one: the bubble says Waiting
// for network, and once it is back the download carries on from the parts already kept on his device, fetching none of
// them again. Both files then read back through the app's media path with Ada's SHA-256. Ben can't list Ada's parts.
//
// There is no test-only part size to lower: the part size is part of the sealed format (each part's additional data holds
// the part count, lib/e2e/chunks.ts), and a browser and server that disagree on it would make files the other can't open.
// The parts are slowed with Playwright's routing instead; PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS has it route the
// service worker's own requests too, and apply setOffline to them.
// Needs PARLEY_URL. The files are made in OUT, with the screenshots.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = "1";
import { chromium } from "playwright-core";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "big-files");
fs.mkdirSync(OUT, { recursive: true });
const MB = 1024 * 1024;
const PART = 4 * MB;
const SEALED = PART + 16;
const SIZE = 18 * MB;
const PARTS = Math.ceil(SIZE / PART);
// How long each part waits before it goes, up or down.
const PACE_MS = 900;
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Resume", handle: `adar${R}`, pw: "resume-pass-1" };
const BEN = { name: "Ben Resume", handle: `benr${R}`, pw: "resume-pass-2" };
const T = 30_000;
const SEND_T = 120_000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, run) =>
  (typeof run === "function" ? run() : run).then(
    (extra) => log(true, label, typeof extra === "string" ? extra : ""),
    (e) => log(false, label, String(e?.message ?? e).split("\n")[0].slice(0, 300)),
  );
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A transfer line's words, once its swap has finished: the line it replaces fades out over it for a moment
// (components/parley/transfer.tsx), so its text is read again until it matches or a few seconds pass.
async function lineText(line, re, ms = 5000) {
  const end = Date.now() + ms;
  for (;;) {
    const text = (await line.innerText()).trim();
    if (re.test(text) || Date.now() > end) return text;
    await sleep(100);
  }
}

async function until(label, fn, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`${label}: timed out`);
    await sleep(150);
  }
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});

// A random file, written and hashed a megabyte at a time.
function makeFile(name) {
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.alloc(0));
  const hash = createHash("sha256");
  for (let at = 0; at < SIZE; at += MB) {
    const piece = randomBytes(Math.min(MB, SIZE - at));
    hash.update(piece);
    fs.appendFileSync(file, piece);
  }
  return { file, name, sha: hash.digest("hex") };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 860 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const pageErrors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => pageErrors.push(`${n}: ${e.message}`));

// ----- What goes over the network -----

const PART_PATH = /^\/media\/([A-Za-z0-9_-]+)\/parts\/(\d+)$/;
const FILE_PATH = /^\/media\/([A-Za-z0-9_-]+)$/;
// Ada's part uploads: each one started, and each one the server answered.
const putStarts = [];
const puts = [];
ctxA.on("request", (req) => {
  const m = PART_PATH.exec(new URL(req.url()).pathname);
  if (m && req.method() === "PUT") putStarts.push({ media: m[1], idx: Number(m[2]), at: Date.now() });
});
ctxA.on("response", (res) => {
  const req = res.request();
  const m = PART_PATH.exec(new URL(req.url()).pathname);
  if (m && req.method() === "PUT") puts.push({ media: m[1], idx: Number(m[2]), status: res.status(), at: Date.now() });
});
const doneParts = (media) => new Set(puts.filter((p) => p.media === media && p.status === 201).map((p) => p.idx));
const timesSent = (media, idx) => puts.filter((p) => p.media === media && p.idx === idx && p.status === 201).length;
await ctxA.route(/\/media\/[A-Za-z0-9_-]+\/parts\/\d+(\?[^/]*)?$/, async (route) => {
  if (route.request().method() === "PUT") await sleep(PACE_MS);
  await route.continue().catch(() => {});
});

// Ben's service worker's part downloads (a byte range of one sealed part; the one-byte "may I still have it" asks aside).
const rangeOf = (req) => {
  const m = FILE_PATH.exec(new URL(req.url()).pathname);
  const range = req.headers()["range"];
  if (!m || !range || range === "bytes=0-0") return null;
  const start = Number(/^bytes=(\d+)-/.exec(range)?.[1]);
  return Number.isFinite(start) ? { media: m[1], idx: Math.floor(start / SEALED) } : null;
};
const gets = [];
const got = [];
ctxB.on("request", (req) => {
  const r = req.serviceWorker() ? rangeOf(req) : null;
  if (r) gets.push({ ...r, at: Date.now() });
});
ctxB.on("requestfinished", async (req) => {
  const r = req.serviceWorker() ? rangeOf(req) : null;
  if (!r) return;
  const res = await req.response().catch(() => null);
  if (res?.status() === 206) got.push({ ...r, at: Date.now() });
});
const fetchedParts = (media) => new Set(got.filter((g) => g.media === media).map((g) => g.idx));
await ctxB.route(/\/media\/[A-Za-z0-9_-]+$/, async (route) => {
  const range = route.request().headers()["range"];
  if (range && range !== "bytes=0-0") await sleep(PACE_MS);
  await route.continue().catch(() => {});
});

// ----- The app -----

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return page.url();
}

async function controlled(page, url) {
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: T });
}

// The document input the attach menu uses (composer.tsx), which takes any file to send as a document.
const docInput = (page) => page.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first();

// Sends a document and resolves with the id its parts go up under.
async function attach(page, f) {
  const known = new Set(putStarts.map((p) => p.media));
  await docInput(page).setInputFiles(f.file);
  return until(`${f.name} starts going up`, () => putStarts.find((p) => !known.has(p.media))?.media);
}

// The server's part list for a file, as the page's own account sees it: its status and body.
const partList = (page, media) =>
  page.evaluate(async (id) => {
    const res = await fetch(`/media/${id}/parts`, { cache: "no-store", credentials: "same-origin" });
    return { status: res.status, body: await res.json().catch(() => null) };
  }, media);

// What this browser keeps for a send in IndexedDB, read straight from the databases (only when they exist, so reading never
// makes one), and whether any of it is in localStorage.
const keptFor = (page, media) =>
  page.evaluate(async (id) => {
    const names = new Set((await indexedDB.databases()).map((d) => d.name));
    const open = (name) =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open(name);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    const ask = (db, store, fn) =>
      new Promise((resolve, reject) => {
        const q = fn(db.transaction(store, "readonly").objectStore(store));
        q.onsuccess = () => resolve(q.result);
        q.onerror = () => reject(q.error);
      });
    if (!names.has("parley-e2e")) return { sends: 0 };
    const e2e = await open("parley-e2e");
    const keys = (await ask(e2e, "kv", (s) => s.getAllKeys())).map(String).filter((k) => k.startsWith("send:"));
    const sends = await Promise.all(keys.map((k) => ask(e2e, "kv", (s) => s.get(k))));
    const send = sends.find((s) => s?.files?.some((f) => f.media === id));
    const key = await ask(e2e, "media", (s) => s.get(id));
    e2e.close();
    let file;
    let copies = 0;
    if (names.has("parley-outgoing")) {
      const out = await open("parley-outgoing");
      if (out.objectStoreNames.contains("files")) {
        file = await ask(out, "files", (s) => s.get(id));
        copies = await ask(out, "files", (s) => s.count());
      }
      out.close();
    }
    let keyText = "";
    if (key?.key) for (const b of key.key) keyText += String.fromCharCode(b);
    const local = Object.entries(localStorage).map(([k, v]) => `${k}=${v}`).join("\n");
    return {
      sends: keys.length,
      message: send?.id ?? null,
      have: send?.files?.find((f) => f.media === id)?.have ?? [],
      key: !!key?.key && key.format === 2,
      fileBytes: file?.file?.size ?? null,
      handle: !!file?.handle,
      copies,
      inLocal: local.includes("send:") || (!!keyText && local.includes(btoa(keyText))),
    };
  }, media);

// Whether every sealed part of the file is kept in this browser's media cache (lib/media-cache.ts).
const wholeHere = (page, media, parts) =>
  page.evaluate(
    async ({ id, parts }) => {
      const cache = await caches.open("parley-media-v1");
      const kept = new Set((await cache.keys()).map((r) => new URL(r.url).pathname).filter((p) => p.startsWith(`/__parley-media/${id}/`)).map((p) => p.split("/").pop()));
      for (let i = 0; i < parts; i++) if (!kept.has(String(i))) return false;
      return true;
    },
    { id: media, parts },
  );

const shaOf = (page, media) =>
  page.evaluate(async (id) => {
    const res = await fetch(`/media/${id}`, { cache: "no-store", credentials: "same-origin" });
    const buf = await res.arrayBuffer();
    return { status: res.status, length: buf.byteLength, sha: [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((b) => b.toString(16).padStart(2, "0")).join("") };
  }, media);

const lastBubble = (page) => page.locator("[data-outgoing]").last();

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const chatA = await openChatWith(A, BEN);
  const chatB = await openChatWith(B, ADA);
  // Ben's page is controlled by the service worker, which opens files for it. He waits on the chat list while Ada sends,
  // so nothing of hers comes down before his part of the test.
  await controlled(B, chatB);
  await B.goto(`${BASE}/chats`);
  await controlled(A, chatA);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // ===== 1. Pause, Resume, and the network cut part way =====
  const one = makeFile("first-18mb.bin");
  const id1 = await attach(A, one);
  await until("a part of the first file is in", () => doneParts(id1).size >= 1);
  // Everything after leans on this: if the routing didn't hold the parts back, the steps below can't land part way.
  await check("the test's routing slows each part", async () => {
    const start = putStarts.find((p) => p.media === id1 && p.idx === 0)?.at ?? 0;
    const done = puts.find((p) => p.media === id1 && p.idx === 0 && p.status === 201)?.at ?? 0;
    if (done - start < PACE_MS * 0.8) throw new Error(`part 0 took ${done - start} ms`);
  });
  await check("a tap on the ring pauses it: Resume shows, and the line says how far it got", async () => {
    await A.locator("[data-upload-ring]").last().click();
    await A.locator("[data-resume]").last().waitFor({ timeout: T });
    const line = A.locator('[data-transfer-line="paused"]').last();
    await line.waitFor({ timeout: T });
    const text = await lineText(line, /^Paused · [\d.,]+ (MB|KB|B) of 18(\.0)? MB/);
    if (!/^Paused · [\d.,]+ (MB|KB|B) of 18(\.0)? MB/.test(text)) throw new Error(text);
    return text;
  });
  await shot(A, "1-a-paused");
  await check("no part starts while it is paused", async () => {
    const pausedAt = Date.now();
    await sleep(PACE_MS * 2.5);
    const started = putStarts.filter((p) => p.media === id1 && p.at > pausedAt + 400).length;
    if (started) throw new Error(`${started} parts started`);
  });
  await A.locator("[data-resume]").last().click();
  await check("Resume carries on", until("parts go up again", () => doneParts(id1).size >= 3));
  await check("while it goes, the line says the sizes", async () => {
    const line = A.locator('[data-transfer-line="running"]').last();
    await line.waitFor({ timeout: T });
    const text = await lineText(line, / of 18(\.0)? MB/);
    if (!/ of 18(\.0)? MB/.test(text)) throw new Error(text);
    return text;
  });

  const haveBeforeCut = new Set(doneParts(id1));
  await ctxA.setOffline(true);
  await check("with the network cut, the bubble says Waiting for network", async () => {
    await A.locator('[data-transfer-line="waiting"]').last().waitFor({ timeout: T });
    await A.locator("[data-waiting]").last().waitFor({ timeout: T });
    const text = await lineText(A.locator('[data-transfer-line="waiting"]').last(), /^Waiting for network/);
    if (!text.startsWith("Waiting for network")) throw new Error(text);
    if (await A.locator("[data-failed]").count()) throw new Error("marked as failed");
    return text;
  });
  await shot(A, "1-a-waiting");
  await sleep(1500);
  const backAt = Date.now();
  await ctxA.setOffline(false);
  await check("back online, it carries on by itself and goes", lastBubble(A).waitFor({ state: "detached", timeout: SEND_T }));
  await check("no part the server had before the cut is sent again", async () => {
    const again = [...haveBeforeCut].filter((i) => timesSent(id1, i) !== 1);
    if (again.length) throw new Error(`parts ${again.join(", ")} sent again`);
    const first = putStarts.find((p) => p.media === id1 && p.at >= backAt);
    if (!first || haveBeforeCut.has(first.idx)) throw new Error(`carried on with part ${first?.idx}`);
    return `parts ${[...haveBeforeCut].join(", ")} kept, carried on with part ${first.idx}`;
  });
  await check("the server has every part of the first file", async () => {
    const list = await partList(A, id1);
    if (list.status !== 200 || !list.body?.complete || list.body.have.length !== PARTS) throw new Error(JSON.stringify(list));
  });

  // ===== 2. A reload part way =====
  const two = makeFile("second-18mb.bin");
  const id2 = await attach(A, two);
  await until("two parts of the second file are in", () => doneParts(id2).size >= 2);
  const kept = await until("the send is kept in IndexedDB", async () => {
    const k = await keptFor(A, id2);
    return k.message && k.fileBytes !== null && k.have.length >= 1 ? k : null;
  }).catch((e) => ({ error: e.message }));
  log(!!kept.message, "the send's record is in the encryption store, with the message and the file's id", kept.error ?? kept.message);
  log(kept.key === true, "the file's key is with the other file keys in the encryption store");
  log(kept.have?.length >= 1, "the parts done are noted with it", JSON.stringify(kept.have));
  log(kept.fileBytes === SIZE && !kept.handle, "the file itself is kept in IndexedDB (parley-outgoing), as a file input gives no handle", `${kept.fileBytes} bytes`);
  log(kept.inLocal === false, "nothing of it is in localStorage");
  const haveBeforeReload = new Set(doneParts(id2));
  await A.reload();
  await check("after the reload the document is back in the chat, on its way", A.getByText(two.name).first().waitFor({ timeout: T }));
  await check("and it carries on and goes", async () => {
    await A.locator("[data-outgoing]").first().waitFor({ timeout: T }).catch(() => {});
    await A.locator("[data-outgoing]").first().waitFor({ state: "detached", timeout: SEND_T });
  });
  await check("no part the server had before the reload is sent again", async () => {
    const again = [...haveBeforeReload].filter((i) => timesSent(id2, i) !== 1);
    if (again.length) throw new Error(`parts ${again.join(", ")} sent again`);
    return `parts ${[...haveBeforeReload].join(", ")} kept`;
  });
  await check("the server has every part of the second file", async () => {
    const list = await partList(A, id2);
    if (list.status !== 200 || !list.body?.complete || list.body.have.length !== PARTS) throw new Error(JSON.stringify(list));
  });
  await check("once it has gone, the copies kept for it are cleared", until("cleared", async () => {
    const k = await keptFor(A, id2);
    return k.sends === 0 && k.copies === 0;
  }));
  await shot(A, "2-a-sent");

  // ===== 3. Cancel part way =====
  const three = makeFile("third-18mb.bin");
  const id3 = await attach(A, three);
  await until("a part of the third file is in", () => doneParts(id3).size >= 1);
  await check("the owner can list the parts of a file still going up", async () => {
    const list = await partList(A, id3);
    if (list.status !== 200 || list.body?.complete || !(list.body?.have?.length >= 1) || !(list.body?.keptUntil > Date.now())) throw new Error(JSON.stringify(list));
  });
  await A.locator("[data-transfer-cancel]").last().click();
  await check("Cancel takes the document away", until("gone", async () => (await A.getByText(three.name).count()) === 0));
  await check("and the server clears its parts at once", until("cleared", async () => (await partList(A, id3)).status === 404));

  // ===== Ben: a download cut part way =====
  await check("Ben can't list the parts of Ada's file", async () => {
    const list = await partList(B, id1);
    if (list.status !== 404) throw new Error(`status ${list.status}`);
  });
  await controlled(B, chatB);
  await B.getByText(two.name).first().waitFor({ timeout: T });
  // Documents from a contact come down by themselves on Wi-Fi; otherwise Download is tapped on each.
  await sleep(1500);
  for (const f of [one, two]) {
    const id = f === one ? id1 : id2;
    if (gets.some((g) => g.media === id)) continue;
    // Not there when it is already on its way (queued behind the other): then nothing needs tapping.
    const bubble = B.locator("[data-bubble]", { hasText: f.name }).last();
    await bubble.locator('a[aria-label="Download"]').click({ timeout: 2000 }).catch(() => {});
  }
  const cutId = await until("two parts of a file have come down", () => [id1, id2].find((id) => fetchedParts(id).size >= 2 && fetchedParts(id).size < PARTS));
  const keptBeforeCut = new Set(fetchedParts(cutId));
  await ctxB.setOffline(true);
  await check("with Ben's network cut, the bubble says Waiting for network", async () => {
    const line = B.locator('[data-transfer-line="waiting"]').first();
    await line.waitFor({ timeout: T });
    return lineText(line, /^Waiting for network/);
  });
  await shot(B, "3-b-waiting");
  await sleep(1500);
  const bAt = Date.now();
  await ctxB.setOffline(false);
  await check("back online, the download carries on by itself and all of it comes down", until("whole", () => wholeHere(B, cutId, PARTS), SEND_T));
  await check("no part kept before the cut is fetched again", async () => {
    const again = gets.filter((g) => g.media === cutId && g.at >= bAt && keptBeforeCut.has(g.idx)).map((g) => g.idx);
    if (again.length) throw new Error(`parts ${[...new Set(again)].join(", ")} fetched again`);
    return `parts ${[...keptBeforeCut].join(", ")} kept`;
  });
  for (const [f, id] of [[one, id1], [two, id2]]) {
    await until(`${f.name} is all on Ben's device`, () => wholeHere(B, id, PARTS), SEND_T).catch(() => {});
    const read = await shaOf(B, id);
    log(read.status === 200 && read.length === SIZE && read.sha === f.sha, `Ben's copy of ${f.name} is Ada's file (SHA-256 matches)`, `${read.status}, ${read.length} bytes`);
  }
  await shot(B, "3-b-done");

  log(pageErrors.length === 0, "no uncaught errors on either page", pageErrors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await shot(A, "fail-a");
  await shot(B, "fail-b");
} finally {
  await browser.close();
}
console.log(failures === 0 ? "BIG FILES PASS" : `BIG FILES ${failures} FAILED`);
process.exitCode = failures === 0 ? 0 : 1;
