// Where Parley AI keeps its expert packs (lib/assistant/packs.ts): a folder of the browser's private storage (OPFS), next to
// the core model. A pack is downloaded whole into memory (packs are tens of MB), checked against the SHA-256 the catalogue
// gives, and only then written, so a file the phone keeps is always the file the gym tested. A pack's file is named for its id
// and the start of its hash, so a newer version of a pack is a new file and the old one is dropped once the new one is kept.

import type { Pack } from "./packs";

const DIR = "parley-ai-packs";

async function folder(): Promise<FileSystemDirectoryHandle> {
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(DIR, { create: true });
}

export const packFile = (p: Pack) => `${p.id}-${p.sha256.slice(0, 16)}.gguf`;

async function names(): Promise<string[]> {
  const dir = await folder();
  const out: string[] = [];
  // entries() is in every browser with OPFS; the cast covers TypeScript's DOM types, which lag behind.
  for await (const [name] of (dir as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries()) out.push(name);
  return out;
}

// The packs from this list that the phone keeps.
export async function keptPacks(packs: Pack[]): Promise<Pack[]> {
  try {
    const have = new Set(await names());
    return packs.filter((p) => have.has(packFile(p)));
  } catch {
    return [];
  }
}

export async function packBlob(p: Pack): Promise<Blob> {
  const dir = await folder();
  const handle = await dir.getFileHandle(packFile(p));
  return handle.getFile();
}

async function sha256(data: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export class PackMismatch extends Error {}

// Downloads a pack, checks it, keeps it, and drops older versions of it.
export async function savePack(p: Pack, signal: AbortSignal, progress: (loaded: number, total: number) => void): Promise<void> {
  const res = await fetch(p.url, { signal });
  if (!res.ok || !res.body) throw new Error(`pack ${res.status}`);
  const total = Number(res.headers.get("Content-Length")) || p.bytes;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    progress(loaded, total);
  }
  const data = new Uint8Array(loaded);
  let at = 0;
  for (const part of parts) {
    data.set(part, at);
    at += part.length;
  }
  if (loaded !== p.bytes || (await sha256(data.buffer)) !== p.sha256) throw new PackMismatch(p.id);
  const dir = await folder();
  const handle = await dir.getFileHandle(packFile(p), { create: true });
  const out = await handle.createWritable();
  await out.write(data);
  await out.close();
  for (const name of await names()) if (name.startsWith(`${p.id}-`) && name !== packFile(p)) await dir.removeEntry(name).catch(() => undefined);
}

export async function removePack(p: Pack): Promise<void> {
  const dir = await folder();
  for (const name of await names()) if (name.startsWith(`${p.id}-`)) await dir.removeEntry(name).catch(() => undefined);
}

// Drops every kept pack not in this list (packs for a core the phone no longer keeps, or withdrawn from the catalogue).
export async function dropPacksBut(keep: Pack[]): Promise<void> {
  try {
    const dir = await folder();
    const wanted = new Set(keep.map(packFile));
    for (const name of await names()) if (!wanted.has(name)) await dir.removeEntry(name).catch(() => undefined);
  } catch {
    // Left for next time.
  }
}
