// The ZIP writer (lib/server/zip.ts), checked with two independent readers, Python's zipfile and unzip. Three archives:
// a classic one, one with the ZIP64 records forced on, and one with more files than the classic format allows, which
// gets ZIP64 end records on its own. Each must read back with every CRC right and every file's content intact, and the
// classic one must carry no ZIP64 records. Starts no server. Run with:
//   node --experimental-strip-types e2e/zip-format.mjs
// It needs python3 and unzip on the path.
import { zipStream } from "../lib/server/zip.ts";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "zip-format");
fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const CHECKER = `
import json, sys, zipfile
archive, expect_path = sys.argv[1], sys.argv[2]
expect = json.load(open(expect_path))
with zipfile.ZipFile(archive) as z:
    bad = z.testzip()
    if bad is not None:
        sys.exit("CRC failed for " + bad)
    names = z.namelist()
    if len(names) != expect["count"]:
        sys.exit("%d entries, expected %d" % (len(names), expect["count"]))
    for name, text in expect["samples"].items():
        if z.read(name).decode() != text:
            sys.exit("wrong content in " + name)
print("OK")
`;
const checkerPath = path.join(OUT, "check.py");
fs.writeFileSync(checkerPath, CHECKER);

const enc = new TextEncoder();
const ZIP64_LOCATOR = Buffer.from([0x50, 0x4b, 0x06, 0x07]);

// The whole archive, as the export route sends it.
async function archiveOf(entries, options) {
  const reader = zipStream(entries, options).getReader();
  const chunks = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}

const cases = [
  { label: "a classic archive", count: 3, options: {}, zip64: false },
  { label: "an archive with ZIP64 records forced on", count: 3, options: { zip64: true }, zip64: true },
  { label: "an archive with more files than the classic format allows", count: 70_000, options: {}, zip64: true },
];

for (const [i, c] of cases.entries()) {
  const entries = Array.from({ length: c.count }, (_, n) => ({
    name: `files/file-${n}.txt`,
    data: () => enc.encode(`file ${n}\n`),
  }));
  const bytes = await archiveOf(entries, c.options);
  const file = path.join(OUT, `case-${i}.zip`);
  fs.writeFileSync(file, bytes);
  const samples = {};
  for (const n of [0, 65_535, c.count - 1]) if (n < c.count) samples[`files/file-${n}.txt`] = `file ${n}\n`;
  const expectPath = path.join(OUT, `expect-${i}.json`);
  fs.writeFileSync(expectPath, JSON.stringify({ count: c.count, samples }));

  const hasLocator = bytes.includes(ZIP64_LOCATOR);
  log(hasLocator === c.zip64, `${c.label}: ZIP64 records ${c.zip64 ? "present" : "absent"}`);

  let python = "";
  try {
    python = execFileSync("python3", ["-I", checkerPath, file, expectPath], { encoding: "utf8" }).trim();
  } catch (err) {
    python = String(err.stderr || err.message).trim();
  }
  log(python === "OK", `${c.label}: python zipfile reads every file back`, python === "OK" ? "" : python.split("\n").pop());

  let unzipOk = true;
  let unzipNote = "";
  try {
    execFileSync("unzip", ["-tq", file], { encoding: "utf8", stdio: "pipe" });
  } catch (err) {
    unzipOk = false;
    unzipNote = String(err.stdout || err.stderr || err.message).trim().split("\n").pop();
  }
  log(unzipOk, `${c.label}: unzip finds no errors`, unzipNote);
}

console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
