import type { MetadataRoute } from "next";

// Parley's own pages about itself, for search engines, at the server's public address (none without one).
const PAGES = ["", "/features", "/how-it-works", "/faq", "/privacy", "/get", "/languages", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (!base) return [];
  return PAGES.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority: path ? 0.6 : 1 }));
}
