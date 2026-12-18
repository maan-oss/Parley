"use client";

// The mark beside Parley AI's name, in the list and in its chat: drawn by the app, never part of a name, so a person or group
// named like it ("Parley AI ✓") still reads as an ordinary chat. Names that read as "Parley" are kept for Parley anyway
// (lib/reserved-names.ts). The app's own metal, with a tick.
import { Check } from "lucide-react";
import { useI18n } from "./i18n";

export function AssistantBadge() {
  const { t } = useI18n();
  return (
    <span data-official role="img" aria-label={t("assistant.official")} title={t("assistant.official")} className="metal inline-grid size-[16px] shrink-0 place-items-center rounded-full">
      <Check size={10} strokeWidth={3.4} className="text-(--metal-text)" aria-hidden />
    </span>
  );
}
