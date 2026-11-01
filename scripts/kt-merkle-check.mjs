// Checks for the key directory's Merkle tree (lib/merkle.ts) against a tree worked out the slow way, straight from the
// definitions in RFC 9162 (2.1.1 to 2.1.4), for every size from 1 to 64: every root, every proof of inclusion and every proof
// of consistency must be the same as the slow tree's, must pass the checks the browser runs, and must fail them once a byte
// of it, its leaf, its position or a root is wrong. Also the published test vectors for the first eight sizes.
// No server needed:
//   node --experimental-strip-types scripts/kt-merkle-check.mjs
import { createHash } from "node:crypto";

const { MerkleTree, leafInput, nodeInput, splitPoint, verifyConsistency, verifyInclusion, toB64, fromB64, hashFromB64 } = await import("../lib/merkle.ts");

const sha = (data) => new Uint8Array(createHash("sha256").update(data).digest());
const slowSha = async (data) => sha(data);
const hex = (b) => Buffer.from(b).toString("hex");
const same = (a, b) => a.length === b.length && a.every((h, i) => hex(h) === hex(b[i]));

let failed = 0;
let passed = 0;
const check = (ok, label) => {
  if (ok) passed += 1;
  else {
    failed += 1;
    console.log(`FAIL ${label}`);
  }
};

// ----- The slow tree, from the RFC's definitions -----
const mth = (d) => {
  if (d.length === 0) return sha(new Uint8Array(0));
  if (d.length === 1) return sha(leafInput(d[0]));
  const k = splitPoint(d.length);
  return sha(nodeInput(mth(d.slice(0, k)), mth(d.slice(k))));
};
const path = (m, d) => {
  if (d.length === 1) return [];
  const k = splitPoint(d.length);
  return m < k ? [...path(m, d.slice(0, k)), mth(d.slice(k))] : [...path(m - k, d.slice(k)), mth(d.slice(0, k))];
};
const subproof = (m, d, b) => {
  if (m === d.length) return b ? [] : [mth(d)];
  const k = splitPoint(d.length);
  return m <= k ? [...subproof(m, d.slice(0, k), b), mth(d.slice(k))] : [...subproof(m - k, d.slice(k), false), mth(d.slice(0, k))];
};
const proof = (m, d) => subproof(m, d, true);

// Flips one bit of one hash in a copy of a list.
const tampered = (list, i) => list.map((h, j) => (j === i ? Uint8Array.from(h, (x, n) => (n === 0 ? x ^ 1 : x)) : h));

// ----- Published test vectors (the RFC 6962 test data that Certificate Transparency's own code checks against) -----
const vectorLeaves = ["", "00", "10", "2021", "3031", "40414243", "5051525354555657", "606162636465666768696a6b6c6d6e6f"].map((h) => new Uint8Array(Buffer.from(h, "hex")));
const vectorRoots = [
  "6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d",
  "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
  "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77",
  "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
  "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4",
  "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
  "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c",
  "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328",
];
{
  const tree = new MerkleTree(sha);
  check(hex(tree.root()) === "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "the empty tree's root is the hash of nothing");
  vectorLeaves.forEach((leaf, i) => {
    tree.append(sha(leafInput(leaf)));
    check(hex(tree.root()) === vectorRoots[i], `test vector root at size ${i + 1}`);
    check(hex(mth(vectorLeaves.slice(0, i + 1))) === vectorRoots[i], `the slow tree agrees with test vector ${i + 1}`);
  });
}

// ----- Every size from 1 to 64 -----
const MAX = 64;
const data = Array.from({ length: MAX }, (_, i) => new TextEncoder().encode(`{"leaf":${i},"pad":"${"x".repeat(i % 7)}"}`));
const tree = new MerkleTree(sha);
for (let n = 1; n <= MAX; n++) {
  tree.append(sha(leafInput(data[n - 1])));
  const d = data.slice(0, n);
  const root = tree.root();
  check(hex(root) === hex(mth(d)), `root at size ${n}`);

  for (let m = 0; m < n; m++) {
    const leafHash = sha(leafInput(d[m]));
    const p = tree.inclusion(m, n);
    check(same(p, path(m, d)), `inclusion path for leaf ${m} of ${n} is the RFC's`);
    check(await verifyInclusion(slowSha, m, n, leafHash, p, root), `inclusion of leaf ${m} of ${n} verifies`);
    if (p.length) check(!(await verifyInclusion(slowSha, m, n, leafHash, tampered(p, m % p.length), root)), `a changed path for leaf ${m} of ${n} fails`);
    check(!(await verifyInclusion(slowSha, m, n, sha(leafInput(new Uint8Array([7, m]))), p, root)), `another leaf at ${m} of ${n} fails`);
    if (n > 1) check(!(await verifyInclusion(slowSha, (m + 1) % n, n, leafHash, p, root)), `leaf ${m} of ${n} claimed at another position fails`);
    // Another tree size, with that tree's own root: the path for size n passes there only where it is that tree's path too.
    for (const other of [n - 1, n + 1]) {
      if (other <= m || other > MAX) continue;
      const otherData = data.slice(0, other);
      const passes = await verifyInclusion(slowSha, m, other, leafHash, p, mth(otherData));
      check(passes === same(p, path(m, otherData)), `leaf ${m} with the path for ${n} against the tree of ${other}`);
    }
    check(!(await verifyInclusion(slowSha, m, n, leafHash, p, tree.root(n - 1))), `leaf ${m} of ${n} against another root fails`);
    check(!(await verifyInclusion(slowSha, m, n, leafHash, [...p, root], root)), `leaf ${m} of ${n} with a hash too many fails`);
    check(!(await verifyInclusion(slowSha, n, n, leafHash, p, root)), `a position past the end of ${n} fails`);
  }

  for (let m = 1; m <= n; m++) {
    const older = tree.root(m);
    check(hex(older) === hex(mth(d.slice(0, m))), `the root at size ${m} is still worked out right once the tree has ${n}`);
    const p = tree.consistency(m, n);
    check(same(p, m === n ? [] : proof(m, d)), `consistency proof from ${m} to ${n} is the RFC's`);
    check(await verifyConsistency(slowSha, m, n, older, root, p), `consistency from ${m} to ${n} verifies`);
    if (p.length) check(!(await verifyConsistency(slowSha, m, n, older, root, tampered(p, (m + n) % p.length))), `a changed consistency proof from ${m} to ${n} fails`);
    if (m < n) check(!(await verifyConsistency(slowSha, m, n, tampered([older], 0)[0], root, p)), `a different older root (${m} to ${n}) fails`);
    if (m < n) check(!(await verifyConsistency(slowSha, m, n, older, tampered([root], 0)[0], p)), `a different newer root (${m} to ${n}) fails`);
    if (m < n - 1) check(!(await verifyConsistency(slowSha, m, n - 1, older, tree.root(n - 1), p)), `the proof from ${m} to ${n} doesn't pass for ${n - 1}`);
    if (m < n) check(!(await verifyConsistency(slowSha, m, n, older, root, [])), `no proof from ${m} to ${n} fails`);
  }
  // A log that went back on a leaf: the same size and length, but leaf 0 is different. No proof from the honest tree passes.
  if (n > 1) {
    const forked = new MerkleTree(sha);
    forked.append(sha(leafInput(new Uint8Array([9, 9, 9]))));
    for (let i = 1; i < n; i++) forked.append(sha(leafInput(d[i])));
    for (let m = 1; m < n; m++) check(!(await verifyConsistency(slowSha, m, n, tree.root(m), forked.root(), tree.consistency(m, n))), `a tree of ${n} that changed leaf 0 isn't consistent with ${m}`);
  }
}
check(await verifyConsistency(slowSha, 0, 5, tree.root(0), tree.root(5), []), "every tree is consistent with the empty one");
check(!(await verifyConsistency(slowSha, 5, 4, tree.root(5), tree.root(4), tree.consistency(4, 5))), "a tree can't shrink");

// ----- Base64 -----
for (let len = 0; len < 40; len++) {
  const bytes = Uint8Array.from({ length: len }, (_, i) => (i * 37 + len) & 255);
  const text = toB64(bytes);
  check(text === Buffer.from(bytes).toString("base64"), `base64 of ${len} bytes is the standard one`);
  check(hex(fromB64(text)) === hex(bytes), `base64 of ${len} bytes reads back`);
}
check(fromB64("abc") === null && fromB64("a$==") === null, "text that isn't base64 is refused");
check(hashFromB64(toB64(new Uint8Array(31))) === null && hashFromB64(toB64(new Uint8Array(32))) !== null, "only 32 bytes make a hash");

console.log(`${failed ? "FAILED" : "OK"}: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
