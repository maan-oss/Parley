import { currentSession } from "@/lib/server/accounts";
import { consistencyBetween } from "@/lib/server/key-directory";
import { takeTurn } from "@/lib/server/security";

// The proof that the key directory's tree of `to` leaves only added to its tree of `from` leaves (RFC 9162, 2.1.4):
// GET /api/kt/consistency?from=<size>&to=<size>. A browser asks for it each time it sees a newer head than the last one it
// checked, so the server can't show it one history now and another later.
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return Response.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  if (!takeTurn(`kt:${session.userId}`, 600, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "30" } });
  const params = new URL(request.url).searchParams;
  const from = Number(params.get("from"));
  const to = Number(params.get("to"));
  const path = await consistencyBetween(from, to);
  if (!path) return Response.json({ error: "e2e.badKeys" }, { status: 400, headers: NO_STORE });
  return Response.json({ from, to, path }, { headers: NO_STORE });
}
