"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import type { MeetProfile } from "@/lib/meet";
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
  // A search lifted (the languages' or the interests'): the sheet's name, the dots, the step's title and the buttons at
  // the foot fold away, the field goes to the top with Cancel, and what it finds shows in rows. A press on an open part of
  // the sheet, or Cancel, puts it all back with what was picked.
  const [lifted, setLifted] = useState(false);
  // Lifted (and put down) in one move: what folds goes at once, and the page glides from where its field stood.
  const root = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const lift = (on: boolean) => {
    if (on === lifted) return;
    from.current = root.current?.querySelector("[data-own-lift]")?.getBoundingClientRect().top ?? null;
    setLifted(on);
  };
  useLayoutEffect(() => {
    const was = from.current;
    from.current = null;
    const field = root.current?.querySelector<HTMLElement>("[data-own-lift]");
    if (was === null || !field || reduce) return;
    const dy = was - field.getBoundingClientRect().top;
    const run = { duration: 380, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };
    root.current?.querySelector<HTMLElement>("[data-meet-page]")?.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], run);
    if (!lifted) for (const el of root.current?.querySelectorAll<HTMLElement>(".meet-fold") ?? []) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 80, easing: "ease-out", fill: "backwards" });
  }, [lifted, reduce]);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep(0);
      setWay(1);
    }
    setLifted(false);
  }
  const meet = state.meet;
  const save = (patch: Partial<MeetProfile>) => act({ type: "meet", patch });
  const steps: { title: string; body: ReactNode }[] = [
    { title: t("meet.section.languages"), body: <LanguagesEditor value={meet.languages} onChange={(languages) => save({ languages })} lifted={lifted} onLift={lift} /> },
    { title: t("meet.section.interestsAsk"), body: <InterestsEditor value={meet.interests} onChange={(interests) => save({ interests })} lifted={lifted} onLift={lift} /> },
    { title: t("meet.section.area"), body: <AreaEditor value={meet.area} onChange={(area) => save({ area })} /> },
    { title: t("meet.visibility.label"), body: <VisibilityChoice id="meet-setup-visibility" value={meet.visibility} onChange={(visibility) => save({ visibility })} /> },
  ];
  const last = step === steps.length - 1;
  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setStep(to);
    setLifted(false);
  };
  const sign = (dir === "rtl" ? -1 : 1) * way;
  // One size from the first step to the last, as a phone's set-up pages are. Each step is a page with its own title that
  // slides in whole from the side while the one before slides out the other way, side by side, on one easing: nothing fades,
  // and nothing around the pages (the dots, Back and Next) moves or resizes between them.
  return (
    <Sheet open={open} onClose={onClose} title={t("meet.people.setupButton")} className="foot-off-searching h-[min(92dvh,760px)] md:h-[min(680px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
      <div
        className="contents"
        ref={root}
        data-meet-lifted={lifted || undefined}
        onPointerDown={(e) => {
          if (!lifted) return;
          const at = e.target as HTMLElement;
          if (at.closest("[data-search-field], [data-lift-list], button, input")) return;
          lift(false);
          (document.activeElement as HTMLElement | null)?.blur?.();
        }}
      >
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
            <div data-meet-page>
              <div className="meet-fold">
                {/* Where you are in the four at the top start, level with the close (and how many are picked, beside it), and the
                    step's own name under them. */}
                <div className="flex flex-col items-start gap-4 pt-[26px] pb-4">
                  <h3 className="order-2 text-[26px] leading-[1.15] font-bold tracking-[-0.02em]">{steps[step].title}</h3>
                  <StepDots count={steps.length} at={step} label={t("setup.progress", { step: step + 1, total: steps.length })} name={t("meet.people.setupButton")} className="shrink-0" />
                </div>
              </div>
              {steps[step].body}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Only the buttons at the foot, no band behind them. On the first step Next is the whole width; from the second, Back
          opens out at the start as Next gives it the room, the two moving as one, and folds away again going back. */}
      <div className="meet-fold shrink-0">
      <div data-sheet-pinned className="flex px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6">
        <motion.div
          aria-hidden={step === 0 || undefined}
          initial={false}
          animate={{ width: step === 0 ? 0 : "auto", marginInlineEnd: step === 0 ? 0 : 10, opacity: step === 0 ? 0 : 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.34, ease: [0.32, 0.72, 0, 1], opacity: { duration: 0.24, ease: "easeOut" } }}
          className="shrink-0 overflow-hidden"
        >
          <Button variant="glass" className="px-6 whitespace-nowrap" tabIndex={step === 0 ? -1 : undefined} onClick={() => go(step - 1)}>
            {t("common.back")}
          </Button>
        </motion.div>
        <Button className="min-w-0 flex-1" onClick={() => (last ? onClose() : go(step + 1))}>
          {last ? t("common.done") : t("common.next")}
        </Button>
      </div>
      </div>
      </div>
    </Sheet>
  );
}
