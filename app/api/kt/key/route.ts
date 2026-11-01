import { connection } from "next/server";
import { directoryKey } from "@/lib/server/key-directory";

// The public key that checks the key directory's tree heads: Ed25519, as unpadded base64 of its 32 bytes. A browser pins it
// the first time it reads it (lib/e2e/key-directory.ts). Open to all.
export async function GET() {
  await connection();
  return Response.json({ alg: "ed25519", key: await directoryKey() }, { headers: { "Cache-Control": "no-store" } });
}
