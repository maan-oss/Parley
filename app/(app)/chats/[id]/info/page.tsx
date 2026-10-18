import { ThreadScreen } from "@/components/parley/thread";
import { InfoScreen } from "@/components/parley/info";
import { BroadcastInfo, BroadcastThread } from "@/components/parley/broadcast";
import { PanelIn } from "@/components/parley/shell";
import { isBroadcastId } from "@/lib/groups";

export const instant = false;

// A chat's info. On a wide window (the `trio` breakpoint) it is a third pane beside the conversation; narrower,
// it takes the conversation's place, with the chat list still beside it from `split` up.
export default async function ChatInfoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const panel = "min-h-0 w-full flex-1 trio:w-[400px] trio:flex-none trio:border-s trio:border-foreground/[0.07]";
  if (isBroadcastId(id)) {
    return (
      <div className="flex min-h-0 flex-1">
        <BroadcastThread key={id} listId={id} className="hidden trio:flex" />
        <PanelIn className={panel}>
          <BroadcastInfo listId={id} className="min-h-0 flex-1" />
        </PanelIn>
      </div>
    );
  }
  return (
    <div className="flex min-h-0 flex-1">
      <ThreadScreen key={id} chatId={id} className="hidden trio:flex" />
      <PanelIn className={panel}>
        <InfoScreen chatId={id} className="min-h-0 flex-1" />
      </PanelIn>
    </div>
  );
}
