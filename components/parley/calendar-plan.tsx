"use client";

import { AnimatePresence } from "motion/react";
import type { Id } from "@/lib/types";
import { lazyPart } from "./lazy";

const PlanOverlay = lazyPart(() => import("./plan-view").then((m) => m.PlanOverlay));

// A plan opened from the calendar, over it, out of what was pressed (plan-view.tsx).
export function AnimatedPlan({ plan, from, onClose }: { plan: { id: Id; key: string; chatId: Id } | null; from: HTMLElement | null; onClose: () => void }) {
  return <AnimatePresence>{plan && <PlanOverlay key={plan.id} id={plan.id} planKey={plan.key} chatId={plan.chatId} onClose={onClose} from={() => (from as HTMLButtonElement) ?? null} />}</AnimatePresence>;
}
