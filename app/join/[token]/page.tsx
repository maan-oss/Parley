import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/server/accounts";
import { invitePreview } from "@/lib/server/engine";
import { JoinCard } from "@/components/parley/join";

export const instant = false;

// An invite link to a group. Signed-out visitors sign in first, then come back here.
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId) redirect(`/welcome?next=${encodeURIComponent(`/join/${token}`)}`);
  return <JoinCard token={token} preview={await invitePreview(userId, token)} />;
}
