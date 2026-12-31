// Ask your PDFs: a question answered from the PDFs in one's chats, by the page that says so. It all happens on this device. A
// worker (public/pdf/ask-1, native/pdf: the same reader and finder as the app's) reads each PDF's words and where they stand
// once, they are kept in this browser's own store beside the messages (cleared with it at sign-out, and with the message), and a
// question is looked for in them. No model and no network: a PDF not on this device yet is fetched as opening it would.

import { getItem, setItem, deleteItem } from "@/lib/e2e/store";
import { isOnDevice, readDevice } from "@/lib/media-cache";
import type { Id, Message } from "@/lib/types";

const ASK = "/pdf/ask-1/";
const mediaIdOf = (src: string) => src.split("/").pop() ?? "";
// A line on a page: its words, its box, and where each letter starts, in ten-thousandths of the page.
type Line = [text: string, x: number, y: number, w: number, h: number, at: number[]];
export type PdfPageWords = { w: number; h: number; l: Line[] };
export type PdfBox = [x: number, y: number, w: number, h: number];
type Found = { doc: number; page: number; text: string; answer: string; line: PdfBox[]; mark: PdfBox[]; score: number; sure: boolean };

// A PDF in a chat, and a place in one that answers. Kept with the conversation, so an answer is there when it's opened again.
export type PdfDoc = { chatId: Id; messageId: Id; src: string; name: string; size?: number; at: number };
export type PdfHit = {
  chatId: Id;
  messageId: Id;
  src: string;
  name: string;
  size?: number;
  // From 1; how many pages there are; and the page's shape.
  page: number;
  pages: number;
  shape: { w: number; h: number };
  text: string;
  answer: string;
  line: PdfBox[];
  mark: PdfBox[];
  sure: boolean;
  score: number;
};

class Reader {
  private worker = new Worker(`${ASK}worker.js`);
  private wait = new Map<number, { ok: (v: unknown) => void; no: (e: Error) => void }>();
  private n = 0;
  constructor() {
    this.worker.onmessage = ({ data }: MessageEvent<{ id: number; said?: unknown; error?: string }>) => {
      const w = this.wait.get(data.id);
      this.wait.delete(data.id);
      if (data.error) w?.no(new Error(data.error));
      else w?.ok(data.said);
    };
    this.worker.onerror = () => this.end("worker");
  }
  end(why: string) {
    this.worker.terminate();
    for (const w of this.wait.values()) w.no(new Error(why));
    this.wait.clear();
    if (reader === this) reader = null;
  }
  // A PDF made to take for ever is given up on, with the worker reading it.
  say<T>(m: Record<string, unknown>, give: Transferable[], ms: number): Promise<T> {
    const id = ++this.n;
    return new Promise<T>((ok, no) => {
      const timer = setTimeout(() => this.end("slow"), ms);
      const done = <A>(f: (a: A) => void) => (a: A) => (clearTimeout(timer), f(a));
      this.wait.set(id, { ok: done(ok) as (v: unknown) => void, no: done(no) });
      this.worker.postMessage({ ...m, id }, give);
    });
  }
}
let reader: Reader | null = null;
let rest = 0;
function hand(): Reader {
  // Let go of a minute after the last question.
  window.clearTimeout(rest);
  rest = window.setTimeout(() => reader?.end("rest"), 60_000);
  return (reader ??= new Reader());
}

// The words of a PDF's bytes; none for one that is locked, broken or only pictures.
export async function wordsOfPdf(bytes: ArrayBuffer): Promise<PdfPageWords[]> {
  const said = await hand()
    .say<PdfPageWords[] | string>({ file: bytes }, [bytes], 25_000)
    .catch((e: Error) => {
      if (e.message === "slow") return "broken";
      throw e;
    });
  return typeof said === "string" ? [] : said;
}
export async function findInPdfs(q: string, docs: { name: string; pages: PdfPageWords[] }[]): Promise<Found[]> {
  return hand().say<Found[]>({ ask: { q, docs } }, [], 15_000);
}
export const hasWords = (pages: PdfPageWords[]) => pages.some((p) => p.l.length > 0);

// ----- The PDFs in one's chats -----

const isPdf = (m: Message) => m.kind === "document" && !m.deleted && !!m.meta.src && !m.meta.viewOnce && /\.pdf$/i.test(m.meta.name ?? "");
// The newest ones, one of each file however often it was sent.
const MOST = 80;
export function pdfsIn(chats: { id: Id }[], messages: Record<Id, Message[]>): PdfDoc[] {
  const seen = new Set<string>();
  const out: PdfDoc[] = [];
  for (const c of chats) for (const m of messages[c.id] ?? []) if (isPdf(m)) out.push({ chatId: c.id, messageId: m.id, src: m.meta.src!, name: (m.meta.name ?? "").replace(/\.pdf$/i, ""), size: m.meta.size, at: m.createdAt });
  return out
    .sort((a, b) => b.at - a.at)
    .filter((d) => {
      const key = `${d.name}|${d.size ?? d.src}`;
      return seen.has(key) ? false : (seen.add(key), true);
    })
    .slice(0, MOST);
}

// What is kept of a PDF once read: its words and a small picture of its first page.
export type Kept = { v: 1; pages: PdfPageWords[]; face?: string };
const key = (id: Id) => `pdf:${id}`;
const LIST = "pdf-list";
const held = new Map<Id, Kept>();

export async function keptPdf(id: Id): Promise<Kept | undefined> {
  const have = held.get(id) ?? (await getItem<Kept>("kv", key(id)));
  if (have?.v !== 1) return undefined;
  held.set(id, have);
  return have;
}
async function keep(id: Id, k: Kept) {
  held.set(id, k);
  await setItem("kv", key(id), k);
  const list = (await getItem<Id[]>("kv", LIST)) ?? [];
  if (!list.includes(id)) await setItem("kv", LIST, [...list, id]);
}
// The words of PDFs whose messages have gone (deleted, or disappeared in time) go too.
export async function sweepPdfs(alive: Set<Id>): Promise<void> {
  const list = (await getItem<Id[]>("kv", LIST)) ?? [];
  const gone = list.filter((id) => !alive.has(id));
  if (!gone.length) return;
  for (const id of gone) {
    held.delete(id);
    await deleteItem("kv", key(id));
  }
  await setItem("kv", LIST, list.filter((id) => alive.has(id)));
}

// ----- The files, a few held open for showing their pages -----

const files = new Map<string, Promise<ArrayBuffer>>();
export function pdfBytes(src: string): Promise<ArrayBuffer> {
  let f = files.get(src);
  if (!f) {
    f = fetch(src, { credentials: "same-origin" }).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.arrayBuffer();
    });
    f.catch(() => files.delete(src));
    files.set(src, f);
    if (files.size > 3) files.delete(files.keys().next().value!);
  }
  // Each reader takes the bytes for itself.
  return f.then((b) => b.slice(0));
}

// Up to this big it is fetched to be asked, on Wi-Fi; one already here is read up to a size that memory bears.
const FETCH_MAX = 25 * 1024 * 1024;
const READ_MAX = 60 * 1024 * 1024;

// Which PDFs can be asked now, and which wait to be fetched (mobile data, or too big to fetch unasked).
export async function sortPdfs(docs: PdfDoc[], wifi: boolean): Promise<{ now: PdfDoc[]; later: PdfDoc[] }> {
  await readDevice();
  const now: PdfDoc[] = [];
  const later: PdfDoc[] = [];
  for (const d of docs) {
    const size = d.size ?? 0;
    if (size > READ_MAX) continue;
    if ((await keptPdf(d.messageId)) || isOnDevice(mediaIdOf(d.src)) || (wifi && size <= FETCH_MAX)) now.push(d);
    else later.push(d);
  }
  return { now, later };
}

// Asks. `onRead` is told each PDF as it is ready (its picture joins the pile); `face` draws a first page's small picture.
export async function askPdfs(q: string, docs: PdfDoc[], opts: { signal: AbortSignal; face: (bytes: ArrayBuffer) => Promise<string | undefined>; onRead?: (d: PdfDoc, k: Kept) => void }): Promise<PdfHit[]> {
  const read: { d: PdfDoc; k: Kept }[] = [];
  let next = 0;
  const work = async () => {
    while (next < docs.length && !opts.signal.aborted) {
      const d = docs[next++];
      try {
        let k = await keptPdf(d.messageId);
        if (!k) {
          const bytes = await pdfBytes(d.src);
          const pages = await wordsOfPdf(bytes.slice(0));
          k = { v: 1, pages, face: await opts.face(bytes).catch(() => undefined) };
          if (opts.signal.aborted) return;
          await keep(d.messageId, k);
        }
        read.push({ d, k });
        opts.onRead?.(d, k);
      } catch {
        // Not here and no network, or gone from the server: the rest are asked.
      }
    }
  };
  await Promise.all([work(), work(), work()]);
  if (opts.signal.aborted) return [];
  read.sort((a, b) => b.d.at - a.d.at);
  const hits = await findInPdfs(q, read.map(({ d, k }) => ({ name: d.name, pages: k.pages })));
  return hits.map((h) => {
    const { d, k } = read[h.doc];
    const page = k.pages[h.page];
    return { chatId: d.chatId, messageId: d.messageId, src: d.src, name: d.name, size: d.size, page: h.page + 1, pages: k.pages.length, shape: { w: page.w, h: page.h }, text: h.text, answer: h.answer, line: h.line, mark: h.mark, sure: h.sure, score: h.score };
  });
}
