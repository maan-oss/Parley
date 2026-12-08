import { Suspense } from "react";
import { CallScreenHere } from "@/components/parley/call-screen";

// The call screen reads its address on the device (CallScreenHere), so this page is the same for every call: drawn ahead,
// it opens at a tap with no trip to the server.
export default function CallPage() {
  return (
    <Suspense fallback={null}>
      <CallScreenHere />
    </Suspense>
  );
}
