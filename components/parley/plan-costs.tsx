"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Plus, Receipt, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { CURRENCIES, formatPrice } from "@/lib/money";
import { useAppMaybe } from "./provider";
import { AddExpenseSheet, RollingText, SplitSheet, type NewExpense } from "./plan-expense";
import { splitCosts } from "@/lib/plan-costs";
import { PLAN_COSTS_MAX, PLAN_COST_CHARS, type PlanAnswer, type PlanBody } from "@/lib/plans";
import { useI18n } from "./i18n";
import { Avatar, Unfold } from "./ui";
import { SelectField } from "./select-field";
import { TileHead, hueOf } from "./plan-parts";
import type { PlanPerson } from "./plan-live";

// A plan's costs: what each person paid (in their own answer, so nobody writes over anyone else), the split between everyone
// going, and who pays whom to settle up (lib/plan-costs.ts). Paying is done where people already pay each other: a payment
// way the people in it already pay each other; Parley never holds the money and doesn't ask how anyone is paid. Marking a payment as made counts it, and can be undone.
//
// Shown once someone has paid something, or to anyone who has answered (they can add what they paid).

// A currency's name in the reader's language ("Australian dollar"), for the list its maker picks from.
function currencyName(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function PlanCosts({
  plan,
  people,
  me,
  mine,
  makerId,
  makerHue,
  isMaker,
  off,
  onAnswer,
  onCurrency,
}: {
  plan: PlanBody;
  people: PlanPerson[];
  me: string;
  mine: PlanAnswer | null;
  makerId: string;
  makerHue: number;
  isMaker: boolean;
  off: boolean;
  onAnswer: (change: Partial<PlanAnswer>) => void;
  onCurrency: (code: string) => void;
}) {
  const { t, locale } = useI18n();
  // Parley people's own photos, for the split (people who answered from the link have none here).
  const app = useAppMaybe();
  const users = app?.state.users;
  const currency = plan.currency ?? "USD";
  const money = (cents: number) => formatPrice(cents, currency, locale);
  const split = splitCosts(people);
  const [adding, setAdding] = useState(false);
  // The cost being split, kept as its drawer goes down.
  const [splitting, setSplitting] = useState<number | null>(null);
  const [splitOpen, setSplitOpen] = useState(false);

  // Each line keyed by who, what and how much (and which of the same it is), so taking one out leaves the others where they are.
  const seen = new Map<string, number>();
  const costs = people.flatMap((p) =>
    (p.answer.paid ?? []).map((c, i) => {
      const base = `${p.who}:${c.what}:${c.cents}`;
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      return { who: p.who, name: p.answer.name, i, key: `${base}:${n}`, ...c };
    }),
  );
  if (costs.length === 0 && (!mine || off)) return null;

  const nameOf = (who: string) => (who === me ? t("common.you") : (people.find((p) => p.who === who)?.answer.name ?? "?"));
  const hue = (who: string) => (who === makerId ? makerHue : hueOf(who));
  const mineCount = mine?.paid?.length ?? 0;
  // Added, the line comes into the list as the sheet goes down: one movement.
  const add = (cost: NewExpense) => {
    if (mineCount >= PLAN_COSTS_MAX) return;
    onAnswer({ paid: [...(mine?.paid ?? []), { what: cost.what.slice(0, PLAN_COST_CHARS), cents: cost.cents, ...(cost.note ? { note: cost.note } : {}) }] });
  };
  const others = people.filter((p) => p.who !== me).map((p) => ({ who: p.who, name: p.answer.name, hue: hue(p.who), photo: users?.[p.who]?.photo }));
  const splitCost = splitting !== null ? (mine?.paid ?? [])[splitting] : undefined;
  const remove = (i: number) => onAnswer({ paid: (mine?.paid ?? []).filter((_, j) => j !== i) });
  const markPaid = (to: string, n: number) => onAnswer({ settled: [...(mine?.settled ?? []), { to, cents: n }] });
  const undoPaid = (i: number) => onAnswer({ settled: (mine?.settled ?? []).filter((_, j) => j !== i) });

  const settled = mine?.settled ?? [];
  const settling = split.transfers.length > 0;
  const yours = (mine?.paid ?? []).reduce((n, c) => n + c.cents, 0);
  // No gaps between the card's parts: each brings its own room above it, inside what folds, so a part coming or going takes
  // its room with it and nothing jumps by a gap.
  return (
    <section className="plan-glass flex flex-col rounded-[28px] px-5 pt-[18px] pb-3" aria-labelledby="plan-costs" data-plan-costs>
      <TileHead
        id="plan-costs"
        icon={Receipt}
      >
        {t("chats.plan.costs")}
      </TileHead>

      {/* What it came to, large, and under it how much of that you put in, beside what it is each. */}
      {split.total > 0 && (
        <div className="pt-3 pb-2">
          <p className="truncate text-[38px] leading-[44px] font-bold tracking-[-0.03em] tabular-nums" data-plan-costs-total>
            <RollingText text={money(split.total)} />
          </p>
          {people.length > 1 && (
          <>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-foreground/[0.14]" aria-hidden>
            <div className="h-full rounded-full bg-(--plan-accent) transition-[width] duration-500 ease-out" style={{ width: `${(yours / split.total) * 100}%`, minWidth: yours > 0 ? 8 : 0 }} />
          </div>
          <p className="mt-2 flex justify-between gap-3 text-[13px] font-medium text-muted-foreground tabular-nums">
            <span className="truncate">{mine ? `${t("common.you")} · ${money(yours)}` : ""}</span>
            {/* "$24 each": the shared line's words without the total in front. */}
            {split.heads > 1 && !!split.each && !costs.some((c) => c.with?.length) && <span className="shrink-0">{t("chats.plan.costsEach", { total: "", each: money(split.each) }).replace(/^[\s·]+|[\s·]+$/g, "")}</span>}
          </p>
          </>
          )}
        </div>
      )}

      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {costs.map((c) => (
            <Unfold key={c.key} as="li" className="pt-1.5">
              <div className="flex items-center gap-3 py-1" data-plan-cost={c.who === me ? "mine" : ""}>
                <Avatar name={c.name} hue={hue(c.who)} photo={users?.[c.who]?.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium" dir="auto">
                    {c.what}
                  </span>
                  {c.note && (
                    <span className="line-clamp-2 text-[13px] leading-snug text-foreground/85 [overflow-wrap:anywhere]" dir="auto" data-plan-cost-note>
                      {c.note}
                    </span>
                  )}
                  <span className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted-foreground" dir="auto">
                    <span className="truncate">{nameOf(c.who)}</span>
                    {c.with?.length ? (
                      <span className="flex shrink-0 items-center gap-1" data-plan-cost-with>
                        <span aria-hidden>·</span>
                        <span className="flex -space-x-1.5">
                          {c.with.slice(0, 4).map((w) => (
                            <span key={w} className="rounded-full ring-[1.5px] ring-(--glass-face,var(--background))">
                              <Avatar name={people.find((p) => p.who === w)?.answer.name ?? "?"} hue={hue(w)} size={15} />
                            </span>
                          ))}
                        </span>
                        <span>{t("chats.plan.splitN", { count: c.with.length + 1 })}</span>
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[15px] font-semibold tabular-nums">{money(c.cents)}</span>
                  {c.who === me && !off && others.length > 0 && (
                    <button type="button" onClick={() => {
                        setSplitting(c.i);
                        setSplitOpen(true);
                      }} className="hit-area relative inline-flex h-6 items-center rounded-full bg-foreground px-3 text-[12.5px] font-semibold text-background transition-transform active:scale-95" data-plan-cost-split>
                      {t("chats.plan.split")}
                    </button>
                  )}
                </span>
                {c.who === me && !off && <TinyX label={t("common.delete")} onClick={() => remove(c.i)} data-plan-cost-x />}
              </div>
            </Unfold>
          ))}
        </AnimatePresence>
      </ul>

      {/* Settling up: the fewest payments that make everyone square, with what this person can do about theirs. Nothing
          when everyone is. */}
      <AnimatePresence initial={false}>
        {settling && (
          <Unfold key="settle" className="pt-2.5">
            <div className="flex flex-col gap-1.5 rounded-[16px] glass-tile p-1.5" data-plan-settle>
              {split.transfers.map((x) => {
                const fromMe = x.from === me;
                const toMe = x.to === me;
                return (
                  <div key={`${x.from}>${x.to}`} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] px-2.5 py-2", fromMe && "bg-background/70")} data-plan-transfer={fromMe ? "mine" : toMe ? "owed" : ""}>
                    <span className={cn("min-w-0 flex-1 truncate text-[14.5px]", fromMe || toMe ? "font-semibold" : "text-muted-foreground")} dir="auto">
                      {fromMe ? t("chats.plan.youOwe", { name: nameOf(x.to) }) : toMe ? t("chats.plan.owesYou", { name: nameOf(x.from) }) : t("chats.plan.owes", { from: nameOf(x.from), to: nameOf(x.to) })}
                    </span>
                    <span className={cn("shrink-0 text-[14.5px] tabular-nums", fromMe || toMe ? "font-semibold" : "text-muted-foreground")}>{money(x.cents)}</span>
                    {fromMe && (
                      <span className="flex w-full gap-2">
                        <button type="button" onClick={() => markPaid(x.to, x.cents)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full glass-tile px-3 text-[13.5px] font-semibold transition-[background-color,scale] hover:bg-foreground/[0.1] active:scale-[0.97]" data-plan-mark-paid>
                          {t("chats.plan.markPaid")}
                        </button>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Unfold>
        )}
      </AnimatePresence>

      {/* What you have already paid back: a line each like the costs above, quieter, with who it went to ticked off. */}
      <AnimatePresence initial={false}>
        {settled.map((x, i) => (
          <Unfold key={`${x.to}:${i}`} className="pt-1.5">
            <div className="flex items-center gap-3 py-1" data-plan-settled>
              <span className="relative shrink-0">
                <Avatar name={nameOf(x.to)} hue={hue(x.to)} photo={users?.[x.to]?.photo} size={40} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium" dir="auto">
                  {nameOf(x.to)}
                </span>
                <span className="block text-[12.5px] text-muted-foreground">{t("chats.plan.paidBack")}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-0.5">
                <span className="text-[15px] font-semibold text-muted-foreground tabular-nums">{money(x.cents)}</span>
                {!off && (
                  <button type="button" onClick={() => undoPaid(i)} className="hit-area relative text-[12.5px] font-semibold text-foreground/70 hover:text-foreground">
                    {t("chats.plan.undo")}
                  </button>
                )}
              </span>
            </div>
          </Unfold>
        ))}
      </AnimatePresence>

      {/* Adding what you paid (a line and an amount, in the plan's currency, which its maker can change), and the way to it,
          one in the other's place. */}
      {mine && !off ? (
        mineCount < PLAN_COSTS_MAX && (
          <div className="flex pt-1.5">
            <button type="button" onClick={() => setAdding(true)} className="-ms-2 flex h-10 items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.06]" data-plan-add-cost>
              <Plus size={17} strokeWidth={2} aria-hidden /> {t("chats.plan.addExpense")}
            </button>
          </div>
        )
      ) : (
        <div className="h-1" />
      )}
      <AddExpenseSheet
        open={adding}
        onClose={() => setAdding(false)}
        currency={currency}
        onSave={add}
        currencyButton={
          isMaker ? (
            <SelectField
              bare
              className="h-10 rounded-full glass-tile px-3 text-[13.5px] font-semibold"
              value={currency}
              onChange={onCurrency}
              label={t("chats.plan.currency")}
              options={CURRENCIES.map((c) => ({ value: c, label: c, sub: currencyName(c, locale), image: `/flags/${c.toLowerCase()}.svg` }))}
            />
          ) : (
            <span className="text-[13px] font-semibold text-muted-foreground">{currency}</span>
          )
        }
      />
      {splitCost && (
        <SplitSheet
          open={splitOpen}
          onClose={() => setSplitOpen(false)}
          title={splitCost.what}
          cents={splitCost.cents}
          currency={currency}
          me={me}
          people={others}
          value={splitCost.with ?? []}
          onSave={(withIds, shares) => {
            onAnswer({ paid: (mine?.paid ?? []).map((c, j) => (j === splitting ? (withIds.length ? { ...c, with: withIds } : { what: c.what, cents: c.cents, ...(c.note ? { note: c.note } : {}) }) : c)) });
            // Each of them who is on Parley and wasn't in it before is asked for their share in their own chat; someone who
            // answered from the link sees it here on the plan.
            if (!app) return;
            const asked = withIds.filter((w) => w !== me && users?.[w] && !splitCost.with?.includes(w));
            void import("./status-mentions").then(async ({ directChatWith }) => {
              for (const w of asked) {
                const chat = await directChatWith(app, w);
                if (chat.ok) app.send(chat.chatId, { kind: "text", body: t("chats.plan.splitMessage", { what: splitCost.what, share: money(shares[w] ?? 0), total: money(splitCost.cents), plan: plan.title }), meta: {}, replyToId: null });
              }
            });
          }}
        />
      )}
    </section>
  );
}

// A small round X for taking off something of one's own (a cost, a photo) or closing what was opened by mistake. Small to
// look at; its touch reaches a little past it.
function TinyX({ label, onClick, ...rest }: { label: string; onClick: () => void; "data-plan-cost-x"?: boolean; "data-plan-cost-close"?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="relative grid size-[22px] shrink-0 place-items-center rounded-full bg-foreground/[0.09] text-foreground/70 transition-[background-color,scale] after:absolute after:-inset-2.5 hover:bg-foreground/[0.14] active:scale-90"
      {...rest}
    >
      <X size={12} strokeWidth={2.8} aria-hidden />
    </button>
  );
}
