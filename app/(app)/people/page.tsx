import { PeopleScreen } from "@/components/parley/people";

// Connect lays itself out: one column on a phone (kept to a phone's width on a tablet), and on a computer its list beside the
// rail with the cards across the rest of the window, as Chats and Calls are.
export default function PeoplePage() {
  return (
    <div data-screen="people" className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col split:max-w-none">
      <PeopleScreen />
    </div>
  );
}
