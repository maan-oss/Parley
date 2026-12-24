import { readLimited } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";

// How a phone's reading of an alert went (components/parley/alert-view.tsx, opened out of sight by the Android app while Parley
// is closed): shown, or why not, and when each step was done. One line in the server's log, marked [alert-view], so the cause
// of an alert left at "New message" can be found. Only from Parley's own page, from someone signed in, a few at a time. It says
// nothing of what the messages say.
const MAX = 800;

export async function POST(request: Request) {
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const userId = await currentUserId();
  if (!userId) return new Response(null, { status: 401 });
  if (!takeTurn(`alert-report:${userId}`, 20, 600_000)) return new Response(null, { status: 429 });
  if (Number(request.headers.get("content-length") || 0) > MAX) return new Response(null, { status: 413 });
  let body = "";
  try {
    body = ((await readLimited(request, MAX * 4)) ?? "").slice(0, MAX);
  } catch {
    return new Response(null, { status: 400 });
  }
  const line = body.replace(/[^\x20-\x7e]/g, "?").trim();
  if (!line) return new Response(null, { status: 400 });
  console.warn(`[alert-view] ${userId.slice(0, 10)} ${line}`);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
