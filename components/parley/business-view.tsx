"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronDown, ChevronLeft, ChevronRight, Clock, ExternalLink, Globe, Info, Mail, MapPin, MessageCircle, MoonStar, ShoppingBag, Store, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { answered } from "@/lib/i18n/errors";
import type { Translate } from "@/lib/i18n";
import { zonesDiffer, zoneCity, deviceZone } from "@/lib/events";
import {
  awayNow,
  formatPrice,
  nextOpening,
  openAt,
  productCardOf,
  zonedClock,
  type BusinessCard,
  type BusinessHours,
  type CatalogueItem,
  type DayHours,
  type ProductCard,
} from "@/lib/business";
import type { Chat, Id, User } from "@/lib/types";
import { businessCatalogue, myBusiness } from "@/app/business-actions";
import { openDirect } from "@/app/actions";
import { useAppRouter } from "./app-nav";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Group, IconButton, Row, Sheet, Spinner, Reveal, spring, useNow, useReduceMotion } from "./ui";

// What a customer sees of a business (lib/business.ts): its mark and category, its profile on the contact info screen with
// the catalogue, the greeting at the top of a new chat, the away note above the box, and the item cards in a chat. All of it
// is drawn from the public profile on the business's card (User.business) and from the catalogue, fetched on request. None of
// it is a message: a business's greeting or away note never enters the sealed chat.

export const categoryName = (t: Translate, category: BusinessCard["category"]) => t(`settings.business.category.${category}`);

// The Business mark: a small shop front beside a business's name.
export function BusinessMark({ size = 14, className }: { size?: number; className?: string }) {
  const { t } = useI18n();
  return <Store size={size} strokeWidth={1.9} role="img" aria-label={t("info.business.markLabel")} className={cn("shrink-0 text-muted-foreground", className)} />;
}

// The pill under a business's name on its info screen: the mark, "Business" and its category.
export function BusinessPill({ card }: { card: BusinessCard }) {
  const { t } = useI18n();
  return (
    <span data-business-pill className="glass mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium">
      <Store size={13} strokeWidth={2} aria-hidden className="shrink-0" />
      <span className="shrink-0">{t("info.business.mark")}</span>
      <span aria-hidden className="text-muted-foreground">·</span>
      <span className="truncate text-muted-foreground">{categoryName(t, card.category)}</span>
    </span>
  );
}

// ----- Hours, on the business's own clock -----

// A minute of the day written as a time, the reader's way ("9:00 am", "21:00"), whatever zone it is in.
function minuteText(locale: string, minutes: number): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2024, 0, 7, 0, minutes));
}

// A day of the week by its number (Sunday 0), the reader's way. 7 January 2024 was a Sunday.
export function weekdayName(locale: string, day: number, style: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(Date.UTC(2024, 0, 7 + day));
}

// The days in the order the reader's calendar starts its week: Monday first in most places, Sunday where that is the custom.
export function weekOrder(locale: string): number[] {
  let first = 1;
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    first = (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 1;
  } catch {
    first = 1;
  }
  const start = first % 7;
  return Array.from({ length: 7 }, (_, i) => (start + i) % 7);
}

export function dayHoursText(t: Translate, locale: string, h: DayHours | null): string {
  if (!h) return t("info.business.closedDay");
  if (h.open === 0 && h.close === 1440) return t("info.business.allDay");
  return t("info.business.dayHours", { open: minuteText(locale, h.open), close: minuteText(locale, h.close) });
}

// When a closed business opens next, in its own time: today, tomorrow, or on a day of the week.
function openingText(t: Translate, locale: string, hours: BusinessHours, now: number): string | null {
  const at = nextOpening(hours, now);
  if (at === null) return null;
  const today = zonedClock(hours.tz, now);
  const then = zonedClock(hours.tz, at);
  const time = minuteText(locale, then.minutes);
  const ahead = (then.day - today.day + 7) % 7;
  const soon = at - now < 6 * 86_400_000;
  if (ahead === 0 && soon) return t("info.business.opensToday", { time });
  if (ahead === 1) return t("info.business.opensTomorrow", { time });
  return t("info.business.opensOn", { day: weekdayName(locale, then.day), time });
}

// The minute today's span (or yesterday's, past midnight) closes, while the business is open.
function closingText(t: Translate, locale: string, hours: BusinessHours, now: number): string | null {
  const { day, minutes } = zonedClock(hours.tz, now);
  const today = hours.days[day];
  const before = hours.days[(day + 6) % 7];
  if (before && before.close <= before.open && !(before.open === 0 && before.close === 1440) && minutes < before.close) return t("info.business.closesAt", { time: minuteText(locale, before.close) });
  if (!today) return null;
  if (today.open === 0 && today.close === 1440) return t("info.business.allDay");
  return t("info.business.closesAt", { time: minuteText(locale, today.close % 1440) });
}

// Open or closed now, and when that changes: "Open now", "Closes at 6:00 pm"; "Closed now", "Opens tomorrow at 9:00 am".
export function hoursLine(card: Pick<BusinessCard, "hours" | "away" | "awayNow">, now: number, t: Translate, locale: string): { state: "open" | "closed" | "away"; title: string; sub: string | null } | null {
  if (!card.hours) return card.awayNow && card.away ? { state: "away", title: t("info.business.awayNow"), sub: null } : null;
  const open = openAt(card.hours, now);
  if (open && card.awayNow && card.away) return { state: "away", title: t("info.business.awayNow"), sub: closingText(t, locale, card.hours, now) };
  return open
    ? { state: "open", title: t("info.business.openNow"), sub: closingText(t, locale, card.hours, now) }
    : { state: "closed", title: t("info.business.closedNow"), sub: openingText(t, locale, card.hours, now) };
}

const STATE_INK = { open: "text-(--fresh-ink)", closed: "text-(--danger)", away: "text-(--danger)" } as const;

// ----- The catalogue -----

// Catalogues already fetched on this screen, so opening the same profile again paints at once (and is fetched again behind).
const catalogues = new Map<Id, CatalogueItem[]>();

export function useCatalogue(ownerId: Id | null, count: number): { items: CatalogueItem[] | null; failed: boolean; retry: () => void } {
  const [got, setGot] = useState<{ key: string; items: CatalogueItem[] | null; failed: boolean }>({ key: "", items: null, failed: false });
  const [tries, setTries] = useState(0);
  const key = `${ownerId}:${count}:${tries}`;
  useEffect(() => {
    if (!ownerId || count === 0) return;
    let live = true;
    void answered(() => businessCatalogue(ownerId)).then((res) => {
      if (!live) return;
      if (res.ok) catalogues.set(ownerId, res.items);
      setGot({ key, items: res.ok ? res.items : null, failed: !res.ok });
    });
    return () => {
      live = false;
    };
  }, [ownerId, count, key]);
  if (!ownerId || count === 0) return { items: [], failed: false, retry: () => {} };
  const items = got.key === key ? got.items : (catalogues.get(ownerId) ?? null);
  return { items, failed: got.key === key && got.failed, retry: () => setTries((n) => n + 1) };
}

// What an item sheet shows: a catalogue item, or the card a message carries.
export interface ShownItem {
  id: string;
  seller: Id;
  name: string;
  price: number | null;
  currency: string;
  description: string;
  photos: string[];
  link: string;
}

export const shownFromItem = (item: CatalogueItem, seller: Id): ShownItem => ({ ...item, seller });
export const shownFromCard = (card: ProductCard): ShownItem => ({
  id: card.id,
  seller: card.seller,
  name: card.name,
  price: card.price,
  currency: card.currency,
  description: card.description ?? "",
  photos: card.photo ? [card.photo] : [],
  link: card.link ?? "",
});

export function PriceText({ price, currency, className }: { price: number | null; currency: string; className?: string }) {
  const { t, locale } = useI18n();
  return <span className={className}>{price === null ? t("info.business.item.noPrice") : formatPrice(price, currency, locale)}</span>;
}

// A picture of an item, or a shopping bag on a soft tint when it has none (or its picture has gone).
export function ItemPicture({ src, className, iconSize = 26 }: { src?: string; className?: string; iconSize?: number }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!src || broken === src) {
    return (
      <span aria-hidden className={cn("grid place-items-center bg-foreground/[0.05] text-muted-foreground", className)}>
        <ShoppingBag size={iconSize} strokeWidth={1.6} />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setBroken(src)} className={cn("bg-foreground/[0.05] object-cover", className)} />;
}

// The catalogue as a grid of tiles: the picture, the name and the price. `limit` shows the first few, with the rest a tap away.
export function CatalogueGrid({ items, seller, limit, onOpen }: { items: CatalogueItem[]; seller: Id; limit?: number; onOpen: (item: ShownItem) => void }) {
  const { t } = useI18n();
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <ul role="list" className="grid grid-cols-3 gap-2.5 md:gap-3" data-catalogue-grid>
      {shown.map((item, i) => (
        <motion.li key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: Math.min(i, 8) * 0.03 }}>
          <button
            type="button"
            data-catalogue-item={item.name}
            aria-label={t("info.business.item.open", { name: item.name })}
            onClick={() => onOpen(shownFromItem(item, seller))}
            className="group flex w-full flex-col gap-1.5 text-start transition-transform duration-150 active:scale-[0.97]"
          >
            <ItemPicture src={item.photos[0]} className="aspect-square w-full rounded-[16px] shadow-[inset_0_0_0_1px_var(--glass-line)]" />
            <span className="px-0.5">
              <span dir="auto" className="block truncate text-[13px] leading-tight font-medium">{item.name}</span>
              <PriceText price={item.price} currency={item.currency} className="mt-0.5 block truncate text-[12px] text-muted-foreground tabular-nums" />
            </span>
          </button>
        </motion.li>
      ))}
    </ul>
  );
}

// One item, opened: its photos (swipe between them), name, price, description and link, and Ask about this for a customer.
export function ItemSheet({ item, onClose, onAsk, layer }: { item: ShownItem | null; onClose: () => void; onAsk?: (item: ShownItem) => void; layer?: string }) {
  return (
    <Sheet open={!!item} onClose={onClose} title={item?.name} layer={layer}>
      {item && <ItemBody item={item} onAsk={onAsk ? () => onAsk(item) : undefined} />}
    </Sheet>
  );
}

function ItemBody({ item, onAsk }: { item: ShownItem; onAsk?: () => void }) {
  const { t } = useI18n();
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const photos = item.photos;
  const go = (to: number) => {
    const el = strip.current;
    if (!el) return;
    const next = Math.max(0, Math.min(photos.length - 1, to));
    // The strip runs in reading order, so in Arabic its first photo is at the right.
    el.scrollTo({ left: (getComputedStyle(el).direction === "rtl" ? -1 : 1) * next * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-item-sheet>
      <div className="relative overflow-hidden rounded-[22px] shadow-[inset_0_0_0_1px_var(--glass-line)]">
        {photos.length === 0 ? (
          <ItemPicture className="aspect-[4/3] w-full" iconSize={40} />
        ) : (
          <div
            ref={strip}
            onScroll={(e) => setAt(Math.round(Math.abs(e.currentTarget.scrollLeft) / Math.max(1, e.currentTarget.clientWidth)))}
            className="no-scrollbar flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto"
          >
            {photos.map((src, i) => (
              <div key={src} role="group" className="h-full w-full shrink-0 snap-center" aria-label={photos.length > 1 ? t("info.business.item.photo", { n: i + 1, count: photos.length }) : undefined}>
                <ItemPicture src={src} className="size-full" iconSize={40} />
              </div>
            ))}
          </div>
        )}
        {photos.length > 1 && (
          <>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
              {photos.map((src, i) => (
                <span key={src} className={cn("size-1.5 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.2)] transition-opacity duration-200", i === at ? "opacity-100" : "opacity-50")} />
              ))}
            </div>
            <div className="absolute inset-y-0 start-2 hidden items-center md:flex">
              <IconButton label={t("common.back")} icon={ChevronLeft} mirror size="sm" disabled={at === 0} onClick={() => go(at - 1)} />
            </div>
            <div className="absolute inset-y-0 end-2 hidden items-center md:flex">
              <IconButton label={t("common.next")} icon={ChevronRight} mirror size="sm" disabled={at >= photos.length - 1} onClick={() => go(at + 1)} />
            </div>
          </>
        )}
      </div>
      <div className="px-1">
        <PriceText price={item.price} currency={item.currency} className="block text-[20px] leading-tight font-bold tracking-[-0.01em] tabular-nums" />
        {item.description && <p dir="auto" className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-foreground/90">{item.description}</p>}
      </div>
      {(item.link || onAsk) && (
        <div className={cn("grid gap-2.5", item.link && onAsk ? "grid-cols-2" : "grid-cols-1")}>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="glass hit-area relative inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[transform,background-color] duration-base hover:bg-foreground/[0.05] active:scale-[0.97]">
              <ExternalLink size={16} aria-hidden className="shrink-0" /> <span className="truncate">{t("info.business.item.openLink")}</span>
            </a>
          )}
          {onAsk && (
            <Button onClick={onAsk} data-ask-about>
              <MessageCircle size={16} aria-hidden /> {t("info.business.item.ask")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// ----- Asking about an item: the item waits above the box, as a reply's quote does, until the words go with it -----

const asks = new Map<Id, ProductCard>();
const askListeners = new Set<() => void>();
export function setAsk(chatId: Id, card: ProductCard | null) {
  if (card) asks.set(chatId, card);
  else asks.delete(chatId);
  askListeners.forEach((l) => l());
}
export function useAsk(chatId: Id): ProductCard | null {
  return useSyncExternalStore(
    (cb) => {
      askListeners.add(cb);
      return () => askListeners.delete(cb);
    },
    () => asks.get(chatId) ?? null,
    () => null,
  );
}

// Opens the chat with the item's seller with the item over the box: the chat there is, or a new one.
export function useAskAbout() {
  const { state, sync, toast } = useApp();
  const { errorText } = useI18n();
  const router = useAppRouter();
  return async (item: ShownItem) => {
    const card: ProductCard = productCardOf(item, item.seller);
    const existing = state.chats.find((c) => c.kind === "direct" && c.memberIds.length === 2 && c.memberIds.includes(item.seller) && c.memberIds.includes(state.me.id));
    let chatId = existing?.id;
    if (!chatId) {
      const res = await answered(() => openDirect(item.seller));
      if (!res.ok) return toast(errorText(res));
      await sync();
      chatId = res.chatId;
    }
    setAsk(chatId, card);
    router.push(`/chats/${chatId}`);
  };
}

// ----- The profile on the contact info screen -----

export function BusinessDetails({ user, preview = false }: { user: User; preview?: boolean }) {
  const card = user.business;
  const { t, locale } = useI18n();
  const now = useNow(30_000);
  const [week, setWeek] = useState(false);
  const [open, setOpen] = useState<ShownItem | null>(null);
  const [all, setAll] = useState(false);
  const { items, failed, retry } = useCatalogue(card ? user.id : null, card?.items ?? 0);
  const ask = useAskAbout();
  const order = useMemo(() => weekOrder(locale), [locale]);
  if (!card) return null;
  const line = now !== null ? hoursLine(card, now, t, locale) : null;
  const today = now !== null && card.hours ? zonedClock(card.hours.tz, now).day : -1;
  const elsewhere = !!card.hours && now !== null && zonesDiffer(card.hours.tz, deviceZone(), now);
  const host = card.website ? safeHost(card.website) : "";
  const mine = user.isMe;
  return (
    <>
      <Group className="mb-0">
        <div className="flex items-start gap-3.5 px-4 py-3.5" data-business-details>
          <span className="grid h-6 w-6 shrink-0 place-items-center pt-0.5 text-foreground"><Store size={20} strokeWidth={1.8} aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-medium text-muted-foreground">{categoryName(t, card.category)}</p>
            {card.description && <p dir="auto" className="mt-0.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words">{card.description}</p>}
          </div>
        </div>
        {card.hours && (
          <>
            <Row
              icon={Clock}
              title={<span suppressHydrationWarning className={line ? STATE_INK[line.state] : undefined}>{line?.title ?? t("info.business.hours")}</span>}
              subtitle={line?.sub ? <span suppressHydrationWarning>{line.sub}</span> : undefined}
              value={<ChevronDown size={18} aria-hidden className={cn("-me-1 block text-muted-foreground/70 transition-transform duration-200", week && "rotate-180")} />}
              chevron={false}
              onClick={() => setWeek((w) => !w)}
            />
            <AnimatePresence initial={false}>
              {week && (
                <Reveal key="week">
                  <dl className="flex flex-col gap-1.5 px-4 pt-0.5 pb-3.5 ps-[3.375rem]" aria-label={t("info.business.hours")}>
                    {order.map((d) => (
                      <div key={d} className={cn("flex items-baseline justify-between gap-3 text-[14px]", d === today ? "font-semibold" : "text-foreground/85")}>
                        <dt>{weekdayName(locale, d)}</dt>
                        <dd className="text-end tabular-nums">{dayHoursText(t, locale, card.hours!.days[d])}</dd>
                      </div>
                    ))}
                    {elsewhere && <p className="pt-1 text-[12.5px] text-muted-foreground">{t("info.business.theirTime", { city: zoneCity(card.hours!.tz) })}</p>}
                  </dl>
                </Reveal>
              )}
            </AnimatePresence>
          </>
        )}
        {card.address && (
          <Row
            icon={MapPin}
            title={<span dir="auto" className="whitespace-pre-line">{card.address}</span>}
            subtitle={t("info.business.address")}
            chevron={false}
            onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(card.address)}`, "_blank", "noopener,noreferrer")}
          />
        )}
        {card.website && (
          <Row icon={Globe} title={<bdi dir="ltr">{host}</bdi>} subtitle={t("info.business.website")} chevron={false} onClick={() => window.open(card.website, "_blank", "noopener,noreferrer")} />
        )}
        {card.email && <Row icon={Mail} title={<bdi dir="ltr">{card.email}</bdi>} subtitle={t("info.business.email")} chevron={false} onClick={() => window.open(`mailto:${card.email}`, "_self")} />}
      </Group>

      {card.items > 0 && (
        <section className="flex flex-col" data-business-catalogue>
          <div className="flex items-center justify-between px-4 pb-2">
            <h3 className="text-[12.5px] font-semibold text-muted-foreground">{t("info.business.catalogue")}</h3>
            {items && items.length > 6 && (
              <button type="button" onClick={() => setAll(true)} className="hit-area relative text-[12.5px] font-semibold text-foreground underline-offset-4 hover:underline">
                {t("info.business.catalogueCount", { count: items.length })}
              </button>
            )}
          </div>
          <div className="glass scroll-rise rounded-[22px] p-3 md:p-3.5">
            {items === null ? (
              failed ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                  <p className="text-[14px] text-muted-foreground">{t("info.business.catalogueFailed")}</p>
                  <Button variant="glass" size="sm" onClick={retry}>{t("common.tryAgain")}</Button>
                </div>
              ) : (
                <div className="flex justify-center py-8"><Spinner /></div>
              )
            ) : items.length === 0 ? (
              <p className="py-6 text-center text-[14px] text-muted-foreground">{t("info.business.catalogueEmpty")}</p>
            ) : (
              <CatalogueGrid items={items} seller={user.id} limit={6} onOpen={setOpen} />
            )}
          </div>
        </section>
      )}
      {!preview && <p className="-mt-2 flex items-start gap-2 px-4 text-[12.5px] leading-relaxed text-muted-foreground"><Info size={13} aria-hidden className="mt-[3px] shrink-0" />{t("info.business.publicNote")}</p>}

      <Sheet open={all} onClose={() => setAll(false)} title={t("info.business.catalogue")}>
        {all && items && (
          <div className="px-5 pt-1 pb-6">
            <CatalogueGrid items={items} seller={user.id} onOpen={setOpen} />
          </div>
        )}
      </Sheet>
      <ItemSheet
        item={open}
        onClose={() => setOpen(null)}
        layer="z-[60]"
        onAsk={
          mine || preview
            ? undefined
            : (item) => {
                setOpen(null);
                setAll(false);
                void ask(item);
              }
        }
      />
    </>
  );
}

function safeHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// ----- In a chat with a business -----

// The other person in a one-to-one chat, when they have a business profile and this person isn't the business.
export function businessPartner(chat: Chat, state: { me: User; users: Record<Id, User> }): User | null {
  if (chat.kind !== "direct") return null;
  const id = chat.memberIds.find((m) => m !== state.me.id);
  const u = id ? state.users[id] : undefined;
  return u?.business ? u : null;
}

// The greeting, as a card at the top of a new chat with a business (until the business has written in it): the business's
// picture and name, its words, and a line saying where they come from. Made here from the public profile; nothing is sent.
export function GreetingCard({ user }: { user: User }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const greeting = user.business?.greeting;
  if (!greeting) return null;
  return (
    <motion.div
      data-business-greeting
      initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      className="mx-auto mb-3 w-full max-w-[360px] rounded-[22px] bg-surface p-4 shadow-[0_10px_28px_-18px_rgb(0_0_0/0.45)]"
    >
      <div className="flex items-center gap-2.5">
        <Avatar name={user.name} hue={user.hue} photo={user.photo} size={34} />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[14.5px] leading-tight font-semibold">{user.name}</span>
            <BusinessMark size={13} />
          </span>
          <span className="block truncate text-[12px] text-muted-foreground">{categoryName(t, user.business!.category)}</span>
        </span>
      </div>
      <p dir="auto" className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words">{greeting}</p>
      <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-snug text-muted-foreground">
        <Info size={12} aria-hidden className="mt-px shrink-0" />
        {t("thread.business.greetingNote", { name: user.name.split(" ")[0] })}
      </p>
    </motion.div>
  );
}

// Away notes hidden in this visit, by chat: Hide puts one away until the app is opened again or the business's state changes.
const hiddenAway = new Map<Id, string>();

// The away note above the box, while the business is closed by its hours or has turned on Away now. Folds open and away.
export function AwayBar({ chat }: { chat: Chat }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const now = useNow(30_000);
  const [, setHidden] = useState(0);
  const partner = businessPartner(chat, state);
  const card = partner?.business;
  const showing = !!card && now !== null && awayNow(card, now);
  // What the bar says; hiding it lasts while this stays the same.
  const sign = card ? `${card.away}|${card.awayNow}|${showing}` : "";
  const hidden = hiddenAway.get(chat.id) === sign;
  const line = card && now !== null ? hoursLine(card, now, t, locale) : null;
  return (
    <AnimatePresence initial={false}>
      {showing && !hidden && partner && card && (
        <motion.div
          key="away"
          initial={{ opacity: 0, y: 10, height: 0, overflow: "hidden" }}
          animate={{ opacity: 1, y: 0, height: "auto", transitionEnd: { overflow: "visible" } }}
          exit={{ opacity: 0, y: 6, height: 0, overflow: "hidden" }}
          transition={spring}
        >
          <div data-business-away role="status" className="glass-strong mb-2 flex items-start gap-3 rounded-2xl py-2.5 ps-3 pe-2">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.07] text-foreground">
              <MoonStar size={16} strokeWidth={1.9} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 py-0.5">
              <p className="truncate text-[13px] font-semibold">{t("thread.business.awayTitle", { name: partner.name.split(" ")[0] })}</p>
              <p dir="auto" className="mt-0.5 line-clamp-3 text-[13.5px] leading-snug text-foreground/85">{card.away}</p>
              {line?.state === "closed" && line.sub && <p suppressHydrationWarning className="mt-1 text-[12px] text-muted-foreground">{line.sub}</p>}
            </div>
            <button
              type="button"
              aria-label={t("thread.business.awayHide")}
              onClick={() => {
                hiddenAway.set(chat.id, sign);
                setHidden((n) => n + 1);
              }}
              className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground active:scale-90"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ----- Sending an item: the business's own catalogue, from the + menu -----

export function SendItemSheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (card: ProductCard) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.business.sendTitle")}>
      {open && <SendItemBody onClose={onClose} onSend={onSend} />}
    </Sheet>
  );
}

function SendItemBody({ onClose, onSend }: { onClose: () => void; onSend: (card: ProductCard) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const router = useAppRouter();
  const [items, setItems] = useState<CatalogueItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    void answered(() => myBusiness()).then((res) => {
      if (!live) return;
      if (res.ok) setItems(res.items);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);
  let body: ReactNode;
  if (failed) body = <p className="py-8 text-center text-[14px] text-muted-foreground">{t("thread.business.sendFailed")}</p>;
  else if (!items) body = <div className="flex justify-center py-10"><Spinner /></div>;
  else if (items.length === 0)
    body = (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <p className="max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">{t("thread.business.sendEmpty")}</p>
        <Button variant="glass" size="sm" onClick={() => { onClose(); router.push("/settings/business"); }}>{t("thread.business.sendOpen")}</Button>
      </div>
    );
  else
    body = (
      <CatalogueGrid
        items={items}
        seller={state.me.id}
        onOpen={(item) => {
          onSend(productCardOf(item, state.me.id));
          onClose();
        }}
      />
    );
  return <div className="px-5 pt-1 pb-6">{body}</div>;
}
