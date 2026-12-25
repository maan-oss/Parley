"use client";

// A bill split in the chat (native/android ui/thread/BillCard.kt): what it was and what it came to, rolling over to each one's share;
// then each share as it is paid, one over the other, and the pile opening once everyone has. A share is paid by a message of its own
// (meta.billPaid), sealed like any other, so the chat keeps the count and Parley never has it, nor any money.
import "./x-motion.css";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { deviceCurrency, formatPrice } from "@/lib/money";
import type { Bill, Chat, Id, Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar } from "./ui";
import { AddExpenseSheet } from "./plan-expense";
import { RollText } from "./roll-text";

export const BILL_PEOPLE = 20;

export function billOf(m: Pick<Message, "meta" | "kind">): Bill | null {
  const b = m.kind === "text" ? m.meta.bill : undefined;
  if (!b || typeof b.what !== "string" || !Number.isSafeInteger(b.cents) || b.cents <= 0 || typeof b.cur !== "string" || !/^[A-Z]{3}$/.test(b.cur) || !Array.isArray(b.ids) || b.ids.length < 2 || b.ids.length > BILL_PEOPLE || new Set(b.ids).size !== b.ids.length) return null;
  return b;
}

// Who has paid their share, the newest last. A share is its own person's to mark, or the one's who sent the bill.
export function paidIn(messages: readonly Message[], m: Message, bill: Bill): Id[] {
  const out: Id[] = [];
  for (const x of messages) {
    const p = x.meta.billPaid;
    if (!p || p.bill !== m.id || x.deleted || (x.senderId !== p.who && x.senderId !== m.senderId)) continue;
    if (p.who !== m.senderId && bill.ids.includes(p.who) && !out.includes(p.who)) out.push(p.who);
  }
  return out;
}

const ROW = 46;
const GAP = 6;

export function BillCard({ m, bill, mine, stamp }: { m: Message; bill: Bill; mine: boolean; stamp: React.ReactNode }) {
  // The whole state: the payments are other messages, which a row's own copy doesn't follow.
  const { state, send } = useApp();
  const { t, locale } = useI18n();
  const all = state.messages[m.chatId] ?? [];
  const paid = paidIn(all, m, bill);
  const owing = bill.ids.filter((id) => id !== m.senderId && !paid.includes(id));
  const settled = owing.length === 0;
  const each = Math.round(bill.cents / bill.ids.length);
  // New, it shows the total for a moment and then rolls to a share.
  const [turned, setTurned] = useState(() => Date.now() - m.createdAt > 15_000);
  useEffect(() => {
    if (turned) return;
    const late = window.setTimeout(() => setTurned(true), 1700);
    return () => window.clearTimeout(late);
  }, [turned]);
  const [spread, setSpread] = useState(false);
  const open = spread || settled;
  const personOf = (id: Id) => (id === state.me.id ? state.me : state.users[id]);
  const nameOf = (id: Id) => (personOf(id)?.name ?? "?").split(" ")[0];
  const pay = (who: Id) => {
    haptic("success");
    send(m.chatId, { kind: "text", body: t("thread.bill.paid", { name: nameOf(who), amount: formatPrice(each, bill.cur, locale), what: bill.what }), meta: { billPaid: { bill: m.id, who } }, replyToId: null });
  };
  // The newest paid on top; opened, who still owes under them.
  const rows = [...[...paid].reverse().map((id) => ({ id, paid: true })), ...(open ? owing.map((id) => ({ id, paid: false })) : [])];
  const pile = open ? rows.length * (ROW + GAP) - GAP : rows.length ? ROW + Math.min(2, rows.length - 1) * 5 : 0;
  const box = useRef<HTMLDivElement>(null);
  // At the foot of the chat, the chat stays at its foot as the card grows.
  const height = `${pile}|${turned}`;
  useEffect(() => {
    const list = box.current?.closest<HTMLElement>("[data-thread-scroll]");
    if (!box.current || !list || list.scrollHeight - list.scrollTop - list.clientHeight > 40) return;
    const eye = new ResizeObserver(() => (list.scrollTop = list.scrollHeight));
    eye.observe(box.current);
    const end = window.setTimeout(() => eye.disconnect(), 700);
    return () => {
      eye.disconnect();
      window.clearTimeout(end);
    };
  }, [height]);
  const owe = !mine && owing.includes(state.me.id);
  return (
    <div ref={box} className="dark w-full bg-black px-3 pt-3.5 pb-2.5 text-white" data-bill={m.id} data-bill-paid={paid.length} data-bill-settled={settled ? "" : undefined}>
      <button type="button" aria-expanded={open} onClick={() => setSpread((v) => !v)} className="block w-full text-center">
        <span dir="auto" className="block truncate px-2 text-[13px] leading-[18px] font-medium text-white/75">{bill.what}</span>
        <span className="mt-0.5 block text-[33px] leading-[42px] font-semibold tracking-[-0.03em]">
          <RollText text={formatPrice(turned ? each : bill.cents, bill.cur, locale)} />
        </span>
        <span className="grid h-[18px] place-items-center text-[12.5px] leading-[18px] font-medium">
          {(
            [
              ["total", !turned, t("thread.bill.total")],
              ["each", turned && !settled, t("thread.bill.each")],
              ["settled", turned && settled, t("thread.bill.settled")],
            ] as const
          ).map(([k, on, words]) => (
            <span key={k} aria-hidden={!on} className={cn("swap-mark col-start-1 row-start-1", k === "settled" ? "text-[#4be07a]" : "text-white/55")} data-off={on ? undefined : ""}>
              <span className="flex items-center gap-1">
                {k === "settled" && <BadgeCheck size={14} strokeWidth={2.4} aria-hidden />}
                {words}
              </span>
            </span>
          ))}
        </span>
      </button>
      {/* Everyone it is between: whoever has paid stands at full strength. */}
      <div className="bill-faces" data-off={open ? "" : undefined}>
        <div className="flex justify-center overflow-hidden pt-2.5 pb-0.5">
          {bill.ids.slice(0, 8).map((id, i) => {
            const p = personOf(id);
            return (
              <span key={id} className={cn("rounded-full bg-black p-[2px] transition-opacity duration-300", i > 0 && "-ms-2", id !== m.senderId && !paid.includes(id) && turned && "opacity-45")}>
                <Avatar name={p?.name ?? "?"} hue={p?.hue ?? 0} photo={p?.photo} size={28} />
              </span>
            );
          })}
          {bill.ids.length > 8 && <span className="grid place-items-center ps-1.5 text-[12.5px] text-white/60">+{bill.ids.length - 8}</span>}
        </div>
      </div>
      <div className="bill-pile" style={{ height: pile, marginTop: pile ? 10 : 0 }}>
        {rows.map((r, i) => {
          const p = personOf(r.id);
          const under = open ? 0 : i;
          return (
            <div key={r.id} className="bill-share" style={{ height: ROW, transform: `translateY(${open ? i * (ROW + GAP) : Math.min(i, 2) * 5}px) scale(${1 - Math.min(under, 2) * 0.045})`, opacity: under > 2 ? 0 : 1, zIndex: rows.length - i }} data-bill-row={r.paid ? "paid" : "owes"}>
              <Avatar name={p?.name ?? "?"} hue={p?.hue ?? 0} photo={p?.photo} size={28} />
              <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[14px] font-medium">{p?.name ?? "?"}</span>
              {!r.paid && mine ? (
                <button type="button" onClick={() => pay(r.id)} className="h-[30px] shrink-0 rounded-full bg-white/14 px-3 text-[12.5px] font-semibold transition-transform active:scale-95" data-bill-mark={r.id}>
                  {t("chats.plan.markPaid")}
                </button>
              ) : (
                <span className={cn("shrink-0 text-[14px] font-semibold tabular-nums", r.paid ? "text-[#4be07a]" : "text-white/45")}>{r.paid ? `+${formatPrice(each, bill.cur, locale)}` : formatPrice(each, bill.cur, locale)}</span>
              )}
            </div>
          );
        })}
      </div>
      {owe && (
        <button type="button" onClick={() => pay(state.me.id)} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[14.5px] font-semibold text-black transition-transform active:scale-[0.97]" data-bill-pay>
          <Check size={17} strokeWidth={2.6} aria-hidden /> {t("chats.plan.markPaid")}
        </button>
      )}
      <div className="card-stamp mt-2 flex justify-end">{stamp}</div>
    </div>
  );
}

// What it was, how much and, in a group, who it is between. Whoever sends it is the one who paid.
export function BillSheet({ open, chat, onClose, onSend }: { open: boolean; chat: Chat; onClose: () => void; onSend: (bill: Bill, body: string) => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const others = chat.memberIds.filter((id) => id !== state.me.id && state.users[id]);
  const [out, setOut] = useState<Id[] | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOut(null);
  }
  // A small group starts with everyone in it; a large one with nobody.
  const left = out ?? (others.length <= 8 ? [] : others);
  const inIt = others.filter((id) => !left.includes(id));
  const region = typeof navigator === "undefined" ? null : (new Intl.Locale(navigator.language).region ?? null);
  const cur = deviceCurrency(region);
  return (
    <AddExpenseSheet
      open={open}
      onClose={onClose}
      currency={cur}
      title={t("thread.bill.menu")}
      saveLabel={t("thread.composer.send")}
      ready={inIt.length > 0}
      onSave={({ what, cents }) => {
        const bill: Bill = { what, cents, cur, ids: [state.me.id, ...inIt] };
        const each = Math.round(cents / bill.ids.length);
        onSend(bill, `${what}: ${t("chats.plan.costsEach", { total: formatPrice(cents, cur, locale), each: formatPrice(each, cur, locale) })}`);
      }}
      people={
        others.length > 1 ? (
          <div className="no-scrollbar -mx-5 mt-3 flex shrink-0 gap-1 overflow-x-auto px-4 pb-0.5" role="group" aria-label={t("chats.plan.splitWith")}>
            {others.map((id) => {
              const u = state.users[id]!;
              const on = !left.includes(id);
              const full = !on && inIt.length >= BILL_PEOPLE - 1;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  disabled={full}
                  onClick={() => {
                    haptic("light");
                    setOut(on ? [...left, id] : left.filter((x) => x !== id));
                  }}
                  className="flex w-[66px] shrink-0 flex-col items-center gap-1 rounded-[16px] py-1.5 transition-transform active:scale-95"
                  data-bill-person={id}
                >
                  <span className={cn("relative transition-opacity duration-200", !on && "opacity-40")}>
                    <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
                    <span className="swap-mark absolute -end-1 -bottom-0.5 grid size-[19px] place-items-center rounded-full bg-white text-black ring-2 ring-background" data-off={on ? undefined : ""}>
                      <Check size={12} strokeWidth={3.2} aria-hidden />
                    </span>
                  </span>
                  <span dir="auto" className={cn("w-full truncate text-center text-[12px]", on ? "text-foreground" : "text-foreground/50")}>{u.name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        ) : undefined
      }
    />
  );
}
