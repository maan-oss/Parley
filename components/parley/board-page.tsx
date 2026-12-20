"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-m";
import { ArrowRight, CalendarDays, Check, Download, Share2, StickyNote } from "lucide-react";
import { googleCalendarUrl } from "@/lib/events";
import { boardKeyFromHash, defaultCover } from "@/lib/boards";
import { useI18n } from "./i18n";
import { Logo } from "./logo";
import { ActionMenu, Empty, useReduceMotion } from "./ui";
import { copyText } from "./call-link-store";
import { BoardCard, BoardPage, calendarOf, saveIcs } from "./board-view";
import type { BoardEntry } from "./board-live";
import { useOpenBoard } from "./board-live";

// A group's board at its own address (app/board/[id]), as anyone with the link opens it, in any browser: what the group keeps
// at its top, read only, with the way in. The key is read from the part of the address after "#", which the browser keeps to
// itself. Under the cover, the invitation (Join group when the group's admins let people join from here, else Get Parley);
// at the foot, a line about Parley for whoever doesn't have it.
export function OpenBoardPage({ id, signedIn }: { id: string; signedIn: boolean }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [now] = useState(() => Date.now());
  const [menu, setMenu] = useState<null | { entry: BoardEntry; x: number; y: number }>(null);
  useEffect(() => {
    const read = () => setKey(boardKeyFromHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const live = useOpenBoard(id, key);

  if (live.status === "gone" || live.status === "badKey") {
    return (
      <div className="app-canvas flex h-dvh flex-col overflow-y-auto">
        <div role="alert" className="flex flex-1 items-center justify-center p-6">
          <Empty icon={StickyNote} title={t("groups.board.goneTitle")} text={t("groups.board.goneText")} />
        </div>
        <Footer signedIn={signedIn} />
      </div>
    );
  }

  const board = live.status === "ready" ? live.board : null;
  const meta = board?.meta;
  const name = meta?.name ?? "";
  const share = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") return void navigator.share({ title: t("groups.board.shareTitle", { name }), url }).catch(() => {});
    if (await copyText(url)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };
  // A date's way into a calendar.
  const calendarItems = (e: BoardEntry | null) => {
    const cal = e ? calendarOf(e) : null;
    if (!cal) return [];
    return [
      { key: "google", label: t("thread.event.calendar.google"), icon: CalendarDays, onSelect: () => void window.open(googleCalendarUrl(cal), "_blank", "noopener,noreferrer") },
      { key: "ics", label: t("thread.event.calendar.file"), icon: Download, onSelect: () => saveIcs(cal) },
    ];
  };
  const joinHref = meta?.join ?? (signedIn ? "/chats" : "/welcome");

  return (
    // The page scrolls itself: the app keeps the body still (globals.css).
    <div className="app-canvas h-dvh overflow-y-auto overscroll-y-contain" data-page-scroll>
      <BoardPage
        face={{ name: name || " ", about: meta?.about, hue: meta?.hue ?? hueOfName(name), cover: meta?.cover ?? defaultCover(id), members: board?.members ?? 0 }}
        top={
          board && (
            <button type="button" onClick={() => void share()} aria-label={t("common.share")} className="flex h-10 items-center gap-1.5 rounded-full bg-white/18 px-3.5 text-[14px] font-semibold text-white backdrop-blur-md transition-[background-color,scale] hover:bg-white/25 active:scale-[0.95]">
              {copied ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <Share2 size={16} strokeWidth={2} aria-hidden />}
              <span aria-live="polite">{copied ? t("common.copied") : t("common.share")}</span>
            </button>
          )
        }
        under={
          board && (
            <motion.div
              initial={reduce ? false : { opacity: 0, transform: "translateY(10px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
              transition={{ type: "spring", stiffness: 360, damping: 32, delay: 0.08 }}
              className="mx-auto w-full max-w-[640px] px-4 pt-3"
            >
              <div className="glass flex flex-col gap-3 rounded-[22px] p-4" data-board-invite>
                <div className="min-w-0">
                  <p className="text-[16.5px] leading-snug font-semibold tracking-[-0.01em]" dir="auto">{t("groups.board.public.title", { name })}</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted-foreground">{meta?.join ? t("groups.board.public.text") : t("groups.board.public.textNoJoin")}</p>
                </div>
                <a href={joinHref} className="metal metal-sheen inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15.5px] font-semibold transition-[scale] active:scale-[0.97]" data-board-join>
                  {meta?.join ? t("groups.board.public.join") : t("groups.board.public.get")}
                  <ArrowRight size={17} strokeWidth={2.2} aria-hidden className="rtl:-scale-x-100" />
                </a>
              </div>
            </motion.div>
          )
        }
        entries={board ? board.items : live.status === "error" ? [] : null}
        empty={
          <p className="px-6 py-12 text-center text-[14.5px] text-muted-foreground" role="status">
            {live.status === "error" ? t("groups.board.failed") : t("groups.board.emptyTitle")}
          </p>
        }
        card={(e, wide, i) => <BoardCard key={e.id} entry={e} wide={wide} index={i} canTick={false} now={now} onMenu={e.item.kind === "date" ? (entry, at) => setMenu({ entry, ...at }) : undefined} />}
        footer={<Footer signedIn={signedIn} />}
      />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={calendarItems(menu?.entry ?? null)} anchor={menu ? { x: menu.x, y: menu.y } : null} />
    </div>
  );
}

// A colour for a group seen from outside: from its name, the same every time.
function hueOfName(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

// Who made this: Parley, and a way to make one's own. One small card at the foot, after the board, never before it.
function Footer({ signedIn }: { signedIn: boolean }) {
  const { t } = useI18n();
  return (
    <footer className="mx-auto w-full max-w-[640px] pt-8 pb-[calc(env(safe-area-inset-bottom)+28px)]" data-board-footer>
      <div className="glass flex flex-col gap-3.5 rounded-[22px] p-4">
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-foreground/[0.06]">
            <Logo size={20} />
          </span>
          <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-muted-foreground">{t("groups.board.public.footer")}</p>
        </div>
        <a href={signedIn ? "/chats" : "/welcome"} className="glass inline-flex h-11 items-center justify-center rounded-full px-5 text-[14.5px] font-semibold transition-[scale] active:scale-[0.97]">
          {t("groups.board.public.makeOwn")}
        </a>
      </div>
    </footer>
  );
}
