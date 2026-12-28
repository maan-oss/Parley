import { readLimited } from "@/lib/server/request";
import { currentSession } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";
import { giphyCategories, giphyOn, giphyStickers, searchGiphy, trendingGifs } from "@/lib/server/giphy";
import type { GifQuery } from "@/lib/gifs";

// GIF search (lib/server/giphy.ts): trending GIFs, GIPHY's categories, or a search, for someone signed in. The words
// come in the request's body, never its address, so no address log on the way has them. 404 means this server has no
// GIPHY key: the GIF tab then has only the person's own GIFs.
const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!fromOwnPage(request)) return new Response(null, { status: 403 });
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return new Response(null, { status: 401, headers: NO_STORE });
  if (!giphyOn()) return Response.json({ configured: false }, { status: 404, headers: NO_STORE });
  // The count is per account and in memory only, to keep one person from spending the key's allowance.
  if (!takeTurn(`giphy:${session.userId}`, 60, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "20" } });
  let body: Partial<GifQuery> & { q?: unknown; offset?: unknown; lang?: unknown };
  try {
    const text = await readLimited(request, 2_000);
    if (text === null) return new Response(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  try {
    if (body.list === "categories") return Response.json({ categories: await giphyCategories() }, { headers: NO_STORE });
    if (body.list === "stickers") return Response.json(await giphyStickers(body.q, body.offset, body.lang), { headers: NO_STORE });
    if (body.list === "search") return Response.json(await searchGiphy(body.q, body.offset, body.lang), { headers: NO_STORE });
    return Response.json(await trendingGifs(body.offset), { headers: NO_STORE });
  } catch {
    // GIPHY down, slow or refusing the key: the panel says GIFs can't be reached.
    return new Response(null, { status: 502, headers: NO_STORE });
  }
}
