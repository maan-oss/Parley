"use client";

import { ErrorView } from "@/components/parley/status-pages";

// A screen of the signed-in app that failed to draw. It fills the pane beside the rail, so the tabs, the call
// bar and the rest of Parley keep working while it's tried again.
export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorView error={error} retry={retry} inApp />;
}
