"use client";

import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { CalendarOff, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { headsOf, planTime } from "@/lib/plans";
import { useI18n } from "./i18n";
import { PlanCover, dayWords, hoursWords, planFontClass, usePlanPhoto } from "./plan-parts";
import { usePlan } from "./plan-live";
import { PlanOverlay } from "./plan-view";
import { PlanBill } from "./message-cards";

// A plan's link in a chat, drawn as the plan: its cover, name and time, how many are going, and Open plan, which shows it over
// the chat. Opened here with the key in the message (the message itself is sealed), and kept up to date while the chat is up.
// Loaded only for a chat with a plan in it (messages.tsx).

// The cover is most of the card; what's under it (how many are going, Open plan) is a small line at its foot.
export const PLAN_CARD_HEIGHT = 188;

export function PlanCard({ id, planKey, mine, className, chatId }: { id: string; planKey: string; mine: boolean; className?: string; chatId?: string }) {
  const { t, locale, format } = useI18n();
  const live = usePlan(id, planKey, 30_000);
  const [open, setOpen] = useState(false);
  const [now] = useState(() => Date.now());
  // The plan comes in from the side over the chat, and goes back out the same way (plan-view.tsx, PlanOverlay).
  const card = useRef<HTMLButtonElement>(null);
  const ready = live.status === "ready" ? live : null;
  const lost = live.status === "gone" || live.status === "badKey";
  // Its maker's own photo for a background, when there is one (the small copy first, then the photo).
  const own = usePlanPhoto(id, planKey, ready?.plan.photo).url;
  const at = ready ? planTime(ready.plan) : null;
  const going = ready ? ready.people.filter((p) => p.answer.choice === "yes").reduce((n, p) => n + headsOf(p.answer), 0) : 0;
  // Its maker's latest word, for three days after they posted it, in place of how many are going.
  const news = ready?.plan.news?.at(-1);
  const fresh = news && now - news.at < 3 * 86_400_000 ? news.text : null;
  return (
    <>
      <button
        ref={card}
        type="button"
        disabled={lost}
        onClick={() => setOpen(true)}
        data-plan-card={id}
        className={cn(
          "ticket flex w-full flex-col overflow-hidden rounded-(--bubble-inner-radius) text-start [--tear:156px] transition-[filter,scale] duration-150 active:scale-[0.985] disabled:active:scale-100",
          mine ? "bg-(--bubble-out-wash)/[0.09]" : "bg-foreground/[0.05]",
          className,
        )}
      >
        {ready ? (
          // Called off, the cover loses its colour and its name is struck through.
          <PlanCover
            size="card"
            cover={ready.plan.cover}
            photo={own}
            className="flex h-[156px] w-full flex-col justify-end px-3.5 pb-3 transition-[filter] duration-500"
            style={ready.wire.cancelled ? { filter: "saturate(0.25) brightness(0.82)" } : undefined}
          >
            <span className="truncate text-[12.5px] font-semibold opacity-90" suppressHydrationWarning>
              {at ? `${dayWords(at.start, locale)} · ${hoursWords(at, format)}` : t("chats.plan.finding")}
            </span>
            <span dir="auto" className={cn("line-clamp-2 text-[20px] leading-[1.12] break-words", planFontClass(ready.plan.font ?? 0), ready.wire.cancelled && "line-through decoration-2 opacity-80")}>
              {ready.plan.title}
            </span>
          </PlanCover>
        ) : (
          <span className={cn("grid h-[156px] w-full place-items-center bg-foreground/[0.06]", !lost && "skeleton-bar")}>
            {lost && <CalendarOff size={26} strokeWidth={1.6} aria-hidden className="opacity-50" />}
          </span>
        )}
        <span aria-hidden className="ticket-tear" />
        {ready && !ready.wire.cancelled && <PlanBill people={ready.people} currency={ready.plan.currency ?? "USD"} />}
        <span className="flex h-[32px] w-full items-end gap-2 px-3 pb-[7px] text-[12px] leading-none">
          <span className={cn("min-w-0 flex-1 truncate", fresh && !ready?.wire.cancelled ? "font-medium opacity-90" : "opacity-70")} dir="auto">
            {lost ? t("chats.plan.goneTitle") : ready ? (ready.wire.cancelled ? t("chats.plan.off") : (fresh ?? t("chats.plan.going", { count: going }))) : " "}
          </span>
          {!lost && (
            <span className="flex shrink-0 items-center font-semibold opacity-85">
              {t("chats.plan.open")}
              <ChevronRight size={13} strokeWidth={2.4} aria-hidden className="rtl:-scale-x-100" />
            </span>
          )}
        </span>
      </button>
      <AnimatePresence>{open && <PlanOverlay key="plan" id={id} planKey={planKey} chatId={chatId} onClose={() => setOpen(false)} from={() => card.current} />}</AnimatePresence>
    </>
  );
}
