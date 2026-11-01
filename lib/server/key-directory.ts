import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import { all, one, run } from "./pg";
import { MerkleTree, toB64 } from "../merkle";
import { headText, type EntriesAnswer, type ProofAnswer, type SignedHead, type TreeEntry } from "../key-directory";

// Parley's key directory, the server side (lib/key-directory.ts says what it is for; lib/e2e/key-directory.ts is the browser
// side). The leaves are written by the database as devices come and go (kt_append and its trigger, lib/server/db.ts). This
// file only reads them: it keeps the Merkle tree over their hashes in memory, signs tree heads, and answers for proofs. Nothing
// here can change the log.

const sha256 = (data: Uint8Array): Uint8Array => createHash("sha256").update(data).digest();

// Only text of a sane length is looked up; the query matches ids exactly.
const DEVICE_ID = /^[^\s,]{1,128}$/;
const USER_ID = /^[^\s]{1,128}$/;
// A head answered from memory for this long before the database is asked whether the log has grown. Another machine's new
// leaf shows within that; a device registered on this machine is found at once, since the answers below look again when a
// leaf they need is past the head they hold.
const HEAD_MS = 2000;
const PAGE = 5000;
// An account's own leaves in one answer. A sign-in adds one and its sign-out another, so this is years of use.
const MAX_ENTRIES = 2000;

// ----- The signing key -----

// The key that signs tree heads. PARLEY_KT_SIGNING_KEY (base64 of an Ed25519 private key in PKCS8) when it is set. Otherwise
// one is made the first time and kept in the database (config), so it stays the same across restarts and machines. Browsers
// pin the public key the first time they see it, so changing it later makes every one of them warn: it is meant to be kept.
type Signer = { key: KeyObject; publicKey: string };
type Globals = typeof globalThis & { __parleyKtSigner?: Promise<Signer>; __parleyKt?: Cache };
const g = globalThis as Globals;

async function loadSigner(): Promise<Signer> {
  let der = process.env.PARLEY_KT_SIGNING_KEY?.trim();
  if (!der) {
    const kept = await one<{ value: string }>("SELECT value FROM config WHERE key = 'kt_signing_key'");
    if (kept) der = kept.value;
    else {
      const fresh = generateKeyPairSync("ed25519").privateKey.export({ type: "pkcs8", format: "der" }).toString("base64");
      // Two machines making one at once: the first written is the one both use.
      await run("INSERT INTO config (key, value) VALUES ('kt_signing_key', ?) ON CONFLICT (key) DO NOTHING", [fresh]);
      der = (await one<{ value: string }>("SELECT value FROM config WHERE key = 'kt_signing_key'"))?.value;
    }
  }
  if (!der) throw new Error("the key directory's signing key could not be read or made");
  const key = createPrivateKey({ key: Buffer.from(der, "base64"), format: "der", type: "pkcs8" });
  if (key.asymmetricKeyType !== "ed25519") throw new Error("PARLEY_KT_SIGNING_KEY must be an Ed25519 private key: base64 of its PKCS8 form");
  // The public key as libolm reads one (unpadded standard base64 of the 32 bytes), so the browser checks heads with the
  // ed25519_verify it already has.
  const x = createPublicKey(key).export({ format: "jwk" }).x;
  if (!x) throw new Error("the key directory's public key could not be read");
  return { key, publicKey: Buffer.from(x, "base64url").toString("base64").replace(/=+$/, "") };
}

function signer(): Promise<Signer> {
  g.__parleyKtSigner ??= loadSigner().catch((err) => {
    g.__parleyKtSigner = undefined;
    throw err;
  });
  return g.__parleyKtSigner;
}

// The public key that checks the directory's tree heads (GET /api/kt/key).
export async function directoryKey(): Promise<string> {
  return (await signer()).publicKey;
}

// ----- The tree, in memory -----

// One tree per server process, filled from the leaves' hashes and topped up as the log grows. It holds 64 bytes per leaf or
// so (lib/merkle.ts keeps every full subtree's hash), and makes every proof without reading the leaves again.
interface Cache {
  tree: MerkleTree;
  head: SignedHead | null;
  checkedAt: number;
  filling: Promise<void> | null;
}

function cache(): Cache {
  return (g.__parleyKt ??= { tree: new MerkleTree(sha256), head: null, checkedAt: 0, filling: null });
}

// Reads the leaves added since the tree was last filled. A leaf's number is taken under a row lock and committed with it
// (lib/server/db.ts), so the committed leaves are always 0..n-1 with no gap.
function fill(): Promise<void> {
  const c = cache();
  c.filling ??= (async () => {
    for (;;) {
      const from = c.tree.size;
      const rows = await all<{ idx: number; hash: Uint8Array }>("SELECT idx, hash FROM kt_leaves WHERE idx >= ? ORDER BY idx LIMIT ?", [from, PAGE]);
      for (const row of rows) {
        if (row.idx !== c.tree.size) throw new Error(`the key directory has a gap at leaf ${c.tree.size}`);
        c.tree.append(new Uint8Array(row.hash));
      }
      if (rows.length < PAGE) return;
    }
  })().finally(() => {
    c.filling = null;
  });
  return c.filling;
}

// The tree holds at least `size` leaves, once the database has them. False when the log isn't that long.
async function reach(size: number): Promise<boolean> {
  const c = cache();
  if (c.tree.size >= size) return true;
  await fill();
  if (c.tree.size < size) await fill();
  return c.tree.size >= size;
}

interface HeadRow {
  size: number;
  root: string;
  at: number;
  sig: string;
}
const asHead = (r: HeadRow): SignedHead => ({ size: Number(r.size), root: r.root, at: Number(r.at), sig: r.sig });

// The signed head for a size. The first one signed for a size is kept and given out from then on, by every machine.
async function headAt(size: number): Promise<SignedHead> {
  const c = cache();
  if (!(await reach(size))) throw new RangeError("tree size out of range");
  const root = toB64(c.tree.root(size));
  const known = await one<HeadRow>("SELECT size, root, at, sig FROM kt_heads WHERE size = ?", [size]);
  if (known) {
    // A different root for the same size would mean the leaves under it changed in the database, which nothing here does.
    if (known.root !== root) console.error(`[kt] the head kept for size ${size} has root ${known.root}, the leaves give ${root}`);
    return asHead(known);
  }
  const s = await signer();
  const at = Date.now();
  const sig = sign(null, Buffer.from(headText({ size, root, at }), "utf8"), s.key).toString("base64").replace(/=+$/, "");
  const made = await one<HeadRow>("INSERT INTO kt_heads (size, root, at, sig, key) VALUES (?, ?, ?, ?, ?) ON CONFLICT (size) DO NOTHING RETURNING size, root, at, sig", [size, root, at, sig, s.publicKey]);
  if (made) return asHead(made);
  const raced = await one<HeadRow>("SELECT size, root, at, sig FROM kt_heads WHERE size = ?", [size]);
  if (!raced) throw new Error("the key directory's head could not be kept");
  return asHead(raced);
}

// The newest signed head (GET /api/kt/head), from memory for a moment (HEAD_MS) unless `fresh`.
export async function latestHead(fresh = false): Promise<SignedHead> {
  const c = cache();
  if (!fresh && c.head && Date.now() - c.checkedAt < HEAD_MS) return c.head;
  await fill();
  c.checkedAt = Date.now();
  if (!c.head || c.head.size !== c.tree.size) c.head = await headAt(c.tree.size);
  return c.head;
}

// A head that holds every leaf numbered below `past`: the newest one, read afresh when the one kept is too short.
async function headHolding(past: number): Promise<SignedHead> {
  const head = await latestHead();
  if (head.size >= past) return head;
  await reach(past);
  return latestHead(true);
}

// The leaves placed in a head, each with its audit path. A leaf past the head (only possible if the log could not be read
// that far) is left out rather than given a path that couldn't hold.
function entries(rows: { index: number; leaf: string }[], size: number): TreeEntry[] {
  const tree = cache().tree;
  return rows.filter((r) => r.index < size).map((r) => ({ index: r.index, leaf: r.leaf, path: tree.inclusion(r.index, size).map(toB64) }));
}

// ----- Answers -----

// The latest add of each of these devices of one account, placed in a head (GET /api/kt/proof): what a browser checks before
// trusting the keys it was given for someone. `size` asks for the proofs in a head of that size, one the browser already
// holds; null asks for the newest head, which comes with the answer. Asking needs the device ids, which the server only hands
// to people it lets encrypt to that account (lib/server/e2e.ts): a leaf tells them nothing they weren't given already but
// when the device was added. Null for a size past the log's end.
export async function proofFor(account: string, deviceIds: string[], size: number | null): Promise<ProofAnswer | null> {
  if (!USER_ID.test(account)) return null;
  const ids = [...new Set(deviceIds)].filter((id) => DEVICE_ID.test(id)).slice(0, 100);
  if (size !== null && !(Number.isSafeInteger(size) && size >= 0 && (await reach(size)))) return null;
  const rows = ids.length
    ? await all<{ idx: number; leaf: string }>(
        `SELECT DISTINCT ON (device_id) idx, leaf FROM kt_leaves
           WHERE user_id = ? AND device_id = ANY(?::text[]) AND op = 'add'${size !== null ? " AND idx < ?" : ""}
           ORDER BY device_id, idx DESC`,
        size !== null ? [account, ids, size] : [account, ids],
      )
    : [];
  const found = rows.map((r) => ({ index: Number(r.idx), leaf: r.leaf }));
  const past = found.reduce((most, r) => Math.max(most, r.index + 1), 0);
  const head = size !== null ? await headAt(size) : await headHolding(past);
  return { head, entries: entries(found, head.size) };
}

// The proof that the head of `to` leaves only added to the head of `from` (GET /api/kt/consistency). Null for sizes that
// aren't in order, or past the log's end.
export async function consistencyBetween(from: number, to: number): Promise<string[] | null> {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || from > to) return null;
  if (!(await reach(to))) return null;
  return cache().tree.consistency(from, to).map(toB64);
}

// Every leaf for one account, placed in one head, with the account's devices as the server lists them (GET /api/kt/entries).
// A signed-in device reads its own account's this way, every few hours, and says so if the log lists a key that none of the
// account's devices is (lib/e2e/key-directory.ts, auditOwn). The leaves and the devices are read in one statement, so they are
// the same moment's: a device that signed out in between is either gone from both or still in both.
export async function entriesOf(userId: string): Promise<EntriesAnswer> {
  const row = await one<{ entries: string; devices: string }>(
    `SELECT
       (SELECT COALESCE(json_agg(json_build_object('index', l.idx, 'leaf', l.leaf) ORDER BY l.idx), '[]'::json)::text
          FROM (SELECT idx, leaf FROM kt_leaves WHERE user_id = ? ORDER BY idx DESC LIMIT ?) l) AS entries,
       (SELECT COALESCE(json_agg(json_build_object('deviceId', d.id, 'curve25519', d.curve25519, 'ed25519', d.ed25519) ORDER BY d.id), '[]'::json)::text
          FROM e2e_devices d WHERE d.user_id = ?) AS devices`,
    [userId, MAX_ENTRIES, userId],
  );
  const leaves = (JSON.parse(row?.entries ?? "[]") as { index: number; leaf: string }[]).map((l) => ({ index: Number(l.index), leaf: l.leaf }));
  const devices = JSON.parse(row?.devices ?? "[]") as EntriesAnswer["devices"];
  const past = leaves.reduce((most, l) => Math.max(most, l.index + 1), 0);
  const head = await headHolding(past);
  return { head, entries: entries(leaves, head.size), devices };
}
