// Unit checks for the scanner's PDF (lib/scan.ts writePdf): the words read off a page lie over it as invisible text that a
// PDF reader finds where the word is, in English, Hindi and Arabic (in reading order), and a page without words is the
// picture alone. Read back with pdf.js, the engine Parley's own viewer uses. No server needed:
//   node --experimental-strip-types e2e/scan-pdf.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { writePdf } from "../lib/scan.ts";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const jpeg = new Uint8Array(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "scan", "page-on-table.jpg")));
const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
// A line from its top and bottom and its words, each [text, left, right], in reading order.
const line = (y0, y1, words, rtl = false) => {
  const xs = words.flatMap(([, a, b]) => [a, b]);
  return { box: box(Math.min(...xs), y0, Math.max(...xs), y1), rtl, words: words.map(([text, x0, x1]) => ({ text, box: box(x0, y0 + 2, x1, y1 - 2) })) };
};
const lines = [
  line(160, 200, [["Rental", 525, 640], ["agreement", 652, 795]]),
  line(300, 330, [["किराया", 500, 600], ["समझौता", 615, 740]]),
  // Right to left: the first word is on the right.
  line(400, 430, [["اتفاقية", 700, 800], ["إيجار", 560, 660]], true),
];
const W = 595.28;
const H = Math.round((1200 / 1600) * W * 100) / 100;
const k = W / 1600;

const bytes = async (blob) => new Uint8Array(await blob.arrayBuffer());
const withWords = await bytes(await writePdf([{ jpeg, width: 1600, height: 1200, lines }, { jpeg, width: 1600, height: 1200, lines: null }]));
const plain = await bytes(await writePdf([{ jpeg, width: 1600, height: 1200, lines: null }]));

const doc = await pdfjs.getDocument({ data: withWords.slice(), verbosity: 0 }).promise;
check(doc.numPages === 2, "the PDF has both pages", `${doc.numPages}`);
const first = (await (await doc.getPage(1)).getTextContent()).items.filter((it) => it.str.trim());
const words = first.map((it) => it.str);
const all = words.join(" ");
check(all.includes("Rental agreement"), "English words are found, with the space between them", JSON.stringify(words));
check(all.includes("किराया समझौता"), "Hindi words are found as written", JSON.stringify(words));
check(words.includes("اتفاقية") && words.includes("إيجار"), "Arabic words come out in reading order, not reversed", JSON.stringify(words));
const rental = first.find((it) => it.str.startsWith("Rental"));
const near = (a, b, by = 1) => Math.abs(a - b) <= by;
check(
  !!rental && near(rental.transform[4], 525 * k) && near(rental.transform[5], H - 200 * k) && near(rental.height, 40 * k),
  "a word sits where it was read: its left edge, its line's foot and its line's height",
  rental ? `x ${rental.transform[4]}, y ${rental.transform[5]}, h ${rental.height}` : "not found",
);
check(!!rental && near(rental.transform[4] + rental.width, 795 * k, 2), "a line's words stretch to its right edge", rental ? `${rental.transform[4] + rental.width} vs ${795 * k}` : "");
const second = (await (await doc.getPage(2)).getTextContent()).items.filter((it) => it.str.trim());
check(second.length === 0, "a page without words has no text");

// The words are never painted: every text object is in render mode 3.
const latin = Buffer.from(withWords).toString("latin1");
const streams = [...latin.matchAll(/\/Filter \/FlateDecode \/Length (\d+) >>\nstream\n/g)].map((m) => {
  const at = m.index + m[0].length;
  try {
    return zlib.inflateSync(Buffer.from(withWords.subarray(at, at + Number(m[1])))).toString("latin1");
  } catch {
    return "";
  }
});
const content = streams.find((s) => s.includes(" Tj"));
check(!!content && /BT\n3 Tr\n/.test(content) && !/\b[0-2] Tr\b/.test(content), "the text is invisible (render mode 3)");
check(/\/Subtype \/Type0 \/BaseFont \/GlyphLessFont \/Encoding \/Identity-H/.test(latin) && /\/FontFile2 /.test(latin) && /\/ToUnicode /.test(latin), "the font is embedded, with its codes mapped back to letters");

const bare = Buffer.from(plain).toString("latin1");
check(!bare.includes("/Font") && (await pdfjs.getDocument({ data: plain.slice(), verbosity: 0 }).promise).numPages === 1, "a scan without words is the picture alone, with no font");

console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
