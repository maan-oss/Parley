// The post-quantum layer (lib/e2e/pq.ts), checked in Node with no server: what one device seals for another opens there and
// nowhere else, epochs start and are acknowledged as described, keys rotate without losing messages on their way, lengths are
// padded, and anything changed on the way is refused.
// Run with: node --experimental-strip-types e2e/pq-layer.mjs
import fs from "node:fs";
import init, * as lib from "../lib/e2e/wasm/parley_crypto.js";
import { KEM_KEEP_MS, KEM_ROTATE_MS, isPqBody, kemSignedText, needsEpoch, newKemKey, pqUnwrap, pqWrap, rotatedKem } from "../lib/e2e/pq.ts";

await init({ module_or_path: fs.readFileSync(new URL("../public/e2e/parley-crypto.wasm", import.meta.url)) });

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const b64 = (text) => Buffer.from(text).toString("base64").replace(/=+$/, "");
const DAY = 24 * 3_600_000;
let now = 1_800_000_000_000;

// Two devices, each with an Olm account (to sign its key) and its own ML-KEM key.
function device(id) {
  const account = new lib.OlmAccount();
  const ed25519 = JSON.parse(account.identity_keys()).ed25519;
  const own = { cur: newKemKey(lib, id, (t) => account.sign(t), now), old: [] };
  return { id, account, ed25519, own, peers: {} };
}
const pub = (d) => ({ id: d.own.cur.id, key: d.own.cur.pub });
// One message from `from` to `to`: sealed with the state `from` keeps for `to`, opened with the state `to` keeps for `from`.
async function send(from, to, text, { kem = pub(to), t = 1, fresh = false } = {}) {
  const wrapped = await pqWrap(lib, from.peers[to.id], kem, { sd: from.id, rd: to.id, t }, b64(text), now, fresh);
  from.peers[to.id] = wrapped.peer;
  return wrapped.b;
}
async function open(to, from, b, { t = 1, keep = true } = {}) {
  const opened = await pqUnwrap(lib, to.peers[from.id], to.own, { sd: from.id, rd: to.id, t }, b, now);
  if (!opened) return null;
  if (keep) to.peers[from.id] = opened.peer;
  return Buffer.from(opened.body, "base64").toString();
}
const fields = (b) => {
  const [prefix, seq, ep, n, ack, kid, ct, data] = b.split(".");
  return { prefix, seq: Number(seq), ep, n: Number(n), ack, kid, ct, data };
};

const A = device("device-aaaaaaaa");
const B = device("device-bbbbbbbb");
const C = device("device-cccccccc");

// ----- The device's key and its signature -----
{
  lib.ed25519_verify(B.ed25519, kemSignedText(B.id, B.own.cur.id, B.own.cur.pub), B.own.cur.sig);
  log(true, "a device's key carries its device's signature");
  let refused = false;
  try {
    lib.ed25519_verify(B.ed25519, kemSignedText(A.id, B.own.cur.id, B.own.cur.pub), B.own.cur.sig);
  } catch {
    refused = true;
  }
  log(refused, "the signature doesn't hold for another device's id");
}

// ----- The first message starts an epoch; the ciphertext rides along until it is acknowledged -----
const m1 = await send(A, B, "first");
{
  const f = fields(m1);
  log(isPqBody(m1) && f.prefix === "pq1" && f.seq === 1 && f.n === 0, "the first message starts epoch 1 at number 0");
  log(f.kid === B.own.cur.id && Buffer.from(f.ct, "base64").length === 1568, "it carries the ML-KEM-1024 ciphertext for the receiver's key");
  log(f.ack === "", "and acknowledges nothing yet");
  log(!m1.includes(b64("first")), "the Olm ciphertext is not readable in it");
}
const m2 = await send(A, B, "second");
log(fields(m2).ct !== "" && fields(m2).ep === fields(m1).ep && fields(m2).n === 1, "until the receiver answers, the next message repeats the same epoch's ciphertext");
// Read out of order: the second arrives first.
log((await open(B, A, m2)) === "second", "the receiver opens a later message first");
log((await open(B, A, m1)) === "first", "and the earlier one after it");
log((await open(C, A, m1)) === null, "another device can't open it");
log((await open(B, C, m1)) === null, "and it doesn't open as a message from another device");
log((await open(B, A, m1, { t: 0 })) === null, "nor as another kind of Olm message");

// The receiver answers: its message names A's epoch, and A stops sending the ciphertext.
const r1 = await send(B, A, "reply");
log(fields(r1).ack === fields(m1).ep, "the receiver's next message names the epoch it now holds");
log((await open(A, B, r1)) === "reply", "the sender reads the reply");
const m3 = await send(A, B, "third");
log(fields(m3).ct === "" && fields(m3).kid === "" && fields(m3).ep === fields(m1).ep, "after that the ciphertext no longer rides along");
log(m3.length < m1.length - 2000, "which makes a message about 2 KB smaller", `${m1.length} → ${m3.length}`);
log((await open(B, A, m3)) === "third", "and the receiver reads it with the epoch it kept");

// ----- Padding -----
{
  const short = fields(await send(A, B, "x")).data;
  const longer = fields(await send(A, B, "x".repeat(200))).data;
  const past = fields(await send(A, B, "x".repeat(300))).data;
  const size = (d) => Buffer.from(d, "base64").length - 12 - 16;
  log(size(short) === 256 && size(longer) === 256 && size(past) === 512, "what is sealed is padded to a multiple of 256 bytes", `${size(short)}, ${size(longer)}, ${size(past)}`);
}

// ----- Anything changed on the way is refused -----
{
  const m = await send(A, B, "intact");
  const f = fields(m);
  const flip = (s) => s.slice(0, 5) + (s[5] === "A" ? "B" : "A") + s.slice(6);
  const rebuilt = (over) => { const g = { ...f, ...over }; return [g.prefix, g.seq, g.ep, g.n, g.ack, g.kid, g.ct, g.data].join("."); };
  log((await open(B, A, rebuilt({ data: flip(f.data) }), { keep: false })) === null, "a changed ciphertext is refused");
  log((await open(B, A, rebuilt({ n: f.n + 1 }), { keep: false })) === null, "a changed message number is refused");
  log((await open(B, A, rebuilt({ ack: "someother" }), { keep: false })) === null, "a changed acknowledgement is refused");
  log((await open(B, A, rebuilt({ seq: f.seq + 1 }), { keep: false })) === null, "a changed epoch number is refused");
  log((await open(B, A, "pq1.1.x.0", { keep: false })) === null && (await open(B, A, "AwogICAg", { keep: false })) === null, "something that isn't this layer's is refused");
  log((await open(B, A, m)) === "intact", "the message itself still opens");
}

// ----- A new epoch after 50 messages, or 7 days, once the last one was acknowledged -----
{
  let last = "";
  for (let i = 0; i < 60; i++) last = await send(A, B, `m${i}`);
  log(fields(last).seq === 2 && fields(last).ct !== "", "after 50 messages on an acknowledged epoch, a new one starts", `epoch ${fields(last).seq}, number ${fields(last).n}`);
  log((await open(B, A, last)) === "m59", "the receiver reads on the new epoch");
  await open(A, B, await send(B, A, "ack 2"));
  const steady = await send(A, B, "steady");
  log(fields(steady).seq === 2 && fields(steady).ct === "", "and it too stops carrying its ciphertext once acknowledged");
  now += 8 * DAY;
  const week = await send(A, B, "a week on");
  log(fields(week).seq === 3 && fields(week).ct !== "", "a week later a new epoch starts");
  log((await open(B, A, week)) === "a week on", "which the receiver reads");
  // An epoch never acknowledged is not replaced: the receiver may only ever be able to read with what rode along.
  const D = device("device-dddddddd");
  for (let i = 0; i < 60; i++) last = await send(A, D, `d${i}`);
  log(fields(last).seq === 1 && fields(last).ct !== "" && fields(last).n === 59, "an epoch nobody acknowledged stays, with its ciphertext");
  log((await open(D, A, last)) === "d59", "so a receiver that reads only the last message still can");
}

// ----- Asking again starts over -----
{
  const again = await send(A, B, "sent again", { fresh: true });
  log(fields(again).ct !== "" && fields(again).n === 0, "a copy sent again starts a new epoch");
  log((await open(B, A, again)) === "sent again", "which the receiver reads");
}

// ----- The receiver replaces its key -----
{
  await open(A, B, await send(B, A, "ack"));
  const before = await send(A, B, "on its way");
  const oldKey = pub(B);
  log(!needsEpoch(A.peers[B.id], oldKey.id, now) && needsEpoch(A.peers[B.id], "another-key-id", now), "the sender starts a new epoch when the receiver's key id changes");
  now += KEM_ROTATE_MS;
  B.own = rotatedKem(B.own, newKemKey(lib, B.id, (t) => B.account.sign(t), now), now);
  log(B.own.cur.id !== oldKey.id && B.own.old[0].id === oldKey.id, "a device keeps the key it replaced");
  log((await open(B, A, before)) === "on its way", "a message sealed before the change still opens");
  // A sender that hasn't heard of the new key yet starts an epoch with the old one: readable for a month, then not.
  const stale = await send(A, B, "to the old key", { kem: oldKey, fresh: true });
  log((await open(B, A, stale, { keep: false })) === "to the old key", "an epoch started with the replaced key opens while that key is kept");
  const later = now;
  now += KEM_KEEP_MS + DAY;
  log((await open(B, A, stale, { keep: false })) === null, "and no longer once the replaced key has expired");
  now = later;
  const next = await send(A, B, "to the new key");
  log(fields(next).kid === B.own.cur.id && fields(next).ct !== "", "with the new key's id, the sender starts an epoch with the new key");
  log((await open(B, A, next)) === "to the new key", "which the receiver reads");
}

// ----- Only a few epochs are kept to read with -----
{
  const E = device("device-eeeeeeee");
  const first = await send(A, E, "epoch one");
  await open(E, A, first);
  for (let i = 0; i < 5; i++) await open(E, A, await send(A, E, `again ${i}`, { fresh: true }));
  log(Object.keys(E.peers[A.id].in).length === 4, "a device keeps the four newest epochs from another device");
  log(E.peers[A.id].latest.seq === 6, "and names the newest in its next message");
  log((await open(E, A, first, { keep: false })) === "epoch one", "an older message still opens while it carries its ciphertext");
}

console.log(failed ? `${failed} FAILED` : "post-quantum layer: all passed");
process.exit(failed ? 1 : 0);
