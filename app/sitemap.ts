import type { MetadataRoute } from "next";

// The pages anyone can open (signing in, what Parley is, how to get it, help and the legal pages), for search engines, at
// the server's public address (none without one). Read when asked, not at build time: the address is the server's setting.
export const dynamic = "force-dynamic";

const PAGES: { path: string; priority: number }[] = [
  { path: "/welcome", priority: 1 },
  { path: "/features", priority: 0.8 },
  { path: "/how-it-works", priority: 0.8 },
  { path: "/get", priority: 0.8 },
  { path: "/faq", priority: 0.6 },
  { path: "/contact", priority: 0.4 },
  { path: "/privacy", priority: 0.4 },
  { path: "/terms", priority: 0.4 },
  { path: "/grievance", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (!base) return [];
  return PAGES.map(({ path, priority }) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority }));
}
