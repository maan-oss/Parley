import { connection } from "next/server";
import { currentUserId } from "@/lib/server/accounts";
import { invitePreview } from "@/lib/server/engine";
import { JoinCard, SignInFirst } from "@/components/parley/join";

export const instant = false;

// An invite link to a group. Signed-out visitors sign in first, then come back here. That hop is made in the browser, so the
// link's key in the address's fragment (which the server never sees) goes along and comes back with it.
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId) return <SignInFirst next={`/join/${token}`} />;
  return <JoinCard token={token} preview={await invitePreview(userId, token)} />;
}
