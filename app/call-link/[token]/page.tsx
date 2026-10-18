import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/server/accounts";
import { callLinkPreview } from "@/lib/server/calls";
import { CallLinkLobby } from "@/components/parley/call-link-lobby";

export const instant = false;

// A call link. Signed-out visitors sign in or sign up first, then come back here.
export default async function CallLinkPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId) redirect(`/welcome?next=${encodeURIComponent(`/call-link/${token}`)}`);
  return <CallLinkLobby token={token} preview={await callLinkPreview(userId, token)} />;
}
