import type { Metadata } from "next";
import { AlertViewRunner } from "@/components/parley/alert-view";
import { buildId } from "@/lib/server/build-id";

// Opened by the Android app, out of sight, to read what an alert should say (components/parley/alert-view.tsx). It shows
// nothing, and to anyone else it is a blank page.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// The build mark, as the app's own pages carry it ((app)/layout.tsx): the service worker takes over only a page of its own
// build, which it must for the chat's sealed picture to open (lib/alert-view.ts).
export default function AlertViewPage() {
  return (
    <>
      <template id="parley-build" data-build={buildId() ?? ""} />
      <AlertViewRunner />
    </>
  );
}
