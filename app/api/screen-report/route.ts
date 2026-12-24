import { readLimited } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";

// A tab found with nothing showing in it (components/parley/tab-reveal.ts), and the shape the page was in at the time
// (screen-report.ts: tags, attribute names, styles and boxes, never what any of it says), written to the server's log so the
// cause can be found. Only from Parley's own page, from someone signed in, a few times in ten minutes at most.
const MAX = 16_000;

export async function POST(request: Request) {
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const userId = await currentUserId();
  if (!userId) return new Response(null, { status: 401 });
  if (!takeTurn(`screen-report:${userId}`, 6, 600_000)) return new Response(null, { status: 429 });
  if (Number(request.headers.get("content-length") || 0) > MAX) return new Response(null, { status: 413 });
  let body = "";
  try {
    body = ((await readLimited(request, MAX * 4)) ?? "").slice(0, MAX);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!body.trim()) return new Response(null, { status: 400 });
  // One line in the log per report line, each marked, without anything that could pass for another log line's start.
  const lines = body.replace(/[^\x20-\x7e\n]/g, "?").split("\n").slice(0, 400);
  console.warn(`[screen-report] ${userId.slice(0, 10)} ${lines.length} lines\n${lines.map((l) => `[screen-report] ${l}`).join("\n")}`);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
