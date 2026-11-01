// Duplicates, in Manage storage: files this device keeps more than once (the same photo sent in two chats, a video sent
// twice). Each copy of a file is sealed under a key of its own (lib/e2e/media.ts), so two copies never match as the bytes
// kept here; what is compared is what they open to. Sizes are compared first, from the keys and the kept parts alone, so
// only files of the same size are opened, one 4 MiB part at a time, each part hashed with SHA-256 and the file's hash
// taken over those. The same content gives the same hash however it was sent (in parts or in one request). A file is only
// compared when all of it is on this device: nothing is downloaded to check. A file's content never changes, so each
// answer is kept (kv "mediaHashes", which sign-out clears) and a file is opened once.
import { PART_BYTES, openPart, partKey } from "@/lib/e2e/chunks";
import type { mediaKey } from "@/lib/e2e/media";
import { getItem, getItems, setItem } from "@/lib/e2e/store";
import { readKeptPart, type OnDevice } from "@/lib/media-cache";

type KeyRecord = NonNullable<Awaited<ReturnType<typeof mediaKey>>>;

// A file sent in one request is kept as its 12-byte nonce, then its ciphertext, then the 16-byte tag.
const SINGLE_OVERHEAD = 12 + 16;
const HASHES_KEY = "mediaHashes";

let hashes: Record<string, string> | null = null;

async function loadHashes(): Promise<Record<string, string>> {
  hashes ??= { ...((await getItem<Record<string, string>>("kv", HASHES_KEY).catch(() => undefined)) ?? {}) };
  return hashes;
}

// The plaintext size of a file whose every part is on this device, or null: a video only partly played, a view once
// file, or one this browser has no key for.
function wholeSize(f: OnDevice, record: KeyRecord | undefined): number | null {
  if (!record || record.once) return null;
  if (record.format === 2) {
    const parts = record.parts ?? 0;
    if (!parts || typeof record.size !== "number") return null;
    for (let i = 0; i < parts; i++) if (!f.parts.has(String(i))) return null;
    return record.size;
  }
  return f.parts.has("w") && f.bytes >= SINGLE_OVERHEAD ? f.bytes - SINGLE_OVERHEAD : null;
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const digest = async (bytes: BufferSource) => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));

// The file's content hash, from the parts kept here, or null when a part is missing or doesn't open.
async function contentHash(id: string, record: KeyRecord): Promise<string | null> {
  try {
    const key = await partKey(record.key, "decrypt");
    const pieces: Uint8Array[] = [];
    if (record.format === 2 && record.prefix && typeof record.size === "number" && record.parts) {
      for (let i = 0; i < record.parts; i++) {
        const sealed = await readKeptPart(id, i);
        if (!sealed) return null;
        pieces.push(await digest(await openPart(key, record.prefix, i, record.parts, record.size, sealed)));
      }
    } else {
      const sealed = await readKeptPart(id, "w");
      if (!sealed) return null;
      const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: sealed.subarray(0, 12) }, key, sealed.subarray(12)));
      // Cut into the same 4 MiB pieces a file in parts has, so both ways of sending give one hash.
      let at = 0;
      do {
        pieces.push(await digest(plain.subarray(at, at + PART_BYTES)));
        at += PART_BYTES;
      } while (at < plain.byteLength);
    }
    const all = new Uint8Array(pieces.length * 32);
    pieces.forEach((p, i) => all.set(p, i * 32));
    return hex((await digest(all)).buffer);
  } catch {
    return null;
  }
}

export interface DupeProgress {
  done: number;
  total: number;
}

// The files among `ids` (each item's main file, as Manage storage lists them) that have the same content, as groups of two
// or more. `stopped` ends the work early when the screen has gone; what was hashed by then is kept.
export async function findDuplicates(ids: string[], files: Map<string, OnDevice>, onProgress?: (p: DupeProgress) => void, stopped: () => boolean = () => false): Promise<string[][]> {
  const records = await getItems<KeyRecord>("media", ids).catch(() => new Map<string, KeyRecord>());
  const bySize = new Map<number, string[]>();
  for (const id of ids) {
    const f = files.get(id);
    const size = f ? wholeSize(f, records.get(id)) : null;
    if (size === null) continue;
    const list = bySize.get(size);
    if (list) list.push(id);
    else bySize.set(size, [id]);
  }
  const candidates = [...bySize.values()].filter((list) => list.length > 1).flat();
  const known = await loadHashes();
  const total = candidates.length;
  let done = 0;
  let fresh = false;
  onProgress?.({ done, total });
  const byHash = new Map<string, string[]>();
  for (const id of candidates) {
    if (stopped()) break;
    let hash: string | null = known[id] ?? null;
    if (!hash) {
      const record = records.get(id);
      hash = record ? await contentHash(id, record) : null;
      if (hash) {
        known[id] = hash;
        fresh = true;
      }
    }
    done += 1;
    onProgress?.({ done, total });
    if (!hash) continue;
    const group = byHash.get(hash);
    if (group) group.push(id);
    else byHash.set(hash, [id]);
  }
  if (fresh) {
    // Only files still on this device are remembered, so the list never grows past what is kept here.
    const kept: Record<string, string> = {};
    for (const [id, hash] of Object.entries(known)) if (files.has(id)) kept[id] = hash;
    hashes = kept;
    await setItem("kv", HASHES_KEY, kept).catch(() => undefined);
  }
  return [...byHash.values()].filter((g) => g.length > 1);
}
