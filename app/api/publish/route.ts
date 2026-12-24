import { readFile } from "node:fs/promises";
import { connection } from "next/server";

// How the last publish from GitHub went (deploy/pull): which commit, how far it is, and when. Written by the server's own publisher;
// it holds no names, keys or addresses, and nothing here can start or change a publish.
const FILE = "/var/lib/parley-publish/status.json";
const words = (v: unknown, most: number) => (typeof v === "string" ? v.replace(/[^A-Za-z0-9 ._:-]/g, "").slice(0, most) : "");

export async function GET() {
  await connection();
  const read = (await readFile(FILE, "utf8").then((t) => JSON.parse(t) as unknown).catch(() => null)) as Record<string, Record<string, unknown>> | null;
  const part = (p: Record<string, unknown> | undefined) => (p && typeof p === "object" ? { of: words(p.of, 40), state: words(p.state, 24), step: words(p.step, 60), at: words(p.at, 30) } : null);
  return Response.json({ web: part(read?.web), app: part(read?.app) }, { headers: { "Cache-Control": "no-store" } });
}
