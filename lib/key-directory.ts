// Parley's key directory: what the server and the browser agree on. The server keeps a public, append-only log of every
// device key it hands out for an account (lib/server/key-directory.ts, written by the database itself as devices come and
// go, lib/server/db.ts). Each change is one leaf of a Merkle tree (lib/merkle.ts). The server signs each size of the tree
// it shows (a tree head), and the browser checks, in the background, that the keys it encrypts to are leaves of that tree
// and that each newer head only adds to the last one it saw (lib/e2e/key-directory.ts). So the server can't hand one person
// a key that it hides from everyone else, or show two people two different logs, without a device noticing.

// One leaf, as the database wrote it (kt_append in lib/server/db.ts). The leaf is hashed as the exact text stored, so the
// browser hashes the text it is sent and only then reads the fields out of it.
export interface DirectoryLeaf {
  v: 1;
  account: string;
  device: string;
  curve25519: string;
  ed25519: string;
  // A device's keys are listed when it signs in and its keys are registered ("add"), and struck when its session ends or
  // its keys are replaced ("remove"). A leaf is never changed or taken out.
  op: "add" | "remove";
  at: number;
}

// A tree head: how many leaves the log had, the root of the tree over them, and when the server signed it. The root is
// base64 of the 32-byte hash, the signature unpadded base64 of an Ed25519 signature over headText().
export interface SignedHead {
  size: number;
  root: string;
  at: number;
  sig: string;
}

// One leaf with the audit path that places it in a tree head.
export interface TreeEntry {
  index: number;
  leaf: string;
  path: string[];
}

// GET /api/kt/proof: the latest leaf for each of some devices, placed in a signed head.
export interface ProofAnswer {
  head: SignedHead;
  entries: TreeEntry[];
}

// GET /api/kt/entries: every leaf for the signed-in account, placed in one head, with the account's devices as the server
// lists them now (read at the same moment as the leaves).
export interface EntriesAnswer {
  head: SignedHead;
  entries: TreeEntry[];
  devices: { deviceId: string; curve25519: string; ed25519: string }[];
}

// What a head's signature covers. Plain text, so that libolm's ed25519_verify (which the browser already has loaded) can
// check it as it is, and versioned, so a signature for anything else can never be taken for a tree head.
export function headText(head: Pick<SignedHead, "size" | "root" | "at">): string {
  return `parley key directory v1\n${head.size}\n${head.root}\n${head.at}`;
}

// Ids and keys are only held to being short, non-empty text: what matters is that they are the same as the ones the server
// gave out, which the checks compare exactly.
const isField = (value: unknown, max: number): value is string => typeof value === "string" && value.length > 0 && value.length <= max;

// A leaf's fields, or null when the text isn't a leaf this version knows.
export function parseLeaf(text: string): DirectoryLeaf | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  const l = value as Partial<DirectoryLeaf> | null;
  if (!l || typeof l !== "object" || l.v !== 1) return null;
  if (!isField(l.account, 128) || !isField(l.device, 128) || !isField(l.curve25519, 200) || !isField(l.ed25519, 200)) return null;
  if ((l.op !== "add" && l.op !== "remove") || typeof l.at !== "number") return null;
  return l as DirectoryLeaf;
}

export function isSignedHead(value: unknown): value is SignedHead {
  const h = value as Partial<SignedHead> | null;
  return (
    !!h &&
    typeof h === "object" &&
    Number.isSafeInteger(h.size) &&
    (h.size as number) >= 0 &&
    typeof h.root === "string" &&
    h.root.length === 44 &&
    Number.isSafeInteger(h.at) &&
    typeof h.sig === "string" &&
    /^[A-Za-z0-9+/]{86}$/.test(h.sig)
  );
}

// The browser's own record of the directory (lib/e2e/key-directory.ts): the server's public key, pinned the first time it is
// seen, and the newest head this browser has checked. They describe the one public log, not the account, so they stay when the
// account signs out of this browser (lib/e2e/client.ts, forgetDevice): a server can't get a fresh start by signing someone out.
// Sent on window when a check's result for a person changes (detail: their id), so a screen showing it reads it again.
export const DIRECTORY_EVENT = "parley:directory";

export const PINNED_KEY = "kt:key";
export const LAST_HEAD = "kt:head";
export const KEPT_THROUGH_SIGN_OUT = [PINNED_KEY, LAST_HEAD] as const;
