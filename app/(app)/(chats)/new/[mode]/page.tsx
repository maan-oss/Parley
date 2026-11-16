import { notFound } from "next/navigation";
import { NewChatScreen } from "@/components/parley/new-chat";
import { Column } from "@/components/parley/shell";

export const instant = false;

export default async function NewPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "chat" && mode !== "group" && mode !== "broadcast") notFound();
  return (
    <Column>
      <NewChatScreen mode={mode} />
    </Column>
  );
}
