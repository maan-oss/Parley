"use client";

import { Lock, type LucideIcon } from "lucide-react";
import { supervisedBy, type FamilyLink, type FamilyView, type QuietHours } from "@/lib/family";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Empty } from "./ui";

// The small pieces of family supervision that other screens show (Settings → Privacy, Notifications and Meet people, and
// Channels): the lock on a setting the parent holds, and the card where a turned-off part of Parley would be. The Family
// screen itself is components/parley/family.tsx.

// The link that supervises this account now, or null.
export function useSupervision(): FamilyLink | null {
  return supervisedBy(useApp().state.family);
}

// The parent's first name, as the teen's screens say it.
export const firstName = (name: string) => name.split(" ")[0] || name;

// A time of day (minutes after midnight) in the reader's way of writing times. Worked out in UTC, so it reads the same
// whatever zone this device is in: quiet hours are on the teen's own clock.
export function minutesLabel(locale: string, minutes: number): string {
  const at = Date.UTC(1970, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(at);
}

export function quietSpan(locale: string, quiet: QuietHours, t: ReturnType<typeof useI18n>["t"]): string {
  return t("settings.family.quiet.span", { from: minutesLabel(locale, quiet.from), to: minutesLabel(locale, quiet.to) });
}

// The Family row in the settings list: this account's side, in a few words.
export function familySubtitle(family: FamilyView | null | undefined, t: ReturnType<typeof useI18n>["t"]): string | undefined {
  if (family?.role === "teen") {
    const name = firstName(family.link.parent.name);
    return family.link.state === "active" ? t("settings.home.familySupervisedBy", { name }) : t("settings.home.familyWaiting", { name });
  }
  if (family?.role === "parent") {
    if (family.links.length === 1) return t("settings.home.familySupervising", { name: firstName(family.links[0].teen.name) });
    return t("settings.home.familySupervisingMany", { count: family.links.length });
  }
  return undefined;
}

// The end of a row the parent holds: a lock and "Set by Mum". The row itself, when tapped, says how to get it changed.
export function LockedBy({ name }: { name: string }) {
  const { t } = useI18n();
  return (
    <span className="flex max-w-[11rem] items-center gap-1.5 text-[12.5px] leading-tight font-medium text-muted-foreground">
      <Lock size={13} strokeWidth={2} aria-hidden className="shrink-0" />
      <span className="truncate">{t("settings.family.setBy", { name: firstName(name) })}</span>
    </span>
  );
}

// Where a part of Parley the parent turned off would be: its icon, what is off and who turned it off. Plain words, so the
// teen knows it isn't broken and who to ask.
export function FamilyOff({ icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div data-family-off>
      <Empty icon={icon} art="family" title={title} text={text} />
    </div>
  );
}
