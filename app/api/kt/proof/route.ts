import { currentSession } from "@/lib/server/accounts";
import { proofFor } from "@/lib/server/key-directory";
import { takeTurn } from "@/lib/server/security";

// Proofs that some of an account's device keys are in the key directory (lib/server/key-directory.ts, proofFor):
// GET /api/kt/proof?user=<account>&devices=<id>,<id>[&size=<tree size>]. Without a size the proofs are against the newest
// head, which comes with them. A signed-in browser (or a call link's guest) asks in the background, after it was given those
// devices to encrypt to.
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const session = await currentSession();
  if (!session) return Response.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  if (!takeTurn(`kt:${session.userId}`, 600, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "30" } });
  const params = new URL(request.url).searchParams;
  const user = params.get("user") ?? "";
  const devices = (params.get("devices") ?? "").split(",").filter(Boolean);
  const sizeText = params.get("size");
  const out = await proofFor(user, devices, sizeText === null ? null : Number(sizeText));
  if (!out) return Response.json({ error: "e2e.badKeys" }, { status: 400, headers: NO_STORE });
  return Response.json(out, { headers: NO_STORE });
}
