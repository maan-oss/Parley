// Chat backup, the browser's side (lib/server/cloud-backup.ts keeps the sealed parts; lib/e2e/cloud-backup-crypto.ts holds the
// sealing rules). A backup is made on the device, sealed before any of it leaves, and sent in parts of 1 MiB, so the server
// only ever holds ciphertext. A restore on a new device needs no other device: the recovery key or the passkey opens it.
//
// What a backup holds, as JSON lines inside the sealed, gzipped stream:
// - a header (the account, the backup's id, when it was made, whether videos' keys are in it),
// - every entry of this browser's text store ("plain", lib/e2e/client.ts): the text and details of each message it has read or
//   sent, with the keys of each message's files; the keys of encrypted groups ("group:<chat>"), so names show; and the account's
//   vault key ("vault:key"), so imported chats and your UPI details come back,
// - the group sessions this device reads with (lib/e2e/sender-keys.ts), so group messages sent after the backup, on sessions
//   this device already had, open on the new device too,
// - a trailer with the counts.
// Never in it: the device's Olm identity, its Olm sessions or its own group sending sessions. A new device makes its own.
// Files themselves aren't in it either: they stay on the server, sealed under the keys the messages carry (README, Chat backup).
import { passkeyRegisterFinish, passkeyRegisterOptions } from "@/app/actions";
import type { BackupFrequency, BackupMeta, BackupSettings, BackupStatus } from "@/lib/server/cloud-backup";
import {
  CLOUD_BACKUP_VERSION,
  CloudBackupError,
  PRF_SALT_BYTES,
  PartWriter,
  SALT_BYTES,
  checkHeader,
  dataKey,
  fromB64,
  keyCheck,
  masterKey,
  newRecoveryKey,
  openPart,
  parseRecoveryKey,
  randomBytes,
  recoverySecret,
  sameCheck,
  toB64,
  toB64Url,
  versionProblem,
  type BackupHeader,
  type BackupTrailer,
  type CloudBackupFailure,
  type Compression,
  type PartContext,
} from "./cloud-backup-crypto";
import { countOf, deleteItem, entriesPage, getItem, setItem } from "./store";
import { rememberPlainMany } from "./client";
import { exportInbound, importInbound, inboundCount, type BackupSession } from "./sender-keys";
import type { Payload } from "./envelope";

export type { BackupFrequency, BackupMeta, BackupSettings, BackupStatus };
export { CloudBackupError, newRecoveryKey, parseRecoveryKey, versionProblem, type CloudBackupFailure };

// ----- What this device keeps -----

// How the backup is protected, as the server lists it beside each backup.
export interface Protection {
  mode: "key" | "passkey";
  salt: string;
  check: string;
  prf: { id: string; salt: string } | null;
}

// The master key this device keeps once backup is on here (or it restored a backup): it makes each backup's data key, so a
// backup never asks for the recovery key or the passkey. It is a key the browser won't read out, kept in this browser's store,
// and goes with everything else on sign-out.
interface HeldKey extends Protection {
  v: 1;
  userId: string;
  master: CryptoKey;
  at: number;
}

const HELD = "backup:key";
// The last backup this device made, to notice a server that hands out an older one.
const LAST = "backup:last";
// This device offered to restore once already (components/parley/backup-boot.tsx).
const OFFERED = "backup:offered";

export async function heldKey(userId: string): Promise<HeldKey | null> {
  const held = await getItem<HeldKey>("kv", HELD).catch(() => undefined);
  return held && held.v === 1 && held.userId === userId && held.master ? held : null;
}

async function keep(held: HeldKey): Promise<void> {
  await setItem("kv", HELD, held);
}

export async function lastMade(): Promise<{ id: string; madeAt: number } | null> {
  return (await getItem<{ id: string; madeAt: number }>("kv", LAST).catch(() => undefined)) ?? null;
}

export async function wasOffered(): Promise<boolean> {
  return (await getItem<boolean>("kv", OFFERED).catch(() => undefined)) === true;
}

export async function markOffered(): Promise<void> {
  await setItem("kv", OFFERED, true);
}

// ----- The server -----

// The refusal a server answer carries: its code, or one from its status. A server failing on its side (5xx) is worth trying again.
function refusalOf(status: number, text: string): CloudBackupError {
  let code: CloudBackupFailure = status === 413 ? "cloudBackup.tooLarge" : status === 429 ? "cloudBackup.tooMany" : "cloudBackup.failed";
  try {
    const body = JSON.parse(text) as { error?: string };
    if (typeof body.error === "string" && body.error.startsWith("cloudBackup.")) code = body.error as CloudBackupFailure;
  } catch {
    // Not JSON: the status says enough.
  }
  return new CloudBackupError(code, status >= 500);
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(path, { ...init, credentials: "same-origin", cache: "no-store" });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new CloudBackupError("cloudBackup.network", true);
  }
  if (!res.ok) throw refusalOf(res.status, await res.text().catch(() => ""));
  return res;
}

// Sends one sealed part with XMLHttpRequest, which tells how much of an upload has gone (fetch can't), so the bar moves on a
// slow link even within a part.
function sendPart(url: string, body: Uint8Array<ArrayBuffer>, signal: AbortSignal | undefined, onProgress: (loaded: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", "application/octet-stream");
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(refusalOf(xhr.status, xhr.responseText)));
    xhr.onerror = () => reject(new CloudBackupError("cloudBackup.network", true));
    xhr.ontimeout = () => reject(new CloudBackupError("cloudBackup.network", true));
    xhr.onabort = () => reject(new DOMException("stopped", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(body);
  });
}

// Fetches one sealed part, telling how much of it has arrived as it comes.
async function fetchPart(url: string, signal: AbortSignal | undefined, onProgress: (loaded: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const res = await call(url, { signal });
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  const reader = res.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.length;
      onProgress(loaded);
    }
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new CloudBackupError("cloudBackup.network", true);
  }
  const out = new Uint8Array(new ArrayBuffer(loaded));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const json = (body: unknown): RequestInit => ({ headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// The account's backup as the server has it, its settings, and this browser's device.
export async function backupStatus(): Promise<BackupStatus> {
  return (await call("/api/backup")).json() as Promise<BackupStatus>;
}

export async function saveSettings(patch: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean; takeOver?: boolean }): Promise<BackupSettings> {
  const body = (await (await call("/api/backup", { method: "PATCH", ...json(patch) })).json()) as { settings: BackupSettings };
  return body.settings;
}

// Turns backup off: the server deletes every backup of the account and its settings, and this device forgets its key.
export async function turnOff(): Promise<void> {
  await call("/api/backup", { method: "DELETE" });
  await deleteItem("kv", HELD);
  await deleteItem("kv", LAST);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Sends or fetches one part, trying again after a dropped connection or a server error (a slow 4G link drops now and then).
async function withRetry<T>(work: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await work();
    } catch (err) {
      if (signal?.aborted || !(err instanceof CloudBackupError) || !err.retry || attempt >= 4) throw err;
    }
    await sleep(800 * 2 ** attempt);
  }
}

// ----- Protection -----

// Turns on protection with a recovery key the person has written down and confirmed. Nothing goes to the server here: the next
// backup carries the new salt and key check.
export async function protectWithKey(userId: string, key: string): Promise<void> {
  const digits = await parseRecoveryKey(key);
  const salt = randomBytes(SALT_BYTES);
  const master = await masterKey(recoverySecret(digits), salt, userId);
  await keep({ v: 1, userId, master, mode: "key", salt: toB64(salt), check: await keyCheck(master), prf: null, at: Date.now() });
}

// Whether this browser can lock a backup with a passkey: "yes" or "no" when it says, "unknown" when it doesn't (the only way to
// know is to try).
export async function passkeySupport(): Promise<"yes" | "no" | "unknown"> {
  if (typeof window === "undefined" || typeof window.PublicKeyCredential !== "function") return "no";
  const pkc = window.PublicKeyCredential as unknown as { getClientCapabilities?: () => Promise<Record<string, boolean>> };
  try {
    const caps = await pkc.getClientCapabilities?.();
    if (caps && "extension:prf" in caps) return caps["extension:prf"] ? "yes" : "no";
  } catch {
    // Not answered: try it.
  }
  return "unknown";
}

type PrfResults = { prf?: { enabled?: boolean; results?: { first?: BufferSource } } };

function bytesOfSource(source: BufferSource): Uint8Array<ArrayBuffer> {
  const view = source instanceof ArrayBuffer ? new Uint8Array(source) : new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
  return new Uint8Array(view);
}

function passkeyError(err: unknown): CloudBackupError {
  if (err instanceof CloudBackupError) return err;
  const name = (err as Error)?.name;
  return new CloudBackupError(name === "NotAllowedError" || name === "AbortError" ? "cloudBackup.passkeyCancelled" : "cloudBackup.passkeyUnsupported");
}

// The PRF output of one of these passkeys for this salt (the passkey asks for the person's fingerprint, face or screen lock).
// "none" when the chosen passkey has no PRF (one made before backups could use passkeys, or an authenticator without it).
async function prfOf(ids: string[], salt: Uint8Array<ArrayBuffer>): Promise<{ id: string; out: Uint8Array<ArrayBuffer> } | "none"> {
  let credential: PublicKeyCredential | null;
  try {
    credential = (await navigator.credentials.get({
      publicKey: {
        challenge: randomBytes(32),
        allowCredentials: ids.map((id) => ({ type: "public-key" as const, id: fromB64(id) })),
        userVerification: "required",
        timeout: 120_000,
        extensions: { prf: { eval: { first: salt } } } as AuthenticationExtensionsClientInputs,
      },
    })) as PublicKeyCredential | null;
  } catch (err) {
    throw passkeyError(err);
  }
  if (!credential) throw new CloudBackupError("cloudBackup.passkeyCancelled");
  const first = (credential.getClientExtensionResults() as PrfResults).prf?.results?.first;
  return first ? { id: credential.id, out: bytesOfSource(first) } : "none";
}

// Makes a new passkey for the account (it signs in like any other, and is listed under Passkeys) with PRF turned on, and returns
// its PRF output for the salt. The output never reaches the server: it is taken out of the browser's answer before that is sent.
async function newPasskey(name: string, salt: Uint8Array<ArrayBuffer>): Promise<{ id: string; out: Uint8Array<ArrayBuffer> } | "none"> {
  const { startRegistration } = await import("@simplewebauthn/browser");
  const started = await passkeyRegisterOptions();
  if (!started.ok) throw new CloudBackupError(started.code === "passkey.limit" ? "cloudBackup.passkeyUnsupported" : "cloudBackup.failed");
  const optionsJSON = { ...started.options, extensions: { ...(started.options.extensions ?? {}), prf: { eval: { first: salt } } } } as typeof started.options;
  let response: Awaited<ReturnType<typeof startRegistration>>;
  try {
    response = await startRegistration({ optionsJSON });
  } catch (err) {
    throw passkeyError(err);
  }
  const results = (response.clientExtensionResults as PrfResults).prf;
  const first = results?.results?.first ? bytesOfSource(results.results.first) : null;
  const extensions = { ...response.clientExtensionResults } as Record<string, unknown>;
  delete extensions.prf;
  const finished = await passkeyRegisterFinish({ ...response, clientExtensionResults: extensions }, name);
  if (!finished.ok) throw new CloudBackupError("cloudBackup.failed");
  if (first) return { id: response.id, out: first };
  if (results?.enabled === false) return "none";
  return prfOf([response.id], salt);
}

// Turns on protection with a passkey: one of the account's passkeys (their ids, asked for before the tap, so the browser's prompt
// comes at once) when it can, or a new one made for it. Throws passkeyUnsupported when neither gives a PRF output, so the screen
// can offer the recovery key instead.
export async function protectWithPasskey(userId: string, name: string, passkeyIds: string[]): Promise<void> {
  const prfSalt = randomBytes(PRF_SALT_BYTES);
  let got: { id: string; out: Uint8Array<ArrayBuffer> } | "none" = "none";
  if (passkeyIds.length > 0) got = await prfOf(passkeyIds, prfSalt);
  if (got === "none") got = await newPasskey(name, prfSalt);
  if (got === "none") throw new CloudBackupError("cloudBackup.passkeyUnsupported");
  const salt = randomBytes(SALT_BYTES);
  const master = await masterKey(got.out, salt, userId);
  got.out.fill(0);
  await keep({ v: 1, userId, master, mode: "passkey", salt: toB64(salt), check: await keyCheck(master), prf: { id: toB64Url(fromB64(got.id)), salt: toB64(prfSalt) }, at: Date.now() });
}

// Opens the account's backup with a recovery key as typed (spaces, dashes, other scripts' digits are fine). Throws a typo, a key
// too short, or a wrong key, before anything is downloaded. On success this device keeps the key, as the device that made it does.
export async function unlockWithKey(userId: string, meta: BackupMeta, input: string): Promise<void> {
  const digits = await parseRecoveryKey(input);
  const master = await masterKey(recoverySecret(digits), fromB64(meta.salt), userId);
  if (!sameCheck(await keyCheck(master), meta.check)) throw new CloudBackupError("cloudBackup.wrongKey");
  await keep({ v: 1, userId, master, mode: "key", salt: meta.salt, check: meta.check, prf: null, at: Date.now() });
}

// Opens it with the passkey it was locked with: one tap.
export async function unlockWithPasskey(userId: string, meta: BackupMeta): Promise<void> {
  if (!meta.prf) throw new CloudBackupError("cloudBackup.damaged");
  const got = await prfOf([meta.prf.id], fromB64(meta.prf.salt));
  if (got === "none") throw new CloudBackupError("cloudBackup.passkeyUnsupported");
  const master = await masterKey(got.out, fromB64(meta.salt), userId);
  got.out.fill(0);
  if (!sameCheck(await keyCheck(master), meta.check)) throw new CloudBackupError("cloudBackup.wrongPasskey");
  await keep({ v: 1, userId, master, mode: "passkey", salt: meta.salt, check: meta.check, prf: meta.prf, at: Date.now() });
}

// ----- A run in this tab, for the screens -----

export interface Progress {
  kind: "backup" | "restore";
  // backup: reading and sealing, then finishing. restore: checking, then downloading and putting the messages back.
  phase: "prepare" | "send" | "finish" | "fetch" | "done";
  // Of 1.
  fraction: number;
  // Sealed bytes sent or fetched so far, and the total when it is known.
  bytes: number;
  total: number | null;
}

let live: Progress | null = null;
const listeners = new Set<() => void>();

export function liveProgress(): Progress | null {
  return live;
}

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function tell(next: Progress | null) {
  live = next;
  for (const l of listeners) l();
}

// Work that runs one at a time across this browser's tabs. `wait: false` gives up at once when another tab is at it.
async function alone<T>(wait: boolean, work: () => Promise<T>): Promise<T | null> {
  if (typeof navigator === "undefined" || !navigator.locks) return work();
  return navigator.locks.request("parley-cloud-backup", { ifAvailable: !wait }, async (lock) => (lock ? work() : null)) as Promise<T | null>;
}

// ----- Making a backup -----

// Lines go to the compressor about this much at a time, and this many store entries are read at once.
const LINE_BATCH = 64 * 1024;
const PAGE = 400;
// The store entries that belong to this device alone: removals of imported chats still to be sent.
const LOCAL_ONLY = new Set(["vault:drops"]);

function withoutVideos(p: Payload): Payload {
  if (!p.media) return p;
  const media: NonNullable<Payload["media"]> = {};
  let dropped = false;
  for (const [id, m] of Object.entries(p.media)) {
    if (typeof m?.t === "string" && m.t.startsWith("video/")) dropped = true;
    else media[id] = m;
  }
  return dropped ? { ...p, media } : p;
}

const encoder = new TextEncoder();

// The backup's lines, as bytes, pulled a batch at a time so nothing waits in memory ahead of the upload.
function backupLines(header: BackupHeader, videos: boolean, onLine: () => void): ReadableStream<Uint8Array> {
  let stage: "header" | "plain" | "sessions" | "trailer" | "done" = "header";
  let after: string | null = null;
  const counts = { m: 0, s: 0 };
  return new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        let text = "";
        while (text.length < LINE_BATCH && stage !== "done") {
          if (stage === "header") {
            text += `${JSON.stringify(header)}\n`;
            stage = "plain";
          } else if (stage === "plain") {
            const page = await entriesPage("plain", after, PAGE);
            for (const [id, value] of page) {
              onLine();
              if (LOCAL_ONLY.has(id) || !value || typeof value !== "object") continue;
              const p = videos ? (value as Payload) : withoutVideos(value as Payload);
              text += `${JSON.stringify({ m: id, p })}\n`;
              counts.m += 1;
            }
            after = page.length ? page[page.length - 1][0] : after;
            if (page.length < PAGE) {
              stage = "sessions";
              after = null;
            }
          } else if (stage === "sessions") {
            const { rows, next, seen } = await exportInbound(after, PAGE);
            for (let i = 0; i < seen; i++) onLine();
            for (const s of rows) {
              text += `${JSON.stringify({ s })}\n`;
              counts.s += 1;
            }
            after = next;
            if (next === null) stage = "trailer";
          } else {
            text += `${JSON.stringify({ end: counts } satisfies BackupTrailer)}\n`;
            stage = "done";
          }
        }
        if (text) controller.enqueue(encoder.encode(text));
        if (stage === "done") controller.close();
      },
    },
    { highWaterMark: 0 },
  );
}

// Makes a backup now and sends it, part by part. The account's current backup stays on the server until this one is complete.
// Throws noKey when this device doesn't hold the backup's key. `wait: false` (automatic backups) skips when another tab is
// already backing up, and then returns null.
export async function backUp(userId: string, options: { videos: boolean; settings?: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean }; wait?: boolean; signal?: AbortSignal }): Promise<BackupMeta | null> {
  return alone(options.wait !== false, () => backUpAlone(userId, options));
}

async function backUpAlone(userId: string, options: { videos: boolean; settings?: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean }; signal?: AbortSignal }): Promise<BackupMeta> {
  const held = await heldKey(userId);
  if (!held) throw new CloudBackupError("cloudBackup.noKey");
  const { signal } = options;
  tell({ kind: "backup", phase: "prepare", fraction: 0, bytes: 0, total: null });
  let id: string | null = null;
  try {
    const total = Math.max(1, (await countOf("plain")) + (await inboundCount()));
    const compression: Compression = typeof CompressionStream === "function" ? "gzip" : "none";
    const dataSalt = randomBytes(SALT_BYTES);
    const madeAt = Date.now();
    const started = (await (
      await call("/api/backup", {
        method: "POST",
        signal,
        ...json({ version: CLOUD_BACKUP_VERSION, mode: held.mode, salt: held.salt, check: held.check, prf: held.prf, dataSalt: toB64(dataSalt), compression, madeAt, settings: options.settings }),
      })
    ).json()) as { id: string };
    id = started.id;
    const ctx: PartContext = { version: CLOUD_BACKUP_VERSION, userId, backupId: id, compression };
    const key = await dataKey(held.master, dataSalt);
    // How far it has got: the store entries read, and of the sealed bytes made so far, how many have gone (the part on its way
    // counted byte by byte). Reading runs at most a part ahead of the upload, so the smaller of the two is how far it really is.
    let read = 0;
    let made = 0;
    let sent = 0;
    let going = 0;
    let shown = 0;
    const report = (phase: Progress["phase"]) => {
      const up = made > 0 ? (sent + going) / made : 0;
      shown = Math.max(shown, Math.min(read / total, up) * 0.97);
      tell({ kind: "backup", phase, fraction: shown, bytes: sent + going, total: null });
    };
    const backupId = id;
    const writer = new PartWriter(key, ctx, async (sealed, n) => {
      made += sealed.length;
      await withRetry(() => {
        going = 0;
        return sendPart(`/api/backup/${backupId}/parts/${n}`, sealed, signal, (loaded) => {
          going = loaded;
          report("send");
        });
      }, signal);
      going = 0;
      sent += sealed.length;
      report("send");
    });
    const header: BackupHeader = { k: "parley-backup", v: CLOUD_BACKUP_VERSION, u: userId, id, at: madeAt, videos: options.videos };
    const lines = backupLines(header, options.videos, () => {
      read += 1;
      if (read % 200 === 0) report("prepare");
    });
    const stream = compression === "gzip" ? lines.pipeThrough(new CompressionStream("gzip") as unknown as TransformStream<Uint8Array, Uint8Array>) : lines;
    const reader = stream.getReader();
    for (;;) {
      if (signal?.aborted) throw new DOMException("stopped", "AbortError");
      const { done, value } = await reader.read();
      if (done) break;
      await writer.write(value);
    }
    const parts = await writer.flush();
    tell({ kind: "backup", phase: "finish", fraction: 0.98, bytes: sent, total: sent });
    const body = (await (await withRetry(() => call(`/api/backup/${backupId}`, { method: "POST", signal, ...json({ parts, size: sent }) }), signal)).json()) as { backup: BackupMeta };
    await setItem("kv", LAST, { id: body.backup.id, madeAt: body.backup.madeAt });
    tell({ kind: "backup", phase: "done", fraction: 1, bytes: sent, total: sent });
    return body.backup;
  } catch (err) {
    // A backup cut off halfway is dropped on the server; the one before it stays.
    if (id) void fetch(`/api/backup/${id}`, { method: "DELETE", credentials: "same-origin" }).catch(() => undefined);
    throw err instanceof CloudBackupError || (err as Error)?.name === "AbortError" ? err : new CloudBackupError("cloudBackup.failed");
  } finally {
    window.setTimeout(() => {
      if (live?.kind === "backup") tell(null);
    }, 1500);
  }
}

// ----- Restoring -----

export interface Restored {
  // Messages whose text came back (those this device didn't have), group sessions kept, and when the backup was made.
  messages: number;
  sessions: number;
  madeAt: number;
}

function isPayload(value: unknown): value is Payload {
  const p = value as Partial<Payload> | null;
  return !!p && typeof p === "object" && p.v === 1 && typeof p.body === "string" && !!p.meta && typeof p.meta === "object" && (p.media === undefined || (typeof p.media === "object" && p.media !== null));
}

// Restores the account's backup on this device, with the key it now holds (unlockWithKey or unlockWithPasskey first). Only text
// this device doesn't have is written, so nothing newer is replaced. Throws damaged when any part doesn't open or the stream
// doesn't add up, and newer or tooOld for a format this code can't read.
export async function restore(userId: string, meta: BackupMeta, signal?: AbortSignal): Promise<Restored> {
  const out = await alone(true, () => restoreAlone(userId, meta, signal));
  return out!;
}

async function restoreAlone(userId: string, meta: BackupMeta, signal?: AbortSignal): Promise<Restored> {
  const problem = versionProblem(meta.version);
  if (problem) throw new CloudBackupError(problem);
  const held = await heldKey(userId);
  if (!held || held.check !== meta.check) throw new CloudBackupError("cloudBackup.noKey");
  const ctx: PartContext = { version: meta.version, userId, backupId: meta.id, compression: meta.compression };
  const key = await dataKey(held.master, fromB64(meta.dataSalt));
  let fetched = 0;
  let arriving = 0;
  const report = () => tell({ kind: "restore", phase: "fetch", fraction: Math.min(0.98, meta.size ? (fetched + arriving) / meta.size : 0), bytes: fetched + arriving, total: meta.size });
  tell({ kind: "restore", phase: "prepare", fraction: 0, bytes: 0, total: meta.size });
  let n = 0;
  const parts = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (n >= meta.parts) {
          controller.close();
          return;
        }
        const index = n++;
        const sealed = await withRetry(() => {
          arriving = 0;
          return fetchPart(`/api/backup/${meta.id}/parts/${index}`, signal, (loaded) => {
            arriving = loaded;
            report();
          });
        }, signal);
        const data = await openPart(key, ctx, index, index === meta.parts - 1, sealed);
        arriving = 0;
        fetched += sealed.length;
        report();
        if (data.length) controller.enqueue(data);
      },
    },
    { highWaterMark: 0 },
  );
  const bytes = meta.compression === "gzip" ? parts.pipeThrough(new DecompressionStream("gzip") as unknown as TransformStream<Uint8Array, Uint8Array>) : parts;
  const reader = bytes.pipeThrough(new TextDecoderStream() as unknown as TransformStream<Uint8Array, string>).getReader();

  let header: BackupHeader | null = null;
  let trailer: BackupTrailer["end"] | null = null;
  const seen = { m: 0, s: 0 };
  const result = { messages: 0, sessions: 0 };
  let texts: { id: string; p: Payload }[] = [];
  let sessions: BackupSession[] = [];
  const flush = async () => {
    if (texts.length) result.messages += await rememberPlainMany(texts);
    if (sessions.length) result.sessions += await importInbound(sessions);
    texts = [];
    sessions = [];
  };
  const line = async (text: string) => {
    if (!text) return;
    let value: Record<string, unknown>;
    try {
      value = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new CloudBackupError("cloudBackup.damaged");
    }
    if (!header) {
      header = checkHeader(value, ctx, meta.madeAt);
      return;
    }
    if (trailer) throw new CloudBackupError("cloudBackup.damaged");
    if (typeof value.m === "string" && value.m.length > 0 && value.m.length <= 200 && isPayload(value.p)) {
      texts.push({ id: value.m, p: value.p });
      seen.m += 1;
      if (texts.length >= 500) await flush();
    } else if (value.s && typeof value.s === "object") {
      sessions.push(value.s as BackupSession);
      seen.s += 1;
      if (sessions.length >= 200) await flush();
    } else if (value.end && typeof value.end === "object") {
      trailer = value.end as BackupTrailer["end"];
    } else {
      throw new CloudBackupError("cloudBackup.damaged");
    }
  };

  try {
    let rest = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      rest += value;
      let start = 0;
      for (let at = rest.indexOf("\n"); at !== -1; at = rest.indexOf("\n", start)) {
        await line(rest.slice(start, at));
        start = at + 1;
      }
      rest = rest.slice(start);
    }
    await line(rest);
    await flush();
  } catch (err) {
    if (err instanceof CloudBackupError || (err as Error)?.name === "AbortError") throw err;
    // The decompressor refusing what a part held: it was sealed by us, so it was damaged before sealing.
    throw new CloudBackupError("cloudBackup.damaged");
  } finally {
    window.setTimeout(() => {
      if (live?.kind === "restore") tell(null);
    }, 1500);
  }
  const end = trailer as BackupTrailer["end"] | null;
  if (!header || !end || end.m !== seen.m || end.s !== seen.s) throw new CloudBackupError("cloudBackup.damaged");
  tell({ kind: "restore", phase: "done", fraction: 1, bytes: fetched, total: meta.size });
  return { ...result, madeAt: (header as BackupHeader).at };
}

// ----- When a backup is due -----

const DAY = 24 * 3_600_000;
const EVERY: Record<Exclude<BackupFrequency, "off">, number> = { daily: DAY, weekly: 7 * DAY, monthly: 30 * DAY };
// A backup counts as due a little early, so a daily one made at 9:05 isn't put off to the next day by one made at 9:10.
const EARLY = 60 * 60_000;

export function nextDue(settings: BackupSettings | null, backup: BackupMeta | null): number | null {
  if (!settings || settings.frequency === "off") return null;
  if (!backup?.completedAt) return 0;
  return backup.completedAt + EVERY[settings.frequency] - EARLY;
}

// Whether the server lists an older backup than the last one this device made: a server handing back an old copy. The device
// that made the newer one then backs up again at once, and the screen says why.
export function olderOnServer(status: BackupStatus, last: { id: string; madeAt: number } | null): boolean {
  return !!last && !!status.backup && status.backup.id !== last.id && status.backup.madeAt < last.madeAt && status.settings?.deviceId === status.device;
}

type Connection = EventTarget & { type?: string };
function connection(): Connection | undefined {
  return typeof navigator === "undefined" ? undefined : (navigator as Navigator & { connection?: Connection }).connection;
}

// Only some phone browsers say which network they're on (Chrome on Android and the Android app), so Wi-Fi only is shown there.
export function canTellNetwork(): boolean {
  return typeof connection()?.type === "string";
}

async function batteryLow(): Promise<boolean> {
  const getBattery = (navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> }).getBattery;
  if (typeof getBattery !== "function") return false;
  try {
    const b = await getBattery.call(navigator);
    return !b.charging && b.level < 0.15;
  } catch {
    return false;
  }
}

// Automatic backups while Parley is open, on the device that makes them: checked a little after the app opens, every half hour,
// and when the network comes back. A backup is made when one is due (Settings → Chats → Chat backup), not on mobile data when
// Wi-Fi only is on, and not on a low battery. Another device of the account takes over only once the one that made them has
// signed out. The web can't wake a closed tab, so nothing runs while Parley is closed (README, Chat backup). Returns a stop.
export function autoBackups(userId: string): () => void {
  let stopped = false;
  let running = false;
  const check = async () => {
    if (stopped || running || navigator.onLine === false) return;
    running = true;
    try {
      if (!(await heldKey(userId))) return;
      const status = await backupStatus();
      const s = status.settings;
      if (!s || stopped) return;
      if (s.deviceId !== status.device && s.deviceLive) return;
      const due = nextDue(s, status.backup);
      const behind = olderOnServer(status, await lastMade());
      if (!behind && (due === null || Date.now() < due)) return;
      if (s.wifiOnly && connection()?.type === "cellular") return;
      if (await batteryLow()) return;
      await backUp(userId, { videos: s.videos, wait: false });
    } catch (err) {
      console.warn("[backup] the automatic backup didn't run:", err);
    } finally {
      running = false;
    }
  };
  const first = window.setTimeout(() => void check(), 20_000);
  const every = window.setInterval(() => void check(), 30 * 60_000);
  const online = () => void check();
  window.addEventListener("online", online);
  return () => {
    stopped = true;
    window.clearTimeout(first);
    window.clearInterval(every);
    window.removeEventListener("online", online);
  };
}
