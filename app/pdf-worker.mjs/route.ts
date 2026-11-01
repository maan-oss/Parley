import { readFile } from "node:fs/promises";
import path from "node:path";

// pdf.js's worker for the document viewer (components/parley/document-viewer.tsx), served from the installed package rather than
// bundled: the bundler's worker wrapper can't start pdf.js's module worker. The viewer asks for it with the package's
// version in the address, so it is cached for good and a new version is a new address.
let script: Promise<string> | null = null;

export async function GET() {
  script ??= readFile(path.join(process.cwd(), "node_modules", "pdfjs-dist", "legacy", "build", "pdf.worker.min.mjs"), "utf8");
  return new Response(await script, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
