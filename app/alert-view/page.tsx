import type { Metadata } from "next";
import { AlertViewRunner } from "@/components/parley/alert-view";

// Opened by the Android app, out of sight, to read what an alert should say (components/parley/alert-view.tsx). It shows
// nothing, and to anyone else it is a blank page.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AlertViewPage() {
  return <AlertViewRunner />;
}
