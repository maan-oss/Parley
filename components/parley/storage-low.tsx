"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { storageEstimate } from "@/lib/media-cache";
import { useI18n } from "./i18n";
import { whenIdle } from "./lazy";
import { StepScene } from "./step-scene";
import { Button, Sheet } from "./ui";

// Storage running out, as this browser counts it: what it still lets Parley keep. Under 300 MB, or nine tenths used, it is
// almost full; under 40 MB nothing new is sure to be saved. A phone's or computer's own free space isn't told to a page.
const MB = 1024 * 1024;
export type Room = { free: number; low: boolean; full: boolean };
export function roomOf(e: { usage: number; quota: number } | null): Room | null {
  if (!e || e.quota <= 0) return null;
  const free = Math.max(0, e.quota - e.usage);
  return { free, low: free < 300 * MB || e.usage / e.quota > 0.9, full: free < 40 * MB };
}

export function useStorageRoom(): Room | null {
  const [room, setRoom] = useState<Room | null>(null);
  useEffect(() => {
    let alive = true;
    const look = () => void storageEstimate().then((e) => alive && setRoom(roomOf(e)));
    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", look);
    };
  }, []);
  return room;
}

export function formatFree(bytes: number, locale: string): string {
  const big = bytes >= 1024 * MB;
  return new Intl.NumberFormat(locale, { style: "unit", unit: big ? "gigabyte" : "megabyte", unitDisplay: "short", maximumFractionDigits: big ? 1 : 0 }).format(bytes / (big ? 1024 * MB : MB));
}

// The drawer that says so by itself: once the app has settled, at most once a week (once a day when it is full). The time it
// was last shown is this browser's, not an account's: the storage is shared by all of them.
const SHOWN = "parley.storageLow.shown";
const DAY = 86_400_000;

export function StorageLowSheet() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(
    () =>
      whenIdle(async () => {
        const now = roomOf(await storageEstimate());
        if (!now?.low) return;
        try {
          if (Date.now() - Number(localStorage.getItem(SHOWN) ?? 0) < (now.full ? 1 : 7) * DAY) return;
          // Another drawer is up (a new device's offers): this one waits for the next visit.
          if (document.querySelector("[data-sheet-panel]")) return;
          localStorage.setItem(SHOWN, String(Date.now()));
        } catch {
          return;
        }
        setRoom(now);
        setOpen(true);
      }, 6000),
    [],
  );
  if (!room) return null;
  return (
    <Sheet open={open} onClose={() => setOpen(false)} title={t(room.full ? "settings.storageLow.full" : "settings.storageLow.title")}>
      <div className="flex flex-col items-center gap-5 px-5 pt-1 pb-6 text-center" data-storage-low>
        <span className="size-[148px]">
          <StepScene name="storage" />
        </span>
        <p className="max-w-[340px] text-[15px] leading-relaxed text-muted-foreground">{t("settings.storageLow.text", { free: formatFree(room.free, locale) })}</p>
        <div className="grid w-full gap-2">
          <Button
            onClick={() => {
              setOpen(false);
              router.push("/settings/manage-storage");
            }}
          >
            {t("settings.storage.manage")}
          </Button>
          <Button variant="glass" onClick={() => setOpen(false)}>
            {t("history.notNow")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
