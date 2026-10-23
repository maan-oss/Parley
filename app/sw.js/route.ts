import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { buildFiles, buildId } from "@/lib/server/build-id";

// The service worker (public/sw-core.js), with the build it belongs to written in front: the build's id, which names the
// cache its files are kept in, and the list of those files. A new build is a different script, which is how browsers
// notice the update (lib/sw-client.ts). The browser asks again on every open (updateViaCache "none"); an unchanged script
// answers 304, a few hundred bytes.
let made: { build: string; text: string; tag: string } | null = null;

async function make(): Promise<{ text: string; tag: string }> {
  const build = buildId() ?? "";
  if (made?.build === build) return made;
  const core = await readFile(path.join(process.cwd(), "public", "sw-core.js"), "utf8");
  const text = `self.PARLEY_BUILD = ${JSON.stringify(build)};\nself.PARLEY_FILES = ${JSON.stringify(buildFiles())};\n${core}`;
  made = { build, text, tag: `"${createHash("sha256").update(text).digest("base64url").slice(0, 22)}"` };
  return made;
}

export async function GET(request: Request) {
  // Read when asked, never at build time: the build's id and files exist only once the build is done.
  await connection();
  const { text, tag } = await make();
  const headers = {
    "Content-Type": "text/javascript; charset=utf-8",
    "Cache-Control": "no-cache",
    "Service-Worker-Allowed": "/",
    ETag: tag,
  };
  if (request.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers });
  return new Response(text, { headers });
}
