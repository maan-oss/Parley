import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

// A public list of websites known to be phishing right now: the Phishing.Database project's active domains (MIT licence,
// github.com/mitchellkrogza/Phishing.Database, updated many times a day). The server downloads it when a link is first checked
// and again every twelve hours, and keeps it as sorted 64-bit fingerprints (about 5 MB for 700,000 names) in memory and in a
// file beside the app, so a restart doesn't need the network. Nothing about the links people open is sent anywhere: the list
// comes here and is looked up here. Without the network the check is simply skipped, and says so.

const SOURCE = "https://raw.githubusercontent.com/mitchellkrogza/Phishing.Database/master/phishing-domains-ACTIVE.txt";
const REFRESH_MS = 12 * 3_600_000;
const FILE = path.join(process.cwd(), ".parley-cache", "phish-domains.bin");

type State = { list: BigUint64Array | null; at: number; loading: Promise<void> | null; failedAt: number };
const g = globalThis as typeof globalThis & { __parleyPhish?: State };
const state: State = (g.__parleyPhish ??= { list: null, at: 0, loading: null, failedAt: 0 });

function fingerprint(host: string): bigint {
  return createHash("sha256").update(host).digest().readBigUInt64BE(0);
}

function build(text: string): BigUint64Array {
  const out: bigint[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim().toLowerCase();
    if (!line || line.startsWith("#") || !line.includes(".")) continue;
    out.push(fingerprint(line.replace(/^www\./, "")));
  }
  const arr = BigUint64Array.from(out);
  arr.sort();
  return arr;
}

async function fromDisk(): Promise<boolean> {
  try {
    const buf = await readFile(FILE);
    const at = Number(buf.readBigUInt64BE(0));
    const list = new BigUint64Array(buf.buffer.slice(buf.byteOffset + 8, buf.byteOffset + buf.byteLength));
    state.list = list;
    state.at = at;
    return Date.now() - at < REFRESH_MS;
  } catch {
    return false;
  }
}

async function download(): Promise<void> {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(90_000) });
  if (!res.ok) throw new Error(`list answered ${res.status}`);
  const list = build(await res.text());
  if (list.length < 1000) throw new Error("list too short");
  state.list = list;
  state.at = Date.now();
  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    const head = Buffer.alloc(8);
    head.writeBigUInt64BE(BigInt(state.at));
    const tmp = `${FILE}.tmp`;
    await writeFile(tmp, Buffer.concat([head, Buffer.from(list.buffer, list.byteOffset, list.byteLength)]));
    await rename(tmp, FILE);
  } catch {
    // Kept in memory only.
  }
}

// Starts loading the list if it is missing or old. Never throws; a failed download is tried again after ten minutes.
export function warmPhishList(): Promise<void> {
  if (state.loading) return state.loading;
  const fresh = state.list && Date.now() - state.at < REFRESH_MS;
  if (fresh || Date.now() - state.failedAt < 10 * 60_000) return Promise.resolve();
  state.loading = (async () => {
    try {
      if (!state.list && (await fromDisk())) return;
      await download();
    } catch {
      state.failedAt = Date.now();
    } finally {
      state.loading = null;
    }
  })();
  return state.loading;
}

function has(list: BigUint64Array, value: bigint): boolean {
  let lo = 0;
  let hi = list.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const v = list[mid];
    if (v === value) return true;
    if (v < value) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

// Whether a host, or a domain it sits under down to `site` (the part its owner registered), is on the list. Null when the
// list isn't loaded (no network yet).
export function onPhishList(host: string, site: string): boolean | null {
  const list = state.list;
  if (!list) return null;
  const labels = host.replace(/^www\./, "").split(".");
  const floor = site.split(".").length;
  for (let i = 0; labels.length - i >= floor; i++) {
    if (has(list, fingerprint(labels.slice(i).join(".")))) return true;
  }
  return false;
}
