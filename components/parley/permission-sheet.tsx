"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-m";
import { Camera, CameraOff, Mic, MicOff, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Sheet, spring, useShake, useIsComputer } from "./ui";
import { deviceState, settle, sheetShown, usePermissionAsk, type Device } from "./permission-store";

// The sheet that asks for the microphone or the camera (permission-store.ts): what it is for, before the browser's own
// question; and, once the browser has it blocked, where to allow it again, with a small picture of the browser's own site
// settings to look for. It closes by itself as soon as the device is allowed.
// A small card on a computer, as a system alert is, rather than a wide dialog with its words in a narrow column.
export function PermissionSheet() {
  const ask = usePermissionAsk();
  const [shown, setShown] = useState(ask);
  if (ask && ask !== shown) setShown(ask);
  useEffect(() => {
    if (ask) sheetShown();
  }, [ask]);
  return (
    <Sheet open={!!ask} onClose={() => settle(false)} bare layer="z-[500]" className="md:max-w-[380px]">
      {shown && <Body device={shown.device} blocked={shown.mode === "blocked"} />}
    </Sheet>
  );
}

function Body({ device, blocked }: { device: Device; blocked: boolean }) {
  const { t } = useI18n();
  // How to allow it: a computer's address bar, or (a phone's or a tablet's) the icon beside the address and the settings.
  const desktop = useIsComputer();
  const [shake, setShake] = useState(0);
  const again = useShake<HTMLDivElement>(shake, "small");
  const mic = device === "mic";
  // Allowed from the browser's own settings while the sheet is up: it goes by itself.
  useEffect(() => {
    if (!blocked) return;
    let status: PermissionStatus | null = null;
    const check = () => status?.state === "granted" && settle(true);
    void navigator.permissions
      ?.query({ name: (mic ? "microphone" : "camera") as PermissionName })
      .then((s) => {
        status = s;
        s.addEventListener("change", check);
      })
      .catch(() => {});
    return () => status?.removeEventListener("change", check);
  }, [blocked, mic]);
  const Icon = blocked ? (mic ? MicOff : CameraOff) : mic ? Mic : Camera;
  return (
    <div className="flex flex-col items-center gap-3 px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center md:px-7 md:pt-7 md:pb-6">
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...spring, delay: 0.05 }}
        className={cn("mb-1 grid size-[68px] place-items-center rounded-[22px]", blocked ? "bg-(--danger)/10 text-(--danger)" : "metal")}
      >
        <Icon size={30} strokeWidth={1.7} aria-hidden />
      </motion.span>
      <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.01em]">{blocked ? t(mic ? "media.permission.micBlocked" : "media.permission.cameraBlocked") : t(mic ? "media.permission.micTitle" : "media.permission.cameraTitle")}</h2>
      <p className="max-w-[340px] text-[14.5px] leading-relaxed text-muted-foreground md:text-[14px]">
        {blocked ? t(desktop ? "media.permission.fixComputer" : "media.permission.fixPhone") : t(mic ? "media.permission.micText" : "media.permission.cameraText")}
      </p>
      {blocked && <SiteSettings device={device} />}
      <div ref={again} className="mt-2 grid w-full gap-2">
        <Button
          onClick={async () => {
            if (!blocked) return settle(true);
            // Try again: allowed now, the sheet goes and the caller goes on; still blocked, the button says so with a shake.
            if ((await deviceState(device)) === "granted") settle(true);
            else setShake((n) => n + 1);
          }}
        >
          {blocked ? t("common.tryAgain") : t("media.permission.allow")}
        </Button>
        <Button variant="ghost" onClick={() => settle(false)}>
          {t("media.permission.notNow")}
        </Button>
      </div>
    </div>
  );
}

// A small picture of what to look for: the browser's site settings, the device's row and its switch turned on.
function SiteSettings({ device }: { device: Device }) {
  const { t } = useI18n();
  const mic = device === "mic";
  const Icon = mic ? Mic : Camera;
  return (
    <div aria-hidden className="mt-1 w-full max-w-[300px] rounded-[18px] bg-foreground/[0.04] p-2.5 text-start">
      <div className="flex items-center gap-2 rounded-full bg-background px-3 py-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <span className="grid size-6 place-items-center rounded-full bg-foreground/[0.08]">
          <SlidersHorizontal size={13} strokeWidth={2.2} />
        </span>
        <span className="h-2 flex-1 rounded-full bg-foreground/[0.08]" />
      </div>
      <div className="mt-2 flex items-center gap-2.5 rounded-[12px] bg-background px-3 py-2 shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
        <Icon size={16} strokeWidth={2} className="shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{t(mic ? "media.permission.mic" : "media.permission.camera")}</span>
        <span className="relative h-[18px] w-[30px] shrink-0 overflow-hidden rounded-full bg-foreground/15">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.25 }} className="absolute inset-0 bg-foreground" />
          <motion.span initial={{ x: 2 }} animate={{ x: 14 }} transition={{ ...spring, delay: 0.7 }} className="absolute top-[2px] size-[14px] rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.25)]" />
        </span>
      </div>
    </div>
  );
}
