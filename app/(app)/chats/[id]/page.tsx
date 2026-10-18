import { ThreadScreen } from "@/components/parley/thread";
import { BroadcastThread } from "@/components/parley/broadcast";
import { isBroadcastId } from "@/lib/groups";

export const instant = false;

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // A broadcast list opens its own thread: what was sent to it, and a composer that sends to everyone on it.
  if (isBroadcastId(id)) return <BroadcastThread key={id} listId={id} className="flex-1" />;
  return <ThreadScreen key={id} chatId={id} className="flex-1" />;
}
