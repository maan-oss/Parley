import { isAppIcon, DEFAULT_APP_ICON } from "@/lib/billing-rules";
import manifest from "../../manifest";

// Parley's web app manifest with a Plus icon in place of the mark (lib/plus-icon.ts points the page's manifest link here).
// Chrome reads the manifest again when Parley added to a home screen is opened, and then offers the new icon there. The same
// app otherwise: the same id, so an installed Parley is never taken for a new one.
export async function GET(_req: Request, { params }: { params: Promise<{ icon: string }> }) {
  const { icon } = await params;
  const base = manifest();
  if (!isAppIcon(icon) || icon === DEFAULT_APP_ICON) return Response.json(base, { headers: { "content-type": "application/manifest+json" } });
  const body = {
    ...base,
    icons: [
      { src: `/plus-icons/${icon}-192.png`, sizes: "192x192", type: "image/png" },
      { src: `/plus-icons/${icon}-512.png`, sizes: "512x512", type: "image/png" },
      { src: `/plus-icons/${icon}-512-maskable.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return Response.json(body, { headers: { "content-type": "application/manifest+json", "cache-control": "public, max-age=3600" } });
}
