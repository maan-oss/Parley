import { UpdatesScreen } from "@/components/parley/updates";

// As wide as the other tabs on a phone; on a computer the whole window beside the rail, as two panes like every tab's
// (components/parley/updates.tsx).
export default function UpdatesPage() {
  return (
    <div data-screen="updates" className="relative mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col split:mx-0 split:max-w-none">
      <UpdatesScreen />
    </div>
  );
}
