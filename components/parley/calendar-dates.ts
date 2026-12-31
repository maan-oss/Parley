import { useCallback, useMemo, useState } from "react";
import { eventTimes } from "@/lib/events";
import { planTime, type PlanBody } from "@/lib/plans";
import type { Id, Message, ScheduledCall, State } from "@/lib/types";
import { plansIn, type ChatPlan } from "./chat-front";

// What the calendar is made of, all of it found in this browser: events and the plans whose links were sent, in every chat that
// isn't locked, and the calls booked (ui/calendar/Dates.kt is the app's).

const DAY = 86_400_000;
const PLANS = 24;

export interface OpenedPlan {
  plan: PlanBody;
  off: boolean;
  going: number;
}

export interface Entry {
  key: string;
  chatId: Id;
  who: string;
  title: string;
  start: number;
  end: number;
  allDay: boolean;
  place?: string;
  hue: number;
  firstDay: number;
  lastDay: number;
  event?: Message;
  plan?: ChatPlan & OpenedPlan;
  call?: ScheduledCall;
}

export const dayOf = (at: number) => new Date(at).setHours(0, 0, 0, 0);
export function addDays(at: number, n: number): number {
  const d = new Date(at);
  d.setDate(d.getDate() + n);
  return d.getTime();
}
export const monthOf = (at: number) => new Date(dayOf(at)).setDate(1);
export function addMonths(month: number, n: number): number {
  const d = new Date(month);
  d.setMonth(d.getMonth() + n);
  return d.getTime();
}
export const daysBetween = (a: number, b: number) => Math.round((dayOf(b) - dayOf(a)) / DAY);

// A chat's colour on the calendar: its own hue at one strength, so no chat's days shout over another's.
export const tintOf = (hue: number) => `oklch(var(--cal-l) var(--cal-c) ${hue + 25})`;

export function useDates(state: State, only?: Id) {
  const me = state.me.id;
  const [opened, setOpened] = useState<Record<Id, OpenedPlan>>({});
  const onPlan = useCallback((id: Id, p: OpenedPlan) => setOpened((m) => (m[id] && JSON.stringify(m[id]) === JSON.stringify(p) ? m : { ...m, [id]: p })), []);
  // Nothing gets on to the calendar from someone blocked, or from a stranger or a group not said yes to yet.
  const chats = useMemo(() => state.chats.filter((c) => !c.screen && !(c.kind === "direct" && c.memberIds.some((id) => state.blocked.includes(id))) && (only ? c.id === only : !c.locked)), [state.chats, state.blocked, only]);
  const { events, plans } = useMemo(() => {
    const events: Message[] = [];
    const plans: (ChatPlan & { chatId: Id })[] = [];
    const seen = new Set<string>();
    for (const c of chats) {
      const list = state.messages[c.id] ?? [];
      for (const m of list) if (m.kind === "event" && !m.deleted && m.meta.startsAt !== undefined) events.push(m);
      for (const p of plansIn(list, me)) {
        if (seen.has(p.id)) continue;
        seen.add(p.id);
        plans.push({ ...p, chatId: c.id });
      }
    }
    return { events, plans: plans.sort((a, b) => b.at - a.at).slice(0, PLANS) };
  }, [chats, state.messages, me]);

  // What is on between two moments, soonest first, the whole days before the hours of the same day.
  const between = useCallback(
    (from: number, to: number, chat?: Id | null): Entry[] => {
      const byId = new Map(chats.map((c) => [c.id, c]));
      const nameOf = (id: Id) => {
        const c = byId.get(id);
        return c?.kind === "direct" ? (state.users[c.memberIds.find((x) => x !== me) ?? me]?.name ?? c.name) : (c?.name ?? "");
      };
      const out: Entry[] = [];
      const add = (e: Omit<Entry, "firstDay" | "lastDay">) => out.push({ ...e, firstDay: dayOf(e.start), lastDay: dayOf(Math.max(e.start, e.end - 1)) });
      for (const m of events) {
        if (chat && m.chatId !== chat) continue;
        for (const { start, end } of eventTimes(m.meta, from, to)) add({ key: `${m.id}@${start}`, chatId: m.chatId, who: nameOf(m.chatId), title: m.meta.title ?? "", start, end, allDay: !!m.meta.allDay, place: m.meta.place, hue: byId.get(m.chatId)?.hue ?? 0, event: m });
      }
      for (const p of plans) {
        const o = opened[p.id];
        const at = o && !o.off ? planTime(o.plan) : null;
        if (!at || (chat && p.chatId !== chat)) continue;
        const end = at.end ?? at.start + 3 * 3_600_000;
        if (end > from && at.start < to) add({ key: p.id, chatId: p.chatId, who: nameOf(p.chatId), title: o.plan.title, start: at.start, end, allDay: false, place: o.plan.place, hue: byId.get(p.chatId)?.hue ?? 0, plan: { ...p, ...o } });
      }
      for (const s of state.scheduled) {
        const u = state.users[s.userId];
        const c = chats.find((x) => x.kind === "direct" && x.memberIds.includes(s.userId));
        const end = s.until ?? s.at + 1_800_000;
        if (!u || end <= from || s.at >= to || (chat && c?.id !== chat) || (only && !c)) continue;
        add({ key: s.id, chatId: c?.id ?? "", who: u.name, title: s.note ?? "", start: s.at, end, allDay: false, hue: u.hue, call: s });
      }
      return out.sort((a, b) => a.firstDay - b.firstDay || Number(b.allDay) - Number(a.allDay) || a.start - b.start || a.title.localeCompare(b.title));
    },
    [chats, events, plans, opened, state.users, state.scheduled, me, only],
  );
  const chatIds = useMemo(() => new Set([...events.map((m) => m.chatId), ...plans.filter((p) => opened[p.id] && planTime(opened[p.id].plan)).map((p) => p.chatId)]), [events, plans, opened]);
  return { between, plans, onPlan, chatIds, events };
}

// A thing's place in a week: the days it covers there, and which line under the numbers it runs along.
export interface Bar {
  e: Entry;
  from: number;
  to: number;
  lane: number;
}
export function barsOf(week: number, entries: Entry[], lanes: number): { bars: Bar[]; more: number[] } {
  const end = addDays(week, 6);
  const taken = Array.from({ length: lanes }, () => new Array<boolean>(7).fill(false));
  const more = new Array<number>(7).fill(0);
  const bars: Bar[] = [];
  const here = entries.filter((e) => e.firstDay <= end && e.lastDay >= week).sort((a, b) => a.firstDay - b.firstDay || b.lastDay - b.firstDay - (a.lastDay - a.firstDay) || a.start - b.start);
  for (const e of here) {
    const from = Math.max(0, daysBetween(week, e.firstDay));
    const to = Math.min(6, daysBetween(week, e.lastDay));
    const lane = taken.findIndex((l) => l.slice(from, to + 1).every((x) => !x));
    if (lane < 0) {
      for (let i = from; i <= to; i++) more[i]++;
      continue;
    }
    taken[lane].fill(true, from, to + 1);
    bars.push({ e, from, to, lane });
  }
  return { bars, more };
}
