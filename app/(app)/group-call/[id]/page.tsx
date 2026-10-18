import { GroupCallScreen } from "@/components/parley/group-call-screen";

export const instant = false;

export default async function GroupCallPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ media?: string; dir?: string }>;
}) {
  const { id } = await params;
  const { media, dir } = await searchParams;
  return <GroupCallScreen chatId={id} media={media === "video" ? "video" : "voice"} dir={dir === "start" ? "start" : dir === "in" ? "in" : "join"} />;
}
