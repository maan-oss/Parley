"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ArrowUpRight, CalendarDays, Images, Link2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_LINK_RE } from "@/lib/plan-rules";
import type { Chat, Message } from "@/lib/types";
import { useApp } from "./provider";
import { partnerOf } from "./requests";
import { useI18n } from "./i18n";
import { mediaItems } from "./messages";
import { PhotoViewer, type ViewerItem } from "./viewer";
import { PlanCard } from "./plan-card";
import { GrowOverlay } from "./grow-overlay";
import { BoardPage } from "./board-view";
import { BOARD_COVERS } from "@/lib/board-rules";

// A chat's front page: what the people in it have shared, gathered where it doesn't scroll away. The plans made in it (newest
// first, as their own cards), its latest photos, and the links sent in it. A group's board shows these above its own notes and
// lists (board-view.tsx); a one-to-one chat has the page on its own (DirectFront). Everything here comes from the messages
// already on this device: nothing is asked of the server, and nothing leaves it.

const LINK = /\bhttps?:\/\/[^\s<>"'”’)]+[^\s<>"'”’).,;:!?]/gi;
const PHOTOS_SHOWN = 9;
const LINKS_SHOWN = 5;
const PLANS_SHOWN = 8;

type Found = { plans: { id: string; key: string; mine: boolean; at: number }[]; links: { url: string; host: string; at: number }[] };

function found(messages: Message[], me: string): Found {
  const plans = new Map<string, Found["plans"][number]>();
  const links: Found["links"] = [];
  const seen = new Set<string>();
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.deleted || m.kind === "system") continue;
    const text = m.kind === "text" ? m.body : (m.meta.caption ?? "");
    if (!text) continue;
    const plan = text.includes("/plan/") ? PLAN_LINK_RE.exec(text) : null;
    if (plan) {
      if (!plans.has(plan[2]) && plans.size < PLANS_SHOWN) plans.set(plan[2], { id: plan[2], key: plan[3], mine: m.senderId === me, at: m.createdAt });
      continue;
    }
    if (links.length >= LINKS_SHOWN) continue;
    for (const match of text.matchAll(LINK)) {
      if (seen.has(match[0])) continue;
      seen.add(match[0]);
      let host = match[0];
      try {
        host = new URL(match[0]).host.replace(/^www\./, "");
      } catch {
        // Shown as written.
      }
      links.push({ url: match[0], host, at: m.createdAt });
      if (links.length >= LINKS_SHOWN) break;
    }
  }
  return { plans: [...plans.values()], links };
}

// A shelf's heading: its mark in a small round and its name at the start, and a count or a way to more at the end.
function ShelfHead({ icon: Icon, title, end }: { icon: LucideIcon; title: string; end?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 px-1 pb-2.5">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground/[0.07]">
        <Icon size={15} strokeWidth={2.1} />
      </span>
      <h2 className="min-w-0 flex-1 truncate text-[17px] leading-[22px] font-semibold tracking-[-0.01em]">{title}</h2>
      {end}
    </div>
  );
}

// What a chat's shelves hold, worked out from its messages on this device.
function useShelves(chat: Chat) {
  const { state } = useApp();
  const { lang } = useI18n();
  const messages = state.messages[chat.id];
  const me = state.me.id;
  const { plans, links } = useMemo(() => found(messages ?? [], me), [messages, me]);
  const photos = useMemo(() => {
    const out: ViewerItem[] = [];
    const list = messages ?? [];
    for (let i = list.length - 1; i >= 0 && out.length < 60; i--) {
      const m = list[i];
      if ((m.kind === "image" || m.kind === "album") && !m.deleted) out.push(...mediaItems(m, state.users[m.senderId]?.name ?? "", lang));
    }
    return out;
  }, [messages, state.users, lang]);
  return { plans, links, photos, any: plans.length + links.length + photos.length > 0 };
}

export function ChatShelves({ chat, className }: { chat: Chat; className?: string }) {
  const { t } = useI18n();
  const { plans, links, photos, any } = useShelves(chat);
  const [viewer, setViewer] = useState<number | null>(null);
  if (!any) return null;
  return (
    <div className={cn("mx-auto flex w-full max-w-[640px] flex-col gap-6 px-4 pt-5", className)} data-chat-shelves>
      {/* Plans made here, each its own card, side by side: swiped along with the thumb. */}
      {plans.length > 0 && (
        <section aria-label={t("chats.front.comingUp")} data-shelf="plans">
          <ShelfHead icon={CalendarDays} title={t("chats.front.comingUp")} />
          <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none]">
            {plans.map((p) => (
              <div key={p.id} className="w-[78%] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-[20px] bg-foreground/[0.04]">
                <PlanCard id={p.id} planKey={p.key} mine={p.mine} className="rounded-[20px]" />
              </div>
            ))}
          </div>
        </section>
      )}
      {photos.length > 0 && (
        <section aria-label={t("chats.front.photos")} data-shelf="photos">
          <ShelfHead icon={Images} title={t("chats.front.photos")} end={<span className="text-[13px] font-medium text-muted-foreground tabular-nums">{photos.length >= 60 ? "60+" : photos.length}</span>} />
          <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-[18px]">
            {photos.slice(0, PHOTOS_SHOWN).map((p, i) => (
              <button key={p.key} type="button" onClick={() => setViewer(i)} aria-label={t("chats.front.photos")} className="relative aspect-square overflow-hidden bg-foreground/[0.06] transition-[filter] active:brightness-90">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}
      {links.length > 0 && (
        <section aria-label={t("chats.front.links")} data-shelf="links">
          <ShelfHead icon={Link2} title={t("chats.front.links")} />
          <ul className="glass flex flex-col overflow-hidden rounded-[20px] [&>li+li]:border-t [&>li+li]:border-foreground/[0.07]">
            {links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="flex min-h-[58px] items-center gap-3 px-4 py-2.5 transition-[background-color] active:bg-foreground/[0.05]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-foreground/[0.07]">
                    <Link2 size={17} strokeWidth={2} aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-medium">{l.host}</span>
                    <span dir="ltr" className="truncate text-[12.5px] text-muted-foreground">{l.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </span>
                  <ArrowUpRight size={17} strokeWidth={2} aria-hidden className="shrink-0 opacity-60 rtl:-scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <AnimatePresence>
        {viewer !== null && photos[viewer] && <PhotoViewer key={photos[viewer].key} items={photos} start={viewer} onClose={() => setViewer(null)} canSave={!chat.advancedPrivacy} />}
      </AnimatePresence>
    </div>
  );
}

// A one-to-one chat's front page: the person's colour across the top, and what the two of you have shared. Comes in from the
// side, as a group's board does.
export function DirectFront({ chat, onClose }: { chat: Chat; onClose: () => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const other = partnerOf(chat, state.me.id);
  const partner = other ? state.users[other] : undefined;
  const { any } = useShelves(chat);
  const name = partner?.name ?? chat.name;
  let h = 0;
  for (const ch of chat.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (
    <GrowOverlay onClose={onClose} side>
      <BoardPage
        face={{ name, about: t("chats.front.sharedWith"), photo: partner?.photo, hue: partner?.hue ?? chat.hue, cover: 8 + (h % BOARD_COVERS), members: 2 }}
        entries={[]}
        card={() => null}
        under={<ChatShelves chat={chat} />}
        empty={
          any ? null : (
            <p className="mx-auto max-w-[300px] py-10 text-center text-[15px] leading-snug text-muted-foreground" data-front-empty>
              {t("chats.front.empty")}
            </p>
          )
        }
        onBack={onClose}
        hideMembers
      />
    </GrowOverlay>
  );
}
