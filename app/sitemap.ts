import type { MetadataRoute } from "next";

// The pages anyone can open (sign in and the legal pages), for search engines, at the server's public address (none without one).
const PAGES = ["/welcome", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (!base) return [];
  return PAGES.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority: path ? 0.6 : 1 }));
}
