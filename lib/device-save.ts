// Writing this device's copy (lib/device-store.ts has the layout and the reading). Loaded the first time the app saves,
// which is after it has drawn, so the first scripts a page needs don't carry it.
import { SINGLE_KEYS } from "./sync";
import { clearStores, copySealed, done, fresh, open, savedCopy, setCopyCookie, setSavedCopy, SCHEMA, type Head, type Layout } from "./device-store";
import { pageAccount } from "./account-space";
import type { Message, State } from "./types";

// A chat's tail holds its newest messages. Once it passes TAIL_MAX, all but the newest TAIL_KEEP move into a chunk.
const TAIL_MAX = 400;
const TAIL_KEEP = 150;
const CHUNK_MAX = 500;

const chunkKey = (chatId: string, from: number) => `${chatId}\u0001${from}`;

function sameList(a: Message[] | undefined, b: Message[]): boolean {
  if (!a || a.length !== b.length) return false;
  for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function byTime(list: Message[]): Message[] {
  for (let i = 1; i < list.length; i++) if (list[i].createdAt < list[i - 1].createdAt) return [...list].sort((a, b) => a.createdAt - b.createdAt);
  return list;
}

// Saves the state as this device's copy: only the parts that changed since the last save. One transaction, so the cursor
// and what it describes are always saved together. Saves run one after another, each comparing against what the one
// before it wrote.
let saving: Promise<void> = Promise.resolve();
export function saveDeviceCopy(state: State, cursor: string, owner: string, now = Date.now()): Promise<void> {
  const run = saving.then(() => saveNow(state, cursor, owner, now));
  saving = run.catch(() => undefined);
  return run;
}

async function saveNow(state: State, cursor: string, owner: string, now: number): Promise<void> {
  if (copySealed() || typeof indexedDB === "undefined") return;
  // A page belongs to one account (lib/account-space.ts). A state of any other (a tab that hasn't yet reloaded after another
  // tab switched account) is never written into this account's copy.
  const page = pageAccount();
  if (page && page !== owner) return;
  let s = savedCopy();
  if (!s || s.owner !== owner) {
    // A copy of another account (or none read yet) is replaced whole.
    await clearStores();
    s = fresh(owner, true);
    setSavedCopy(s);
  }
  const meta = new Map<string, unknown>();
  const tails = new Map<string, Message[] | null>();
  const chunks = new Map<string, { chatId: string; from: number; messages: Message[] } | null>();

  for (const name of ["chats", "users", "statuses", "calls"] as const) {
    if (s.sections.get(name) !== state[name]) meta.set(name, state[name]);
  }
  const base = {} as Record<string, unknown>;
  let baseChanged = false;
  for (const key of SINGLE_KEYS) {
    base[key] = state[key];
    if (s.base[key] !== state[key]) baseChanged = true;
  }
  if (baseChanged) meta.set("base", base);

  let layoutChanged = false;
  const layout: Layout = { ...s.layout };
  for (const [chatId, source] of Object.entries(state.messages)) {
    if (s.sources.get(chatId) === source) continue;
    const list = byTime(source.filter((m) => m.ticks !== "sending"));
    const lay = layout[chatId] ? { tail: layout[chatId].tail, chunks: [...layout[chatId].chunks] } : { tail: -Infinity, chunks: [] as number[] };
    let tail = list.filter((m) => m.createdAt >= lay.tail);
    // A tail that has grown long gives its older part to a new chunk.
    if (tail.length > TAIL_MAX) {
      const cut = tail[tail.length - TAIL_KEEP].createdAt;
      const moved = tail.filter((m) => m.createdAt < cut);
      if (moved.length) {
        const from = Number.isFinite(lay.tail) ? lay.tail : moved[0].createdAt;
        lay.chunks.push(from);
        lay.tail = cut;
        tail = tail.filter((m) => m.createdAt >= cut);
        chunks.set(chunkKey(chatId, from), { chatId, from, messages: moved });
      }
    }
    if (!sameList(s.tails.get(chatId), tail)) tails.set(chatId, tail);
    // Older messages go to the chunk whose range holds them; ones older than every chunk start new chunks. Until the chunks
    // have been read back, they are left as they are.
    if (s.chunksRead) {
      const older = list.filter((m) => m.createdAt < lay.tail);
      const groups = new Map<number, Message[]>();
      const before: Message[] = [];
      const starts = [...lay.chunks].sort((a, b) => a - b);
      for (const m of older) {
        let from: number | undefined;
        for (const start of starts) if (start <= m.createdAt) from = start;
        if (from === undefined) before.push(m);
        else (groups.get(from) ?? groups.set(from, []).get(from)!).push(m);
      }
      for (let i = 0; i < before.length; i += CHUNK_MAX) {
        const part = before.slice(i, i + CHUNK_MAX);
        groups.set(part[0].createdAt, [...part, ...(groups.get(part[0].createdAt) ?? [])]);
        if (!starts.includes(part[0].createdAt)) starts.push(part[0].createdAt);
      }
      const keptStarts: number[] = [];
      for (const from of starts.sort((a, b) => a - b)) {
        const key = chunkKey(chatId, from);
        const group = groups.get(from) ?? [];
        if (chunks.has(key)) {
          keptStarts.push(from);
          continue;
        }
        if (group.length === 0) {
          if (s.chunks.has(key)) chunks.set(key, null);
          continue;
        }
        keptStarts.push(from);
        if (!sameList(s.chunks.get(key), group)) chunks.set(key, { chatId, from, messages: group });
      }
      lay.chunks = keptStarts;
    }
    if (!layout[chatId] || layout[chatId].tail !== lay.tail || layout[chatId].chunks.join() !== lay.chunks.join()) {
      layout[chatId] = lay;
      layoutChanged = true;
    }
  }
  // Chats whose messages are gone from the state take their records with them.
  for (const chatId of [...s.sources.keys()]) {
    if (Object.hasOwn(state.messages, chatId)) continue;
    if (s.tails.has(chatId)) tails.set(chatId, null);
    if (s.chunksRead) for (const from of layout[chatId]?.chunks ?? []) chunks.set(chunkKey(chatId, from), null);
    if (s.chunksRead || !layout[chatId]?.chunks.length) {
      delete layout[chatId];
      layoutChanged = true;
    }
  }
  if (layoutChanged) meta.set("layout", layout);
  meta.set("head", { v: SCHEMA, owner, cursor, savedAt: now } satisfies Head);

  const db = await open();
  if (copySealed()) return;
  const tx = db.transaction(["meta", "tails", "chunks"], "readwrite");
  const metaStore = tx.objectStore("meta");
  const tailStore = tx.objectStore("tails");
  const chunkStore = tx.objectStore("chunks");
  for (const [key, value] of meta) metaStore.put(value, key);
  for (const [chatId, list] of tails) {
    if (list) tailStore.put(list, chatId);
    else tailStore.delete(chatId);
  }
  for (const [key, value] of chunks) {
    if (value) chunkStore.put(value, key);
    else chunkStore.delete(key);
  }
  await done(tx);
  // Written: remember it, so the next save compares against what is on the device now.
  for (const name of ["chats", "users", "statuses", "calls"] as const) s.sections.set(name, state[name]);
  for (const key of SINGLE_KEYS) s.base[key] = state[key];
  for (const [chatId, list] of tails) {
    if (list) s.tails.set(chatId, list);
    else s.tails.delete(chatId);
  }
  for (const [key, value] of chunks) {
    if (value) s.chunks.set(key, value.messages);
    else s.chunks.delete(key);
  }
  for (const chatId of [...s.sources.keys()]) if (!Object.hasOwn(state.messages, chatId)) s.sources.delete(chatId);
  for (const [chatId, source] of Object.entries(state.messages)) s.sources.set(chatId, source);
  s.layout = layout;
  setCopyCookie(owner);
}
