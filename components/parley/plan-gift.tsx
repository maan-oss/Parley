"use client";

// Cards and gifts on an invite (lib/plan-gifts.ts): for a guest, the way to send one and what became of theirs; for its maker, the post
// waiting to be opened and the book of who sent what. The screens it opens are loaded when they are first needed (gift-stage.tsx,
// gift-book.tsx).
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import { BookHeart, Check, HandHeart, Mail, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { amountFit, formatPrice } from "@/lib/money";
import type { Gift, GiftKept, GiftReply, PlanGifts } from "@/lib/plan-gifts";
import { LETTER_SETS } from "@/lib/letter-art";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import { Letter } from "./letter";
import { TileHead } from "./plan-parts";
import { giveGift, removeGift, replyGift } from "./plan-api";
import { keepKey } from "./plan-news";

const GiveStage = lazyPart(() => import("./gift-stage").then((m) => m.GiveStage));
const OpenStage = lazyPart(() => import("./gift-stage").then((m) => m.OpenStage));
const GiftBook = lazyPart(() => import("./gift-book").then((m) => m.GiftBook));

const SHUT = { turn: 1 };
const OPEN = { turn: 1, flap: 1, crack: 1 };
// How each of a few lies in the pile.
const LIE = [[0, 0, -3], [-34, -14, 8], [38, -10, -11], [-14, -30, -6], [22, -34, 13]] as const;

export function PlanGift({ id, planKey, gifts, list, me, isMaker, host, planTitle, at, link, name, signedIn, off, onChanged }: { id: string; planKey: string; gifts?: PlanGifts; list: GiftKept[]; me: string; isMaker: boolean; host: string; planTitle: string; at: number; link: string; name: string; signedIn: boolean; off: boolean; onChanged: () => void }) {
  const { t, locale, format } = useI18n();
  const [giving, setGiving] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [book, setBook] = useState(false);
  // An alert for a new one is sealed with the plan's key: its maker's browser keeps it, for the service worker to open it with.
  const takes = isMaker && !!gifts;
  useEffect(() => { if (takes) void keepKey(id, planKey); }, [takes, id, planKey]);
  // What its maker just did shows at once; the server's word follows.
  const [ahead, setAhead] = useState<Record<string, GiftReply>>({});
  const shown = list.map((g) => (ahead[g.id] ? { ...g, reply: { ...g.reply, ...ahead[g.id] } } : g));
  // The postmark: the day it is for.
  const mark = useMemo(() => ({ words: planTitle, day: new Intl.DateTimeFormat(locale, { day: "numeric" }).format(at).replace(/[^\p{Nd}]/gu, ""), month: new Intl.DateTimeFormat(locale, { month: "short" }).format(at).toLocaleUpperCase(locale).replace(/\.$/, "") }), [planTitle, at, locale]);
  const give = async (g: Gift) => {
    const out = await giveGift(id, planKey, g, signedIn, isMaker ? undefined : { title: planTitle, body: t("chats.plan.giftFromName", { name: g.name }) });
    if (out.ok) onChanged();
    return out.ok;
  };
  const reply = async (g: GiftKept, r: GiftReply) => {
    setAhead((a) => ({ ...a, [g.id]: r }));
    const out = await replyGift(id, planKey, g.id, r);
    if (!out.ok) setAhead((a) => { const n = { ...a }; delete n[g.id]; return n; });
    onChanged();
    return out.ok;
  };
  const drop = async (g: GiftKept) => {
    await removeGift(id, g.id, signedIn);
    onChanged();
  };
  const title = t("chats.plan.giftTitle");
  const tile = "plan-glass relative flex flex-col overflow-hidden rounded-[28px]";

  if (isMaker) {
    if (!gifts && !list.length) return null;
    const fresh = shown.filter((g) => !g.cash && !g.reply.opened);
    const top = fresh.slice(0, 5);
    return (
      <>
        <section className={cn(tile, "gap-4 px-5 pt-[18px] pb-4")} aria-labelledby="plan-gift" data-plan-gift="maker">
          <TileHead id="plan-gift" icon={Mail}>{title}</TileHead>
          {top.length > 0 ? (
            <button type="button" onClick={() => setOpening(top[0].id)} className="flex flex-col items-center gap-3 pt-2 transition-transform active:scale-[0.98]" data-gift-fresh={fresh.length}>
              <span className="relative grid h-[196px] w-full place-items-center">
                {[...top].reverse().map((g, i, all) => {
                  const [x, y, r] = LIE[all.length - 1 - i];
                  return <span key={g.id} className="[grid-area:1/1]" style={{ transform: `translate(${x}px, ${y + 16}px) rotate(${r}deg)` }}><Letter look={g.look} w={218} to={host} from={g.name} mark={mark} pose={{ mark: 1 }} /></span>;
                })}
              </span>
              <span className="text-[17px] font-semibold">{t("chats.plan.giftToOpen", { count: fresh.length })}</span>
            </button>
          ) : list.length === 0 ? (
            <p className="text-center text-[15px] leading-snug text-muted-foreground">{t("chats.plan.giftNone")}</p>
          ) : null}
          <button type="button" onClick={() => setBook(true)} className="flex h-11 w-full items-center justify-center gap-2 rounded-full glass-tile text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.98]" data-gift-book>
            <BookHeart size={17} strokeWidth={2} aria-hidden />
            {t("chats.plan.giftBook")}
            {list.length > 0 && <span className="tabular-nums opacity-60">{format.number(list.length)}</span>}
          </button>
        </section>
        {book && <GiftBook open gifts={gifts} list={shown} title={planTitle} link={link} onClose={() => setBook(false)} onOpen={setOpening} onAdd={give} onRemove={drop} />}
        <AnimatePresence>
          {opening && <OpenStage key="open" list={shown} start={opening} title={title} host={host} mark={mark} onReply={reply} onClose={() => setOpening(null)} />}
        </AnimatePresence>
      </>
    );
  }

  const mine = shown.filter((g) => g.who === me);
  if (!mine.length && (!gifts || off)) return null;
  return (
    <>
      <section className={cn(tile, "gap-4 px-5 pt-[18px] pb-4")} aria-labelledby="plan-gift" data-plan-gift="guest">
        {mine.length === 0 ? (
          <>
            <TileHead id="plan-gift" icon={Mail}>{title}</TileHead>
            <button type="button" onClick={() => setGiving(true)} tabIndex={-1} aria-hidden className="relative -mx-5 grid h-[150px] place-items-center overflow-hidden">
              <span className="absolute -translate-x-[104px] translate-y-3 -rotate-[13deg]"><Letter look={LETTER_SETS[1]} w={150} to={host} /></span>
              <span className="absolute translate-x-[106px] translate-y-1 rotate-[12deg]"><Letter look={LETTER_SETS[2]} w={150} to={host} /></span>
              <span className="absolute translate-y-1 rotate-[-2.5deg]"><Letter look={LETTER_SETS[0]} w={184} to={host} /></span>
            </button>
            <p className="px-2 text-center text-[15px] leading-snug text-balance">{t(gifts?.ways?.length ? "chats.plan.giftAsk" : "chats.plan.giftAskNote", { name: host })}</p>
          </>
        ) : (
          <>
            <TileHead id="plan-gift" icon={Mail}>{title}</TileHead>
            {mine.map((g) => (
              <div key={g.id} className="flex flex-col gap-3" data-gift-mine={g.reply.got ? "got" : g.reply.opened ? "opened" : "sent"}>
                <div className={cn("flex items-center gap-4", g.reply.opened && "pt-14")}>
                  <Letter look={g.look} w={104} pose={g.reply.opened ? OPEN : SHUT} card={g.reply.opened ? <span className="absolute inset-0 bg-[#fdf8ee]" /> : undefined} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate font-bold tracking-[-0.02em]", g.cents ? "text-[21px] leading-[26px]" : "text-[16px] leading-[22px]")} style={g.cents ? { fontSize: `${21 * amountFit(formatPrice(g.cents, g.cur, locale), 12)}px` } : undefined} dir="auto">{g.cents ? formatPrice(g.cents, g.cur, locale) : (g.words ?? t("chats.plan.giftJustNote"))}</p>
                    <p className={cn("flex items-center gap-1.5 text-[14px] leading-snug", g.reply.got ? "text-[#7ee2a0]" : "text-muted-foreground")}>
                      {g.reply.got && <Check size={15} strokeWidth={2.6} aria-hidden className="shrink-0" />}
                      {g.reply.got ? t("chats.plan.giftGotBy", { name: host }) : g.reply.opened ? t("chats.plan.giftOpenedBy", { name: host }) : t("chats.plan.giftYours", { name: host })}
                    </p>
                  </div>
                  {/* Sent by mistake: taken back while nobody has opened it. */}
                  {!g.reply.opened && !g.reply.got && (
                    <button type="button" onClick={() => void drop(g)} aria-label={t("common.delete")} className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-transform active:scale-90" data-gift-undo>
                      <X size={17} strokeWidth={2.1} aria-hidden />
                    </button>
                  )}
                </div>
                {g.reply.thanks && (
                  <p className="flex items-start gap-2.5 rounded-[20px] glass-tile px-4 py-3 text-[15px] leading-snug" data-gift-thanks>
                    <HandHeart size={19} strokeWidth={1.9} aria-hidden className="mt-px shrink-0 text-(--plan-accent)" />
                    <span className="min-w-0 [overflow-wrap:anywhere]" dir="auto">{g.reply.thanks}</span>
                  </p>
                )}
              </div>
            ))}
          </>
        )}
        {gifts && !off && (
          <button type="button" onClick={() => setGiving(true)} className={cn("flex h-12 w-full items-center justify-center gap-2 rounded-full text-[16px] font-semibold transition-[background-color,scale] active:scale-[0.98]", mine.length ? "glass-tile" : "metal")} data-gift-give>
            {t("chats.plan.giftSend")}
          </button>
        )}
      </section>
      <AnimatePresence>
        {giving && gifts && <GiveStage key="give" gifts={gifts} title={t("chats.plan.giftSend")} host={host} name={mine[mine.length - 1]?.name ?? name} mark={mark} onGive={give} onClose={() => setGiving(false)} />}
      </AnimatePresence>
    </>
  );
}
