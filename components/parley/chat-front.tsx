"use client";

import { useMemo } from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_LINK_RE } from "@/lib/plan-rules";
import type { Chat, Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { PlanCard } from "./plan-card";
import { Empty, Sheet } from "./ui";

// The plans made in a chat, found in its messages on this device (a plan's link carries its id and key), newest first. They
// show in Contact info and Group info as a row of their own beside Media, links and docs, and at the top of a group's board
// as what's coming up. Nothing is asked of the server to find them.

const PLANS_KEPT = 24;

export interface ChatPlan {
  id: string;
  key: string;
  mine: boolean;
  at: number;
}

export function plansIn(messages: Message[], me: string): ChatPlan[] {
  const plans = new Map<string, ChatPlan>();
  for (let i = messages.length - 1; i >= 0 && plans.size < PLANS_KEPT; i--) {
    const m = messages[i];
    if (m.deleted || m.kind === "system") continue;
    const text = m.kind === "text" ? m.body : (m.meta.caption ?? "");
    if (!text.includes("/plan/")) continue;
    const plan = PLAN_LINK_RE.exec(text);
    if (plan && !plans.has(plan[2])) plans.set(plan[2], { id: plan[2], key: plan[3], mine: m.senderId === me, at: m.createdAt });
  }
  return [...plans.values()];
}

export function useChatPlans(chat: Chat | undefined): ChatPlan[] {
  const { state } = useApp();
  const messages = chat ? state.messages[chat.id] : undefined;
  const me = state.me.id;
  return useMemo(() => plansIn(messages ?? [], me), [messages, me]);
}

// The plans as cards side by side, swiped along with the thumb: a group board's "Coming up".
export function PlansStrip({ plans, className, chatId }: { plans: ChatPlan[]; className?: string; chatId?: string }) {
  if (!plans.length) return null;
  return (
    <div className={cn("-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none]", className)} data-plans-strip>
      {plans.map((p) => (
        <div key={p.id} className={cn("shrink-0 snap-start overflow-hidden rounded-[22px]", plans.length > 1 ? "w-[82%] max-w-[320px]" : "w-full")}>
          <PlanCard id={p.id} planKey={p.key} mine={p.mine} chatId={chatId} className="rounded-[22px]" />
        </div>
      ))}
    </div>
  );
}

// Every plan made in the chat, from Contact info or Group info: each its own card, newest first.
export function ChatPlansSheet({ chat, open, onClose }: { chat: Chat; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const plans = useChatPlans(chat);
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.front.plans")} className="md:max-w-[520px]">
      {plans.length === 0 ? (
        <Empty compact icon={CalendarDays} title={t("chats.front.plansEmpty")} />
      ) : (
        <ul role="list" className="flex flex-col gap-3 pb-4" data-chat-plans>
          {plans.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-[22px]">
              <PlanCard id={p.id} planKey={p.key} mine={p.mine} chatId={chat.id} className="rounded-[22px]" />
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
