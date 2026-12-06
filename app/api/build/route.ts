import { connection } from "next/server";
import { buildId } from "@/lib/server/build-id";

// The build the server is on, asked by a page as it opens (components/parley/updating-cover.tsx): a page drawn by the build
// before puts the update screen up at once and takes the new build first, before anything is tapped, rather than finding out
// a few seconds in and changing under the person's finger. A few bytes, never kept.
export async function GET() {
  await connection();
  return Response.json({ build: buildId() ?? "" }, { headers: { "Cache-Control": "no-store" } });
}
