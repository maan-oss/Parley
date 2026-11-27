"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowDownToLine, Dock, MonitorDown, Share, Smartphone, SquarePlus } from "lucide-react";
import { installWay, onComputer, promptInstall, subscribeInstall, type InstallWay } from "@/lib/install";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";

// Parley as an app of its own on this device (lib/install.ts): the browser's install window where there is one, and on
// Safari the two taps it takes. Nothing is shown once Parley is installed, inside the phone apps, or where it can't be.

const noWay = () => "none" as const;

function useInstallWay(): InstallWay {
  return useSyncExternalStore(subscribeInstall, installWay, noWay);
}

// The press both the chip and the card make: the browser's own install window, or Safari's steps in a sheet.
function useInstall(onDone?: () => void) {
  const way = useInstallWay();
  const [steps, setSteps] = useState(false);
  const run = async () => {
    if (way === "prompt") {
      if (await promptInstall()) onDone?.();
    } else if (way === "phone" || way === "mac") setSteps(true);
  };
  return { way, run, steps, closeSteps: () => setSteps(false) };
}

// Safari's way, in its own words: Share then Add to Home Screen on an iPhone or iPad, File then Add to Dock on a Mac. The
// icon is the one the person looks for (Share's square and arrow, or the Dock).
function InstallSteps({ way, open, onClose }: { way: InstallWay; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const mac = way === "mac";
  return (
    <Sheet open={open} onClose={onClose} title={mac ? t("settings.install.titleMac") : t("settings.install.titlePhone")}>
      <div className="flex flex-col gap-3 pb-2">
        <div className="glass flex items-center gap-4 rounded-[20px] p-4">
          <span className="metal grid size-11 shrink-0 place-items-center rounded-[14px]">
            {mac ? <Dock size={22} strokeWidth={1.7} aria-hidden /> : <Share size={21} strokeWidth={1.8} aria-hidden />}
          </span>
          <p className="min-w-0 text-[15.5px] leading-snug font-medium text-balance">{mac ? t("settings.install.stepsMac") : t("settings.install.stepsPhone")}</p>
        </div>
        {!mac && (
          <div className="glass flex items-center gap-4 rounded-[20px] p-4">
            <span className="metal grid size-11 shrink-0 place-items-center rounded-[14px]">
              <SquarePlus size={21} strokeWidth={1.8} aria-hidden />
            </span>
            <p className="min-w-0 text-[14.5px] leading-snug text-muted-foreground">{t("settings.install.body")}</p>
          </div>
        )}
      </div>
    </Sheet>
  );
}

// On the sign-in screen, beside the language: a quiet way to take Parley as an app before signing in.
export function InstallChip() {
  const { t } = useI18n();
  const { way, run, steps, closeSteps } = useInstall();
  if (way === "none") return null;
  return (
    <>
      <button
        type="button"
        onClick={() => void run()}
        data-install={way}
        className="focus-inset inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
      >
        <ArrowDownToLine aria-hidden size={15} />
        {t("settings.install.get")}
      </button>
      <InstallSteps way={way} open={steps} onClose={closeSteps} />
    </>
  );
}

// Settings → Linked devices: this computer or phone, as an app.
export function InstallCard({ onDone }: { onDone?: () => void }) {
  const { t } = useI18n();
  const { way, run, steps, closeSteps } = useInstall(onDone);
  if (way === "none") return null;
  const computer = way === "mac" || (way === "prompt" && onComputer());
  const title = way === "mac" ? t("settings.install.titleMac") : computer ? t("settings.install.titleComputer") : t("settings.install.titlePhone");
  const Icon = computer ? MonitorDown : Smartphone;
  return (
    <section data-install={way} className="glass mb-6 flex flex-col items-start gap-4 rounded-[24px] p-5 md:flex-row md:items-center">
      <span className="metal grid size-12 shrink-0 place-items-center rounded-[16px]">
        <Icon size={24} strokeWidth={1.7} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[16px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[14px] leading-snug text-muted-foreground">{t("settings.install.body")}</p>
      </div>
      <Button className="w-full shrink-0 md:w-auto" onClick={() => void run()}>
        {t("settings.install.action")}
      </Button>
      <InstallSteps way={way} open={steps} onClose={closeSteps} />
    </section>
  );
}
