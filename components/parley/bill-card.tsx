"use client";

// A bill split in the chat (native/android ui/thread/BillCard.kt): what it was, what you owe and to whom, and one key that pays it: it
// opens the payer's own link or UPI app with the amount filled in, or copies their PayID, and then becomes Mark as paid. Pressed, the
// card opens to everyone's share. A share is paid by a message of its own (meta.billPaid), sealed like any other, so the chat keeps the
// count and Parley never has it, nor any money.
import "./x-motion.css";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, BadgeCheck, Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { CURRENCIES, deviceCurrency, formatPrice, minorDigits, shortPrice } from "@/lib/money";
import { payWay } from "@/lib/plan-costs";
import { PLAN_PAY_CHARS } from "@/lib/plan-rules";
import type { Bill, Chat, Id, Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { openLink } from "./link-open";
import { Avatar } from "./ui";
import { MoneyFields, MoneyPad, MoneySheet, MoneyShown, centsOf, moneyWords, typedMoney } from "./plan-expense";
import { RollText } from "./roll-text";
import { SelectField } from "./select-field";

export const BILL_PEOPLE = 20;
type Shared = Bill & { shares: number[]; pay: string };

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

// The shares said to be paid, the newest last: whose, who said so, and the message that says it. A share is its own person's to mark,
// or the one's who sent the bill.
function marksIn(messages: readonly Message[], m: Message, bill: Bill) {
  return messages.flatMap((x) => {
    const p = x.meta.billPaid;
    return !p || p.bill !== m.id || x.deleted || (x.senderId !== p.who && x.senderId !== m.senderId) || p.who === m.senderId || !bill.ids.includes(p.who) ? [] : [{ who: p.who, by: x.senderId, id: x.id }];
  });
}

// Pages people are paid on, opened as they are; any other link goes through Parley's own check first.
const PAY_PAGES = /(^|\.)(paypal\.me|paypal\.com|revolut\.me|wise\.com|cash\.app|venmo\.com|monzo\.me|razorpay\.me|buy\.stripe\.com|pay\.google\.com)$/i;
const store = {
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

export function BillCard({ m, bill, mine, top, stamp }: { m: Message; bill: Shared; mine: boolean; top?: React.ReactNode; stamp: React.ReactNode }) {
  // The whole state: the payments are other messages, which a row's own copy doesn't follow.
  const { state, send, act, toast } = useApp();
  const { t, locale } = useI18n();
  const me = state.me.id;
  const marks = marksIn(state.messages[m.chatId] ?? [], m, bill);
  const shareOf = (id: Id) => bill.shares[bill.ids.indexOf(id)] ?? 0;
  const isPaid = (id: Id) => marks.some((x) => x.who === id);
  const owing = bill.ids.filter((id) => id !== m.senderId && !isPaid(id) && shareOf(id) > 0);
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
  // Gone off to pay it: the next thing to say is that it's done.
  const [went, setWent] = useState(() => store.get(`parley-bill:${m.id}`) === "1");
  const money = (cents: number) => formatPrice(cents, bill.cur, locale);
  const brief = (cents: number) => shortPrice(cents, bill.cur, locale);
  const personOf = (id: Id) => (id === me ? state.me : state.users[id]);
  const nameOf = (id: Id) => (personOf(id)?.name ?? "?").split(" ")[0];
  const mark = (who: Id) => {
    haptic("success");
    const amount = money(shareOf(who));
    send(m.chatId, { kind: "text", body: bill.what ? t("thread.bill.paid", { name: nameOf(who), amount, what: bill.what }) : `${nameOf(who)}: +${amount}`, meta: { billPaid: { bill: m.id, who } }, replyToId: null });
  };
  const undo = (who: Id) => {
    haptic("light");
    for (const x of marks) if (x.who === who && x.by === me) act({ type: "delete", messageId: x.id, forEveryone: true });
  };
  const way = payWay(bill.pay, shareOf(me), bill.cur, minorDigits(bill.cur), personOf(m.senderId)?.name ?? "", bill.what || "Parley");
  const pay = () => {
    haptic("light");
    if (way.kind === "link") {
      if (PAY_PAGES.test(new URL(way.url).hostname) || !openLink(way.url)) window.open(way.url, "_blank", "noopener,noreferrer");
    } else if (way.kind === "upi" && window.matchMedia("(pointer: coarse)").matches) window.location.href = way.url;
    else {
      // No UPI app on a computer: the ID is copied instead.
      void navigator.clipboard?.writeText(bill.pay).catch(() => {});
      toast(t("chats.plan.payCopied", { name: nameOf(m.senderId), amount: money(shareOf(me)) }));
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
    ["total", !turned || (!settled && !inIt && !even), t("thread.bill.total")],
    ["owe", turned && owe, t("chats.plan.youOwe", { name: nameOf(m.senderId) })],
    ["back", turned && !settled && inIt && !owe, t("chats.plan.paidBack")],
    ["each", turned && !settled && !inIt && even, t("thread.bill.each")],
    ["settled", turned && settled, t("thread.bill.settled")],
  ] as const;
  const ask = !!bill.pay && !went;
  const payWords = t("thread.chip.payTitle", { amount: money(shareOf(me)) });
  return (
    <div ref={box} data-glass-dark className={cn("dark night-card w-full bg-[#0b0b0c] ps-[13px] pe-[11px] pb-[9px] text-white", top ? "pt-1.5" : "pt-2.5")} data-bill={m.id} data-bill-paid={new Set(marks.map((x) => x.who)).size} data-bill-settled={settled ? "" : undefined}>
      {top}
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full items-center text-start">
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block truncate text-[13px] leading-[18px] font-medium text-white/72">{bill.what || t("thread.bill.menu")}</span>
          <span className="block text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            <RollText text={brief(!turned ? bill.cents : inIt ? shareOf(me) : even ? bill.shares[1] : bill.cents)} />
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
              .filter((id) => id !== m.senderId && shareOf(id) > 0)
              .map((id) => {
                const p = personOf(id);
                const done = marks.findLast((x) => x.who === id);
                return (
                  <div key={id} className="flex min-h-[44px] items-center gap-2.5" data-bill-row={done ? "paid" : "owes"}>
                    <Avatar name={p?.name ?? "?"} hue={p?.hue ?? 0} photo={p?.photo} size={28} />
                    {/* What theirs comes to is under their name, so the key beside it has room for its words. */}
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-[14px] leading-[18px] font-medium">{nameOf(id)}</span>
                      <span title={money(shareOf(id))} className={cn("block truncate text-[13px] leading-[17px] font-semibold tabular-nums transition-colors duration-300", done ? "text-[#4be07a]" : "text-white/66")}>{brief(shareOf(id))}</span>
                    </span>
                    {/* Marked by mistake, whoever marked it takes it back. */}
                    {!done && mine ? (
                      <button type="button" onClick={() => mark(id)} className="h-8 max-w-[128px] shrink-0 truncate rounded-full glass-tile px-3 text-[12.5px] font-semibold transition-transform active:scale-95" data-bill-mark={id}>
                        {t("chats.plan.markPaid")}
                      </button>
                    ) : done?.by === me ? (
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
    </div>
  );
}

// What it came to, who it is between and how they pay you back. It starts even; a press on someone's amount sets theirs, and what is
// left is shared by the rest. Whoever sends it is the one who paid.
export function BillSheet({ open, chat, onClose, onSend }: { open: boolean; chat: Chat; onClose: () => void; onSend: (bill: Bill, body: string) => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const me = state.me.id;
  const others = chat.memberIds.filter((id) => id !== me && state.users[id]);
  const region = typeof navigator === "undefined" ? null : (new Intl.Locale(navigator.language).region ?? null);
  const [out, setOut] = useState<Id[] | null>(null);
  const [cur, setCur] = useState(() => deviceCurrency(region));
  const [total, setTotal] = useState("");
  // Amounts set by hand, as typed, the oldest first.
  const [set, setSet] = useState<[Id, string][]>([]);
  const [target, setTarget] = useState<Id | null>(null);
  const [what, setWhat] = useState("");
  const [pay, setPay] = useState("");
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setOut(null);
      setTotal("");
      setSet([]);
      setTarget(null);
      setWhat("");
      setPay(store.get(`parley-pay:${me}`));
    }
  }
  const digits = minorDigits(cur);
  // A small group starts with everyone in it; a large one with nobody.
  const left = out ?? (others.length <= 8 ? [] : others);
  const ids = [me, ...others.filter((id) => !left.includes(id))];
  const cents = centsOf(total, digits);
  const typedOf = (id: Id) => set.find((x) => x[0] === id)?.[1];
  const free = ids.filter((id) => typedOf(id) === undefined);
  const rest = cents - set.reduce((n, x) => n + centsOf(x[1], digits), 0);
  const fits = rest >= 0 && (free.length > 0 || rest === 0);
  const between = free.length && rest > 0 ? evenShares(rest, free.length) : [];
  const shareOf = (id: Id) => {
    const own = typedOf(id);
    return own === undefined ? (between[free.indexOf(id)] ?? 0) : centsOf(own, digits);
  };
  const nameOf = (id: Id) => (id === me ? t("common.you") : (state.users[id]?.name ?? "").split(" ")[0]);
  const press = (key: string) => {
    haptic("light");
    if (!target) return setTotal((v) => typedMoney(v, key, digits));
    const now = typedMoney(typedOf(target) ?? "", key, digits);
    let next = set.filter((x) => x[0] !== target);
    if (now) {
      // Somebody has to take what is left: the one set longest ago goes back to sharing it.
      if (next.length + 1 >= ids.length) next = next.slice(1);
      next = [...next, [target, now]];
    }
    setSet(next);
  };
  const ready = cents > 0 && ids.length > 1 && fits && ids.slice(1).some((id) => shareOf(id) > 0);
  const go = () => {
    if (!ready) return;
    haptic("success");
    const named = what.trim().replace(/\s+/g, " ");
    const to = pay.trim().replace(/\s+/g, " ");
    store.set(`parley-pay:${me}`, to);
    const shares = ids.map(shareOf);
    const even = Math.max(...shares) - Math.min(...shares) < ids.length;
    const sum = formatPrice(cents, cur, locale);
    onSend({ what: named, cents, cur, ids, shares, ...(to ? { pay: to } : {}) }, (named ? `${named}: ` : "") + (even ? t("chats.plan.costsEach", { total: sum, each: formatPrice(shares[1], cur, locale) }) : sum));
    onClose();
  };
  const typed = target ? (typedOf(target) ?? "") : total;
  return (
    <MoneySheet
      open={open}
      onClose={onClose}
      title={t("thread.bill.menu")}
      onKey={press}
      onEnter={go}
      corner={
        <span className="w-[116px]"><SelectField
          bare
          className="h-10 w-full rounded-full glass-tile px-3 text-[13.5px] font-semibold"
          value={cur}
          onChange={(c) => {
            setCur(c);
            setTotal((v) => v.split(".")[0]);
            setSet([]);
          }}
          label={t("chats.plan.currency")}
          options={CURRENCIES.map((c) => ({ value: c, label: c, image: `/flags/${c.toLowerCase()}.svg` }))}
        /></span>
      }
    >
      <button type="button" onClick={() => setTarget(null)} className="block w-full shrink-0 pt-2" data-bill-total>
        <MoneyShown text={typed ? moneyWords(typed, cur, locale) : formatPrice(target ? shareOf(target) : 0, cur, locale)} faint={!typed} wrong={!fits} />
        <span className="mt-1 block h-[18px] text-[13.5px] leading-[18px] font-semibold text-foreground/65">{target ? nameOf(target) : ""}</span>
      </button>
      <div className="no-scrollbar -mx-5 mt-1 flex shrink-0 gap-0.5 overflow-x-auto px-3 pb-0.5" role="group" aria-label={t("chats.plan.splitWith")}>
        {[me, ...others].map((id) => {
          const u = id === me ? state.me : state.users[id]!;
          const on = ids.includes(id);
          const fixed = id === me || others.length === 1;
          const lit = target === id;
          return (
            <div key={id} className="flex w-[78px] shrink-0 flex-col items-center gap-1 py-1">
              <button
                type="button"
                aria-pressed={fixed ? undefined : on}
                aria-label={u.name}
                disabled={fixed || (!on && ids.length >= BILL_PEOPLE)}
                onClick={() => {
                  haptic("light");
                  setOut(on ? [...left, id] : left.filter((x) => x !== id));
                  setSet((v) => v.filter((x) => x[0] !== id));
                  if (lit) setTarget(null);
                }}
                className="flex w-full flex-col items-center gap-[3px] transition-transform active:scale-95"
                data-bill-person={fixed ? undefined : id}
              >
                <span className="relative">
                  <span className={cn("block transition-opacity duration-200", !on && "opacity-40")}>
                    <Avatar name={u.name} hue={u.hue} photo={u.photo} size={40} />
                  </span>
                  {!fixed && (
                    <span className="swap-mark metal absolute -end-1 -bottom-0.5 grid size-[18px] place-items-center rounded-full" data-off={on ? undefined : ""}>
                      <Check size={11} strokeWidth={3.2} aria-hidden />
                    </span>
                  )}
                </span>
                <span dir="auto" className={cn("w-full truncate px-1 text-center text-[12px] leading-[15px]", on ? "text-foreground" : "text-foreground/50")}>{nameOf(id)}</span>
              </button>
              {/* What theirs comes to; pressed, the keys set it. */}
              <button
                type="button"
                disabled={!on || !cents}
                aria-label={`${nameOf(id)} ${formatPrice(shareOf(id), cur, locale)}`}
                onClick={() => {
                  haptic("light");
                  setTarget(lit ? null : id);
                }}
                className={cn("h-[26px] max-w-full rounded-full px-[9px] text-[12px] font-semibold tabular-nums transition-[opacity,scale] active:scale-[0.94] disabled:opacity-0", lit ? "metal" : "glass-tile", !lit && typedOf(id) === undefined && "text-foreground/75")}
                data-bill-share={id}
              >
                <RollText text={formatPrice(shareOf(id), cur, locale)} />
              </button>
            </div>
          );
        })}
      </div>
      <MoneyFields
        fields={[
          { id: "what", value: what, set: setWhat, label: t("chats.plan.costWhat"), max: 60 },
          { id: "pay", value: pay, set: setPay, label: t("chats.plan.payToHint"), max: PLAN_PAY_CHARS },
        ]}
      />
      <MoneyPad digits={digits} onKey={press} tall={46} />
      <button type="button" disabled={!ready} onClick={go} data-expense-save className="metal mt-3 flex h-[52px] shrink-0 items-center justify-center rounded-full text-[16px] font-semibold transition-[opacity,scale] active:scale-[0.98] disabled:opacity-40">
        {t("thread.composer.send")}
      </button>
    </MoneySheet>
  );
}
