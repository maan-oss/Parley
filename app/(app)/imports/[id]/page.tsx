import { ImportedChatScreen } from "@/components/parley/imports";
import { Column } from "@/components/parley/shell";

export const instant = false;

// One imported chat, read as it was in its export.
export default async function ImportedChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Column>
      <ImportedChatScreen id={decodeURIComponent(id)} />
    </Column>
  );
}
