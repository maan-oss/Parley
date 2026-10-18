import { CallScreen } from "@/components/parley/call-screen";

export const instant = false;

export default async function CallPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ media?: string; dir?: string }>;
}) {
  const { id } = await params;
  const { media, dir } = await searchParams;
  return <CallScreen id={id} media={media === "video" ? "video" : "voice"} dir={dir === "in" ? "in" : "out"} />;
}
