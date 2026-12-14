// A group call between the website and a native member, as the phone joins one: as a participant that doesn't encrypt
// frames, which moves the call to direct connections (mesh) for everyone. The phone's WebRTC is stood in for by a plain page;
// everything Parley about the call (ring, join, the sealed offer and answer) goes through the native engine.
import { chromium } from "/home/claude/parley/node_modules/playwright-core/index.mjs";
import { spawn, execFileSync } from "node:child_process";
import readline from "node:readline";
import { signUp, BASE, DB, phone } from "../../../e2e/native-setup.mjs";
const agentBin = "/home/claude/parley/native/core/target/debug/examples/agent";
function agent() {
  const p = spawn(agentBin, [], { env: { ...process.env, PARLEY_SERVER: BASE }, stdio: ["pipe", "pipe", "inherit"] });
  const rl = readline.createInterface({ input: p.stdout });
  const waiting = [];
  rl.on("line", (l) => waiting.shift()?.(JSON.parse(l)));
  return { ask: (cmd) => new Promise((res) => { waiting.push(res); p.stdin.write(JSON.stringify(cmd) + "\n"); }), stop: () => p.kill() };
}
const tag = Math.random().toString(36).slice(2, 8);
const W = { name: `Gcall ${tag}`, handle: `gc${tag}`, pw: "correct horse battery" };
const N = { name: `Natcall ${tag}`, handle: `nc${tag}` };
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await browser.newContext({ ...phone, permissions: ["microphone", "camera"] });
const page = await ctx.newPage();
await signUp(page, W);
const wid = execFileSync("psql", [DB, "-tAc", `select id from users where handle='${W.handle}'`]).toString().trim();
const n = agent();
await n.ask({ cmd: "signup", name: N.name, handle: N.handle, password: "correct horse battery" });
await n.ask({ cmd: "start" });
const d = await n.ask({ cmd: "direct", user: wid });
await n.ask({ cmd: "send", chat: d.chat, text: "hi from native" });
await page.goto(`${BASE}/chats/${d.chat}`);
await page.locator("text=hi from native >> visible=true").first().waitFor({ timeout: 20000 });
await page.goto(`${BASE}/new/group`);
await page.getByPlaceholder("Search people").fill(N.handle);
await page.waitForTimeout(1200); await page.locator(`text=@${N.handle} >> visible=true`).first().click();
await page.getByRole("button", { name: "Next", exact: true }).click();
await page.getByPlaceholder("Group name").fill(`Call ${tag}`);
await page.getByRole("button", { name: "Create group" }).click();
await page.waitForURL(/\/chats\/[^/?]+/, { timeout: 20000 });
const gid = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());
await page.getByLabel("Message", { exact: true }).fill("group hello from web");
await page.getByRole("button", { name: "Send", exact: true }).click();
console.log("native has the group:", (await n.ask({ cmd: "wait", chat: gid, text: "group hello from web", timeout: 20000 })).ok);
await n.ask({ cmd: "send", chat: gid, text: "in" });
await page.locator("text=in >> visible=true").first().waitFor({ timeout: 20000 });
await n.ask({ cmd: "calls" });

// The stand-in for the phone's WebRTC.
const mctx = await browser.newContext({ permissions: ["microphone", "camera"] });
const media = await mctx.newPage();
await media.goto(`${BASE}/robots.txt`);
await media.evaluate(() => {
  window.pcs = {};
  window.makePc = async (id) => {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    pc.addTransceiver("audio", { direction: "sendrecv" }).sender.replaceTrack(stream.getAudioTracks()[0]);
    pc.addTransceiver("video", { direction: "sendrecv" });
    window.pcs[id] = pc;
    return pc;
  };
  window.gathered = (pc) => new Promise((r) => { if (pc.iceGatheringState === "complete") r(); pc.addEventListener("icegatheringstatechange", () => pc.iceGatheringState === "complete" && r()); setTimeout(r, 4000); });
});

// The website starts a group voice call; the native member is rung and joins.
await page.goto(`${BASE}/group-call/${encodeURIComponent(gid)}?media=voice&dir=start`);
const t0 = Date.now();
let invite = null;
for (let i = 0; i < 3 && !invite; i++) invite = (await n.ask({ cmd: "calls", min: 1 })).find((e) => e.kind === "invite");
console.log("native rung:", !!invite, "in", Date.now() - t0, "ms");
const joined = await n.ask({ cmd: "groupjoin", call: invite.callId });
console.log("joined:", joined.ok, "mode", joined.mode, "with", (joined.participants || []).map((p) => p.userId === wid ? "website" : p.userId).join(","));
// This side joined later: it offers to the website.
const offer = await media.evaluate(async (id) => {
  const pc = await window.makePc(id);
  await pc.setLocalDescription(await pc.createOffer());
  await window.gathered(pc);
  return pc.localDescription.sdp;
}, invite.callId);
console.log("offer:", JSON.stringify(await n.ask({ cmd: "groupsignal", call: invite.callId, to: wid, payload: { kind: "offer", sdp: offer } })));
let answer = null;
for (let i = 0; i < 20 && !answer; i++) {
  const ev = await n.ask({ cmd: "calls", min: 1 });
  for (const e of ev) {
    if (e.kind === "signal" && e.payload?.kind === "answer") answer = e.payload;
    else console.log("  event:", e.kind);
  }
}
console.log("website answered:", !!answer);
if (answer) await media.evaluate(({ id, sdp }) => window.pcs[id].setRemoteDescription({ type: "answer", sdp }), { id: invite.callId, sdp: answer.sdp });
let state = "";
for (let i = 0; i < 20; i++) {
  state = await media.evaluate((id) => window.pcs[id].connectionState, invite.callId);
  if (state === "connected") break;
  await new Promise((r) => setTimeout(r, 500));
}
console.log("connection:", state, "in", Date.now() - t0, "ms");
// Audio arrives from the website.
await new Promise((r) => setTimeout(r, 2500));
const inbound = await media.evaluate(async (id) => {
  const stats = await window.pcs[id].getStats();
  let bytes = 0;
  stats.forEach((s) => { if (s.type === "inbound-rtp" && s.kind === "audio") bytes += s.bytesReceived || 0; });
  return bytes;
}, invite.callId);
console.log("audio bytes from the website:", inbound);
await page.screenshot({ path: `${process.env.S || "/tmp"}/groupcall-web.png` });
await n.ask({ cmd: "groupleave", call: invite.callId });
n.stop();
await browser.close();
