import { currentUserId } from "@/lib/server/accounts";
import { siteIconFor } from "@/lib/server/link-preview";

// A site's own icon, for the Parley browser (components/parley/link-browser.tsx): /site-icon?host=example.com. Signed-in people only.
// A site with no icon, or a host that can't be fetched safely, answers 404 and a globe shows instead. The server checks the
// picture's bytes before it is served (lib/server/link-preview.ts): the type sent is the one the bytes show, not the one the site claims.
export async function GET(request: Request) {
  const viewer = await currentUserId();
  if (!viewer) return new Response("Sign in first.", { status: 401 });
  const host = new URL(request.url).searchParams.get("host") ?? "";
  const icon = await siteIconFor(viewer, host);
  if (!icon) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(new Uint8Array(icon.bytes), {
    headers: { "Content-Type": icon.mime, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
