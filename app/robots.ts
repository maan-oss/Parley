import type { MetadataRoute } from "next";

// Read when asked, not at build time, so the sitemap line follows the server's public address.
export const dynamic = "force-dynamic";

// Search engines may read Parley's own pages about itself; never the addresses that carry something of someone's (an invite,
// a call link, a file) or the app's API.
export default function robots(): MetadataRoute.Robots {
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  return {
    rules: { userAgent: "*", allow: ["/"], disallow: ["/api/", "/media/", "/join/", "/call-link/", "/guest/", "/add/", "/admin/", "/ocr/"] },
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
