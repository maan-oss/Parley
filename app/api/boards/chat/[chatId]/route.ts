import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { boardVersion, makeBoard, readBoard, seeBoard, setBoard } from "@/lib/server/boards";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";

async function viewer(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// A group's board as its members read it (lib/server/boards.ts): {board: null} until someone adds to it. A page that already
// has this version is told so with a 304 and nothing else.
export async function GET(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { chatId } = await params;
  const version = await boardVersion(chatId, me);
  if (version === null) return answer({ error: "groups.notMember" }, 403);
  const tag = `"${version}-${me}"`;
  const headers = { ETag: tag, "Cache-Control": "private, no-cache" };
  if (req.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers });
  const out = await readBoard(chatId, me);
  if (!out.ok) return answer({ error: out.code }, out.status);
  const now = out.value ? `"${out.value.version}-${me}"` : tag;
  return Response.json({ board: out.value }, { headers: { ...headers, ETag: now } });
}

// The board made, with its key sealed under the group's (the first member to add something makes it).
export async function POST(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { chatId } = await params;
  const body = (await jsonBody(req, 1024)) as { keyCipher?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await makeBoard(chatId, me, body.keyCipher);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ board: out.value });
}

// The board's face, whether its link works for anyone, or a new link.
export async function PUT(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { chatId } = await params;
  const body = (await jsonBody(req, 4096)) as { meta?: unknown; open?: unknown; reset?: unknown; start?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await setBoard(chatId, me, body);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer(out.value);
}

// What this member has just seen of it (its notices, its Start here).
export async function PATCH(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { chatId } = await params;
  const body = (await jsonBody(req, 1024)) as { seen?: unknown } | null;
  const out = await seeBoard(chatId, me, body?.seen);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer(out.value);
}
