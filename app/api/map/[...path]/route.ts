import { clientAddress, takeTurn } from "@/lib/server/security";
import { mapFont, mapSprite, mapStyle, mapTile } from "@/lib/server/map-tiles";

// The live map's pieces, from Parley's own server (lib/server/map-tiles.ts): /api/map/style/light (or dark), /api/map/t/z/x/y,
// /api/map/fonts/<stack>/<range>, /api/map/sprites/<file>. Only this site's own pages may ask (a browser says where a
// request comes from), and each address gets a generous share a minute, so the server isn't anyone's free map.
const PER_MINUTE = 1_500;

function refuse(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return refuse(403);
  if (!takeTurn(`map:${clientAddress(req.headers)}`, PER_MINUTE, 60_000)) return refuse(429);
  const path = (await params).path ?? [];
  const [kind, ...rest] = path;
  if (kind === "style" && rest.length === 1 && (rest[0] === "light" || rest[0] === "dark")) {
    const style = await mapStyle(rest[0]);
    if (!style) return refuse(502);
    return new Response(style, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
  }
  const got =
    kind === "t" && rest.length === 3
      ? await mapTile(Number(rest[0]), Number(rest[1]), Number(rest[2]))
      : kind === "fonts" && rest.length === 2
        ? await mapFont(decodeURIComponent(rest[0]), rest[1])
        : kind === "sprites" && rest.length === 1
          ? await mapSprite(rest[0])
          : undefined;
  if (got === undefined) return refuse(404);
  if (!got) return refuse(502);
  if (!got.body.byteLength) return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=604800" } });
  const type = kind === "t" ? "application/x-protobuf" : kind === "fonts" ? "application/x-protobuf" : got.type;
  return new Response(got.body as BodyInit, { headers: { "Content-Type": type, "Cache-Control": `public, max-age=${kind === "t" ? 604800 : 2592000}` } });
}
