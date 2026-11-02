import { currentSession } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { takeTurn } from "@/lib/server/security";
import { giphyFile, validGifFile } from "@/lib/server/giphy";

// One of a GIF's files from GIPHY, through Parley (lib/server/giphy.ts), so the person's browser never connects to GIPHY.
// Only GIPHY's own files of a GIF are reachable, by its id and file name. A GIF's files never change, so the browser may
// keep them. Byte ranges are answered too: Safari plays a clip only from a server that does.
export async function GET(request: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  if (!validGifFile(id, file)) return new Response(null, { status: 404 });
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return new Response(null, { status: 401 });
  // A grid shows a few dozen at a time; this only stops a runaway page.
  if (!takeTurn(`giphy-file:${session.userId}`, 600, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "10" } });
  const got = await giphyFile(id, file);
  if (!got) return new Response(null, { status: 404 });
  const size = got.body.byteLength;
  const common = {
    "Content-Type": got.type,
    "Cache-Control": "private, max-age=86400, immutable",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...common, "Content-Range": `bytes */${size}` } });
    return new Response(got.body.slice(start, end + 1) as BodyInit, {
      status: 206,
      headers: { ...common, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${size}` },
    });
  }
  return new Response(got.body as BodyInit, { headers: { ...common, "Content-Length": String(size) } });
}
