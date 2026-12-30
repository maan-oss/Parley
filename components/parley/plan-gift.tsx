"use client";

// Shagun on an invite (lib/plan-gifts.ts): for a guest, the way to give and what became of what they gave; for its maker, the envelopes
// waiting to be opened and the book of who gave what. The screens it opens are loaded when they are first needed (gift-stage.tsx,
// gift-book.tsx).
import "./gift.css";
import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { BookOpenText, Check, Gift as GiftIcon, HandHeart, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import type { Gift, GiftKept, GiftReply, PlanGifts } from "@/lib/plan-gifts";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import { Coin, Envelope } from "./gift-envelope";
import { TileHead } from "./plan-parts";
import { giveGift, removeGift, replyGift } from "./plan-api";
import { keepKey } from "./plan-news";

const GiveStage = lazyPart(() => import("./gift-stage").then((m) => m.GiveStage));
const OpenStage = lazyPart(() => import("./gift-stage").then((m) => m.OpenStage));
const GiftBook = lazyPart(() => import("./gift-book").then((m) => m.GiftBook));

export const giftTitle = (gifts: PlanGifts | undefined): "chats.plan.giftTitle" | "chats.plan.giftEnvelope" => (gifts && !gifts.upi ? "chats.plan.giftEnvelope" : "chats.plan.giftTitle");

export function PlanGift({ id, planKey, gifts, list, me, isMaker, host, planTitle, name, signedIn, off, onChanged }: { id: string; planKey: string; gifts?: PlanGifts; list: GiftKept[]; me: string; isMaker: boolean; host: string; planTitle: string; name: string; signedIn: boolean; off: boolean; onChanged: () => void }) {
  const { t, locale, format } = useI18n();
  const [giving, setGiving] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [book, setBook] = useState(false);
  // An alert for a new envelope is sealed with the plan's key: its maker's browser keeps it, for the service worker to open it with.
  const takes = isMaker && !!gifts;
  useEffect(() => { if (takes) void keepKey(id, planKey); }, [takes, id, planKey]);
  // What its maker just did shows at once; the server's word follows.
  const [ahead, setAhead] = useState<Record<string, GiftReply>>({});
  const shown = list.map((g) => (ahead[g.id] ? { ...g, reply: { ...g.reply, ...ahead[g.id] } } : g));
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
  const title = t(giftTitle(gifts));
  const tile = "plan-glass relative flex flex-col overflow-hidden rounded-[28px]";

  if (isMaker) {
    if (!gifts && !list.length) return null;
    const fresh = shown.filter((g) => !g.cash && !g.reply.opened);
    const top = fresh.slice(0, 3);
    return (
      <>
        <section className={cn(tile, "gap-4 px-5 pt-[18px] pb-4")} aria-labelledby="plan-gift" data-plan-gift="maker">
          <TileHead id="plan-gift" icon={GiftIcon}>{title}</TileHead>
          {top.length > 0 ? (
            <button type="button" onClick={() => setOpening(top[0].id)} className="group flex flex-col items-center gap-4 pt-3 transition-transform active:scale-[0.98]" data-gift-fresh={fresh.length}>
              <span className="relative grid place-items-center" style={{ height: 150 }}>
                {[...top].reverse().map((g, i, all) => {
                  const back = all.length - 1 - i;
                  return (
                    <span key={g.id} className="transition-transform duration-300 [grid-area:1/1]" style={{ transform: `translateY(${-back * 11}px) rotate(${back === 0 ? -2.5 : back === 1 ? 5 : -8}deg) scale(${1 - back * 0.05})` }}>
                      <Envelope env={g.env} w={204} shine={back === 0} front={<span className="line-clamp-2 max-w-[60%] text-center text-[14px] leading-[1.15] font-semibold [overflow-wrap:anywhere]" dir="auto">{g.name}</span>} />
                    </span>
                  );
                })}
              </span>
              <span className="text-[17px] font-semibold">{t("chats.plan.giftToOpen", { count: fresh.length })}</span>
            </button>
          ) : list.length === 0 ? (
            <p className="text-center text-[15px] leading-snug text-muted-foreground">{t("chats.plan.giftNone")}</p>
          ) : null}
          <button type="button" onClick={() => setBook(true)} className="flex h-11 w-full items-center justify-center gap-2 rounded-full glass-tile text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.98]" data-gift-book>
            <BookOpenText size={17} strokeWidth={2} aria-hidden />
            {t("chats.plan.giftBook")}
            {list.length > 0 && <span className="tabular-nums opacity-60">{format.number(list.length)}</span>}
          </button>
        </section>
        {book && <GiftBook open gifts={gifts} list={shown} title={planTitle} onClose={() => setBook(false)} onOpen={setOpening} onAdd={give} onRemove={drop} />}
        <AnimatePresence>
          {opening && <OpenStage key="open" list={shown} start={opening} title={title} onReply={reply} onClose={() => setOpening(null)} />}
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
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-2 self-start">
              <TileHead id="plan-gift" icon={GiftIcon}>{title}</TileHead>
              <p className="text-[15px] leading-snug text-balance">{t("chats.plan.giftAsk", { name: host })}</p>
            </div>
            <span aria-hidden className="relative -me-9 grid h-[92px] w-[148px] shrink-0 place-items-center rtl:-scale-x-100">
              <span className="absolute translate-x-3 -translate-y-2 rotate-[14deg]"><Envelope env={3} w={132} /></span>
              <span className="absolute rotate-[5deg]"><Envelope env={0} w={138} shine front={<Coin gift={{ cents: 50100, cur: "INR" }} size={0} locale={locale} />} /></span>
            </span>
          </div>
        ) : (
          <>
            <TileHead id="plan-gift" icon={GiftIcon}>{title}</TileHead>
            {mine.map((g) => (
              <div key={g.id} className="flex flex-col gap-3" data-gift-mine={g.reply.got ? "got" : g.reply.opened ? "opened" : "sent"}>
                <div className={cn("flex items-center gap-4", g.reply.opened && "pt-9")}>
                  <Envelope env={g.env} w={96} pose={{ side: "back", ...(g.reply.opened ? { flap: "open", seal: "off", card: "in" } : {}) }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[21px] leading-[26px] font-bold tracking-[-0.02em]">{formatPrice(g.cents, g.cur, locale)}</p>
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
                    <HandHeart size={19} strokeWidth={1.9} aria-hidden className="mt-px shrink-0 text-[#ffd98a]" />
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
        {giving && gifts && <GiveStage key="give" gifts={gifts} title={title} host={host} name={name} onGive={give} onClose={() => setGiving(false)} />}
      </AnimatePresence>
    </>
  );
}
