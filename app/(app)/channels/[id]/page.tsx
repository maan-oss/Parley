import { ChannelFeed } from "@/components/parley/channel-feed";

export const instant = false;

export default async function ChannelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ChannelFeed key={id} id={id} />;
}
