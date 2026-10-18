import { NextResponse } from "next/server";
// Importing these registers their live functions with this process (see lib/server/live.ts).
import "@/lib/server/calls";
import "@/lib/server/bump";
import { liveAllowed, runLive } from "@/lib/server/live";

// Reached only by the other web servers, over HTTPS, with the shared secret (PARLEY_LIVE_SECRET). A POST is never cached,
// so no segment config is needed here.
export async function POST(req: Request, { params }: { params: Promise<{ fn: string }> }) {
  if (!liveAllowed(req.headers.get("x-parley-live"))) return new NextResponse(null, { status: 403 });
  const { fn } = await params;
  let args: unknown;
  try {
    args = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  try {
    return NextResponse.json((await runLive(fn, args)) ?? null);
  } catch (err) {
    console.error("live function", fn, err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
