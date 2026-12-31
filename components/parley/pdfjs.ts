import type { PDFDocumentProxy } from "pdfjs-dist";
import { pdfBytes } from "@/lib/pdf-ask";

// pdf.js, loaded once, with its worker started from the same build.
let lib: Promise<typeof import("pdfjs-dist")> | null = null;
// The legacy build: the modern one leans on JavaScript that phones' web views don't have yet (Map.getOrInsertComputed).
export function pdfjs() {
  lib ??= (import("pdfjs-dist/legacy/build/pdf.mjs") as Promise<typeof import("pdfjs-dist")>).then((m) => {
    // Served by app/pdf-worker.mjs/route.ts; the version in the address keeps the cached copy right.
    m.GlobalWorkerOptions.workerSrc = `/pdf-worker.mjs?v=${m.version}`;
    return m;
  });
  return lib;
}

export const pdfjsLoaded = () => lib;

// ----- One page as a picture, for an answer found in it (pdf-answer.tsx) -----

// The last few PDFs shown stay open, so stepping between answers in one doesn't read it again.
const open = new Map<string, Promise<PDFDocumentProxy>>();
async function openDoc(bytes: ArrayBuffer): Promise<PDFDocumentProxy> {
  return (await pdfjs()).getDocument({ data: new Uint8Array(bytes), enableXfa: false }).promise;
}
function docOf(src: string): Promise<PDFDocumentProxy> {
  let d = open.get(src);
  if (!d) {
    d = pdfBytes(src).then(openDoc);
    d.catch(() => open.delete(src));
    open.set(src, d);
    if (open.size > 3) {
      const [first, old] = open.entries().next().value!;
      open.delete(first);
      void old.then((x) => x.loadingTask.destroy()).catch(() => undefined);
    }
  }
  return d;
}

const MOST_PIXELS = 5_500_000;
async function draw(doc: PDFDocumentProxy, n: number, width: number, dpr: number): Promise<HTMLCanvasElement> {
  const p = await doc.getPage(n);
  const one = p.getViewport({ scale: 1 });
  const k = Math.min((width / one.width) * dpr, Math.sqrt(MOST_PIXELS / (one.width * one.height)));
  const viewport = p.getViewport({ scale: k });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await p.render({ canvas, viewport }).promise;
  return canvas;
}
// A page `width` CSS pixels wide, sharp on this screen.
export async function drawPage(src: string, n: number, width: number): Promise<HTMLCanvasElement> {
  return draw(await docOf(src), n, width, Math.min(window.devicePixelRatio || 1, 3));
}
// A PDF's first page, small enough to keep: what goes past while it is being looked through.
export async function drawFace(bytes: ArrayBuffer): Promise<string | undefined> {
  const doc = await openDoc(bytes);
  try {
    const url = (await draw(doc, 1, 200, 1)).toDataURL("image/webp", 0.72);
    return url.startsWith("data:image/") ? url : undefined;
  } finally {
    void doc.loadingTask.destroy();
  }
}
