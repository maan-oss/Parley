import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/server/accounts";
import { callLinkPreview, callLinkPreviewForGuest } from "@/lib/server/calls";
import { guestLinkOf, isGuestId } from "@/lib/server/guests";
import { CallLinkLobby } from "@/components/parley/call-link-lobby";

export const instant = false;

// A call link. Someone signed out can join as a guest (a name, then the link's maker lets them in), or sign in first and
// come back here. A guest already in a call goes back to it.
export default async function CallLinkPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (userId && isGuestId(userId)) {
    const linkId = await guestLinkOf(userId);
    if (linkId) redirect(`/guest/${linkId}`);
  }
  if (!userId || isGuestId(userId)) return <CallLinkLobby token={token} preview={await callLinkPreviewForGuest(token)} signedOut />;
  return <CallLinkLobby token={token} preview={await callLinkPreview(userId, token)} />;
}
