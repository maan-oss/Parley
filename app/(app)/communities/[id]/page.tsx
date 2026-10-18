import { CommunityDetail } from "@/components/parley/communities";
import { Column } from "@/components/parley/shell";

export const instant = false;

export default async function CommunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Column>
      <CommunityDetail id={id} />
    </Column>
  );
}
