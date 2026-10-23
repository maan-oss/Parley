import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/server/accounts";
import { callLinkRoomInfo } from "@/lib/server/calls";
import { guestLinkOf, isGuestId } from "@/lib/server/guests";
import { projectState } from "@/lib/server/projection";
import { AppProvider } from "@/components/parley/provider";
import { GuestCall } from "@/components/parley/guest-call";

export const instant = false;

// A guest's call: someone without an account, in a call link's call (lib/server/guests.ts). The same call screen as
// anyone's, with nothing of the rest of Parley around it. Anyone else is sent where they belong.
export default async function GuestCallPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const userId = await currentUserId();
  if (!userId) redirect("/welcome");
  if (!isGuestId(userId)) redirect(`/call-room/${id}`);
  const linkId = await guestLinkOf(userId);
  if (linkId !== id) redirect(linkId ? `/guest/${linkId}` : "/welcome");
  const state = await projectState(userId);
  if (!state) redirect("/welcome");
  const info = await callLinkRoomInfo(userId, id);
  return (
    <AppProvider initial={state} expect={userId} keep={false}>
      <GuestCall info={info} />
    </AppProvider>
  );
}
