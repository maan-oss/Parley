import { Suspense } from "react";
import { GroupCallScreenHere } from "@/components/parley/group-call-screen";

// As the one-to-one call's page: the screen reads its address on the device (GroupCallScreenHere), so the page is the same
// for every call and opens at a tap with no trip to the server.
export default function GroupCallPage() {
  return (
    <Suspense fallback={null}>
      <GroupCallScreenHere />
    </Suspense>
  );
}
