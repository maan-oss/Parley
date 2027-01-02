"use client";

// The sheets money is typed on: a bill between people, and money given back (native/android ui/thread/BillCard.kt billSheet, paySheet).
// Loaded when one is first opened (bill-card.tsx, composer.tsx, money.tsx).
import { useState } from "react";
import { ArrowRightLeft, ArrowUpRight, Check, ChevronDown, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { CURRENCIES, deviceCurrency, formatPrice, minorDigits } from "@/lib/money";
import { payWay } from "@/lib/plan-costs";
import { PLAN_PAY_CHARS } from "@/lib/plan-rules";
import type { Bill, Id, Paid } from "@/lib/types";
import { BILL_PEOPLE, PAY_PAGES, PersonFace, evenShares, store, type Shared } from "./bill-card";
import { useI18n } from "./i18n";
import { openLink } from "./link-open";
import type { Person } from "./money-data";
import { MoneyFields, MoneyPad, MoneySheet, MoneyShown, centsOf, moneyWords, typedMoney } from "./plan-expense";
import { useApp } from "./provider";
import { RollText } from "./roll-text";
import { SelectField } from "./select-field";
import { ActionMenu } from "./ui";

// What it came to, who paid, who it is between and how they pay you back. It starts even; a press on someone's amount sets theirs, and
// what is left is shared by the rest. Between two people one press makes it all the other's. The payer's name changes who paid.
export function BillSheet({ open, people: others, edit, title, onClose, onSend }: { open: boolean; people: Person[]; edit?: Shared; title?: string; onClose: () => void; onSend: (bill: Bill, body: string) => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const me = state.me;
  const region = typeof navigator === "undefined" ? null : (new Intl.Locale(navigator.language).region ?? null);
  const [out, setOut] = useState<Id[] | null>(null);
  const [cur, setCur] = useState(() => deviceCurrency(region));
  const [total, setTotal] = useState("");
  // Amounts set by hand, as typed, the oldest first.
  const [set, setSet] = useState<[Id, string][]>([]);
  const [target, setTarget] = useState<Id | null>(null);
  // Any amount: what someone owes is typed, rather than worked out.
  const [custom, setCustom] = useState(false);
  const [payer, setPayer] = useState<Id>(me.id);
  const [what, setWhat] = useState("");
  const [pay, setPay] = useState("");
  const [menu, setMenu] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const digits = edit ? minorDigits(edit.cur) : 2;
      const words = (n: number) => String(n / 10 ** digits);
      const even = edit && Math.max(...edit.shares) - Math.min(...edit.shares) < edit.ids.length;
      setOut(edit ? others.map((p) => p.id).filter((id) => !edit.ids.includes(id)) : null);
      setTotal(edit ? words(edit.cents) : "");
      // (All of it one of two’s stays all of it when the total changes.)
      setSet(edit && others.length === 1 && !edit.shares[0] ? [[edit.ids[0], "0"]] : edit && !even ? edit.ids.slice(1).map((id, k) => [id, words(edit.shares[k + 1])]) : []);
      setTarget(null);
      setCustom(!!edit && !even && !(others.length === 1 && !edit.shares[0]));
      setPayer(edit?.ids[0] ?? me.id);
      setWhat(edit?.what ?? "");
      setPay(edit?.pay ?? store.get(`parley-pay:${me.id}`));
      if (edit) setCur(edit.cur);
      setMenu(false);
    }
  }
  const digits = minorDigits(cur);
  // A small group starts with everyone in it; a large one with nobody.
  const left = out ?? (others.length <= 8 ? [] : others.map((p) => p.id));
  const faces: Person[] = [{ id: me.id, name: me.name, hue: me.hue, photo: me.photo }, ...others];
  const inIt = faces.map((p) => p.id).filter((id) => !left.includes(id));
  // Whoever paid is first: they take what doesn't divide.
  const ids = [payer, ...inIt.filter((id) => id !== payer)];
  const pair = others.length === 1;
  const cents = centsOf(total, digits);
  const typedOf = (id: Id) => set.find((x) => x[0] === id)?.[1];
  // The typed amounts that stand: the newest first, as long as they fit, and always somebody left to take the rest. One that no longer
  // fits waits, and comes back when the total is large enough again.
  const held = new Map<Id, number>();
  for (const [id, v] of [...set].reverse()) {
    const n = centsOf(v, digits);
    const used = [...held.values()].reduce((a, b) => a + b, 0);
    if (ids.includes(id) && held.size < ids.length - 1 && used + n <= cents) held.set(id, n);
  }
  const free = ids.filter((id) => !held.has(id));
  const rest = cents - [...held.values()].reduce((a, b) => a + b, 0);
  const between = evenShares(rest, free.length);
  const shareOf = (id: Id) => held.get(id) ?? between[free.indexOf(id)] ?? 0;
  const nameOf = (id: Id) => (id === me.id ? t("common.you") : (faces.find((p) => p.id === id)?.name ?? "").split(" ")[0]);
  const all = pair && set.length === 1 && set[0][0] === payer && !centsOf(set[0][1], digits);
  const press = (key: string) => {
    haptic("light");
    if (!target) return setTotal((v) => typedMoney(v, key, digits));
    let now = typedMoney(all ? "" : (typedOf(target) ?? ""), key, digits);
    // Nobody’s part is more than all of it.
    if (centsOf(now, digits) > cents) now = String(cents / 10 ** digits);
    const next = all ? [] : set.filter((x) => x[0] !== target);
    setSet(now ? [...next, [target, now]] : next);
  };
  const paidBy = (id: Id) => {
    haptic("light");
    setPayer(id);
    setOut(left.filter((x) => x !== id));
    setTarget(null);
    if (all) setSet([[id, "0"]]);
    // The part typed stays with the one who owes.
    else if (pair && custom) setSet((v) => (v.length ? [[id === me.id ? others[0].id : me.id, v[v.length - 1][1]]] : v));
  };
  const ready = cents > 0 && ids.length > 1 && ids.slice(1).some((id) => shareOf(id) > 0);
  const go = () => {
    if (!ready) return;
    haptic("success");
    const named = what.trim().replace(/\s+/g, " ");
    const to = payer === me.id ? pay.trim().replace(/\s+/g, " ") : "";
    if (payer === me.id) store.set(`parley-pay:${me.id}`, to);
    const shares = ids.map(shareOf);
    const even = Math.max(...shares) - Math.min(...shares) < ids.length;
    const sum = formatPrice(cents, cur, locale);
    const names = Object.fromEntries(others.filter((p) => p.outside).map((p) => [p.id, p.name]));
    onSend({ what: named, cents, cur, ids, shares, ...(to ? { pay: to } : {}), ...(Object.keys(names).length ? { names } : {}) }, (named ? `${named}: ` : "") + (even ? t("chats.plan.costsEach", { total: sum, each: formatPrice(shares[1], cur, locale) }) : sum));
    onClose();
  };
  const typed = target ? (typedOf(target) ?? "") : total;
  return (
    <MoneySheet
      open={open}
      onClose={onClose}
      title={title ?? t("thread.bill.menu")}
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
        <MoneyShown text={typed ? moneyWords(typed, cur, locale) : formatPrice(target ? shareOf(target) : 0, cur, locale)} faint={!typed} />
      </button>
      <div className="mt-2 grid h-9 shrink-0 place-items-center">
        {target ? (
          <button type="button" onClick={() => setTarget(null)} className="h-9 px-3 text-[13.5px] font-semibold text-foreground/65 tabular-nums" data-bill-back>{nameOf(target)} / {formatPrice(cents, cur, locale)}</button>
        ) : (
          <button type="button" onClick={() => (pair ? paidBy(payer === me.id ? others[0].id : me.id) : setMenu(true))} className="flex h-9 max-w-full items-center gap-2 rounded-full glass-tile ps-1.5 pe-3 text-[13.5px] font-semibold transition-transform active:scale-[0.96]" data-bill-payer={payer === me.id ? "me" : payer}>
            <PersonFace person={faces.find((p) => p.id === payer)!} size={24} />
            <span className="truncate">{payer === me.id ? t("chats.money.paidByYou") : t("chats.money.paidBy", { name: nameOf(payer) })}</span>
            {pair ? <ArrowRightLeft size={14} strokeWidth={2.2} aria-hidden className="shrink-0 text-foreground/55" /> : <ChevronDown size={15} strokeWidth={2.2} aria-hidden className="shrink-0 text-foreground/55" />}
          </button>
        )}
      </div>
      <div className={cn("no-scrollbar -mx-5 mt-1.5 flex shrink-0 gap-0.5 overflow-x-auto px-3 pb-0.5", pair && "justify-center gap-5")} role="group" aria-label={t("chats.plan.splitWith")}>
        {faces.map((u) => {
          const id = u.id;
          const on = ids.includes(id);
          const fixed = id === payer || pair;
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
                    <PersonFace person={u} size={40} />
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
                  setCustom(true);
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
      <Ways
        at={custom ? "custom" : all ? "full" : "even"}
        label={t("chats.plan.splitWith")}
        options={[["even", t("chats.money.equally")], ...(pair ? [["full", t("chats.money.full")] as [string, string]] : []), ["custom", t("channels.info.custom")]]}
        onPick={(k) => {
          setCustom(k === "custom");
          setSet(k === "full" ? [[payer, "0"]] : []);
          setTarget(k === "custom" && cents ? (ids[1] ?? null) : null);
        }}
      />
      <MoneyFields
        fields={[
          { id: "what", value: what, set: setWhat, label: t("chats.plan.costWhat"), max: 60 },
          ...(payer === me.id && !others.every((p) => p.outside) ? [{ id: "pay", value: pay, set: setPay, label: t("chats.plan.payToHint"), max: PLAN_PAY_CHARS }] : []),
        ]}
      />
      <MoneyPad digits={digits} onKey={press} tall={46} />
      <button type="button" disabled={!ready} onClick={go} data-expense-save className="metal mt-3 flex h-[52px] shrink-0 items-center justify-center rounded-full text-[16px] font-semibold transition-[opacity,scale] active:scale-[0.98] disabled:opacity-40">
        {edit || others.every((p) => p.outside) ? t("common.done") : t("thread.composer.send")}
      </button>
      <ActionMenu open={menu} onClose={() => setMenu(false)} layer="z-[70]" items={faces.map((p) => ({ key: p.id, label: p.id === me.id ? t("common.you") : p.name, checked: p.id === payer, onSelect: () => paidBy(p.id) }))} />
    </MoneySheet>
  );
}

// One of a few ways, the picked one under a key of metal that slides between them.
function Ways({ at, label, options, onPick }: { at: string; label: string; options: [string, string][]; onPick: (k: string) => void }) {
  const i = options.findIndex((o) => o[0] === at);
  return (
    <div role="radiogroup" aria-label={label} className="relative mx-auto mt-2 flex w-full shrink-0 rounded-full glass-tile p-[3px]" style={{ maxWidth: options.length * 124 }}>
      <span aria-hidden className="metal absolute inset-y-[3px] rounded-full transition-[inset-inline-start] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]" style={{ width: `calc((100% - 6px) / ${options.length})`, insetInlineStart: `calc(3px + (100% - 6px) * ${i} / ${options.length})` }} />
      {options.map(([k, words]) => (
        <button key={k} type="button" role="radio" aria-checked={k === at} onClick={() => (haptic("light"), onPick(k))} className={cn("relative h-8 min-w-0 flex-1 truncate rounded-full px-2 text-[13px] font-semibold transition-colors duration-200", k === at ? "text-(--metal-text,var(--background))" : "text-foreground/70")} data-bill-way={k}>
          {words}
        </button>
      ))}
    </div>
  );
}

// Money given back, all of it or a part: which way it went, how much, and a log entry saying so. Parley moves no money itself.
export function PaySheet({ open, person, cur, net, pay, onClose, onSend }: { open: boolean; person: Person | null; cur: string; net: number; pay?: string; onClose: () => void; onSend: (paid: Paid, body: string) => void }) {
  const { state, toast } = useApp();
  const { t, locale } = useI18n();
  const me = state.me;
  const [typed, setTyped] = useState("");
  const [custom, setCustom] = useState(false);
  const [theirs, setTheirs] = useState(true);
  const [held, setHeld] = useState({ person, cur, net });
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTyped("");
      setCustom(false);
      setTheirs(net >= 0);
      setHeld({ person, cur, net });
    }
  }
  const digits = minorDigits(held.cur);
  const owed = Math.abs(held.net);
  const cents = typed || custom ? centsOf(typed, digits) : owed;
  const who = held.person;
  if (!who) return <MoneySheet open={false} onClose={onClose} title="" onKey={() => {}} onEnter={() => {}}>{null}</MoneySheet>;
  const first = who.name.split(" ")[0];
  const from = theirs ? who : me;
  const to = theirs ? me : who;
  const amount = formatPrice(cents, held.cur, locale);
  const sideways = (held.net >= 0) === theirs;
  const left = sideways ? owed - cents : null;
  const words = (n: number) => (n % 10 ** digits ? (n / 10 ** digits).toFixed(digits) : String(n / 10 ** digits));
  const go = () => {
    if (cents <= 0) return;
    haptic("success");
    onSend({ from: from.id, to: to.id, cents, cur: held.cur, ...(who.outside ? { names: { [who.id]: who.name } } : {}) }, t("chats.money.sent", { from: from.name.split(" ")[0], to: to.name.split(" ")[0], amount }));
    onClose();
  };
  // The first key begins an amount of one's own.
  const press = (k: string) => {
    haptic("light");
    setTyped(typedMoney(custom ? typed : "", k, digits));
    setCustom(true);
  };
  const half = Math.round(owed / 2);
  const way = pay && !theirs ? payWay(pay, cents, held.cur, digits, who.name, "Parley") : null;
  const face = (p: { name: string; hue: number; photo?: string; outside?: boolean; id: Id }) => <PersonFace person={p} size={58} />;
  return (
    <MoneySheet open={open} onClose={onClose} title={t("chats.money.settle")} onKey={(k) => press(k)} onEnter={go}>
      {/* Who gave it to who: pressed, the other way round. */}
      <button type="button" onClick={() => (haptic("light"), setTheirs((v) => !v))} aria-label={theirs ? t("chats.money.theyPaid", { name: first, amount }) : t("chats.money.youPaid", { name: first, amount })} className="mx-auto mt-3 flex shrink-0 items-center gap-3 transition-transform active:scale-[0.97]" data-pay-way={theirs ? "in" : "out"}>
        {face(who)}
        <span aria-hidden className={cn("money-flow relative h-6 w-14 transition-[rotate] duration-500 ease-[cubic-bezier(0.34,1.3,0.5,1)]", !theirs && "rotate-180")}>
          <svg viewBox="0 0 56 24" className="size-full rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12h46" strokeDasharray="0.1 7.6" />
            <path d="M44 5.5 51 12l-7 6.5" />
          </svg>
        </span>
        {face(me)}
      </button>
      <div className="shrink-0 pt-4">
        <MoneyShown text={typed ? moneyWords(typed, held.cur, locale) : formatPrice(cents, held.cur, locale)} faint={custom && !typed} />
      </div>
      <p className="mt-2 h-[18px] text-center text-[13.5px] leading-[18px] font-medium text-foreground/65" aria-live="polite" data-pay-left>{left === null || !owed ? "" : left > 0 ? t("chats.money.left", { amount: formatPrice(left, held.cur, locale) }) : left === 0 ? t("thread.bill.settled") : ""}</p>
      {owed > 1 && (
        <Ways
          at={custom ? "custom" : cents === half ? "half" : "all"}
          label={t("chats.money.settle")}
          options={[["all", t("chats.money.all")], ["half", t("chats.money.half")], ["custom", t("channels.info.custom")]]}
          onPick={(k) => {
            setCustom(k === "custom");
            setTyped(k === "half" ? words(half) : "");
          }}
        />
      )}
      <MoneyPad digits={digits} onKey={(k) => press(k)} tall={50} />
      <div className="mt-3 flex shrink-0 gap-2.5">
        {way && (
          <button
            type="button"
            onClick={() => {
              if (way.kind === "link") {
                if (PAY_PAGES.test(new URL(way.url).hostname) || !openLink(way.url)) window.open(way.url, "_blank", "noopener,noreferrer");
              } else {
                void navigator.clipboard?.writeText(pay!).catch(() => {});
                toast(t("chats.plan.payCopied", { name: first, amount }));
              }
            }}
            className="flex h-[52px] min-w-0 items-center justify-center gap-1.5 rounded-full glass-tile px-5 text-[16px] font-semibold transition-transform active:scale-[0.97]"
            data-pay-go
          >
            {way.kind === "link" ? <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden /> : <Copy size={17} strokeWidth={2.1} aria-hidden />}
            <span className="truncate">{t("chats.money.pay")}</span>
          </button>
        )}
        <button type="button" disabled={cents <= 0} onClick={go} data-pay-save className="metal flex h-[52px] min-w-0 flex-1 items-center justify-center rounded-full px-4 text-[16px] font-semibold transition-[opacity,scale] active:scale-[0.98] disabled:opacity-40">
          <span className="truncate">{theirs ? t("chats.money.theyPaid", { name: first, amount }) : t("chats.money.youPaid", { name: first, amount })}</span>
        </button>
      </div>
    </MoneySheet>
  );
}
