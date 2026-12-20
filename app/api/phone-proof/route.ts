import { connection } from "next/server";
import { phoneProofConfig } from "@/lib/server/phone-proof";

// Whether sign-up asks for a number proved by a text message, and the browser's public Firebase settings for sending it
// (lib/server/phone-proof.ts). The Android app asks here before its sign-up; the website gets it from the page.
export async function GET() {
  await connection();
  return Response.json(phoneProofConfig(), { headers: { "Cache-Control": "no-store" } });
}
