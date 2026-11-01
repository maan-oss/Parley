import { currentSession } from "@/lib/server/accounts";
import { entriesOf } from "@/lib/server/key-directory";
import { takeTurn } from "@/lib/server/security";

// Every key directory leaf for the signed-in account, each placed in one signed head, with the account's devices as the
// server lists them (lib/server/key-directory.ts, entriesOf). A device reads its own account's on start and every few hours,
// to see whether the directory lists a key that isn't one of the account's devices. Only the account itself can ask.
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const session = await currentSession();
  if (!session) return Response.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  if (!takeTurn(`kt-own:${session.userId}`, 30, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "60" } });
  return Response.json(await entriesOf(session.userId), { headers: NO_STORE });
}
