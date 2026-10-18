"use client";

import { ErrorView } from "@/components/parley/status-pages";

// A screen that failed to draw, anywhere under the root layout (the signed-in app's own layout included).
export default function RootError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />;
}
