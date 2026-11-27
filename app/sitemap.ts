import type { MetadataRoute } from "next";
import { connection } from "next/server";

// The pages anyone can open (signing in and the legal pages; the old pages about Parley now open Parley itself), for search
// engines, at the server's public address (none without one). Read when asked, not at build time: the address is the
// server's setting.

const PAGES: { path: string; priority: number }[] = [
  { path: "/welcome", priority: 1 },
  { path: "/privacy", priority: 0.4 },
  { path: "/terms", priority: 0.4 },
  { path: "/grievance", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = process.env.PARLEY_PUBLIC_URL?.trim().replace(/\/+$/, "");
  if (!base) return [];
  return PAGES.map(({ path, priority }) => ({ url: `${base}${path}`, changeFrequency: "monthly", priority }));
}
