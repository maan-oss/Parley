import { checkIn, isAttentive } from "@/lib/server/bus";
import { sessionForCheckIn, touchLastSeen } from "@/lib/server/accounts";
import { broadcastPresence } from "@/lib/server/engine";
import { releaseWhenOnline } from "@/lib/server/scheduled";

// Each open tab checks in here every 20 to 45 seconds, and at once when it goes out of sight or comes back. The server uses it
// to tell a tab that is still there from one whose network dropped without its stream closing, and `away=1` says the tab is
// out of sight and can't alert by itself (the app in the background), so its person's devices are alerted instead
// (lib/server/bus.ts, isAttentive). 204 while the tab's stream is open, 404 once it is not.
export async function GET(request: Request) {
  const session = await sessionForCheckIn();
  if (!session) return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  const clientId = (new URL(request.url).searchParams.get("client") ?? "").slice(0, 64);
  if (!clientId) return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
  const away = new URL(request.url).searchParams.get("away") === "1";
  const before = await isAttentive(session.userId);
  const open = await checkIn(session.userId, session.sessionId, clientId, away);
  // Put away or back: their contacts see them go to "last seen" or come back online, as they do when Parley closes or opens.
  if ((await isAttentive(session.userId)) !== before) {
    if (before) await touchLastSeen(session.userId);
    void broadcastPresence(session.userId).catch(() => {});
    // Back on a stream that stayed open: messages booked "send when online" to this person go now, as they do on a new one.
    if (!before) void releaseWhenOnline(session.userId).catch(() => {});
  }
  return new Response(null, { status: open ? 204 : 404, headers: { "Cache-Control": "no-store" } });
}
