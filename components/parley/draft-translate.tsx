"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronDown, Languages } from "lucide-react";
import { putKeysAway } from "@/lib/keyboard-viewport";
import type { Lang } from "@/lib/i18n";
import { nativeName } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { LANGUAGE_SHEET, LanguagePicker } from "./language-picker";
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
    // One size from opening to closing: searching narrows the list inside it, and the result has a place of its own under the
    // list, so the sheet never stretches or settles while it's used.
    <Sheet open={open} onClose={onClose} title={t("meet.translate.draftTitle")} className={LANGUAGE_SHEET} bodyClassName="flex flex-col overflow-hidden">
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

  const ready = phase === "done" && !!result && !result.same;
  const yoursOn = target === null || target === yours;
  // Two calm steps in a sheet that never changes size: the languages (searching gives the list the whole sheet over the
  // keys), then, once one is picked, the words and their translation with the two ways out. Picking puts the keys away first,
  // so the sheet isn't drawn at a keyboard's height and then at its own; the steps cross with a short fade.
  const [view, setView] = useState<"pick" | "result">("pick");
  const pick = (to: string) => {
    putKeysAway();
    setView("result");
    void run(to);
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {view === "pick" ? (
        <motion.div
          key="pick"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className="flex min-h-0 flex-1 flex-col gap-3 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6"
        >
          {/* Your own language, one press away, then every other in the list under it. */}
          <div className="flex shrink-0 items-center gap-3">
            <p className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{t("meet.translate.draftYours")}</p>
            <button
              type="button"
              aria-pressed={yoursOn}
              onClick={() => pick(yours)}
              className={cn("h-9 shrink-0 rounded-full px-4 text-[14px] font-medium transition-[background-color] duration-150", yoursOn ? "metal" : "glass hover:bg-foreground/[0.065]")}
            >
              {nativeName(yours)}
            </button>
          </div>
          <div className="glass flex min-h-0 flex-1 flex-col overflow-hidden rounded-[18px]">
            <LanguagePicker value={chosen as Lang} onPick={(code) => pick(code)} fit scroll />
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="result"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className="flex min-h-0 flex-1 flex-col gap-3 px-5 md:px-6"
        >
          {/* The words, as they are in the box. */}
          {words && (
            <div className="flex shrink-0 justify-end">
              <p dir="auto" className="line-clamp-3 max-w-[86%] rounded-[18px] rounded-se-[6px] bg-(--bubble-out) px-3.5 py-2 text-start text-[14.5px] leading-snug whitespace-pre-wrap text-(--bubble-out-text) shadow-[0_1px_1px_rgb(31_29_26/0.07)] [overflow-wrap:anywhere]">
                {words}
              </p>
            </div>
          )}

          {/* The language it goes into, a press away from the list again. */}
          <button
            type="button"
            onClick={() => setView("pick")}
            className="glass inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-full ps-3.5 pe-3 text-[14px] font-medium transition-[background-color] duration-150 hover:bg-foreground/[0.065]"
          >
            <Languages size={15} className="text-muted-foreground" />
            {language}
            <ChevronDown size={15} className="text-muted-foreground" />
          </button>

          {/* The result, or what is happening to it. */}
          <div aria-live="polite" className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {phase === "loading" && (
              <p className="flex items-center gap-2 pt-1 text-[13.5px] text-muted-foreground">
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
                <p className="pt-1 text-[13.5px] text-muted-foreground">{t("meet.translate.same", { language })}</p>
              ) : (
                <div className="rounded-[18px] rounded-ss-[6px] bg-foreground/[0.06] px-3.5 py-2.5">
                  <p dir="auto" className="text-[14.5px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {result.text}
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{t("meet.translate.label", { language })}</p>
                </div>
              )
            )}
            {phase === "none" && <p role="alert" className="pt-1 text-[13.5px] leading-snug text-muted-foreground">{t("meet.translate.draftNone", { language })}</p>}
            {phase === "unknown" && <p role="alert" className="pt-1 text-[13.5px] leading-snug text-muted-foreground">{t("errors.meet.translateUnknown")}</p>}
            {phase === "failed" && <p role="alert" className="pt-1 text-[13.5px] leading-snug text-(--danger)">{t("errors.meet.translateFailed")}</p>}
          </div>

          {/* The two ways out, close to the foot as every sheet's buttons are. Use translation waits until there is one. */}
          <div data-sheet-pinned className="grid shrink-0 grid-cols-2 gap-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-6">
            <Button variant="glass" onClick={onClose}>
              {t("meet.translate.draftKeep")}
            </Button>
            <Button disabled={!ready} onClick={() => result && onUse(result.text)}>
              {t("meet.translate.draftUse")}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
