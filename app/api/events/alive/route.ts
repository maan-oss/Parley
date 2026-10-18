import { checkIn } from "@/lib/server/bus";
import { sessionForCheckIn } from "@/lib/server/accounts";

// Each open tab checks in here about every 20 seconds. The server uses it to tell a tab that is still there from one whose
// network dropped without its stream closing. 204 while the tab's stream is open, 404 once it is not.
export async function GET(request: Request) {
  const session = await sessionForCheckIn();
  if (!session) return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  const clientId = (new URL(request.url).searchParams.get("client") ?? "").slice(0, 64);
  if (!clientId) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  const open = await checkIn(session.userId, session.sessionId, clientId);
  return new Response(null, { status: open ? 204 : 404, headers: { "Cache-Control": "no-store" } });
}
