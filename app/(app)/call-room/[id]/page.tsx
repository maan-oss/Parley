import { connection } from "next/server";
import { currentUserId } from "@/lib/server/accounts";
import { callLinkRoomInfo } from "@/lib/server/calls";
import { CallLinkRoom } from "@/components/parley/call-link-room";
import { failure } from "@/lib/i18n/errors";

export const instant = false;

// The call behind a call link. Only someone who has opened the link (or made it) gets in, while it works.
// `cam=off` joins with the camera off ("Turn off your video" on the ring).
export default async function CallRoomPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cam?: string }> }) {
  await connection();
  const { id } = await params;
  const { cam } = await searchParams;
  const userId = await currentUserId();
  const info = userId ? await callLinkRoomInfo(userId, id) : failure("calls.signInToJoin");
  return <CallLinkRoom key={id} info={info} cameraOff={cam === "off"} />;
}
