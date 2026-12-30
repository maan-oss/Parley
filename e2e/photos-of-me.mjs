// "Photos of me" in a plan's album, with real faces: a guest with no account takes a selfie (the browser's stand-in camera shows a
// known person), and the album finds the photos that person is in, asks about the unsure, keeps them first, and never sends the
// selfie. Also starred albums, the camera that takes many, and when a photo was taken. The photos are public test photos kept
// outside the repo: FACES is a folder with p*.jpg, yes.txt (which of them the person is in) and me.mjpeg (the person). Needs PARLEY_URL
// and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { withDb } from "./support/db.mjs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.SHOTS ?? "/tmp/me-web";
const FACES = process.env.FACES ?? "/home/claude/work/face/alb";
if (!fs.existsSync(path.join(FACES, "yes.txt"))) {
  console.log("SKIPPED: no test photos");
  process.exit(0);
}
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 30_000;
let bad = 0;
const is = (ok, what, more = "") => { console.log(`${ok ? "ok" : "FAIL"} ${what}${more ? ` (${more})` : ""}`); if (!ok) bad++; };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU", permissions: ["camera"] };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-video-capture=${path.join(FACES, "me.mjpeg")}`] });
const A = await (await browser.newContext(phone)).newPage();
A.on("pageerror", (e) => is(false, `page error: ${e.message}`));
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });
await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await A.goto(`${BASE}/welcome`);
await A.getByRole("button", { name: "Create account", exact: true }).click();
await A.locator("#auth-birthDate").fill("2000-01-01");
await A.locator("form button[type=submit]").click();
await A.getByLabel("First name", { exact: true }).fill("Maan");
await A.locator("form button[type=submit]").click();
await A.getByLabel("Username", { exact: true }).fill(`me${R}`);
await A.locator("form button[type=submit]").click();
await A.getByLabel("Password", { exact: true }).fill("plan-Pass-1");
await A.locator("form button[type=submit]").click();
await A.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await A.waitForURL("**/setup", { timeout: T });
await A.getByRole("button", { name: "Skip setup", exact: true }).click();
await A.waitForURL("**/chats", { timeout: T });
await A.goto(`${BASE}/new/chat`);
await A.getByRole("button", { name: /^New plan/ }).click();
await A.locator("[data-plan-say] textarea").fill("Maya and Arjun's wedding, 14 February 6pm");
await A.locator("[data-plan-say-go]").click();
await A.waitForTimeout(800);
await A.locator("[data-plan-submit]").click();
await A.locator("[data-plan-link]").waitFor({ timeout: T });
const link = await A.locator("[data-plan-link]").textContent();
const [, id] = /\/plan\/([\w-]{22})#k=/.exec(link);

// ----- Add photos: the drawer, and the camera that stays open -----
await A.goto(link);
await A.locator('[data-invite-seal="closed"]').tap({ timeout: 8000 }).catch(() => {});
await A.locator("[data-plan-add-photos]").waitFor({ timeout: T });
await A.waitForTimeout(2500);
await A.locator("[data-plan-add-photos]").scrollIntoViewIfNeeded();
await A.locator("[data-plan-add-photos]").tap();
await A.locator("[data-plan-pick-camera]").waitFor({ timeout: 5000 });
await A.waitForTimeout(600);
await shot(A, "01-add");
await A.locator("[data-plan-pick-camera]").tap();
await A.locator("[data-plan-camera]").waitFor({ timeout: 8000 });
await A.waitForFunction(() => document.querySelector("[data-plan-camera-view]")?.videoWidth > 0, null, { timeout: T });
await A.waitForTimeout(500);
const began = Date.now();
for (let i = 0; i < 4; i++) {
  await A.locator("[data-plan-camera-shoot]").tap();
  await A.waitForTimeout(i === 3 ? 90 : 1300);
}
await shot(A, "02-camera");
await A.waitForFunction(() => document.querySelectorAll("[data-plan-camera-takes] img").length === 4, null, { timeout: 5000 });
is(true, "four photos are taken one after another without leaving the camera");
await A.waitForTimeout(500);
await shot(A, "03-camera-takes");
await A.locator("[data-plan-camera-takes] button").first().tap();
await A.waitForFunction(() => document.querySelectorAll("[data-plan-camera-takes] img").length === 3, null, { timeout: 5000 });
is(true, "one is taken back out");
await A.locator("[data-plan-camera-done]").tap();
await A.locator("[data-plan-picks] [data-plan-pick]").nth(2).waitFor({ timeout: 5000 });
await A.waitForTimeout(500);
await shot(A, "04-taken");
await A.locator("[data-plan-picks-send]").last().tap();
await A.locator("[data-plan-photos] button[aria-label=Photos] img").nth(2).waitFor({ timeout: T });
const times = await A.evaluate(async (id) => (await (await fetch(`/api/plans/${id}`)).json()).photos, id);
is(times.length === 3 && times.every((p) => /^[\w-]+\.[\w-]+$/.test(p.meta ?? "")), "when each was taken goes with it, sealed");
is(!JSON.stringify(times).includes(String(began).slice(0, 7)) || times.every((p) => !("taken" in p)), "and the server isn't told");

// ----- The album of the day: 24 photos of others, the person in some -----
const files = fs.readdirSync(FACES).filter((f) => /^p\d+\.jpg$/.test(f)).sort();
const yes = new Set(fs.readFileSync(path.join(FACES, "yes.txt"), "utf8").trim().split(/\s+/).map(Number));
const sent = [];
A.on("response", async (r) => { if (r.request().method() === "POST" && /\/photos$/.test(r.url()) && r.ok()) sent.push({ id: (await r.json()).id, bytes: Number(r.request().headers()["x-middle-bytes"] ?? 0) }); });
const order = [];
// One at a time, so each one's id is known to be its.
for (const f of files) {
  const n = sent.length;
  await A.locator("[data-plan-photo-input]").setInputFiles(path.join(FACES, f));
  await A.locator("[data-plan-picks-send]").last().tap({ timeout: 6000 }).catch(async (e) => { await shot(A, "stuck"); console.log("   after", order.length, await A.locator("[data-plan-picks]").count(), await A.locator("[data-plan-picks]").first().evaluate((x) => { const o = []; for (let q = x; q && q !== document.body; q = q.parentElement) o.push(q.className.slice(0, 60) + " " + q.style.cssText.slice(0, 120) + " " + Math.round(q.getBoundingClientRect().top)); return o.join("\n"); })); throw e; });
  while (sent.length === n) await A.waitForTimeout(60);
  order.push(sent[n].id);
}
is(sent.every((s) => s.bytes > 5000), "each goes with a copy to look for faces in", `${Math.round(sent.reduce((a, s) => a + s.bytes, 0) / sent.length / 1024)} KB each`);
const inThem = new Set([...yes].map((i) => order[i]));
// The three just taken with the camera show the person too.
for (const p of times) inThem.add(p.id);
await withDb(async (db) => {
  await db.run("UPDATE plan_photos SET responder = 'g_asha' WHERE plan_id = ? AND id IN (" + order.slice(0, 9).map(() => "?").join() + ")", id, ...order.slice(0, 9));
  await db.run("UPDATE plan_photos SET responder = 'g_rohan' WHERE plan_id = ? AND id IN (" + order.slice(9, 15).map(() => "?").join() + ")", id, ...order.slice(9, 15));
  await db.run("UPDATE plans SET version = version + 1 WHERE id = ?", id);
});

// ----- A guest with no account finds themselves -----
const G = await (await browser.newContext(phone)).newPage();
G.on("pageerror", (e) => is(false, `page error: ${e.message}`));
G.on("console", (m) => m.type() === "error" && /worker|wasm|Content Security/i.test(m.text()) && is(false, `console: ${m.text()}`));
const posts = [];
G.on("request", (r) => r.method() !== "GET" && posts.push(`${r.method()} ${r.url().replace(BASE, "")} ${(r.postDataBuffer()?.length ?? 0)}`));
await G.goto(link);
await G.locator('[data-invite-seal="closed"]').tap({ timeout: 8000 }).catch(() => {});
await G.waitForTimeout(2500);
await G.locator("[data-plan-album-open]").scrollIntoViewIfNeeded();
await G.locator("[data-plan-album-open]").tap();
// The album held together first, as ever; the albums by person come after it.
const gather = G.locator("[data-album-gather]");
await gather.waitFor({ timeout: 8000 });
await G.waitForTimeout(2600);
const b = await gather.boundingBox();
await G.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
await G.mouse.down();
await G.locator("[data-album-people]").waitFor({ timeout: 25_000 }).catch(() => {});
await G.mouse.up();
if (!(await G.locator("[data-album-people]").count())) {
  await G.waitForTimeout(1500);
  await shot(G, "05-gathered");
  await G.locator("[data-plan-album] button").last().tap();
}
await G.locator("[data-album-find]").waitFor({ timeout: 10_000 });
await G.waitForTimeout(1100);
await shot(G, "06-people");
is(true, "after the photos are held together, the albums have the key at the top");
const first = () => G.locator("[data-album-person]").first().getAttribute("data-album-person");
const top = await first();
const last = await G.locator("[data-album-person]").last().getAttribute("data-album-person");
// A starred album goes to the top.
await G.locator(`[data-album-person="${last}"] [data-album-star]`).scrollIntoViewIfNeeded();
await G.locator(`[data-album-person="${last}"] [data-album-star]`).tap();
await G.waitForTimeout(800);
is((await first()) === last && last !== top, "a starred album goes to the top");
await G.locator("[data-album-people]").evaluate((e) => e.scrollTo(0, 0));
await G.waitForTimeout(300);
await shot(G, "07-starred");
await G.locator("[data-album-find]").tap();
await G.locator("[data-album-me-shoot]:not([disabled])").waitFor({ timeout: 10_000 });
await G.waitForTimeout(900);
await shot(G, "08-selfie");
const before = posts.length;
await G.locator("[data-album-me-shoot]").tap();
await G.locator("[data-album-me=look]").waitFor({ timeout: 60_000 });
const t0 = Date.now();
for (let i = 1; i <= 4; i++) {
  await G.waitForTimeout(i === 1 ? 500 : 750);
  await shot(G, `09-look-${i}`);
}
await G.locator('[data-album-person="me"]').waitFor({ timeout: 90_000 });
console.log(`   looked through ${files.length + 3} photos in ${Date.now() - t0} ms`);
await G.waitForTimeout(260);
await shot(G, "10-landing");
await G.waitForTimeout(1400);
await shot(G, "11-mine");
is((await first()) === "me", "their own album is first, above the starred one");
is((await G.locator("[data-album-person]").nth(1).getAttribute("data-album-person")) === last, "and the starred one is next");
const kept = await G.evaluate((id) => JSON.parse(localStorage.getItem(`parley-face-album:${id}`)), id);
const right = kept.mine.filter((x) => inThem.has(x)).length;
is(right >= inThem.size - 2, "it finds the photos they are in", `${right} of ${inThem.size}, and asks about ${kept.maybe.filter((m) => inThem.has(m.id)).length} more`);
is(kept.mine.length === right, "and none they aren't in", `${kept.mine.length - right} wrong`);
is(kept.seen.length === files.length + 3, "every photo was looked through", String(kept.seen.length));
is(posts.length === before, "nothing is sent anywhere", posts.slice(before).join("; "));
if (kept.maybe.length) {
  await G.locator("[data-album-ask-open]").tap();
  await G.locator("[data-album-ask]").waitFor();
  await G.waitForTimeout(900);
  await shot(G, "12-ask");
  const n = kept.maybe.length;
  for (let i = 0; i < n; i++) {
    await G.locator(inThem.has(kept.maybe[i].id) ? "[data-album-ask-yes]" : "[data-album-ask-no]").tap();
    await G.waitForTimeout(500);
  }
  await G.locator("[data-album-ask]").waitFor({ state: "detached", timeout: 5000 });
  is((await G.evaluate((id) => JSON.parse(localStorage.getItem(`parley-face-album:${id}`)).maybe.length, id)) === 0, "each question is answered once");
}
await G.locator('[data-album-person="me"] button').first().tap();
await G.locator("[data-album-ruler]").waitFor();
await G.waitForTimeout(1200);
await shot(G, "13-person");
const files2 = [];
G.on("download", (d) => files2.push(d.suggestedFilename()));
await G.evaluate(() => { Object.defineProperty(navigator, "canShare", { value: () => true }); navigator.share = async (x) => { window.shared = x.files.length; }; });
await G.locator("[data-album-save-all]").tap();
await G.waitForFunction(() => window.shared > 0, null, { timeout: T });
is((await G.evaluate(() => window.shared)) === (await G.evaluate((id) => JSON.parse(localStorage.getItem(`parley-face-album:${id}`)).mine.length, id)), "Save all hands over every one of them");
await G.locator("[data-album-me-more]").tap();
await G.waitForTimeout(500);
await shot(G, "14-menu");
await G.getByRole("menuitem", { name: "Not me" }).tap();
await G.waitForTimeout(600);
const less = await G.evaluate((id) => JSON.parse(localStorage.getItem(`parley-face-album:${id}`)), id);
is(less.no.length > 0 && !less.mine.includes(less.no.at(-1)), "Not me takes one out");

// ----- Opened again, with one more photo there -----
await A.locator("[data-plan-photo-input]").setInputFiles(path.join(FACES, files[[...yes][0]]));
const n = sent.length;
await A.locator("[data-plan-picks-send]").last().tap();
while (sent.length === n) await A.waitForTimeout(60);
await G.reload();
await G.locator('[data-invite-seal="closed"]').tap({ timeout: 4000 }).catch(() => {});
await G.waitForTimeout(2500);
await G.locator("[data-plan-album-open]").scrollIntoViewIfNeeded();
await G.locator("[data-plan-album-open]").tap();
await G.locator('[data-album-person="me"]').waitFor({ timeout: 10_000 });
is((await first()) === "me", "opened again, their album is still first");
await G.waitForFunction(([id, want]) => JSON.parse(localStorage.getItem(`parley-face-album:${id}`)).mine.includes(want), [id, sent[n].id], { timeout: T }).then(() => is(true, "and a photo added since is found by itself"), () => is(false, "and a photo added since is found by itself"));
await G.locator('[data-album-person="me"] button').first().tap();
await G.locator("[data-album-me-more]").tap();
await G.getByRole("menuitem", { name: "Forget my face" }).tap();
await G.locator("[data-album-find]").waitFor({ timeout: 5000 });
is(!(await G.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith("parley-face-")))), "Forget my face leaves nothing");
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASSED");
process.exit(bad ? 1 : 0);
