import { currentUserId } from "@/lib/server/accounts";
import { fetchImageThrough, imageFromAddress } from "@/lib/server/link-view";
import { takeTurn } from "@/lib/server/security";

// A picture on a page in the Parley browser, fetched through Parley so the site doesn't see who is reading
// (lib/server/link-view.ts). Only addresses the safe view signed are served, and only as the picture the bytes show.
export async function GET(request: Request) {
  const viewer = await currentUserId();
  if (!viewer) return new Response(null, { status: 401 });
  if (!takeTurn(`linkimg:${viewer}`, 600, 60_000)) return new Response(null, { status: 429 });
  const params = new URL(request.url).searchParams;
  const src = imageFromAddress(params.get("u"), params.get("s"));
  if (!src) return new Response(null, { status: 404 });
  const image = await fetchImageThrough(src).catch(() => null);
  if (!image) return new Response(null, { status: 404, headers: { "Cache-Control": "private, max-age=300" } });
  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'",
    },
  });
}
