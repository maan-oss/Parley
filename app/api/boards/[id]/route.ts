import { openBoardVersion, readOpenBoard } from "@/lib/server/boards";
import { answer } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";

// A board its group's admins opened to anyone with the link (app/board/[id]): sealed, read with the key the link carries. A
// page that already has this version is told so with a 304.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!takeTurn(`board:read:${clientAddress(req.headers)}`, 240, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const { id } = await params;
  const version = await openBoardVersion(id);
  if (version === null) return answer({ error: "gone" }, 404);
  const tag = `"${version}"`;
  const headers = { ETag: tag, "Cache-Control": "no-cache" };
  if (req.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers });
  const board = await readOpenBoard(id);
  if (!board) return answer({ error: "gone" }, 404);
  return Response.json(board, { headers: { ...headers, ETag: `"${board.version}"` } });
}
