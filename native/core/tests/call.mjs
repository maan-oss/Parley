// One-to-one calls between the website and the native engine's call layer. The native side's media stack is stood in for by
// a plain WebRTC page with no Parley code (as org.webrtc stands in on the phone); everything Parley about the call (ring,
// sealed offer, answer, candidates) goes through the engine.
import { chromium } from "/home/claude/parley/node_modules/playwright-core/index.mjs";
import { spawn, execFileSync } from "node:child_process";
import readline from "node:readline";
import { signUp, BASE, DB, phone } from "./setup2.mjs";
const agentBin = "/home/claude/parley/native/core/target/debug/examples/agent";
function agent() {
  const p = spawn(agentBin, [], { env: { ...process.env, PARLEY_SERVER: BASE }, stdio: ["pipe", "pipe", "inherit"] });
  const rl = readline.createInterface({ input: p.stdout });
  const waiting = [];
  rl.on("line", (l) => waiting.shift()?.(JSON.parse(l)));
  return { ask: (cmd) => new Promise((res) => { waiting.push(res); p.stdin.write(JSON.stringify(cmd) + "\n"); }), stop: () => p.kill() };
}
const tag = Math.random().toString(36).slice(2, 8);
const W = { name: `Caller ${tag}`, handle: `cw${tag}`, pw: "correct horse battery" };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await browser.newContext({ ...phone, permissions: ["microphone", "camera"] });
const page = await ctx.newPage();
await signUp(page, W);
const wid = execFileSync("psql", [DB, "-tAc", `select id from users where handle='${W.handle}'`]).toString().trim();
const n = agent();
await n.ask({ cmd: "signup", name: `Native ${tag}`, handle: `cn${tag}`, password: "correct horse battery" });
await n.ask({ cmd: "start" });
const d = await n.ask({ cmd: "direct", user: wid });
await n.ask({ cmd: "send", chat: d.chat, text: "hello from native" });
await page.goto(`${BASE}/chats/${d.chat}`);
await page.locator("text=hello from native >> visible=true").first().waitFor({ timeout: 20000 });
await page.locator("textarea, [contenteditable=true]").first().fill("hi native");
await page.keyboard.press("Enter");
await n.ask({ cmd: "wait", chat: d.chat, text: "hi native" });

// The stand-in for the phone's WebRTC: a blank page in its own context.
const mctx = await browser.newContext({ permissions: ["microphone", "camera"] });
const media = await mctx.newPage();
await media.goto(`${BASE}/robots.txt`);
await media.evaluate(() => {
  window.pcs = {};
  window.makePc = async (id) => {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    window.pcs[id] = pc;
    return pc;
  };
  window.gathered = (pc) => new Promise((r) => { if (pc.iceGatheringState === "complete") r(); pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && r()); setTimeout(r, 3000); });
});

// 1. The website calls native.
await page.getByRole("button", { name: "Voice call", exact: true }).first().click();
const t0 = Date.now();
let events = (await n.ask({ cmd: "calls", min: 2 }));
const ring = events.find((e) => e.kind === "ring");
console.log("native rang:", !!ring, "in", Date.now() - t0, "ms; events:", events.map((e) => e.kind + (e.payload ? ":" + e.payload.kind : "")).join(", "));
let offer = events.find((e) => e.kind === "signal" && e.payload.kind === "offer");
for (let i = 0; !offer && i < 10; i++) {
  const more = await n.ask({ cmd: "calls", min: 1 });
  events = events.concat(more);
  offer = more.find((e) => e.kind === "signal" && e.payload.kind === "offer");
}
console.log("offer opened on native:", offer ? offer.payload.sdp.slice(0, 9) : "none");
const callId = ring.callId;
const answerSdp = await media.evaluate(async ({ id, sdp, ice }) => {
  const pc = await window.makePc(id);
  await pc.setRemoteDescription({ type: "offer", sdp });
  for (const c of ice) await pc.addIceCandidate(c).catch(() => {});
  await pc.setLocalDescription(await pc.createAnswer());
  await window.gathered(pc);
  return pc.localDescription.sdp;
}, { id: callId, sdp: offer.payload.sdp, ice: events.filter((e) => e.kind === "signal" && e.payload.kind === "ice").map((e) => e.payload.candidate) });
console.log("answer:", JSON.stringify(await n.ask({ cmd: "answer", call: callId, accept: true, answer: { kind: "answer", sdp: answerSdp } })));
// Later candidates from the website go across too.
for (let i = 0; i < 6; i++) {
  const more = await n.ask({ cmd: "calls" });
  for (const e of more) if (e.kind === "signal" && e.payload.kind === "ice") await media.evaluate(({ id, c }) => window.pcs[id].addIceCandidate(c).catch(() => {}), { id: callId, c: e.payload.candidate });
  const state = await media.evaluate((id) => window.pcs[id].connectionState, callId);
  if (state === "connected") { console.log("website -> native call connected in", Date.now() - t0, "ms"); break; }
  await new Promise((r) => setTimeout(r, 700));
}
await page.screenshot({ path: `${process.env.S}/call-web1.png` });
console.log("native state:", await media.evaluate((id) => window.pcs[id].connectionState, callId));
await n.ask({ cmd: "hangup", call: callId });
await page.waitForTimeout(1500);
await n.ask({ cmd: "calls" });

// 2. Native calls the website.
const placed = await n.ask({ cmd: "place", user: wid, media: "voice" });
console.log("placed:", JSON.stringify(placed));
const t1 = Date.now();
const offer2 = await media.evaluate(async (id) => {
  const pc = await window.makePc(id);
  await pc.setLocalDescription(await pc.createOffer());
  await window.gathered(pc);
  return pc.localDescription.sdp;
}, placed.callId);
console.log("offer sent:", JSON.stringify(await n.ask({ cmd: "signal", call: placed.callId, payload: { kind: "offer", sdp: offer2 } })));
await page.getByRole("button", { name: "Accept", exact: true }).first().click({ timeout: 15000 });
let answered = null;
for (let i = 0; i < 20 && !answered; i++) {
  const ev = await n.ask({ cmd: "calls", min: 1 });
  for (const e of ev) {
    if (e.kind === "signal" && e.payload.kind === "answer") answered = e.payload;
    else if (e.kind === "signal" && e.payload.kind === "ice") await media.evaluate(({ id, c }) => window.pcs[id].addIceCandidate(c).catch(() => {}), { id: placed.callId, c: e.payload.candidate });
    else console.log("  event:", e.kind);
  }
}
if (answered) await media.evaluate(({ id, sdp }) => window.pcs[id].setRemoteDescription({ type: "answer", sdp }), { id: placed.callId, sdp: answered.sdp });
for (let i = 0; i < 10; i++) {
  const ev = await n.ask({ cmd: "calls" });
  for (const e of ev) if (e.kind === "signal" && e.payload.kind === "ice") await media.evaluate(({ id, c }) => window.pcs[id].addIceCandidate(c).catch(() => {}), { id: placed.callId, c: e.payload.candidate });
  if ((await media.evaluate((id) => window.pcs[id].connectionState, placed.callId)) === "connected") { console.log("native -> website call connected in", Date.now() - t1, "ms"); break; }
  await new Promise((r) => setTimeout(r, 700));
}
await page.screenshot({ path: `${process.env.S}/call-web2.png` });
console.log("final state:", await media.evaluate((id) => window.pcs[id].connectionState, placed.callId));
await n.ask({ cmd: "hangup", call: placed.callId });
n.stop();
await browser.close();
