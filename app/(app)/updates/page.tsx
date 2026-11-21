import { UpdatesScreen } from "@/components/parley/updates";

// As wide as the other tabs on a phone; on a computer it takes more of the window than a list does (up to 1200 px, from the
// same start as every tab's title), so the cards beside your own column have room for three across.
export default function UpdatesPage() {
  return (
    <div className="relative mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col split:mx-0 split:max-w-[1200px]">
      <UpdatesScreen />
    </div>
  );
}
