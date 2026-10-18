import { connection } from "next/server";
import { one } from "@/lib/server/pg";

// For uptime checks. It answers 200 while the server can read from the database, and 503 when it can't. It reveals
// nothing about the people using Parley, so it is open to anyone.
export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };
  try {
    await one("SELECT 1");
    return Response.json({ ok: true }, { headers });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers });
  }
}
