"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Check, ExternalLink, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { CURRENCIES, amountFromText, formatPrice, minorDigits } from "@/lib/money";
import { payWay, splitCosts } from "@/lib/plan-costs";
import { PLAN_COSTS_MAX, PLAN_COST_CHARS, PLAN_PAY_CHARS, type PlanAnswer, type PlanBody } from "@/lib/plans";
import { useI18n } from "./i18n";
import { AutoHeight, Avatar, Unfold } from "./ui";
import * as motion from "motion/react-m";
import { SWAP } from "./plan-news";
import { SelectField } from "./select-field";
import { copyText } from "./call-link-store";
import { hueOf } from "./plan-parts";
import type { PlanPerson } from "./plan-live";

// A plan's costs: what each person paid (in their own answer, so nobody writes over anyone else), the split between everyone
// going, and who pays whom to settle up (lib/plan-costs.ts). Paying is done where people already pay each other: a payment
// link opened, a UPI app opened with the amount in it, or someone's PayID copied for their banking app. Parley never holds
// the money. Marking a payment as made counts it, and can be undone.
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
  const currency = plan.currency ?? "USD";
  const digits = minorDigits(currency);
  const money = (cents: number) => formatPrice(cents, currency, locale);
  const split = splitCosts(people);
  const [adding, setAdding] = useState(false);
  const [what, setWhat] = useState("");
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [payTo, setPayTo] = useState(mine?.payTo ?? "");
  // Their details as last saved: a newer copy (from their other device) replaces what's in the field.
  const [savedPayTo, setSavedPayTo] = useState(mine?.payTo ?? "");
  if ((mine?.payTo ?? "") !== savedPayTo) {
    setSavedPayTo(mine?.payTo ?? "");
    setPayTo(mine?.payTo ?? "");
  }
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 6000);
    return () => window.clearTimeout(id);
  }, [copied]);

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
  const cents = amountFromText(amount, currency);
  const canAdd = !!what.trim() && cents !== null && mineCount < PLAN_COSTS_MAX;
  const owedToMe = (split.balance.get(me) ?? 0) > 0 || mineCount > 0;

  // Added, the line comes into the list as the form closes: one movement.
  const add = () => {
    if (!canAdd || cents === null) return;
    onAnswer({ paid: [...(mine?.paid ?? []), { what: what.trim().replace(/\s+/g, " ").slice(0, PLAN_COST_CHARS), cents }] });
    setWhat("");
    setAmount("");
    setAdding(false);
  };
  const close = () => {
    setWhat("");
    setAmount("");
    setAdding(false);
  };
  const remove = (i: number) => onAnswer({ paid: (mine?.paid ?? []).filter((_, j) => j !== i) });
  const markPaid = (to: string, n: number) => onAnswer({ settled: [...(mine?.settled ?? []), { to, cents: n }] });
  const undoPaid = (i: number) => onAnswer({ settled: (mine?.settled ?? []).filter((_, j) => j !== i) });
  const pay = async (to: string, n: number) => {
    const them = people.find((p) => p.who === to)?.answer;
    if (!them?.payTo) return;
    const way = payWay(them.payTo, n, currency, digits, them.name, plan.title);
    if (way.kind === "link") window.open(way.url, "_blank", "noopener,noreferrer");
    else if (way.kind === "upi") window.location.assign(way.url);
    else if (await copyText(way.text)) setCopied(t("chats.plan.payCopied", { name: them.name, amount: money(n) }));
  };
  const savePayTo = () => {
    const next = payTo.trim().replace(/\s+/g, " ").slice(0, PLAN_PAY_CHARS);
    if (next !== (mine?.payTo ?? "")) onAnswer({ payTo: next || undefined });
  };

  const field = "h-11 min-w-0 rounded-[14px] bg-foreground/[0.05] px-3.5 text-[15px] outline-none transition-shadow placeholder:text-muted-foreground focus:shadow-[0_0_0_2px_var(--ring)]";
  const settled = mine?.settled ?? [];
  const settling = split.transfers.length > 0 || settled.length > 0 || !!copied;
  // No gaps between the card's parts: each brings its own room above it, inside what folds, so a part coming or going takes
  // its room with it and nothing jumps by a gap.
  return (
    <section className="glass flex flex-col rounded-[22px] px-4 pt-3.5 pb-2.5" aria-labelledby="plan-costs" data-plan-costs>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="plan-costs" className="text-[15.5px] font-semibold">
          {t("chats.plan.costs")}
        </h2>
        {split.total > 0 && (
          <span className="truncate text-[13px] font-medium text-muted-foreground tabular-nums" data-plan-costs-total>
            {split.heads > 1 ? t("chats.plan.costsEach", { total: money(split.total), each: money(split.each) }) : money(split.total)}
          </span>
        )}
      </div>

      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {costs.map((c) => (
            <Unfold key={c.key} as="li" className="pt-1.5">
              <div className="flex items-center gap-3 py-1" data-plan-cost={c.who === me ? "mine" : ""}>
                <Avatar name={c.name} hue={hue(c.who)} size={30} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium" dir="auto">
                    {c.what}
                  </span>
                  <span className="block truncate text-[12.5px] text-muted-foreground" dir="auto">
                    {nameOf(c.who)}
                  </span>
                </span>
                <span className="shrink-0 text-[15px] font-semibold tabular-nums">{money(c.cents)}</span>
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
            <div className="flex flex-col gap-1.5 rounded-[16px] bg-foreground/[0.045] p-1.5" data-plan-settle>
              {split.transfers.map((x) => {
                const fromMe = x.from === me;
                const toMe = x.to === me;
                const theirPay = people.find((p) => p.who === x.to)?.answer.payTo;
                return (
                  <div key={`${x.from}>${x.to}`} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] px-2.5 py-2", fromMe && "bg-background/70")} data-plan-transfer={fromMe ? "mine" : toMe ? "owed" : ""}>
                    <span className={cn("min-w-0 flex-1 truncate text-[14.5px]", fromMe || toMe ? "font-semibold" : "text-muted-foreground")} dir="auto">
                      {fromMe ? t("chats.plan.youOwe", { name: nameOf(x.to) }) : toMe ? t("chats.plan.owesYou", { name: nameOf(x.from) }) : t("chats.plan.owes", { from: nameOf(x.from), to: nameOf(x.to) })}
                    </span>
                    <span className={cn("shrink-0 text-[14.5px] tabular-nums", fromMe || toMe ? "font-semibold" : "text-muted-foreground")}>{money(x.cents)}</span>
                    {fromMe && (
                      <span className="flex w-full gap-2">
                        {theirPay && (
                          <button type="button" onClick={() => void pay(x.to, x.cents)} className="metal inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold transition-[scale] active:scale-[0.97]" data-plan-pay>
                            {t("chats.plan.pay")} <ExternalLink size={13} strokeWidth={2.2} aria-hidden className="opacity-70" />
                          </button>
                        )}
                        <button type="button" onClick={() => markPaid(x.to, x.cents)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground/[0.07] px-3 text-[13.5px] font-semibold transition-[background-color,scale] hover:bg-foreground/[0.1] active:scale-[0.97]" data-plan-mark-paid>
                          <Check size={14} strokeWidth={2.4} aria-hidden /> {t("chats.plan.markPaid")}
                        </button>
                      </span>
                    )}
                  </div>
                );
              })}
              {settled.map((x, i) => (
                <p key={`${x.to}:${i}`} className="flex items-center gap-2 px-2.5 py-1 text-[13px] text-muted-foreground" data-plan-settled>
                  <Check size={14} strokeWidth={2.4} aria-hidden className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{t("chats.plan.youPaid", { name: nameOf(x.to), amount: money(x.cents) })}</span>
                  {!off && (
                    <button type="button" onClick={() => undoPaid(i)} className="shrink-0 font-semibold text-foreground/80 hover:text-foreground">
                      {t("chats.plan.undo")}
                    </button>
                  )}
                </p>
              ))}
              {copied && (
                <p role="status" className="px-2.5 pb-1 text-[13px] leading-snug text-muted-foreground">
                  {copied}
                </p>
              )}
            </div>
          </Unfold>
        )}
      </AnimatePresence>

      {/* Adding what you paid (a line and an amount, in the plan's currency, which its maker can change), and the way to it,
          one in the other's place. */}
      {mine && !off ? (
        <>
          {/* The way to add one, and the form, one in the other's place: faded where they stand while the card eases to its new
              height. */}
          <AutoHeight eased className="relative">
            <AnimatePresence initial={false} mode="popLayout">
              {adding ? (
                <motion.div key="add" {...SWAP} className="pt-3 pb-1">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        value={what}
                        onChange={(e) => setWhat(e.target.value.slice(0, PLAN_COST_CHARS))}
                        onKeyDown={(e) => e.key === "Enter" && add()}
                        placeholder={t("chats.plan.costWhat")}
                        aria-label={t("chats.plan.costWhat")}
                        enterKeyHint="next"
                        dir="auto"
                        className={cn(field, "flex-1")}
                        data-plan-cost-what
                      />
                      <TinyX label={t("common.close")} onClick={close} data-plan-cost-close />
                    </div>
                    <div className="flex gap-2">
                      {isMaker ? (
                        <SelectField
                          bare
                          className="h-11 w-[5.5rem] shrink-0 rounded-[14px] bg-foreground/[0.05] px-3 text-[14px] font-semibold transition-colors hover:bg-foreground/[0.08]"
                          value={currency}
                          onChange={onCurrency}
                          label={t("chats.plan.currency")}
                          display={currency}
                          options={CURRENCIES.map((c) => ({ value: c, label: c, sub: currencyName(c, locale) }))}
                        />
                      ) : (
                        <span className="grid h-11 w-[4.5rem] shrink-0 place-items-center rounded-[14px] bg-foreground/[0.05] text-[14px] font-semibold text-muted-foreground">{currency}</span>
                      )}
                      <input
                        value={amount}
                        onChange={(e) => setAmount(e.target.value.slice(0, 16))}
                        onKeyDown={(e) => e.key === "Enter" && add()}
                        placeholder={t("chats.plan.costAmount")}
                        aria-label={t("chats.plan.costAmount")}
                        inputMode="decimal"
                        enterKeyHint="done"
                        dir="ltr"
                        className={cn(field, "flex-1 tabular-nums")}
                        data-plan-cost-amount
                      />
                      <button type="button" disabled={!canAdd} onClick={add} className="metal h-11 shrink-0 rounded-full px-4 text-[14.5px] font-semibold transition-[opacity,scale] active:scale-[0.96] disabled:opacity-40" data-plan-cost-add>
                        {t("chats.plan.add")}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                mineCount < PLAN_COSTS_MAX && (
                  <motion.div key="open" {...SWAP} className="flex pt-1.5">
                    <button type="button" onClick={() => setAdding(true)} className="-ms-2 flex h-10 items-center gap-2 rounded-full px-2 text-[14.5px] font-medium text-foreground/85 transition-colors hover:bg-foreground/[0.06]" data-plan-add-cost>
                      <Plus size={17} strokeWidth={2} aria-hidden /> {t("chats.plan.addCost")}
                    </button>
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </AutoHeight>
          {/* How this person is paid back: asked once they're owed something or have paid something. */}
          <AnimatePresence initial={false}>
            {owedToMe && (
              <Unfold key="pay-to" className="pt-3 pb-1">
                <label className="flex flex-col gap-1.5">
                  <span className="px-1 text-[12.5px] font-medium text-muted-foreground">{t("chats.plan.payTo")}</span>
                  <input
                    value={payTo}
                    onChange={(e) => setPayTo(e.target.value.slice(0, PLAN_PAY_CHARS))}
                    onBlur={savePayTo}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    placeholder={t("chats.plan.payToHint")}
                    autoComplete="off"
                    enterKeyHint="done"
                    dir="auto"
                    className={field}
                    data-plan-pay-to
                  />
                </label>
              </Unfold>
            )}
          </AnimatePresence>
        </>
      ) : (
        <div className="h-1" />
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
