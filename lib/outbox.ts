// Changes that haven't reached the server yet, kept on this browser so a reload doesn't lose them. Text messages stay
// until the server has them: one that was refused, or couldn't be sent, is marked failed and waits for a Retry after a
// reload rather than going again by itself. Settings changes (the language, the theme and the like) stay until the
// server has them, and are sent again after a reload. A photo, video, voice message or file sent without a network waits
// the same way: its files sealed and kept on this device (components/parley/upload.ts), and the message, as it will go,
// in a third list until its files are on the server and it has joined the text list. All three lists are part of this
// browser's encryption store, so sign-out clears them too.
import { getItem, setItem } from "@/lib/e2e/store";
import type { Op } from "@/lib/ops";
import type { Message } from "@/lib/types";

type InsertOp = Extract<Op, { type: "insert" }>;
type SettingsOp = Extract<Op, { type: "settings" }>;
interface PendingSend {
  op: InsertOp;
  failed: boolean;
}
interface PendingSetting {
  key: string;
  op: SettingsOp;
}

const KEY = "pending";
const SETTINGS_KEY = "pendingSettings";
const UPLOADS_KEY = "pendingUploads";
let chain: Promise<unknown> = Promise.resolve();

// Writes are queued one after another, for both lists, so a change never overwrites another that is still being saved.
function change<T>(kvKey: string, fn: (list: T[]) => T[]): Promise<void> {
  const run = chain.then(async () => {
    const list = (await getItem<T[]>("kv", kvKey)) ?? [];
    await setItem("kv", kvKey, fn(list));
  });
  chain = run.catch(() => undefined);
  return run;
}

// A message with files is not kept: its files live only in this browser's memory until they are on the server.
export function keepsAcrossReload(op: Op): op is InsertOp {
  return op.type === "insert" && !JSON.stringify(op.message.meta).includes("blob:");
}

export function keepPending(op: InsertOp): Promise<void> {
  return change<PendingSend>(KEY, (list) => [...list.filter((p) => p.op.message.id !== op.message.id), { op, failed: false }]);
}

export function markPendingFailed(id: string): Promise<void> {
  return change<PendingSend>(KEY, (list) => list.map((p) => (p.op.message.id === id ? { ...p, failed: true } : p)));
}

export function forgetPending(id: string): Promise<void> {
  return change<PendingSend>(KEY, (list) => list.filter((p) => p.op.message.id !== id));
}

export async function pendingSends(): Promise<PendingSend[]> {
  await chain;
  return (await getItem<PendingSend[]>("kv", KEY)) ?? [];
}

// `key` names one change, so it can be taken back once the server has it.
export function keepPendingSetting(key: string, op: SettingsOp): Promise<void> {
  return change<PendingSetting>(SETTINGS_KEY, (list) => [...list, { key, op }]);
}

export function forgetPendingSetting(key: string): Promise<void> {
  return change<PendingSetting>(SETTINGS_KEY, (list) => list.filter((p) => p.key !== key));
}

export async function pendingSettings(): Promise<PendingSetting[]> {
  await chain;
  return (await getItem<PendingSetting[]>("kv", SETTINGS_KEY)) ?? [];
}

// ----- Messages whose files wait on this device -----

// The message as it will go (its meta points at its files, /media/<id>), and the files of it that wait here. `paused`: Pause
// on its ring; it stays paused after a reload until Resume, as a large send does (lib/outgoing-files.ts).
export interface PendingUpload {
  message: Message;
  files: string[];
  paused?: boolean;
}

export function keepPendingUpload(p: PendingUpload): Promise<void> {
  return change<PendingUpload>(UPLOADS_KEY, (list) => [...list.filter((x) => x.message.id !== p.message.id), p]);
}

export function markPendingUploadPaused(id: string, paused: boolean): Promise<void> {
  return change<PendingUpload>(UPLOADS_KEY, (list) => list.map((x) => (x.message.id === id && !!x.paused !== paused ? { ...x, paused } : x)));
}

export function forgetPendingUpload(id: string): Promise<void> {
  return change<PendingUpload>(UPLOADS_KEY, (list) => list.filter((x) => x.message.id !== id));
}

export async function pendingUploads(): Promise<PendingUpload[]> {
  await chain;
  return (await getItem<PendingUpload[]>("kv", UPLOADS_KEY)) ?? [];
}
