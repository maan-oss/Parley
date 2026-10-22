import { GroupCallScreen } from "@/components/parley/group-call-screen";

export const instant = false;

export default async function GroupCallPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ media?: string; dir?: string; cam?: string; ring?: string }>;
}) {
  const { id } = await params;
  const { media, dir, cam, ring } = await searchParams;
  // `cam=off` joins with the camera off ("Turn off your video" on the ring); `ring` lists the people picked to ring
  // (Select people), comma-separated.
  return (
    <GroupCallScreen
      chatId={id}
      media={media === "video" ? "video" : "voice"}
      dir={dir === "start" ? "start" : dir === "in" ? "in" : "join"}
      cameraOff={cam === "off"}
      ring={ring ? ring.split(",").filter(Boolean) : undefined}
    />
  );
}
