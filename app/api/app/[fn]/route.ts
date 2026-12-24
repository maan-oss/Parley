import * as account from "@/app/actions";
import * as profile from "@/app/profile-actions";
import * as channel from "@/app/channel-actions";
import * as family from "@/app/family-actions";
import * as business from "@/app/business-actions";
import * as feedback from "@/components/parley/feedback";
import { currentUserId } from "@/lib/server/accounts";
import { allow } from "@/lib/server/limits";
import { readLimited } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";

// The native apps' way in to the same functions the website calls as server actions (app/actions.ts and its siblings). A server
// action is reached by an id Next makes up at each build, which an app built once can't know; this route reaches the same
// function by its name instead. It adds nothing a server action doesn't already allow: every one of these functions is a public
// endpoint already, reads the session from the same cookie, and checks the person itself. The body is the arguments as a JSON
// array, the answer the function's result as JSON.
const MAX_BODY = 13 * 1024 * 1024;

type Fn = (...args: unknown[]) => Promise<unknown>;
const FUNCTIONS = new Map<string, Fn>();
for (const mod of [account, profile, channel, family, business, feedback] as Record<string, unknown>[]) {
  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === "function" && !FUNCTIONS.has(name)) FUNCTIONS.set(name, value as Fn);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ fn: string }> }) {
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const { fn } = await params;
  const run = FUNCTIONS.get(fn);
  if (!run) return new Response(null, { status: 404 });
  // Everything one account asks for counts together; signed out, everything from one address (a phone network shares one among
  // many people, so that is wide). Over it, the app waits and asks again, as it does for a busy server.
  const who = await currentUserId();
  if (!(who ? allow("ask", who) : takeTurn(`ask:${clientAddress(request.headers)}`, 600, 60_000))) return new Response(null, { status: 429, headers: { "Retry-After": "20" } });
  let args: unknown;
  try {
    const text = await readLimited(request, who ? MAX_BODY : 64 * 1024);
    if (text === null) return new Response(null, { status: 413 });
    args = text ? JSON.parse(text) : [];
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!Array.isArray(args) || args.length > 8) return new Response(null, { status: 400 });
  try {
    const out = await run(...args);
    return Response.json(out ?? null, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("app function", fn, err);
    return Response.json({ error: "failed" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
