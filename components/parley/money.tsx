"use client";

// Who owes who: what everyone comes to as faces the size of their debt, the list under them, and one person's log with a ring that
// fills as it is paid back (ui/money/MoneyScreen.kt is the app's). Everything is worked out here from the bills and payments people
// sent each other (lib/ledger.ts); Parley moves no money and its server has none of this.

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BellRing, Check, MessageCircle, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { packed } from "@/lib/packed";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { UNSEND_WINDOW_MS } from "@/lib/message-policy";
import { deviceCurrency, formatPrice, shortPrice } from "@/lib/money";
import type { Id, Message } from "@/lib/types";
import { goBack, useAppRouter } from "./app-nav";
import { PersonFace, billOf } from "./bill-card";
import { useI18n } from "./i18n";
import { useBalances, useMoneyLog, type Balance, type Person } from "./money-data";
import { BillSheet, PaySheet } from "./money-sheets";
import { RollingText } from "./plan-expense";
import { useApp } from "./provider";
import { ActionMenu, BackChevron, IconButton, Sheet, spring, useReduceMotion } from "./ui";

const BUBBLES = 9;
const HEIGHT = 236;

type Adding = { people: Person[]; chatId?: Id; edit?: Message };

export function MoneyScreen({ person, only }: { person?: Id; only?: Id }) {
  const { state } = useApp();
  const { t } = useI18n();
  const router = useAppRouter();
  const still = useReduceMotion();
  const { mine, personOf, ledger } = useBalances(only);
  const { log, act } = useMoneyLog();
  const [who, setWho] = useState(false);
  const [adding, setAdding] = useState<Adding | null>(null);
  const [paying, setPaying] = useState<{ b: Balance; pay?: string } | null>(null);
  const group = only ? state.chats.find((c) => c.id === only && c.kind !== "direct") : undefined;
  // A group's page is what is left of the bills split in it.
  const shown = useMemo(() => {
    if (!group) return mine;
    const net = new Map<string, Balance>();
    for (const [bill, shares] of ledger.shares) {
      const m = (state.messages[group.id] ?? []).find((x) => x.id === bill);
      if (!m?.meta.bill) continue;
      for (const s of shares) {
        const id = s.from === state.me.id ? s.to : s.to === state.me.id ? s.from : null;
        if (!id || !s.left) continue;
        const cur = m.meta.bill.cur;
        const b = net.get(id + cur) ?? { id, cur, net: 0, back: 0, at: m.createdAt, lines: mine.find((x) => x.id === id && x.cur === cur)?.lines ?? [] };
        b.net += s.from === id ? s.left : -s.left;
        net.set(id + cur, b);
      }
    }
    return [...net.values()].sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
  }, [group, ledger, mine, state.messages, state.me.id]);
  const open = (id: Id) => router.push(`/money?with=${encodeURIComponent(id)}`);
  const add = (people: Person[], chatId?: Id) => {
    setWho(false);
    setAdding({ people, chatId });
  };
  const peopleOf = (chatId: Id): Person[] => (state.chats.find((c) => c.id === chatId)?.memberIds ?? []).filter((id) => id !== state.me.id && state.users[id]).map(personOf);
  const start = () => (group ? add(peopleOf(group.id), group.id) : person ? add([personOf(person)]) : setWho(true));
  const back = () => goBack(router, person ? "/money" : only ? `/chats/${only}/info` : "/chats");
  return (
    <div className="money @container flex min-h-0 w-full flex-1 flex-col" data-money>
      <header className="flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={BackChevron} mirror onClick={back} />
        <h1 dir="auto" className="ms-1.5 min-w-0 flex-1 truncate text-[28px] leading-10 font-bold tracking-[-0.02em]">{person && <span className="@min-[900px]:hidden">{personOf(person).name}</span>}
          <span className={person && "hidden @min-[900px]:inline"}>{group?.name ?? t("chats.money.title")}</span>
        </h1>
        <IconButton label={t("chats.money.add")} icon={Plus} onClick={start} data-money-add />
      </header>
      <div className="flex min-h-0 flex-1 @min-[900px]:gap-5 @min-[900px]:px-6 @min-[900px]:pb-6">
        <section className={cn("min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3.5 pb-[calc(env(safe-area-inset-bottom)+110px)] @min-[620px]:px-6 @min-[900px]:px-0 @min-[900px]:pb-4", person && "hidden @min-[900px]:block")}>
          <Everyone balances={shown} personOf={personOf} picked={person} onOpen={open} onAdd={(p) => add([p])} onStart={start} />
        </section>
        <AnimatePresence initial={false} mode="popLayout">
          {person && (
            <motion.section
              key={person}
              className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3.5 pb-[calc(env(safe-area-inset-bottom)+110px)] @min-[620px]:px-6 @min-[900px]:rounded-[28px] @min-[900px]:pb-6 @min-[900px]:glass"
              initial={still ? { opacity: 0 } : { opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={spring}
            >
              <One person={personOf(person)} balances={mine.filter((b) => b.id === person)} onAdd={start} onSettle={(b, pay) => setPaying({ b, pay })} onEdit={(m) => setAdding({ people: (m.meta.bill?.ids ?? []).filter((id) => id !== state.me.id).map(personOf), chatId: m.chatId, edit: m })} />
            </motion.section>
          )}
        </AnimatePresence>
      </div>
      <Who open={who} onClose={() => setWho(false)} personOf={personOf} known={mine} onPick={(p) => add([p])} onChat={(id) => add(peopleOf(id), id)} />
      <BillSheet
        open={!!adding}
        people={adding?.people ?? []}
        title={adding?.edit ? t("chats.plan.edit") : t("chats.money.add")}
        edit={adding?.edit ? (billOf(adding.edit) ?? undefined) : undefined}
        onClose={() => setAdding(null)}
        onSend={async (bill, body) => {
          const { people, chatId, edit } = adding!;
          const ok = await log({ chatId, id: people[0].id }, { bill }, body);
          // Changed: the new one is in, and the old one is taken back.
          if (ok && edit) takeBack(edit, act, (m, words) => void log({ chatId: m.chatId, id: people[0].id }, { moneyOff: m.id }, words), t);
        }}
      />
      <PaySheet
        open={!!paying}
        person={paying ? personOf(paying.b.id) : null}
        cur={paying?.b.cur ?? "USD"}
        net={paying?.b.net ?? 0}
        pay={paying?.pay}
        onClose={() => setPaying(null)}
        onSend={(paid, body) => void log({ id: paying!.b.id }, { paid }, body)}
      />
    </div>
  );
}

// An entry gone: its message is deleted while it still can be, and after that another one says it no longer counts.
function takeBack(m: Message, act: ReturnType<typeof useApp>["act"], say: (m: Message, words: string) => void, t: ReturnType<typeof useI18n>["t"]) {
  if (Date.now() - m.createdAt < UNSEND_WINDOW_MS) act({ type: "delete", messageId: m.id, forEveryone: true });
  else say(m, t("chats.money.takenWhat", { what: m.body }));
}

// ---------- Everyone ----------

function Everyone({ balances, personOf, picked, onOpen, onAdd, onStart }: { balances: Balance[]; personOf: (id: Id) => Person; picked?: Id; onOpen: (id: Id) => void; onAdd: (p: Person) => void; onStart: () => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const live = balances.filter((b) => b.net !== 0);
  const curs = [...new Set(live.map((b) => b.cur))].sort((a, b) => live.filter((x) => x.cur === b).length - live.filter((x) => x.cur === a).length);
  const [chosen, setChosen] = useState<string | null>(null);
  const cur = chosen && curs.includes(chosen) ? chosen : (curs[0] ?? deviceCurrency(null));
  const here = live.filter((b) => b.cur === cur);
  const total = here.reduce((n, b) => n + b.net, 0);
  const owed = here.reduce((n, b) => n + Math.max(0, b.net), 0);
  const owing = owed - total;
  // Even with everyone they have ever had anything with: at the foot, quietly.
  const settled = balances.filter((b, i) => b.net === 0 && !live.some((x) => x.id === b.id) && balances.findIndex((x) => x.id === b.id) === i);
  if (balances.length === 0) {
    const few = state.chats
      .filter((c) => c.kind === "direct" && !c.archived && !c.locked && !c.screen)
      .map((c) => c.memberIds.find((id) => id !== state.me.id))
      .filter((id): id is Id => !!id && !!state.users[id])
      .slice(0, 6)
      .map(personOf);
    return (
      <div className="mx-auto flex max-w-[420px] flex-col items-center pt-6 text-center" data-money-empty>
        {few.length > 0 && <Field items={few.map((p, i) => ({ person: p, size: 38 - i * 3 }))} onOpen={(id) => onAdd(few.find((p) => p.id === id)!)} />}
        <p className="mt-4 max-w-[260px] text-[16px] leading-[22px] text-muted-foreground">{t("chats.money.empty")}</p>
        <button type="button" onClick={onStart} className="metal mt-5 h-12 rounded-full px-7 text-[16px] font-semibold transition-transform active:scale-[0.97]">{t("chats.money.add")}</button>
      </div>
    );
  }
  const most = Math.max(...here.map((b) => Math.abs(b.net)), 1);
  return (
    <div className="mx-auto max-w-[560px] pt-1">
      <div className="text-center" data-money-total={total}>
        <p className="text-[15px] leading-5 font-medium text-muted-foreground">{here.length === 0 ? t("thread.bill.settled") : t(total < 0 ? "chats.money.youOwe" : "chats.money.owedYou")}</p>
        <p className={cn("mt-1 flex justify-center text-[54px] leading-none font-bold tracking-[-0.035em] transition-colors duration-300", total > 0 ? "text-(--in)" : total < 0 ? "text-(--out)" : "")}>
          <RollingText text={shortPrice(Math.abs(total), cur, locale)} spin={5} />
        </p>
        {owed > 0 && owing > 0 && (
          <p className="mt-2.5 flex justify-center gap-4 text-[14px] font-semibold tabular-nums">
            <span className="text-(--in)">+{shortPrice(owed, cur, locale)}</span>
            <span className="text-(--out)">−{shortPrice(owing, cur, locale)}</span>
          </p>
        )}
        {curs.length > 1 && (
          <div role="radiogroup" aria-label={t("chats.plan.currency")} className="mt-3 flex justify-center gap-1.5">
            {curs.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={c === cur} onClick={() => (haptic("light"), setChosen(c))} className={cn("h-8 rounded-full px-3.5 text-[13px] font-semibold transition-[scale] active:scale-95", c === cur ? "metal" : "glass")}>
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
      {here.length > 0 && (
        <Field
          key={cur}
          items={here.slice(0, BUBBLES).map((b) => ({ person: personOf(b.id), size: here.length === 1 ? 62 : 25 + 37 * Math.sqrt(Math.abs(b.net) / most), net: b.net, words: shortPrice(Math.abs(b.net), cur, locale) }))}
          onOpen={onOpen}
        />
      )}
      <ul role="list" className="mt-2 flex flex-col">
        {[...live, ...settled].map((b) => {
          const p = personOf(b.id);
          const last = b.lines[0];
          return (
            <li key={b.id + b.cur}>
              <button type="button" onClick={() => onOpen(b.id)} data-money-row={b.id} data-net={b.net} className={cn("group flex w-full items-center gap-3 rounded-[20px] px-2 py-2.5 text-start transition-[background-color,scale] hover:bg-foreground/[0.04] active:scale-[0.985]", picked === b.id && "@min-[900px]:bg-foreground/[0.06]", b.net === 0 && "opacity-60")}>
                <PersonFace person={p} size={48} />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate text-[17px] leading-[22px] font-semibold tracking-[-0.01em]">{p.name}</span>
                  <span dir="auto" className="block truncate text-[14px] leading-[19px] text-muted-foreground">{last ? `${last.what || t(last.paid ? "chats.money.paid" : "chats.money.expense")} · ${new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(last.at)}` : ""}</span>
                </span>
                <span className="shrink-0 text-end">
                  {b.net === 0 ? (
                    <Check size={20} strokeWidth={2.4} aria-label={t("thread.bill.settled")} className="text-muted-foreground" />
                  ) : (
                    <>
                      <span className={cn("block text-[17px] leading-[22px] font-semibold tabular-nums", b.net > 0 ? "text-(--in)" : "text-(--out)")}>{shortPrice(Math.abs(b.net), b.cur, locale)}</span>
                      <span className="block text-[12.5px] leading-[17px] text-muted-foreground">{t(b.net > 0 ? "chats.money.owedYou" : "chats.money.youOwe")}</span>
                    </>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// The faces, each as large as what is between you, set close together and never quite still.
function Field({ items, onOpen }: { items: { person: Person; size: number; net?: number; words?: string }[]; onOpen: (id: Id) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const tall = items.length < 3 ? HEIGHT - 64 : HEIGHT;
  const [w, setW] = useState(360);
  useLayoutEffect(() => {
    const eye = new ResizeObserver(([e]) => setW(e.contentRect.width));
    if (box.current) eye.observe(box.current);
    return () => eye.disconnect();
  }, []);
  const { at, scale } = useMemo(() => packed(items.map((x) => x.size), Math.min(w, 460) - 8, tall - 26, 14), [items, w, tall]);
  return (
    <div ref={box} className="relative mt-4 w-full" style={{ height: tall }} data-money-field>
      {items.map((x, i) => {
        const r = x.size * scale;
        return (
          <motion.span key={x.person.id} className="absolute top-1/2 left-1/2" style={{ marginInline: 0 }} initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1, x: at[i].x - r, y: at[i].y - r }} transition={{ ...spring, delay: i * 0.035 }}>
            <button type="button" onClick={() => onOpen(x.person.id)} aria-label={x.words ? `${x.person.name} ${x.words}` : x.person.name} data-money-bubble={x.person.id} className="money-float relative block rounded-full transition-[scale] duration-200 active:scale-[0.94]" style={{ width: r * 2, height: r * 2, "--n": i } as React.CSSProperties}>
              <span className={cn("grid size-full place-items-center rounded-full", x.net === undefined ? "shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_14%,transparent)]" : x.net > 0 ? "shadow-[inset_0_0_0_2.5px_var(--in)]" : "shadow-[inset_0_0_0_2.5px_var(--out)]")}>
                <PersonFace person={x.person} size={Math.round(r * 2 - 11)} />
              </span>
              {x.words && (
                <span className={cn("absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[38%] rounded-full bg-background px-2 py-[2px] leading-none font-bold whitespace-nowrap tabular-nums shadow-[0_1px_5px_rgb(0_0_0/0.16),0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]", x.net! > 0 ? "text-(--in)" : "text-(--out)")} style={{ fontSize: Math.max(11.5, Math.min(15, r * 0.27)), paddingBlock: 4 }}>
                  {x.words}
                </span>
              )}
            </button>
          </motion.span>
        );
      })}
    </div>
  );
}

// ---------- One person ----------

function One({ person, balances, onAdd, onSettle, onEdit }: { person: Person; balances: Balance[]; onAdd: () => void; onSettle: (b: Balance, pay?: string) => void; onEdit: (m: Message) => void }) {
  const { state, act } = useApp();
  const { t, locale, format } = useI18n();
  const router = useAppRouter();
  const { log, chatWith } = useMoneyLog();
  const [chosen, setChosen] = useState<string | null>(null);
  const [menu, setMenu] = useState<Id | null>(null);
  const b = balances.find((x) => x.cur === chosen) ?? balances[0];
  const net = b?.net ?? 0;
  const first = person.name.split(" ")[0];
  const cur = b?.cur ?? deviceCurrency(null);
  const whole = Math.abs(net) + (b?.back ?? 0);
  const done = net === 0 ? (b ? 1 : 0) : (b!.back / whole);
  const messageOf = (x: { id: Id; chatId: Id }) => state.messages[x.chatId]?.find((m) => m.id === x.id);
  // How they said they are paid, on the last bill of theirs that says it.
  const pay = net < 0 ? b!.lines.map((x) => messageOf(x)?.meta.bill).find((q) => q?.ids[0] === person.id && q.pay)?.pay : undefined;
  const months: [string, Balance["lines"]][] = [];
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  for (const x of b?.lines ?? []) {
    const k = monthName.format(x.at);
    if (months.at(-1)?.[0] === k) months.at(-1)![1].push(x);
    else months.push([k, [x]]);
  }
  const picked = b?.lines.find((x) => x.id === menu);
  const pickedMessage = picked && messageOf(picked);
  return (
    <div className="mx-auto max-w-[560px]" data-money-person={person.id} data-net={net}>
      <div className="flex flex-col items-center pt-4 text-center">
        <span className="relative grid size-[132px] place-items-center">
          <svg viewBox="0 0 132 132" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="66" cy="66" r="62.5" fill="none" strokeWidth="5" className={net < 0 ? "stroke-(--out)" : net > 0 ? "stroke-(--in)" : "stroke-foreground"} opacity={0.17} />
            <motion.circle cx="66" cy="66" r="62.5" fill="none" strokeWidth="5" strokeLinecap="round" className={net < 0 ? "stroke-(--out)" : "stroke-(--in)"} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: done, opacity: done > 0 ? 1 : 0 }} transition={{ type: "spring", visualDuration: 0.9, bounce: 0 }} />
          </svg>
          <PersonFace person={person} size={112} />
          <span aria-hidden className={cn("swap-mark metal absolute end-1.5 bottom-1.5 place-items-center rounded-full size-8", "grid")} data-off={b && net === 0 ? undefined : ""}>
            <Check size={18} strokeWidth={3} />
          </span>
        </span>
        <p dir="auto" className="mt-4 text-[17px] leading-[22px] font-semibold" data-money-says>{net === 0 ? person.name : net > 0 ? t("chats.money.owesYou", { name: first }) : t("chats.plan.youOwe", { name: first })}</p>
        <p className={cn("mt-1.5 flex justify-center text-[50px] leading-none font-bold tracking-[-0.035em]", net > 0 ? "text-(--in)" : net < 0 ? "text-(--out)" : "")}>
          {net === 0 ? <span className="text-[24px] leading-[50px] font-semibold tracking-[-0.02em]">{b ? t("thread.bill.settled") : ""}</span> : <RollingText text={formatPrice(Math.abs(net), cur, locale)} spin={5} />}
        </p>
        <p className="mt-1.5 h-5 text-[14px] leading-5 text-muted-foreground tabular-nums">{net !== 0 && b!.back > 0 ? t("chats.money.back", { paid: shortPrice(b!.back, cur, locale), total: shortPrice(whole, cur, locale) }) : ""}</p>
        {balances.length > 1 && (
          <div role="radiogroup" aria-label={t("chats.plan.currency")} className="mt-2 flex justify-center gap-1.5">
            {balances.map((x) => (
              <button key={x.cur} type="button" role="radio" aria-checked={x === b} onClick={() => (haptic("light"), setChosen(x.cur))} className={cn("h-8 rounded-full px-3.5 text-[13px] font-semibold transition-[scale] active:scale-95", x === b ? "metal" : "glass")}>
                {x.cur}
              </button>
            ))}
          </div>
        )}
        <div className="mt-4 flex items-center gap-2.5">
          {net !== 0 && (
            <button type="button" onClick={() => onSettle(b!, pay)} data-money-settle className="metal h-12 rounded-full px-7 text-[16px] font-semibold transition-transform active:scale-[0.97]">
              {t("chats.money.settle")}
            </button>
          )}
          <button type="button" onClick={onAdd} aria-label={t("chats.money.add")} data-money-more className={cn("flex h-12 items-center justify-center rounded-full font-semibold transition-transform active:scale-[0.95]", net !== 0 ? "glass w-12" : "metal px-7 text-[16px]")}>
            {net !== 0 ? <Plus size={21} strokeWidth={2.1} aria-hidden /> : t("chats.money.add")}
          </button>
          {net > 0 && !person.outside && (
            // The words are put in the chat's box, to be sent or changed there.
            <button
              type="button"
              aria-label={t("chats.money.remind")}
              title={t("chats.money.remind")}
              data-money-remind
              className="glass grid size-12 place-items-center rounded-full transition-transform active:scale-[0.95]"
              onClick={() => {
                const chat = chatWith(person.id);
                if (!chat) return;
                act({ type: "chat", chatId: chat, patch: { draft: t("chats.money.remindText", { amount: formatPrice(net, cur, locale) }) } });
                router.push(`/chats/${chat}`);
              }}
            >
              <BellRing size={20} strokeWidth={2} aria-hidden />
            </button>
          )}
        </div>
      </div>
      {months.map(([month, lines]) => (
        <section key={month} className="mt-6" aria-label={month}>
          <h2 className="px-2 pb-1.5 text-[14px] leading-5 font-semibold text-muted-foreground first-letter:uppercase">{month}</h2>
          <ul role="list">
            {lines.map((x) => {
              const mine = x.cents > 0;
              return (
                <li key={x.id}>
                  <button type="button" onClick={() => setMenu(x.id)} data-money-line={x.paid ? "paid" : "bill"} className="flex w-full items-center gap-3 rounded-[18px] px-2 py-2 text-start transition-[background-color,scale] hover:bg-foreground/[0.04] active:scale-[0.985]">
                    <span className="w-9 shrink-0 text-center" suppressHydrationWarning>
                      <span className="block text-[19px] leading-[22px] font-semibold tracking-[-0.02em] tabular-nums">{format.number(new Date(x.at).getDate())}</span>
                      <span className="block text-[11.5px] leading-[14px] text-muted-foreground">{new Intl.DateTimeFormat(locale, { weekday: "short" }).format(x.at)}</span>
                    </span>
                    <span aria-hidden className={cn("h-9 w-[3px] shrink-0 rounded-full", x.paid ? "bg-foreground/20" : mine ? "bg-(--in)" : "bg-(--out)")} />
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-[16px] leading-[21px] font-medium">{x.paid ? x.what || (mine ? t("chats.money.youPaid", { name: first, amount: "" }) : t("chats.money.theyPaid", { name: first, amount: "" })).replace(/\s+/g, " ").replace(/[,:\s]+$/, "").trim() : x.what || t("chats.money.expense")}</span>
                      <span dir="auto" className="block truncate text-[13.5px] leading-[18px] text-muted-foreground">{x.paid ? (x.what ? t("chats.money.paid") : "") : mine ? `${t("chats.money.paidByYou")} · ${shortPrice(x.total, cur, locale)}` : `${t("chats.money.paidBy", { name: first })} · ${shortPrice(x.total, cur, locale)}`}</span>
                    </span>
                    <span className="shrink-0 text-end tabular-nums">
                      <span className={cn("block text-[16px] leading-[21px] font-semibold", x.paid ? "" : mine ? "text-(--in)" : "text-(--out)")}>{mine ? "+" : "−"}{shortPrice(Math.abs(x.cents), cur, locale)}</span>
                      {/* Where that left them. */}
                      <span className="block text-[12.5px] leading-[18px] text-muted-foreground">{x.after === 0 ? t("thread.bill.settled") : `${x.after < 0 ? "−" : ""}${shortPrice(Math.abs(x.after), cur, locale)}`}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        items={
          picked
            ? [
                { key: "show", label: t("chats.money.show"), icon: MessageCircle, onSelect: () => router.push(`/chats/${picked.chatId}#m-${picked.id}`) },
                ...(picked.by === state.me.id && pickedMessage?.meta.bill ? [{ key: "edit", label: t("chats.plan.edit"), icon: Pencil, onSelect: () => onEdit(pickedMessage) }] : []),
                ...(picked.by === state.me.id && pickedMessage ? [{ key: "remove", label: t("calls.remove.remove"), icon: Trash2, danger: true, onSelect: () => takeBack(pickedMessage, act, (m, words) => void log({ chatId: m.chatId, id: person.id }, { moneyOff: m.id }, words), t) }] : []),
              ]
            : []
        }
      />
    </div>
  );
}

// ---------- Who with ----------

function Who({ open, onClose, personOf, known, onPick, onChat }: { open: boolean; onClose: () => void; personOf: (id: Id) => Person; known: Balance[]; onPick: (p: Person) => void; onChat: (id: Id) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const typed = q.trim().replace(/\s+/g, " ");
  const has = (name: string) => name.toLocaleLowerCase().includes(typed.toLocaleLowerCase());
  const rows = state.chats
    .filter((c) => !c.archived && !c.exited && !c.locked && !c.screen && c.kind !== "announcement" && c.memberIds.some((id) => id !== state.me.id && state.users[id]) && !c.memberIds.some((id) => state.blocked.includes(id) && c.kind === "direct"))
    .sort((a, b) => (state.messages[b.id]?.at(-1)?.createdAt ?? 0) - (state.messages[a.id]?.at(-1)?.createdAt ?? 0))
    .map((c) => {
      const p = c.kind === "direct" ? personOf(c.memberIds.find((id) => id !== state.me.id)!) : { id: c.id, name: c.name, hue: c.hue, photo: c.photo };
      return { key: c.id, person: p, pick: () => (c.kind === "direct" ? onPick(p) : onChat(c.id)) };
    });
  const outside = [...new Set(known.map((b) => b.id))].map(personOf).filter((p) => p.outside).map((p) => ({ key: p.id, person: p, pick: () => onPick(p) }));
  const found = [...rows, ...outside].filter((r) => !typed || has(r.person.name)).slice(0, 60);
  const exact = found.some((r) => r.person.name.toLocaleLowerCase() === typed.toLocaleLowerCase());
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.money.who")}>
      <div className="px-4 pb-4 md:px-5" data-money-who>
        <div className="field flex h-[48px] items-center px-5">
          <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 40))} placeholder={t("chats.money.search")} aria-label={t("chats.money.search")} dir="auto" autoComplete="off" className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-foreground/50" />
        </div>
        {typed && !exact && (
          <button type="button" onClick={() => onPick({ id: `x:${crypto.randomUUID()}`, name: typed, hue: 0, outside: true })} data-money-outside className="mt-2 flex w-full items-center gap-3 rounded-[18px] px-2 py-2 text-start transition-[background-color,scale] hover:bg-foreground/[0.04] active:scale-[0.985]">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border-[1.6px] border-dashed border-foreground/35"><UserPlus size={19} aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span dir="auto" className="block truncate text-[16px] leading-[21px] font-semibold">{t("chats.money.outside", { name: typed })}</span>
              <span className="block truncate text-[13.5px] leading-[18px] text-muted-foreground">{t("chats.money.outsideNote")}</span>
            </span>
          </button>
        )}
        <ul role="list" className="mt-2">
          {found.map((r) => (
            <li key={r.key}>
              <button type="button" onClick={r.pick} data-money-pick={r.person.id} className="flex w-full items-center gap-3 rounded-[18px] px-2 py-1.5 text-start transition-[background-color,scale] hover:bg-foreground/[0.04] active:scale-[0.985]">
                <PersonFace person={r.person} size={44} />
                <span dir="auto" className="min-w-0 flex-1 truncate text-[16px] font-medium">{r.person.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
