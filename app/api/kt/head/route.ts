import { connection } from "next/server";
import { latestHead } from "@/lib/server/key-directory";

// The key directory's newest signed tree head (lib/server/key-directory.ts): how many leaves its log has, the root of the tree
// over them, the time, and the server's signature. It says nothing about anyone, so it is open to all, like a Certificate
// Transparency log's head.
export async function GET() {
  await connection();
  return Response.json(await latestHead(), { headers: { "Cache-Control": "no-store" } });
}
