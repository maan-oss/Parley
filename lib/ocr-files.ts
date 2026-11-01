// The files that reading a scan's text (lib/ocr.ts) needs: Tesseract's worker, its engine and the language data. They are
// all served from Parley's own address by app/ocr/[tag]/[file]/route.ts, straight out of the installed packages, so reading
// a page never asks another site for anything. Shared by that route and lib/ocr.ts, so the two always agree on the names.

import tesseract from "tesseract.js/package.json";
import core from "tesseract.js-core/package.json";
import data from "@tesseract.js-data/eng/package.json";
import type { Lang } from "@/lib/i18n/languages";

// The packages' versions, in every address: the browser keeps each file for good, and new packages are new addresses.
export const OCR_TAG = `${tesseract.version}-${core.version}-${data.version}`;
export const OCR_BASE = `/ocr/${OCR_TAG}`;

// The languages Parley can read, by Tesseract's names: English, Parley's Indian interface languages, and Arabic. Each is
// small (1 to 2 MB; English 3 MB) and downloaded only by someone who reads Parley in that language. Hindi and Marathi are
// both Devanagari, Urdu and Arabic both Arabic script. Each is Tesseract's "best_int" data: the fast, compact models for its
// line reader (LSTM), the only engine the worker loads. The other interface languages' data is 5 to 20 MB a language.
export const OCR_LANGS = ["eng", "hin", "mar", "guj", "ben", "tel", "tam", "urd", "ara"] as const;
export type OcrLang = (typeof OCR_LANGS)[number];

const BY_INTERFACE: Partial<Record<Lang, OcrLang>> = { hi: "hin", mr: "mar", gu: "guj", bn: "ben", te: "tel", ta: "tam", ur: "urd", ar: "ara" };

// What a page is read in for someone using Parley in `lang`: their own language first, and English, which turns up on
// almost every form and letter. Every other interface language reads with English alone, which still finds Latin letters.
export function ocrLangsFor(lang: Lang): OcrLang[] {
  const own = BY_INTERFACE[lang];
  return own ? [own, "eng"] : ["eng"];
}

// The builds of Tesseract's engine the worker chooses between, fastest first, by what the phone's WebAssembly can do. Only
// the line-reader builds: the older engine isn't used, so its larger builds aren't served.
export const OCR_CORES = ["tesseract-core-relaxedsimd-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-lstm.wasm.js"] as const;
