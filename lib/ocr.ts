// Reading the words on scanned pages, on this device, so the PDF a scan makes can be searched and its text selected and
// copied (lib/scan.ts lays the words invisibly over each page). Tesseract (tesseract.js) does the reading in a worker of
// its own, so the screen keeps answering; its engine and the language data come from Parley's own address
// (lib/ocr-files.ts), and the language data is kept on the device after the first time. Nothing here is loaded until a scan
// is being sent (components/parley/doc-scanner.tsx imports this file then).

import type Tesseract from "tesseract.js";
import type { Lang } from "@/lib/i18n/languages";
import { OCR_BASE, OCR_TAG, ocrLangsFor } from "@/lib/ocr-files";
import type { ScanLine } from "@/lib/scan";

// How long reading may take before it gives up and the PDF goes without its words (the person can skip sooner): to load the
// engine and the languages (the first time, a download of about 4.5 MB, or 6 with a second language, so a slow connection
// gets a while), and to read one page.
const LOAD_LIMIT = 60_000;
const PAGE_LIMIT = 45_000;
// How sure Tesseract must be (out of 100) to keep what it read. Real words near a page's curled edge can score in the teens,
// so the bar for words is low; below it are specks and smudges. Marks with no letter or digit in them ("|", "©") are mostly
// the page's edge or a table's rules read as text, so they must be read clearly.
const MIN_CONFIDENCE = 10;
const MARK_CONFIDENCE = 70;
// The share of the progress the loading takes; the pages share the rest.
const LOAD_SHARE = 0.15;

export type ReadOptions = {
  // The person's interface language, which picks the language data (with English).
  lang: Lang;
  // Aborted when the person skips the reading or backs out: reading stops at once.
  signal: AbortSignal;
  // How far along the whole reading is, from 0 to 1.
  onProgress: (done: number) => void;
};

// The words on each page, in its picture's pixels, or null for a page not read. Never fails: a page that can't be read, a
// phone too slow, or a skip leaves the pages from there on without words, and the pages read so far keep theirs.
export async function readPages(pages: HTMLCanvasElement[], { lang, signal, onProgress: report }: ReadOptions): Promise<(ScanLine[] | null)[]> {
  const out: (ScanLine[] | null)[] = pages.map(() => null);
  if (!pages.length || signal.aborted || typeof WebAssembly !== "object" || typeof Worker !== "function") return out;
  // Progress is passed on a whole percent at a time (the worker reports far more often than the ring can show), and stops
  // once reading is over, so a message from the worker arriving late can't bring it back.
  let over = false;
  let shown = -1;
  const onProgress = (done: number) => {
    const percent = Math.round(Math.max(0, Math.min(1, done)) * 100);
    if (over || signal.aborted || percent === shown) return;
    shown = percent;
    report(percent / 100);
  };
  const caught: { thread: Worker | null } = { thread: null };
  // Every refusal from the worker lands here as well as on its own job: while the worker starts, a language that can't be
  // fetched is reported only this way.
  let refuse: (reason: unknown) => void = () => {};
  const refused = new Promise<never>((_, reject) => (refuse = reject));
  const stopped = new Promise<never>((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
  refused.catch(() => {});
  stopped.catch(() => {});
  let page = -1;
  let loaded = 0;
  try {
    // The package's own entry, which the bundler points at its browser parts (its "browser" field). It is CommonJS, so the
    // module's exports arrive as `default`, or as the namespace itself.
    const mod = (await import("tesseract.js")) as unknown as { default?: typeof Tesseract } & typeof Tesseract;
    const T = mod.default ?? mod;
    if (signal.aborted) return out;
    const ready = start(T, caught, ocrLangsFor(lang), {
      workerPath: `${OCR_BASE}/worker.min.js`,
      corePath: OCR_BASE,
      langPath: OCR_BASE,
      // Where the unpacked language data is kept on the device (IndexedDB), by version, so a new version is fetched anew.
      cachePath: `parley-ocr/${OCR_TAG}`,
      // The worker's script is Parley's own, so it starts straight from its address.
      workerBlobURL: false,
      gzip: true,
      logger: (m) => {
        if (m.status === "recognizing text") {
          if (page >= 0) onProgress(LOAD_SHARE + (1 - LOAD_SHARE) * ((page + Math.min(1, m.progress)) / pages.length));
          return;
        }
        loaded = Math.max(loaded, loadingStep(m.status, m.progress));
        onProgress(LOAD_SHARE * loaded);
      },
      errorHandler: (e) => refuse(e),
    });
    const worker = await within(Promise.race([ready, refused, stopped]), LOAD_LIMIT);
    for (let i = 0; i < pages.length; i++) {
      page = i;
      const { data } = await within(Promise.race([worker.recognize(pages[i], {}, { text: false, blocks: true }), refused, stopped]), PAGE_LIMIT);
      out[i] = linesOf(data);
      onProgress(LOAD_SHARE + (1 - LOAD_SHARE) * ((i + 1) / pages.length));
    }
  } catch {
    // Skipped, backed out of, too slow, or not readable here.
  } finally {
    // Stopped outright, wherever it had got to: its memory (the engine and the languages) goes with it.
    over = true;
    caught.thread?.terminate();
  }
  return out;
}

// tesseract.js hands its worker back only once the engine and languages have loaded, so a worker still loading (skipped,
// or stuck on a slow connection) couldn't otherwise be stopped. It makes the worker as the very first thing it does, so the
// worker is caught there, and the browser's own Worker is put straight back.
function start(T: typeof Tesseract, caught: { thread: Worker | null }, langs: string[], options: Partial<Tesseract.WorkerOptions>): Promise<Tesseract.Worker> {
  const Native = globalThis.Worker;
  globalThis.Worker = class extends Native {
    constructor(url: string | URL, opts?: WorkerOptions) {
      super(url, opts);
      caught.thread = this;
    }
  };
  try {
    return T.createWorker(langs, T.OEM.LSTM_ONLY, options);
  } finally {
    globalThis.Worker = Native;
  }
}

// How far the loading is, from 0 to 1, by the step tesseract.js reports: the engine, starting it, the languages (the long
// part on a first use), and starting the reader with them.
function loadingStep(status: string, progress: number): number {
  const p = Math.max(0, Math.min(1, progress || 0));
  if (status === "loading tesseract core") return 0.1 + 0.3 * p;
  if (status === "initializing tesseract") return 0.4 + 0.1 * p;
  if (status === "loading language traineddata") return 0.5 + 0.4 * p;
  if (status === "initializing api") return 0.9 + 0.1 * p;
  return 0;
}

// A promise, or a refusal once `ms` have gone by.
function within<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer = 0;
  return Promise.race([promise, new Promise<never>((_, reject) => (timer = window.setTimeout(() => reject(new Error("slow")), ms)))]).finally(() => window.clearTimeout(timer));
}

// The lines Tesseract found, with each word it is sure enough of. A paragraph it read right to left (Arabic, Urdu) marks its
// lines so, for the PDF to hold them the way viewers expect.
function linesOf(page: Tesseract.Page): ScanLine[] {
  const lines: ScanLine[] = [];
  for (const block of page.blocks ?? []) {
    for (const para of block.paragraphs) {
      for (const line of para.lines) {
        const words = line.words
          .filter((w) => w.text.trim() && w.confidence >= (/[\p{L}\p{N}]/u.test(w.text) ? MIN_CONFIDENCE : MARK_CONFIDENCE))
          .map((w) => ({ text: w.text.trim(), box: { x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 } }));
        if (words.length) lines.push({ box: { x0: line.bbox.x0, y0: line.bbox.y0, x1: line.bbox.x1, y1: line.bbox.y1 }, rtl: !para.is_ltr, words });
      }
    }
  }
  return lines;
}
