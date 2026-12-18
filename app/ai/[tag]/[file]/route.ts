import { readFile } from "node:fs/promises";
import path from "node:path";
import { AI_TAG, AI_WASM } from "@/lib/assistant/files";

// The engine Parley AI runs the on-device model with (lib/assistant/engine.ts), served from the installed package rather than a
// CDN: summarizing a chat never asks another site for code. The tag names the package's version, so the file is kept for good
// and a new version is a new address. Only the one file is served.
let wasm: Promise<Buffer> | null = null;

export async function GET(_request: Request, { params }: { params: Promise<{ tag: string; file: string }> }) {
  const { tag, file } = await params;
  if (tag !== AI_TAG || file !== AI_WASM) return new Response(null, { status: 404 });
  try {
    // The comment stops the bundler from tracing the whole project because of a path it can't see statically.
    wasm ??= readFile(/*turbopackIgnore: true*/ path.join(process.cwd(), "node_modules", "@wllama", "wllama", "esm", "wasm", "wllama.wasm"));
    const body = await wasm;
    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": "application/wasm",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    wasm = null;
    return new Response(null, { status: 404 });
  }
}
