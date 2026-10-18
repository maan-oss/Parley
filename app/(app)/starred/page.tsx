import { StarredScreen } from "@/components/parley/starred";
import { Column } from "@/components/parley/shell";

export const instant = false;

// Every starred message, or one chat's (/starred?chat=…, from that chat's info screen).
export default async function StarredPage({ searchParams }: { searchParams: Promise<{ chat?: string | string[] }> }) {
  const { chat } = await searchParams;
  return (
    <Column>
      <StarredScreen chatId={typeof chat === "string" ? chat : undefined} />
    </Column>
  );
}
