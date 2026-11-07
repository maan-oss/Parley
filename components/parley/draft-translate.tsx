"use client";

import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { nativeName } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { LanguagePicker } from "./language-picker";
import { Button, Sheet, Spinner } from "./ui";
import { translateOnDevice, type DeviceOutcome } from "./translate-device";
import { translationTarget } from "./translation";

// Translating the words in the composer's box before they go (the Translate button beside Send). Only this device translates
// them (translate-device.ts), so the words never leave it: where the device can't, the sheet says so, and Parley's server is
// not asked. The translation replaces the box's words only when the person picks Use translation. Nothing is kept.

type Progress = number | "unknown" | null;

export function DraftTranslateSheet({ open, words, onClose, onUse }: { open: boolean; words: string; onClose: () => void; onUse: (text: string) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("meet.translate.draftTitle")}>
      {open && <DraftTranslateBody words={words} onClose={onClose} onUse={onUse} />}
    </Sheet>
  );
}

function DraftTranslateBody({ words, onClose, onUse }: { words: string; onClose: () => void; onUse: (text: string) => void }) {
  const { t } = useI18n();
  const { state } = useApp();
  // The reader's own language: their first in Meet people, or the app's language.
  const yours = translationTarget(state);
  const [target, setTarget] = useState<string | null>(null);
  const [phase, setPhase] = useState<DeviceOutcome["kind"] | "loading" | "idle">("idle");
  const [result, setResult] = useState<{ text: string; same: boolean } | null>(null);
  const [progress, setProgress] = useState<Progress>(null);

  const run = async (to: string) => {
    setTarget(to);
    setResult(null);
    setProgress(null);
    setPhase("loading");
    let out: DeviceOutcome;
    try {
      out = await translateOnDevice(words, to, (fraction) => setProgress(fraction ?? "unknown"));
    } catch {
      out = { kind: "failed" };
    }
    if (out.kind === "done") setResult({ text: out.text, same: out.same });
    setPhase(out.kind);
  };

  const chosen = target ?? yours;
  const language = nativeName(chosen);
  const pct = typeof progress === "number" ? `${Math.round(progress * 100)}%` : null;

  return (
    <div className="flex flex-col gap-4 px-5 pb-6 md:px-6">
      {/* The words, as they are in the box. */}
      {words && (
        <div className="flex justify-end">
          <p dir="auto" className="line-clamp-3 max-w-[86%] rounded-[18px] rounded-se-[6px] bg-(--bubble-out) px-3.5 py-2 text-start text-[14.5px] leading-snug whitespace-pre-wrap text-(--bubble-out-text) shadow-[0_1px_1px_rgb(31_29_26/0.07)] [overflow-wrap:anywhere]">
            {words}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-[12.5px] text-muted-foreground">{t("meet.translate.draftYours")}</p>
        <button
          type="button"
          aria-pressed={target === null || target === yours}
          onClick={() => void run(yours)}
          className={cn("h-10 w-full rounded-full px-4 text-[14px] font-medium transition-[background-color,color] duration-150", target === null || target === yours ? "metal" : "glass hover:bg-foreground/[0.05]")}
        >
          {nativeName(yours)}
        </button>
        <div className="glass overflow-hidden rounded-[18px]">
          <LanguagePicker value={chosen as Lang} onPick={(code) => void run(code)} fit />
        </div>
      </div>

      {/* The result, or what is happening to it. */}
      <div aria-live="polite" className="flex min-h-14 flex-col gap-2">
        {phase === "loading" && (
          <p className="flex items-center gap-2 text-[13.5px] text-muted-foreground">
            <Spinner size={14} />
            {progress === null
              ? t("meet.translate.loading")
              : pct
                ? t("meet.translate.downloadingPercent", { language, percent: pct })
                : t("meet.translate.downloading", { language })}
          </p>
        )}
        {phase === "tap" && (
          <Button className="w-full" onClick={() => void run(chosen)}>
            {t("meet.translate.tapToStart", { language })}
          </Button>
        )}
        {phase === "done" && result && (
          result.same ? (
            <p className="text-[13.5px] text-muted-foreground">{t("meet.translate.same", { language })}</p>
          ) : (
            <div className="rounded-[18px] rounded-ss-[6px] bg-foreground/[0.06] px-3.5 py-2.5">
              <p dir="auto" className="text-[14.5px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]">
                {result.text}
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">{t("meet.translate.label", { language })}</p>
            </div>
          )
        )}
        {phase === "none" && <p role="alert" className="text-[13.5px] leading-snug text-muted-foreground">{t("meet.translate.draftNone", { language })}</p>}
        {phase === "unknown" && <p role="alert" className="text-[13.5px] leading-snug text-muted-foreground">{t("errors.meet.translateUnknown")}</p>}
        {phase === "failed" && <p role="alert" className="text-[13.5px] leading-snug text-(--danger)">{t("errors.meet.translateFailed")}</p>}
      </div>

      <div className="flex flex-col gap-2">
        {phase === "done" && result && !result.same && (
          <Button className="w-full" onClick={() => onUse(result.text)}>
            {t("meet.translate.draftUse")}
          </Button>
        )}
        <button type="button" onClick={onClose} className="h-11 w-full rounded-full text-[14.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground">
          {t("meet.translate.draftKeep")}
        </button>
      </div>

      <p className="text-[12.5px] leading-snug text-muted-foreground">{t("info.translate.tipDevice")}</p>
    </div>
  );
}
