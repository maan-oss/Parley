"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import { planTime } from "@/lib/plans";
import { eventLength, eventStart } from "@/lib/events";
import type { Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { plansIn, type ChatPlan } from "./chat-front";
import { PlanCard } from "./plan-card";
import { usePlan } from "./plan-live";
import { useAppRouter } from "./app-nav";
import { Empty, Sheet, useNow } from "./ui";

// Every plan and event from every chat in one place, as WhatsApp's Events home: what's coming, soonest first, then what's been.
// They are found in the messages on this device, so the server is asked for nothing it wasn't already. A locked chat's stay
// out of it.

const KEPT = 40;
type Item = { key: string; chatId: string; chat: string } & ({ plan: ChatPlan } | { event: Message });

// Says when a plan is, once it has been read and opened.
function When({ plan, onWhen }: { plan: ChatPlan; onWhen: (id: string, at: { start: number; end: number } | null) => void }) {
  const live = usePlan(plan.id, plan.key, 60_000);
  const at = live.status === "ready" ? planTime(live.plan) : null;
  const start = at?.start;
  const end = at ? (at.end ?? at.start + 3 * 3_600_000) : undefined;
  useEffect(() => {
    if (start !== undefined && end !== undefined) onWhen(plan.id, { start, end });
  }, [plan.id, start, end, onWhen]);
  return null;
}

export function PlansHomeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.front.plans")} className="h-[min(92dvh,860px)] md:h-[min(760px,calc(100dvh-48px))] md:max-w-[520px]">
      {open && <Plans onClose={onClose} />}
    </Sheet>
  );
}

function Plans({ onClose }: { onClose: () => void }) {
  const { state } = useApp();
  const { t, format, locale } = useI18n();
  const router = useAppRouter();
  const now = useNow(60_000);
  const [opened] = useState(() => Date.now());
  const at = now ?? opened;
  const me = state.me.id;
  const [when, setWhen] = useState<Record<string, { start: number; end: number }>>({});
  const [note] = useState(() => (id: string, w: { start: number; end: number } | null) => w && setWhen((m) => (m[id]?.start === w.start && m[id].end === w.end ? m : { ...m, [id]: w })));
  const items = useMemo(() => {
    const out: Item[] = [];
    const seen = new Set<string>();
    for (const c of state.chats) {
      if (c.locked) continue;
      const list = state.messages[c.id] ?? [];
      const name = c.kind === "direct" ? (state.users[c.memberIds.find((id) => id !== me) ?? me]?.name ?? "") : c.name;
      for (const plan of plansIn(list, me)) {
        if (seen.has(plan.id)) continue;
        seen.add(plan.id);
        out.push({ key: plan.id, chatId: c.id, chat: name, plan });
      }
      for (const m of list) if (m.kind === "event" && !m.deleted && m.meta.startsAt !== undefined) out.push({ key: m.id, chatId: c.id, chat: name, event: m });
    }
    return out.sort((a, b) => madeAt(b) - madeAt(a)).slice(0, KEPT);
  }, [state.chats, state.messages, state.users, me]);
  const span = (i: Item): { start: number; end: number } | undefined => {
    if ("plan" in i) return when[i.key];
    const start = eventStart(i.event.meta, at);
    return { start, end: start + eventLength(i.event.meta) };
  };
  // One with no time set yet is still to come.
  const coming = items.filter((i) => (span(i)?.end ?? Infinity) >= at).sort((a, b) => (span(a)?.start ?? Infinity) - (span(b)?.start ?? Infinity));
  const past = items.filter((i) => (span(i)?.end ?? Infinity) < at).sort((a, b) => span(b)!.start - span(a)!.start);
  const row = (i: Item) =>
    "plan" in i ? (
      <li key={i.key} className="glass overflow-hidden rounded-[22px]">
        <PlanCard id={i.plan.id} planKey={i.plan.key} mine={false} chatId={i.chatId} className="rounded-[22px]" />
      </li>
    ) : (
      <li key={i.key}>
        <button
          type="button"
          onClick={() => {
            onClose();
            router.push(`/chats/${i.chatId}`);
          }}
          className="glass flex w-full items-center gap-3.5 rounded-[22px] p-3 text-start transition-transform active:scale-[0.985]"
          data-plans-event
        >
          <span aria-hidden className="glass-tile flex size-[54px] shrink-0 flex-col items-center justify-center rounded-[16px] leading-none">
            <span className="text-[11px] font-semibold text-(--badge)">{new Intl.DateTimeFormat(locale, { month: "short" }).format(span(i)!.start)}</span>
            <span className="mt-1 text-[21px] font-semibold tabular-nums">{new Intl.DateTimeFormat(locale, { day: "numeric" }).format(span(i)!.start)}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16px] font-semibold" dir="auto">{i.event.meta.title}</span>
            <span className="mt-0.5 block truncate text-[13.5px] text-muted-foreground" dir="auto" suppressHydrationWarning>{format.clock(span(i)!.start)} · {i.chat}</span>
            {i.event.meta.place && (
              <span className="mt-0.5 flex items-center gap-1 text-[13.5px] text-muted-foreground"><MapPin size={12} aria-hidden className="shrink-0" /><span className="truncate" dir="auto">{i.event.meta.place}</span></span>
            )}
          </span>
        </button>
      </li>
    );
  const head = "px-1 pt-1 pb-2.5 text-[13px] font-semibold text-muted-foreground";
  return (
    <div className="px-4 pb-6 md:px-5" data-plans-home>
      {items.map((i) => ("plan" in i ? <When key={i.key} plan={i.plan} onWhen={note} /> : null))}
      {items.length === 0 && <Empty icon={CalendarDays} title={t("chats.front.plansAllEmpty")} />}
      {coming.length > 0 && (
        <section aria-label={t("chats.front.comingUp")}>
          <h3 className={head}>{t("chats.front.comingUp")}</h3>
          <ul role="list" className="flex flex-col gap-3">{coming.map(row)}</ul>
        </section>
      )}
      {past.length > 0 && (
        <section aria-label={t("chats.front.past")} className={coming.length ? "mt-6" : undefined}>
          <h3 className={head}>{t("chats.front.past")}</h3>
          <ul role="list" className="flex flex-col gap-3">{past.map(row)}</ul>
        </section>
      )}
    </div>
  );
}

const madeAt = (i: Item) => ("plan" in i ? i.plan.at : i.event.createdAt);
