"use client";

// A bill split in the chat (native/android ui/thread/BillCard.kt): what it was, what you owe and to whom, and one key that pays it: it
// opens the payer's own link or UPI app with the amount filled in, or copies their PayID, and then becomes Mark as paid. Pressed, the
// card opens to everyone's share. A share is paid by a message of its own (meta.billPaid), sealed like any other, so the chat keeps the
// count and Parley never has it, nor any money.
import "./x-motion.css";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, BadgeCheck, ChevronRight, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { formatPrice, minorDigits, shortPrice } from "@/lib/money";
import { payWay } from "@/lib/plan-costs";
import { PLAN_PAY_CHARS } from "@/lib/plan-rules";
import type { Bill, Id, Message, Paid } from "@/lib/types";
import { useAppRouter } from "./app-nav";
import { ledgerOf, useMoneyLog, type Person } from "./money-data";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { openLink } from "./link-open";
import { Avatar } from "./ui";
import { RollText } from "./roll-text";

// The sheets come when one is first asked for (money-sheets.tsx).
const PaySheet = dynamic(() => import("./money-sheets").then((m) => m.PaySheet));

export const BILL_PEOPLE = 20;
export type Shared = Bill & { shares: number[]; pay: string };

// A sum between `n` people to the cent: whoever paid takes what doesn't divide.
export function evenShares(cents: number, n: number): number[] {
  const each = Math.floor(cents / n);
  return Array.from({ length: n }, (_, i) => (i ? each : cents - each * (n - 1)));
}

export function billOf(m: Pick<Message, "meta" | "kind">): Shared | null {
  const b = m.kind === "text" ? m.meta.bill : undefined;
  if (!b || typeof b.what !== "string" || !Number.isSafeInteger(b.cents) || b.cents <= 0 || typeof b.cur !== "string" || !/^[A-Z]{3}$/.test(b.cur) || !Array.isArray(b.ids) || b.ids.length < 2 || b.ids.length > BILL_PEOPLE || new Set(b.ids).size !== b.ids.length) return null;
  const said = Array.isArray(b.shares) && b.shares.length === b.ids.length && b.shares.every((n) => Number.isSafeInteger(n) && n >= 0) && b.shares.reduce((x, n) => x + n, 0) === b.cents ? b.shares : null;
  return { ...b, what: b.what.trim(), shares: said ?? evenShares(b.cents, b.ids.length), pay: typeof b.pay === "string" ? b.pay.trim().slice(0, PLAN_PAY_CHARS) : "" };
}

// The shares said to be paid in full, the newest last: whose, who said so, and the message that says it. A share is its own person's to
// mark, or the one's who paid or sent the bill.
function marksIn(messages: readonly Message[], m: Message, bill: Bill) {
  return messages.flatMap((x) => {
    const p = x.meta.billPaid;
    return !p || p.bill !== m.id || x.deleted || ![p.who, m.senderId, bill.ids[0]].includes(x.senderId) || p.who === bill.ids[0] || !bill.ids.includes(p.who) ? [] : [{ who: p.who, by: x.senderId, id: x.id }];
  });
}

// Pages people are paid on, opened as they are; any other link goes through Parley's own check first.
export const PAY_PAGES = /(^|\.)(paypal\.me|paypal\.com|revolut\.me|wise\.com|cash\.app|venmo\.com|monzo\.me|razorpay\.me|buy\.stripe\.com|pay\.google\.com)$/i;
export const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k) ?? "";
    } catch {
      return "";
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};

export function BillCard({ m, bill, top, stamp }: { m: Message; bill: Shared; top?: React.ReactNode; stamp: React.ReactNode }) {
  // The whole state: the payments are other messages, which a row's own copy doesn't follow.
  const { state, act, toast } = useApp();
  const { log } = useMoneyLog();
  const { t, locale } = useI18n();
  const me = state.me.id;
  const marks = marksIn(state.messages[m.chatId] ?? [], m, bill);
  const shareOf = (id: Id) => bill.shares[bill.ids.indexOf(id)] ?? 0;
  // Whoever paid it is owed the shares, and what is left of each is worked out with everything else between the two (lib/ledger.ts).
  const payer = bill.ids[0];
  const mine = payer === me;
  const l = ledgerOf(state);
  const off = l.gone.has(m.id);
  const shares = l.shares.get(m.id);
  const leftOf = (id: Id) => (off ? 0 : (shares?.find((x) => x.from === id)?.left ?? shareOf(id)));
  const isPaid = (id: Id) => id !== payer && shareOf(id) > 0 && !leftOf(id);
  const owing = off ? [] : bill.ids.filter((id) => id !== payer && leftOf(id) > 0);
  const settled = owing.length === 0;
  const inIt = !mine && shareOf(me) > 0;
  const owe = inIt && owing.includes(me);
  const even = Math.max(...bill.shares) - Math.min(...bill.shares) < bill.ids.length;
  // New, it shows the total for a moment and then rolls to a share.
  const [turned, setTurned] = useState(() => Date.now() - m.createdAt > 15_000);
  useEffect(() => {
    if (turned) return;
    const late = window.setTimeout(() => setTurned(true), 1700);
    return () => window.clearTimeout(late);
  }, [turned]);
  const [open, setOpen] = useState(false);
  const [part, setPart] = useState<Id | null>(null);
  const [asked, setAsked] = useState(false);
  if (part && !asked) setAsked(true);
  // Gone off to pay it: the next thing to say is that it's done.
  const [went, setWent] = useState(() => store.get(`parley-bill:${m.id}`) === "1");
  const money = (cents: number) => formatPrice(cents, bill.cur, locale);
  const brief = (cents: number) => shortPrice(cents, bill.cur, locale);
  const personOf = (id: Id) => (id === me ? state.me : state.users[id]);
  const nameOf = (id: Id) => (personOf(id)?.name ?? "?").split(" ")[0];
  const mark = (who: Id) => {
    haptic("success");
    const amount = money(leftOf(who));
    void log({ chatId: m.chatId, id: who }, { billPaid: { bill: m.id, who } }, bill.what ? t("thread.bill.paid", { name: nameOf(who), amount, what: bill.what }) : `${nameOf(who)}: +${amount}`);
  };
  const undo = (who: Id) => {
    haptic("light");
    for (const x of marks) if (x.who === who && x.by === me) act({ type: "delete", messageId: x.id, forEveryone: true });
  };
  const way = payWay(bill.pay, leftOf(me), bill.cur, minorDigits(bill.cur), personOf(payer)?.name ?? "", bill.what || "Parley");
  const pay = () => {
    haptic("light");
    if (way.kind === "link") {
      if (PAY_PAGES.test(new URL(way.url).hostname) || !openLink(way.url)) window.open(way.url, "_blank", "noopener,noreferrer");
    } else {
      // A UPI ID too: UPI apps refuse a payment to a person that another app starts (lib/plan-gifts.ts), so it is copied to paste there.
      void navigator.clipboard?.writeText(bill.pay).catch(() => {});
      toast(t("chats.plan.payCopied", { name: nameOf(payer), amount: money(leftOf(me)) }));
    }
    store.set(`parley-bill:${m.id}`, "1");
    setWent(true);
  };
  const box = useRef<HTMLDivElement>(null);
  // At the foot of the chat, the chat stays at its foot as the card grows.
  const height = `${open}|${owe}`;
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
  const few = bill.ids.length > 4 ? 3 : 4;
  const says = [
    ["off", off, t("chats.money.taken")],
    ["total", !off && (!turned || (!settled && !inIt && !even)), t("thread.bill.total")],
    ["owe", turned && owe, t("chats.plan.youOwe", { name: nameOf(payer) })],
    ["back", turned && !settled && inIt && !owe, t("chats.plan.paidBack")],
    ["each", !off && turned && !settled && !inIt && even, t("thread.bill.each")],
    ["settled", !off && turned && settled, t("thread.bill.settled")],
  ] as const;
  const ask = !!bill.pay && !went;
  const payWords = t("thread.chip.payTitle", { amount: money(leftOf(me)) });
  return (
    <div ref={box} data-glass-dark className={cn("dark night-card w-full bg-[#0b0b0c] ps-[13px] pe-[11px] pb-[9px] text-white", top ? "pt-1.5" : "pt-2.5")} data-bill={m.id} data-bill-off={off ? "" : undefined} data-bill-paid={bill.ids.filter(isPaid).length} data-bill-settled={settled ? "" : undefined}>
      {top}
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn("flex w-full items-center text-start transition-opacity", off && "opacity-45")}>
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block truncate text-[13px] leading-[18px] font-medium text-white/72">{bill.what || t("thread.bill.menu")}</span>
          <span className={cn("block text-[28px] leading-[34px] font-semibold tracking-[-0.02em]", off && "line-through")}>
            <RollText text={brief(!turned ? bill.cents : inIt ? leftOf(me) || shareOf(me) : even ? bill.shares[1] : bill.cents)} />
          </span>
        </span>
        {/* Everyone it is between: whoever has paid stands at full strength in a green ring. */}
        <span className="flex shrink-0 ps-2">
          {bill.ids.slice(0, few).map((id, i) => {
            const p = personOf(id);
            return (
              <span key={id} className={cn("rounded-full bg-[#0b0b0c] p-[2.5px] transition-shadow duration-300", i > 0 && "-ms-[9px]", isPaid(id) ? "shadow-[inset_0_0_0_1.75px_#4be07a]" : "shadow-[inset_0_0_0_1.75px_#0b0b0c]")}>
                <span className={cn("block transition-opacity duration-300", turned && owing.includes(id) && "opacity-45")}>
                  <Avatar name={p?.name ?? "?"} hue={p?.hue ?? 0} photo={p?.photo} size={26} />
                </span>
              </span>
            );
          })}
          {bill.ids.length > few && <span className="-ms-[9px] grid size-[31px] place-items-center rounded-full border-2 border-[#0b0b0c] bg-[#2a2a2d] text-[11.5px] font-semibold">+{bill.ids.length - few}</span>}
        </span>
      </button>
      <div className="flex items-center gap-2">
        <span className="grid min-w-0 flex-1 text-[12.5px] leading-[17px] font-medium">
          {says.map(([k, on, words]) => (
            <span key={k} aria-hidden={!on} className={cn("swap-mark col-start-1 row-start-1 min-w-0", k === "settled" || k === "back" ? "text-[#4be07a]" : "text-white/60")} data-off={on ? undefined : ""}>
              <span className="flex items-center gap-1">
                {k === "settled" && <BadgeCheck size={14} strokeWidth={2.4} aria-hidden className="shrink-0" />}
                <span className="truncate">{words}</span>
              </span>
            </span>
          ))}
        </span>
        <span className="card-stamp shrink-0">{stamp}</span>
      </div>
      <div className="bill-fold" data-open={open ? "" : undefined} inert={!open}>
        <div>
          <div className="flex flex-col gap-0.5 pt-2">
            {bill.ids
              .filter((id) => id !== payer && shareOf(id) > 0)
              .map((id) => {
                const p = personOf(id);
                const done = isPaid(id);
                const mark_ = marks.findLast((x) => x.who === id && x.by === me);
                const left = leftOf(id);
                const some = left > 0 && left < shareOf(id);
                // Between this person and them, a part of it can be paid too: pressed, the amount can be typed.
                const ours = !done && !off && (mine || id === me);
                return (
                  <div key={id} className="flex min-h-[46px] items-center gap-2.5" data-bill-row={done ? "paid" : "owes"}>
                    <button type="button" disabled={!ours} onClick={() => setPart(id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-start transition-transform enabled:active:scale-[0.98]" data-bill-part={id}>
                      <PersonFace person={p ? { ...p } : { name: bill.names?.[id] ?? "?", hue: 0, outside: true }} size={28} />
                      {/* What theirs comes to is under their name, so the key beside it has room for its words. */}
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[14px] leading-[18px] font-medium">{nameOf(id)}</span>
                        <span title={money(shareOf(id))} className={cn("block truncate text-[13px] leading-[17px] font-semibold tabular-nums transition-colors duration-300", done ? "text-[#4be07a]" : "text-white/66")}>{some ? t("chats.money.left", { amount: brief(left) }) : brief(shareOf(id))}</span>
                        {some && (
                          <span className="mt-1 block h-[3px] overflow-hidden rounded-full bg-white/14">
                            <span className="block h-full rounded-full bg-[#4be07a] transition-[width] duration-500" style={{ width: `${(100 * (shareOf(id) - left)) / shareOf(id)}%` }} />
                          </span>
                        )}
                      </span>
                    </button>
                    {/* Marked by mistake, whoever marked it takes it back. */}
                    {ours && mine ? (
                      <button type="button" onClick={() => mark(id)} className="h-8 max-w-[116px] shrink-0 truncate rounded-full glass-tile px-3 text-[12.5px] font-semibold transition-transform active:scale-95" data-bill-mark={id}>
                        {t("chats.plan.markPaid")}
                      </button>
                    ) : ours ? (
                      <button type="button" onClick={() => setPart(id)} className="h-8 max-w-[116px] shrink-0 truncate rounded-full glass-tile px-3 text-[12.5px] font-semibold transition-transform active:scale-95" data-bill-some={id}>
                        {t("chats.money.part")}
                      </button>
                    ) : done && mark_ ? (
                      <button type="button" onClick={() => undo(id)} className="h-8 shrink-0 rounded-full glass-tile px-3 text-[12.5px] font-semibold transition-transform active:scale-95" data-bill-undo={id}>
                        {t("chats.plan.undo")}
                      </button>
                    ) : null}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
      <div className="bill-fold" data-open={owe ? "" : undefined} inert={!owe}>
        <div>
          {!mine && (
            <div className="flex gap-2 pt-2.5">
              <button type="button" onClick={() => (ask ? pay() : mark(me))} className="metal grid h-[42px] min-w-0 flex-1 place-items-center rounded-full px-3 text-[14.5px] font-semibold transition-transform active:scale-[0.97]" {...(owe ? { [ask ? "data-bill-go" : "data-bill-pay"]: "" } : {})}>
                {(
                  [
                    ["go", ask, payWords],
                    ["done", !ask, t("chats.plan.markPaid")],
                  ] as const
                ).map(([k, on, words]) => (
                  <span key={k} aria-hidden={!on} className="swap-mark col-start-1 row-start-1 max-w-full truncate" data-off={on ? undefined : ""}>
                    {words}
                  </span>
                ))}
              </button>
              {/* Not gone through: once more. */}
              {bill.pay && went && (
                <button type="button" onClick={pay} aria-label={payWords} className="pop-in grid size-[42px] shrink-0 place-items-center rounded-full glass-tile transition-transform active:scale-[0.92]">
                  {way.kind === "copy" ? <Copy size={17} strokeWidth={2.1} aria-hidden /> : <ArrowUpRight size={18} strokeWidth={2.1} aria-hidden />}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {/* A part of one share: the sheet asks how much of what is left. */}
      {asked && (
        <PaySheet
          open={!!part}
          person={part ? { id: mine ? part : payer, name: personOf(mine ? part : payer)?.name ?? "?", hue: personOf(mine ? part : payer)?.hue ?? 0, photo: personOf(mine ? part : payer)?.photo } : null}
          cur={bill.cur}
          net={part ? (mine ? 1 : -1) * leftOf(part) : 0}
          pay={bill.pay}
          onClose={() => setPart(null)}
          onSend={(paid, body) => void log({ chatId: m.chatId, id: mine ? paid.from : paid.to }, { paid }, body)}
        />
      )}
    </div>
  );
}

// A payment in the chat: who gave it to who, how much, and what is left between them.
export function PaidCard({ m, paid, top, stamp }: { m: Message; paid: Paid; top?: React.ReactNode; stamp: React.ReactNode }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const router = useAppRouter();
  const me = state.me.id;
  const other = paid.from === me ? paid.to : paid.to === me ? paid.from : null;
  const l = ledgerOf(state);
  const line = l.pairs.find((p) => p.cur === paid.cur && [p.a, p.b].includes(paid.from) && [p.a, p.b].includes(paid.to))?.lines.find((x) => x.id === m.id);
  const off = l.gone.has(m.id);
  const person = (id: Id): Person => {
    const u = id === me ? state.me : state.users[id];
    return { id, name: u?.name ?? paid.names?.[id] ?? "?", hue: u?.hue ?? 0, photo: u?.photo, outside: !u };
  };
  const first = (id: Id) => person(id).name.split(" ")[0];
  const left = line ? Math.abs(line.after) : 0;
  return (
    <button type="button" disabled={!other} onClick={() => router.push(`/money?with=${encodeURIComponent(other!)}`)} data-glass-dark className={cn("dark night-card block w-full bg-[#0b0b0c] ps-[13px] pe-[11px] pb-[9px] text-start text-white", top ? "pt-1.5" : "pt-2.5")} data-paid-card={m.id}>
      {top}
      <span className={cn("flex items-center transition-opacity", off && "opacity-45")}>
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block truncate text-[13px] leading-[18px] font-medium text-white/72">{t("chats.money.paidTo", { from: first(paid.from), to: first(paid.to) })}</span>
          <span className={cn("block text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-[#4be07a]", off && "line-through")}>{shortPrice(paid.cents, paid.cur, locale)}</span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5 ps-2">
          <PersonFace person={person(paid.from)} size={26} />
          <ChevronRight size={15} strokeWidth={2.4} aria-hidden className="text-white/55 rtl:-scale-x-100" />
          <PersonFace person={person(paid.to)} size={26} />
        </span>
      </span>
      <span className="flex items-center gap-2">
        <span className={cn("min-w-0 flex-1 truncate text-[12.5px] leading-[17px] font-medium", line && !left && !off ? "text-[#4be07a]" : "text-white/60")}>{off ? t("chats.money.taken") : !line ? "" : left ? t("chats.money.left", { amount: shortPrice(left, paid.cur, locale) }) : t("thread.bill.settled")}</span>
        <span className="card-stamp shrink-0">{stamp}</span>
      </span>
    </button>
  );
}

// A face; for someone who isn't on Parley, the letter of their name in a ring.
export function PersonFace({ person, size }: { person: Pick<Person, "name" | "hue" | "photo" | "outside">; size: number }) {
  if (!person.outside) return <Avatar name={person.name} hue={person.hue} photo={person.photo} size={size} />;
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full border-[1.6px] border-dashed border-foreground/35 bg-foreground/[0.06] font-semibold" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {[...person.name.trim()][0]?.toUpperCase() ?? "?"}
    </span>
  );
}
