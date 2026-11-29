"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import type { MeetProfile } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, Sheet, StepDots, useReduceMotion } from "./ui";
import { AreaEditor, InterestsEditor, LanguagesEditor, VisibilityChoice } from "./meet-editors";

// A step's page sliding across: quick off the mark and settling softly, as a phone's own pages move.
const PAGE = { type: "tween", duration: 0.36, ease: [0.32, 0.72, 0, 1] } as const;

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
  const steps: { title: string; body: ReactNode }[] = [
    { title: t("meet.section.languages"), body: <LanguagesEditor value={meet.languages} onChange={(languages) => save({ languages })} /> },
    { title: t("meet.section.interests"), body: <InterestsEditor value={meet.interests} onChange={(interests) => save({ interests })} /> },
    { title: t("meet.section.area"), body: <AreaEditor value={meet.area} onChange={(area) => save({ area })} /> },
    { title: t("meet.visibility.label"), body: <VisibilityChoice id="meet-setup-visibility" value={meet.visibility} onChange={(visibility) => save({ visibility })} /> },
  ];
  const last = step === steps.length - 1;
  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setStep(to);
  };
  const sign = (dir === "rtl" ? -1 : 1) * way;
  // One size from the first step to the last, as a phone's set-up pages are. Each step is a page with its own title that
  // slides in whole from the side while the one before slides out the other way, side by side, on one easing: nothing fades,
  // and nothing around the pages (the dots, Back and Next) moves or resizes between them.
  return (
    <Sheet open={open} onClose={onClose} title={t("meet.people.setupButton")} className="h-[min(92dvh,760px)] md:h-[min(680px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
      {/* Where you are in the four, as creating an account shows it. */}
      <StepDots count={steps.length} at={step} label={t("setup.progress", { step: step + 1, total: steps.length })} name={t("meet.people.setupButton")} className="shrink-0 pt-1 pb-3" />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={sign}>
          <motion.div
            key={step}
            custom={sign}
            variants={{
              enter: (s: number) => ({ x: `${100 * s}%` }),
              center: { x: "0%" },
              leave: (s: number) => ({ x: `${-100 * s}%` }),
            }}
            initial="enter"
            animate="center"
            exit="leave"
            transition={reduce ? { duration: 0 } : PAGE}
            className="scroll-edge absolute inset-0 overflow-y-auto overscroll-contain px-5 pb-4 md:px-6"
          >
            <h3 className="pb-4 text-[22px] leading-tight font-bold tracking-[-0.015em]">{steps[step].title}</h3>
            {steps[step].body}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Back keeps its place on the first step too (out of sight there), so Next is one size on every step. */}
      <div data-sheet-pinned className="grid shrink-0 grid-cols-[auto_1fr] gap-2.5 border-t border-foreground/[0.06] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6">
        <Button variant="glass" className={cn("px-6", step === 0 && "invisible")} aria-hidden={step === 0 || undefined} tabIndex={step === 0 ? -1 : undefined} onClick={() => go(step - 1)}>
          {t("common.back")}
        </Button>
        <Button onClick={() => (last ? onClose() : go(step + 1))}>{last ? t("common.done") : t("common.next")}</Button>
      </div>
    </Sheet>
  );
}
