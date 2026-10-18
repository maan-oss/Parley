import type { ReactNode } from "react";
import { SettingsFrame } from "@/components/parley/settings";

// The settings list beside the open section on a computer; one at a time on a phone.
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <SettingsFrame>{children}</SettingsFrame>;
}
