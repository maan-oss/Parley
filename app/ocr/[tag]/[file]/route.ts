import { readFile } from "node:fs/promises";
import path from "node:path";
import { OCR_CORES, OCR_LANGS, OCR_TAG } from "@/lib/ocr-files";

// Reading a scan's text on the device (lib/ocr.ts) loads Tesseract's worker, its engine and the language data from here,
// out of the installed packages, instead of from a CDN: nothing about a scan reaches another site. The tag in the address
// names the packages' versions, so each file is cached for good and new packages are new addresses. Only the files named
// in lib/ocr-files.ts are served.
const JS = "text/javascript; charset=utf-8";

function fileFor(name: string): { at: string; type: string } | null {
  const modules = path.join(process.cwd(), "node_modules");
  if (name === "worker.min.js") return { at: path.join(modules, "tesseract.js", "dist", "worker.min.js"), type: JS };
  if ((OCR_CORES as readonly string[]).includes(name)) return { at: path.join(modules, "tesseract.js-core", name), type: JS };
  const lang = /^([a-z_]+)\.traineddata\.gz$/.exec(name)?.[1];
  // Sent as the gzip file it is: the worker unpacks it itself, so the browser must not.
  if (lang && (OCR_LANGS as readonly string[]).includes(lang)) return { at: path.join(modules, "@tesseract.js-data", lang, "4.0.0_best_int", name), type: "application/octet-stream" };
  return null;
}

export async function GET(_request: Request, { params }: { params: Promise<{ tag: string; file: string }> }) {
  const { tag, file } = await params;
  const found = tag === OCR_TAG ? fileFor(file) : null;
  if (!found) return new Response(null, { status: 404 });
  let body: Buffer;
  try {
    // The name was matched against the list above, so the path can't leave the packages. The comment stops the bundler
    // from tracing the whole project because of a path it can't see statically.
    body = await readFile(/*turbopackIgnore: true*/ found.at);
  } catch {
    return new Response(null, { status: 404 });
  }
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": found.type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
