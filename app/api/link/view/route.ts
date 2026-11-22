import { currentSession } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { viewLink } from "@/lib/server/link-view";
import { jsonBody } from "@/lib/server/request";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";

// The Parley browser's page and link check (lib/server/link-view.ts), for someone signed in. The link comes in the request's
// body, never its address, so no address log on the way has it.
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!fromOwnPage(request)) return new Response(null, { status: 403 });
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return new Response(null, { status: 401, headers: NO_STORE });
  // Each look fetches a page, so one account can't turn the server into its crawler. Room for the pages a browser fetches
  // ahead (a link the pointer rests on).
  if (!takeTurn(`linkview:${session.userId}`, 90, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "20" } });
  const body = (await jsonBody(request, 6000)) as { url?: unknown; lang?: unknown } | null;
  if (!body || typeof body.url !== "string" || body.url.length > 4000) return new Response(null, { status: 400, headers: NO_STORE });
  const lang = typeof body.lang === "string" && /^[a-zA-Z]{2,3}(?:-[a-zA-Z]{2,4})?$/.test(body.lang) ? body.lang : "en";
  try {
    const view = await viewLink(session.userId, body.url, lang, request.headers.get("user-agent"));
    if (!view) return new Response(null, { status: 422, headers: NO_STORE });
    return Response.json(view, { headers: NO_STORE });
  } catch {
    return new Response(null, { status: 502, headers: NO_STORE });
  }
}
