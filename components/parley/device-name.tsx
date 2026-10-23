"use client";

import { Laptop, Smartphone } from "lucide-react";
import type { Translate } from "@/lib/i18n";

// The server names a device "Chrome on Linux" (deviceLabel in lib/server/accounts.ts). The browser and system
// names stay as they are; the words that join them ("{browser} on {os}") and the fallbacks for ones it couldn't
// tell ("Browser", "Unknown device") are put in the person's language here.
export function deviceName(label: string, t: Translate): string {
  const m = /^(.+) on (.+)$/.exec(label);
  if (!m) return label;
  const browser = m[1] === "Browser" ? t("settings.devices.browser") : m[1];
  const os = m[2] === "Unknown device" ? t("settings.devices.unknownOs") : m[2];
  return t("settings.devices.label", { browser, os });
}

// A phone or a computer, going by the browser's name ("Safari on iPhone", "Chrome on Linux").
export function DeviceIcon({ device, size, strokeWidth = 1.6 }: { device: string; size: number; strokeWidth?: number }) {
  return /iPhone|Android/.test(device) ? <Smartphone size={size} strokeWidth={strokeWidth} /> : <Laptop size={size} strokeWidth={strokeWidth} />;
}
