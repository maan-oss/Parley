"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import type { MeetProfile } from "@/lib/meet";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, Sheet, spring, useReduceMotion } from "./ui";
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
  return (
    <Sheet open={open} onClose={onClose} title={steps[step].title}>
      <div className="flex flex-col px-5 pb-6 md:px-6">
        {/* Where you are in the four: a bar each, filled up to this step. */}
        <div aria-hidden className="mb-4 flex gap-1.5">
          {steps.map((_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/[0.08]">
              <motion.span className="block h-full rounded-full bg-foreground" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} style={{ originX: dir === "rtl" ? 1 : 0 }} transition={reduce ? { duration: 0 } : spring} />
            </span>
          ))}
        </div>
        <div className="relative overflow-hidden">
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
            >
              {steps[step].text && <p className="mb-4 text-[14px] leading-relaxed text-muted-foreground">{steps[step].text}</p>}
              {steps[step].body}
            </motion.div>
          </AnimatePresence>
        </div>
        {/* Back and Next stay at the sheet's foot while a long step (the interests) scrolls under them. */}
        <div className={cn("sheet-foot mt-4 grid gap-2.5", step > 0 ? "grid-cols-[auto_1fr]" : "grid-cols-1")}>
          {step > 0 && (
            <Button variant="glass" className="px-6" onClick={() => go(step - 1)}>
              {t("common.back")}
            </Button>
          )}
          <Button onClick={() => (last ? onClose() : go(step + 1))}>{last ? t("common.done") : t("common.next")}</Button>
        </div>
      </div>
    </Sheet>
  );
}
