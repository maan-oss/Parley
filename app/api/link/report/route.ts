import { currentSession } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { reportLink } from "@/lib/server/link-view";
import { jsonBody } from "@/lib/server/request";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";

// "Report as a scam" from the Parley browser: the website is noted against the person's account (lib/server/link-view.ts).
export async function POST(request: Request) {
  if (!fromOwnPage(request)) return new Response(null, { status: 403 });
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return new Response(null, { status: 401 });
  if (!takeTurn(`linkreport:${session.userId}`, 20, 3_600_000)) return new Response(null, { status: 429 });
  const body = (await jsonBody(request, 6000)) as { url?: unknown } | null;
  if (!body || typeof body.url !== "string" || body.url.length > 4000) return new Response(null, { status: 400 });
  const ok = await reportLink(session.userId, body.url).catch(() => false);
  return new Response(null, { status: ok ? 204 : 400 });
}
