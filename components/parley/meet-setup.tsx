"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import type { MeetProfile } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, Sheet, StepDots, spring, useReduceMotion } from "./ui";
import { AreaEditor, InterestsEditor, LanguagesEditor, TransparencyPanel, VisibilityChoice } from "./meet-editors";

// Setting up Meet people where it's asked for (the Connect tab), in four short steps in one sheet: the languages you speak,
// what you like, your area, and who can find you with what they'd see. Each choice is saved as it's made, so the
// suggestions behind the sheet are already filling in by the time it closes; any step can be passed over.
export function MeetSetupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act } = useApp();
  const { t, dir } = useI18n();
  const reduce = useReduceMotion();
  const [step, setStep] = useState(0);
  const [way, setWay] = useState<1 | -1>(1);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep(0);
      setWay(1);
    }
  }
  const meet = state.meet;
  const save = (patch: Partial<MeetProfile>) => act({ type: "meet", patch });
  const steps: { title: string; text?: string; body: ReactNode }[] = [
    { title: t("meet.section.languages"), body: <LanguagesEditor value={meet.languages} onChange={(languages) => save({ languages })} /> },
    { title: t("meet.section.interests"), text: t("meet.speak.interests.text"), body: <InterestsEditor value={meet.interests} onChange={(interests) => save({ interests })} /> },
    { title: t("meet.section.area"), body: <AreaEditor value={meet.area} onChange={(area) => save({ area })} /> },
    {
      title: t("meet.visibility.label"),
      body: (
        <div className="flex flex-col gap-6">
          <VisibilityChoice id="meet-setup-visibility" value={meet.visibility} onChange={(visibility) => save({ visibility })} />
          <TransparencyPanel bare />
        </div>
      ),
    },
  ];
  const last = step === steps.length - 1;
  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setStep(to);
  };
  const sign = (dir === "rtl" ? -1 : 1) * way;
  // One size from the first step to the last, as a phone's set-up pages are: the steps change inside it, each scrolling on
  // its own from its top, and nothing around them (the title, the dots, Back and Next) moves or resizes between them.
  return (
    <Sheet open={open} onClose={onClose} title={steps[step].title} className="h-[min(92dvh,760px)] md:h-[min(680px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
      {/* Where you are in the four, as creating an account shows it. */}
      <StepDots count={steps.length} at={step} label={t("setup.progress", { step: step + 1, total: steps.length })} className="shrink-0 pt-1 pb-4" />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout" custom={sign}>
          <motion.div
            key={step}
            custom={sign}
            variants={{
              enter: (s: number) => ({ opacity: 0, x: 36 * s }),
              center: { opacity: 1, x: 0 },
              leave: (s: number) => ({ opacity: 0, x: -36 * s }),
            }}
            initial="enter"
            animate="center"
            exit="leave"
            transition={reduce ? { duration: 0 } : spring}
            className="scroll-edge absolute inset-0 overflow-y-auto overscroll-contain px-5 pb-4 md:px-6"
          >
            {steps[step].text && <p className="mb-4 text-[14px] leading-relaxed text-muted-foreground">{steps[step].text}</p>}
            {steps[step].body}
          </motion.div>
        </AnimatePresence>
      </div>
      <div data-sheet-pinned className={cn("grid shrink-0 gap-2.5 border-t border-foreground/[0.06] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6", step > 0 ? "grid-cols-[auto_1fr]" : "grid-cols-1")}>
        {step > 0 && (
          <Button variant="glass" className="px-6" onClick={() => go(step - 1)}>
            {t("common.back")}
          </Button>
        )}
        <Button onClick={() => (last ? onClose() : go(step + 1))}>{last ? t("common.done") : t("common.next")}</Button>
      </div>
    </Sheet>
  );
}
