"use client";

import { useSyncExternalStore } from "react";
import { ShieldAlert } from "lucide-react";
import { useI18n } from "./i18n";

// Opened at an address the browser doesn't count as secure (http:// on a computer's network address, say, from a phone on the
// same Wi-Fi), the browser withholds the cryptography Parley encrypts with, so messages couldn't be sealed and wouldn't go. A
// slim bar says so, and what works: https://, or localhost on the computer running Parley.
const noSecureContext = () => typeof window !== "undefined" && !window.isSecureContext;
export function InsecureBar() {
  const { t } = useI18n();
  const insecure = useSyncExternalStore(
    () => () => {},
    noSecureContext,
    () => false,
  );
  if (!insecure) return null;
  return (
    <div role="alert" data-insecure-address className="flex min-h-[calc(env(safe-area-inset-top)+38px)] shrink-0 items-center justify-center border-b border-(--glass-line) bg-[color-mix(in_oklab,var(--danger)_10%,var(--card))] px-4 pt-[calc(env(safe-area-inset-top)+6px)] pb-1.5 text-center text-[12.5px] font-medium text-(--danger) md:min-h-8 md:pt-1.5">
      <span className="text-balance">
        <ShieldAlert size={14} className="me-1.5 inline-block align-[-2px]" aria-hidden />
        {t("chats.connection.insecure")}
      </span>
    </div>
  );
}

