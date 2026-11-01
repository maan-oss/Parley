// An append-only Merkle tree as Certificate Transparency's logs keep one (RFC 9162, section 2.1), for Parley's key
// directory (lib/server/key-directory.ts keeps the tree, lib/e2e/key-directory.ts checks its proofs in the browser).
// SHA-256 throughout. A leaf's hash is H(0x00 || leaf) and a node's is H(0x01 || left || right): the two prefixes keep a
// leaf from ever being passed off as a node, or a node as a leaf.
//
// The tree over n leaves splits at k, the largest power of two below n: the left part holds k leaves and is always a full
// subtree, the right part holds the rest. So the tree's shape never changes as leaves are added, and every tree is a
// prefix of every larger one. That is what lets a proof show that a newer tree only added to an older one.
//
// No imports, so the same file runs on the server, in the browser and under plain Node (scripts/kt-merkle-check.mjs).

export type Hash = Uint8Array;
// The server hashes as it goes (node:crypto); the browser's SubtleCrypto answers with a promise. The checks below take either.
export type Hasher = (data: Uint8Array) => Uint8Array | Promise<Uint8Array>;
export type SyncHasher = (data: Uint8Array) => Uint8Array;

const HASH_BYTES = 32;

function joined(prefix: number, ...parts: Uint8Array[]): Uint8Array {
  let length = 1;
  for (const p of parts) length += p.length;
  const out = new Uint8Array(length);
  out[0] = prefix;
  let at = 1;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

export function leafInput(leaf: Uint8Array): Uint8Array {
  return joined(0x00, leaf);
}

export function nodeInput(left: Hash, right: Hash): Uint8Array {
  return joined(0x01, left, right);
}

export function sameHash(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// The largest power of two below n, for n of 2 or more: where a tree of n leaves splits.
export function splitPoint(n: number): number {
  let k = 1;
  while (k * 2 < n) k *= 2;
  return k;
}

function isPowerOfTwo(n: number): boolean {
  return n === 1 || (n > 1 && splitPoint(n) * 2 === n);
}

// Hashes packed end to end, 32 bytes each, in one growing buffer: a log of a million leaves is one allocation per level
// rather than a million small ones.
class Packed {
  private buf = new Uint8Array(HASH_BYTES * 64);
  count = 0;
  push(hash: Hash) {
    if ((this.count + 1) * HASH_BYTES > this.buf.length) {
      const bigger = new Uint8Array(this.buf.length * 2);
      bigger.set(this.buf);
      this.buf = bigger;
    }
    this.buf.set(hash, this.count * HASH_BYTES);
    this.count += 1;
  }
  get(i: number): Hash {
    return this.buf.subarray(i * HASH_BYTES, (i + 1) * HASH_BYTES);
  }
}

// The tree, kept as the hash of every full subtree: level h holds the subtrees of 2^h leaves that start at a multiple of
// 2^h. Adding a leaf adds at most one hash per level, and the root of any earlier size, a proof of inclusion or a proof of
// consistency each come from O(log² n) of those hashes, so nothing is ever rehashed from the leaves up.
export class MerkleTree {
  private levels: Packed[] = [new Packed()];
  private readonly hash: SyncHasher;
  constructor(hash: SyncHasher) {
    this.hash = hash;
  }

  get size(): number {
    return this.levels[0].count;
  }

  // Adds a leaf by its hash (H(0x00 || leaf), as leafInput gives it to the hash). Each pair it completes makes a hash one
  // level up, and so on while the new subtree is itself the right half of a pair.
  append(leafHash: Hash): void {
    let index = this.levels[0].count;
    this.levels[0].push(leafHash);
    let hash = leafHash;
    let level = 0;
    while (index % 2 === 1) {
      hash = this.hash(nodeInput(this.levels[level].get(index - 1), hash));
      level += 1;
      index = (index - 1) / 2;
      (this.levels[level] ??= new Packed()).push(hash);
    }
  }

  leafHash(index: number): Hash {
    return this.levels[0].get(index);
  }

  // The root of the tree as it was at `size` leaves. The empty tree's root is the hash of nothing.
  root(size = this.size): Hash {
    if (size < 0 || size > this.size) throw new RangeError("tree size out of range");
    return this.range(0, size);
  }

  // The hash of the leaves [lo, hi). Every range a proof needs either is a full subtree (looked up) or splits into one
  // full subtree on the left and a smaller range on the right.
  private range(lo: number, hi: number): Hash {
    const n = hi - lo;
    if (n === 0) return this.hash(new Uint8Array(0));
    if (isPowerOfTwo(n) && lo % n === 0) {
      let level = 0;
      while (2 ** level < n) level += 1;
      const kept = this.levels[level];
      if (kept && lo / n < kept.count) return kept.get(lo / n);
    }
    const k = splitPoint(n);
    return this.hash(nodeInput(this.range(lo, lo + k), this.range(lo + k, hi)));
  }

  // The audit path for leaf `index` in the tree of `size` leaves (RFC 9162, 2.1.3.1): the sibling hashes from the leaf up.
  inclusion(index: number, size: number): Hash[] {
    if (!(index >= 0 && index < size && size <= this.size)) throw new RangeError("leaf out of range");
    const out: Hash[] = [];
    const walk = (m: number, lo: number, hi: number) => {
      const n = hi - lo;
      if (n === 1) return;
      const k = splitPoint(n);
      if (m < k) {
        walk(m, lo, lo + k);
        out.push(this.range(lo + k, hi));
      } else {
        walk(m - k, lo + k, hi);
        out.push(this.range(lo, lo + k));
      }
    };
    walk(index, 0, size);
    return out;
  }

  // The proof that the tree of `to` leaves starts with the tree of `from` leaves (RFC 9162, 2.1.4.1). Empty when the two
  // sizes are the same, or when `from` is 0: every tree starts with the empty one.
  consistency(from: number, to: number): Hash[] {
    if (!(from >= 0 && from <= to && to <= this.size)) throw new RangeError("tree size out of range");
    if (from === 0 || from === to) return [];
    const out: Hash[] = [];
    const walk = (m: number, lo: number, hi: number, whole: boolean) => {
      const n = hi - lo;
      if (m === n) {
        if (!whole) out.push(this.range(lo, hi));
        return;
      }
      const k = splitPoint(n);
      if (m <= k) {
        walk(m, lo, lo + k, whole);
        out.push(this.range(lo + k, hi));
      } else {
        walk(m - k, lo + k, hi, false);
        out.push(this.range(lo, lo + k));
      }
    };
    walk(from, 0, to, true);
    return out;
  }
}

// Whether `path` shows the leaf with hash `leafHash` at `index` in the tree of `size` leaves whose root is `root`
// (RFC 9162, 2.1.3.2).
export async function verifyInclusion(hash: Hasher, index: number, size: number, leafHash: Hash, path: Hash[], root: Hash): Promise<boolean> {
  if (!Number.isSafeInteger(index) || !Number.isSafeInteger(size) || index < 0 || index >= size) return false;
  let fn = index;
  let sn = size - 1;
  let r = leafHash;
  for (const p of path) {
    if (sn === 0) return false;
    if (fn % 2 === 1 || fn === sn) {
      r = await hash(nodeInput(p, r));
      if (fn % 2 === 0) {
        while (fn % 2 === 0 && fn !== 0) {
          fn = Math.floor(fn / 2);
          sn = Math.floor(sn / 2);
        }
      }
    } else {
      r = await hash(nodeInput(r, p));
    }
    fn = Math.floor(fn / 2);
    sn = Math.floor(sn / 2);
  }
  return sn === 0 && sameHash(r, root);
}

// Whether `path` shows that the tree of `to` leaves with root `toRoot` starts with the tree of `from` leaves with root
// `fromRoot` (RFC 9162, 2.1.4.2): nothing in the older tree was changed or taken out, only leaves added after it.
export async function verifyConsistency(hash: Hasher, from: number, to: number, fromRoot: Hash, toRoot: Hash, path: Hash[]): Promise<boolean> {
  if (!Number.isSafeInteger(from) || !Number.isSafeInteger(to) || from < 0 || from > to) return false;
  if (from === to) return path.length === 0 && sameHash(fromRoot, toRoot);
  if (from === 0) return path.length === 0;
  if (path.length === 0) return false;
  const proof = isPowerOfTwo(from) ? [fromRoot, ...path] : path;
  let fn = from - 1;
  let sn = to - 1;
  while (fn % 2 === 1) {
    fn = Math.floor(fn / 2);
    sn = Math.floor(sn / 2);
  }
  let fr = proof[0];
  let sr = proof[0];
  for (const c of proof.slice(1)) {
    if (sn === 0) return false;
    if (fn % 2 === 1 || fn === sn) {
      fr = await hash(nodeInput(c, fr));
      sr = await hash(nodeInput(c, sr));
      if (fn % 2 === 0) {
        while (fn % 2 === 0 && fn !== 0) {
          fn = Math.floor(fn / 2);
          sn = Math.floor(sn / 2);
        }
      }
    } else {
      sr = await hash(nodeInput(sr, c));
    }
    fn = Math.floor(fn / 2);
    sn = Math.floor(sn / 2);
  }
  return sn === 0 && sameHash(fr, fromRoot) && sameHash(sr, toRoot);
}

// Standard base64, as hashes travel in the directory's answers. Written out here rather than with Buffer, which the browser
// doesn't have, or btoa over a spread string, which is slow for long inputs.
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function toB64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)] : "=";
    out += i + 2 < bytes.length ? B64[c & 63] : "=";
  }
  return out;
}

// Null for anything that isn't base64 of a whole number of bytes.
export function fromB64(text: string): Uint8Array | null {
  if (typeof text !== "string" || text.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(text)) return null;
  const pad = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  const out = new Uint8Array((text.length / 4) * 3 - pad);
  let at = 0;
  for (let i = 0; i < text.length; i += 4) {
    const n = (B64.indexOf(text[i]) << 18) | (B64.indexOf(text[i + 1]) << 12) | ((text[i + 2] === "=" ? 0 : B64.indexOf(text[i + 2])) << 6) | (text[i + 3] === "=" ? 0 : B64.indexOf(text[i + 3]));
    if (at < out.length) out[at++] = (n >> 16) & 255;
    if (at < out.length) out[at++] = (n >> 8) & 255;
    if (at < out.length) out[at++] = n & 255;
  }
  return out;
}

// A 32-byte hash in base64, or null.
export function hashFromB64(text: unknown): Hash | null {
  if (typeof text !== "string") return null;
  const bytes = fromB64(text);
  return bytes && bytes.length === HASH_BYTES ? bytes : null;
}
