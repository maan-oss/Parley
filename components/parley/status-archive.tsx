"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Archive, ChevronLeft, ChevronRight, Pause, Play, Repeat2, Settings2, Smartphone, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { isLightStatus, statusBackground } from "@/lib/look";
import { isLive } from "@/lib/status";
import { archiveSnapshot, archiveSwitchSnapshot, archivedPicture, fileUrl, removeArchived, serverArchive, subscribeArchive, subscribeArchiveSwitch, type ArchivedUpdate } from "@/lib/status-archive";
import { useApp } from "./provider";
import { BackChevron, Button, Empty, IconButton, Sheet, fade, fadeFast, spring, stagger, useFirstShow, useLayer, useNow, SUB_HEADER, revealWhenLoaded } from "./ui";
import { Crumb, ScrollPage } from "./shell";
import { ClosePill, CloseMark, StatusWords, UpdateThumb, WaveBars } from "./status-bits";
import { STATUS_TEXT_INSET, textBox, useFontsTick, useSize } from "./status-composer";
import { EmojiArt, NameTag, PlacedView, TextArt, cleanDecor } from "./status-place";
import { describeStatus } from "./status-strip";
import { ArchiveSetting } from "./status-privacy";
import { useI18n } from "./i18n";
import { goBack } from "./app-nav";

// The status archive (/updates/archive): this person's own updates, kept on this device after they leave the status
// (lib/status-archive.ts). A grid of them by month, newest first, each with its day; tap one to see it, then Share again (a new
// update, from the composer, with its words, picture, clip or sound) or Delete. Nothing here is on the server: the screen says
// so, and works without a network.

// A month's title stays over its updates as they scroll. The soft edge under it shows only while it is held there with updates
// passing beneath; resting in its own place over the month's first row, it fades nothing.
function useStuckHeads(box: RefObject<HTMLElement | null>, count: number) {
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let scroller: HTMLElement | null = el.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    let frame = 0;
    const read = () => {
      frame = 0;
      for (const h of el.querySelectorAll<HTMLElement>("[data-stuck-head]")) {
        const section = h.parentElement;
        // Held: the title has left its place at the top of its month and is riding down it.
        const stuck = !!section && h.getBoundingClientRect().top - section.getBoundingClientRect().top > 0.5;
        const next = stuck ? "true" : "false";
        if (h.dataset.stuck !== next) h.dataset.stuck = next;
      }
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [box, count]);
}

function monthKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}`;
}

export function StatusArchiveScreen() {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const router = useRouter();
  const me = state.me.id;
  const subscribe = useCallback((cb: () => void) => subscribeArchive(me, cb), [me]);
  const { items: kept, loaded } = useSyncExternalStore(subscribe, archiveSnapshot, serverArchive);
  // Kept from the moment they are shared (so one that ends while Parley is closed is already here), but shown here only once
  // they have ended: an update still up is on your status, not in the archive.
  const now = useNow(60_000);
  const items = useMemo(() => (now === null ? [] : kept.filter((u) => !isLive(u, now))), [kept, now]);
  const on = useSyncExternalStore(subscribeArchiveSwitch, archiveSwitchSnapshot, () => true);
  const firstShow = useFirstShow("status-archive");
  const [open, setOpen] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // By month, newest first, as the items already are.
  const months = useMemo(() => {
    const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
    const out: { key: string; label: string; items: ArchivedUpdate[] }[] = [];
    for (const u of items) {
      const key = monthKey(u.createdAt);
      const last = out[out.length - 1];
      if (last?.key === key) last.items.push(u);
      else out.push({ key, label: title.format(u.createdAt), items: [u] });
    }
    return out;
  }, [items, locale]);

  const grid = useRef<HTMLDivElement>(null);
  useStuckHeads(grid, months.length);

  // Back to where it was opened from; opened on its own, back to Updates.
  const back = () => {
    goBack(router, "/updates");
  };
  let tile = 0;

  return (
    <>
      <header className={SUB_HEADER}>
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" className="split:hidden" onClick={back} />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <Crumb href="/updates" label={t("chats.nav.updates")} />
            <h1 className="truncate text-[17px] leading-[1.3] font-semibold tracking-[-0.012em] md:text-[20px] md:leading-[1.25] md:font-bold md:tracking-[-0.01em] split:text-[26px] split:leading-none">{t("status.archive.title")}</h1>
          </div>
          <p className="flex items-center gap-1 truncate text-[13px] text-muted-foreground split:mt-1.5">
            <Smartphone size={13} strokeWidth={2} aria-hidden className="shrink-0" />
            <span className="truncate">{t("status.archive.onlyHere")}</span>
          </p>
        </div>
        {/* The archive's own switch opens over it, rather than taking the person off to Settings. */}
        <IconButton label={t("status.archive.settings")} icon={Settings2} tone="bar" onClick={() => setSettingsOpen(true)} />
      </header>
      <ScrollPage>
        <div ref={grid} className="mx-auto w-full max-w-[640px] px-3 md:px-6 split:max-w-none split:px-8">
          <AnimatePresence initial={false}>
          {!on && (
            <motion.div key="off" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden" role="note">
            <div className="glass mb-4 flex items-start gap-3 rounded-[20px] px-4 py-3.5">
              <Archive size={20} strokeWidth={1.8} aria-hidden className="mt-0.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-semibold">{t("status.archive.offTitle")}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{t("status.archive.offText")}</p>
                <Button variant="glass" size="sm" className="mt-2.5" onClick={() => setSettingsOpen(true)}>
                  {t("status.archive.settings")}
                </Button>
              </div>
            </div>
            </motion.div>
          )}
          </AnimatePresence>
          {loaded && items.length === 0 ? (
            <Empty icon={Archive} art="archived" title={t("status.archive.emptyTitle")} text={t("status.archive.emptyText")} />
          ) : (
            months.map((m) => (
              <section key={m.key} aria-labelledby={`archive-${m.key}`} className="pb-5" data-archive-month>
                {/* The month stays over its updates as they scroll, the updates going softly under it rather than at a line. */}
                <h2 id={`archive-${m.key}`} data-stuck-head className="sticky top-0 z-[1] -mx-1 flex items-baseline gap-2 bg-background/85 px-2 pt-1 pb-2 backdrop-blur-xl after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-gradient-to-b after:from-background/85 after:to-transparent after:opacity-0 after:transition-opacity after:duration-200 data-[stuck=true]:after:opacity-100">
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold capitalize">{m.label}</span>
                  <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{t("status.archive.count", { count: m.items.length })}</span>
                </h2>
                <ul role="list" className="grid grid-cols-3 gap-1.5 min-[480px]:grid-cols-4 md:grid-cols-5 md:gap-2 split:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] split:gap-3">
                  <AnimatePresence initial={false}>
                    {m.items.map((u) => (
                      <ArchiveTile key={u.id} update={u} index={tile++} firstShow={firstShow} onOpen={() => setOpen(u.id)} />
                    ))}
                  </AnimatePresence>
                </ul>
              </section>
            ))
          )}
        </div>
      </ScrollPage>
      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title={t("status.archive.settings")}>
        <div className="px-4 pb-5">
          <ArchiveSetting inSheet heading={false} card="rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]" note="px-1 pt-3 text-[13px] leading-relaxed text-muted-foreground" />
        </div>
      </Sheet>
      <AnimatePresence>
        {open !== null && items.length > 0 && (
          <ArchiveViewer
            key="viewer"
            items={items}
            start={open}
            onClose={() => setOpen(null)}
            onShareAgain={(u) => router.push(`/updates?again=${encodeURIComponent(u.id)}`)}
            onDelete={(u) => {
              // The last one going closes the viewer, so a later one kept doesn't open it again.
              if (items.length <= 1) setOpen(null);
              void removeArchived(me, u.id);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// "Ada’s photo update, Thu 6 Nov 2026, 18:30", for a tile's label and the viewer's top.
function useWhenKept() {
  const { t, format } = useI18n();
  return (ts: number) => t("status.time.dayAt", { day: format.date(ts), time: format.clock(ts) });
}

// One kept update in the grid: the update as a picture, the day of the month on it, and the close friends mark.
function ArchiveTile({ update: u, index, firstShow, onOpen }: { update: ArchivedUpdate; index: number; firstShow: boolean; onOpen: () => void }) {
  const { t, format } = useI18n();
  const when = useWhenKept();
  const what = describeStatus({ ...u, userId: u.owner, viewed: true }, t) || t("status.tile.photo");
  const live = isLive(u);
  const base = t("status.archive.tile", { what, date: when(u.createdAt) });
  const marked = u.close ? t("status.tile.closeLabel", { label: base }) : base;
  const label = live ? t("status.archive.liveLabel", { label: marked }) : marked;
  return (
    <motion.li
      layout="position"
      initial={firstShow ? { opacity: 0, y: 10, scale: 0.98 } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: fadeFast }}
      transition={{ ...spring, delay: firstShow ? stagger(index, 0.025, 18) : 0 }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={label}
        data-archive-tile={u.id}
        data-status-thumb={`archive-${u.id}`}
        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-[14px] bg-[#12110f] text-start shadow-[0_10px_24px_-18px_rgb(31_29_26/0.6)] outline-none focus-light active:scale-[0.98] transition-transform duration-150"
      >
        <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]">
          <UpdateThumb status={u} size={120} image={archivedPicture(u)} play />
        </span>
        <span aria-hidden className="absolute start-1.5 top-1.5 grid min-w-7 place-items-center rounded-[9px] bg-black/45 px-1.5 py-0.5 text-[13px] leading-tight font-semibold text-white tabular-nums backdrop-blur-sm">
          {format.number(new Date(u.createdAt).getDate())}
        </span>
        {u.close && <CloseMark size={18} className="absolute end-1.5 top-1.5 shadow-[0_0_0_2px_rgb(0_0_0/0.25)]" />}
        {live && <span aria-hidden className="absolute start-1.5 bottom-1.5 size-2 rounded-full bg-white shadow-[0_0_0_3px_rgb(255_255_255/0.25),0_1px_4px_rgb(0_0_0/0.4)]" />}
      </button>
    </motion.li>
  );
}

// ----- Seeing one -----

// One kept update at a time, on the stage the status screens use: full screen on a phone, a card the shape of a phone on a
// computer. The arrows (and the arrow keys) step through the archive; Share again and Delete are at the foot.
function ArchiveViewer({
  items,
  start,
  onClose,
  onShareAgain,
  onDelete,
}: {
  items: ArchivedUpdate[];
  start: string;
  onClose: () => void;
  onShareAgain: (u: ArchivedUpdate) => void;
  onDelete: (u: ArchivedUpdate) => void;
}) {
  const { t, dir } = useI18n();
  const when = useWhenKept();
  const ref = useRef<HTMLDivElement>(null);
  // The update on screen is held by id, so one deleted before it doesn't move it; once it is gone itself, the one that has
  // taken its place shows (or the last, at the end).
  const [shown, setShown] = useState(() => ({ id: start, at: Math.max(0, items.findIndex((x) => x.id === start)) }));
  const [confirm, setConfirm] = useState(false);
  // Which way it last stepped (1 on, -1 back), so the next update slides in from that side.
  const [step, setStep] = useState(0);
  useLayer(true, onClose, ref);
  let at = items.findIndex((x) => x.id === shown.id);
  if (at === -1) at = Math.min(shown.at, items.length - 1);
  const u = items[at];
  if (u && (u.id !== shown.id || at !== shown.at)) setShown({ id: u.id, at });
  const go = (by: 1 | -1) => {
    const next = items[at + by];
    if (!next) return;
    setStep(by);
    setShown({ id: next.id, at: at + by });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirm || (e.target as HTMLElement | null)?.closest("input, textarea, video, audio")) return;
      // Newest first: the end of the reading direction goes back in time.
      if (e.key === "ArrowRight") go(dir === "rtl" ? -1 : 1);
      else if (e.key === "ArrowLeft") go(dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!u) return null;
  const light = (u.kind === "text" || u.kind === "voice") && isLightStatus(u.bg);
  const ink = light ? "text-[#1d1b18]" : "text-white";
  const background = u.kind === "text" || u.kind === "voice" ? statusBackground(u.bg) : "#0b0b0a";

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t("status.archive.viewer")}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex items-center justify-center outline-none md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: fadeFast }}
      transition={fade}
      data-archive-viewer
    >
      <div aria-hidden className="absolute inset-0 bg-[#0b0b0a]/90" onClick={onClose} />
      <motion.div
        className="relative flex h-dvh w-full flex-col overflow-hidden md:h-[86vh] md:w-[calc(86vh*9/16)] md:rounded-[28px] md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.08)]"
        style={{ background }}
        initial={{ opacity: 0, transform: "translateY(28px) scale(0.98)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        exit={{ opacity: 0, transform: "translateY(18px) scale(0.98)" }}
        transition={spring}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={u.id}
            className="absolute inset-0"
            initial={{ opacity: 0, transform: `translateX(${step * (dir === "rtl" ? -36 : 36)}px)` }}
            animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: `translateX(${step * (dir === "rtl" ? 36 : -36)}px)`, transition: fadeFast }}
            transition={spring}
          >
            <ArchivedBody update={u} />
            <ArchivedDecor update={u} />
          </motion.div>
        </AnimatePresence>
        {u.kind !== "text" && u.kind !== "voice" && (
          <>
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/75 to-transparent" />
          </>
        )}

        {/* The top: when it was shared, who it went to, and the way out. */}
        <div className={cn("relative z-10 flex items-center gap-2 ps-4 pe-2 pt-[max(12px,env(safe-area-inset-top))] pb-2", ink)}>
          <div className="min-w-0 flex-1">
            <p className={cn("truncate text-[15px] leading-tight font-semibold", !light && "drop-shadow-[0_1px_6px_rgb(0_0_0/0.45)]")}>{t("status.archive.title")}</p>
            <p suppressHydrationWarning className="mt-0.5 truncate text-[12.5px] leading-tight opacity-85 tabular-nums">
              {when(u.createdAt)}
            </p>
          </div>
          <StageButton label={t("common.close")} onClick={onClose} light={light}>
            <X size={21} />
          </StageButton>
        </div>
        {u.close && (
          <div className="relative z-10 flex flex-wrap items-center gap-1.5 px-3">
            <ClosePill onPicture light={light} />
          </div>
        )}

        {/* Older and newer, at the sides. */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-between px-2">
          <StageButton label={t("status.story.previous")} onClick={() => go(-1)} light={light} disabled={at === 0} className="pointer-events-auto">
            <ChevronLeft size={22} className="rtl:-scale-x-100" />
          </StageButton>
          <StageButton label={t("status.story.next")} onClick={() => go(1)} light={light} disabled={at === items.length - 1} className="pointer-events-auto">
            <ChevronRight size={22} className="rtl:-scale-x-100" />
          </StageButton>
        </div>

        <div className="flex-1" />

        {/* The foot: the caption, then Share again and Delete. */}
        <div className={cn("relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))]", ink)}>
          {u.kind !== "text" && u.meta.caption && (
            <p dir="auto" className="px-3 text-center text-[15.5px] leading-snug text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.55)]">
              {u.meta.caption}
            </p>
          )}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={spring}
              onClick={() => onShareAgain(u)}
              data-share-again
              className={cn("inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold focus-light", light ? "metal-ink" : "metal-bright")}
            >
              <Repeat2 size={18} strokeWidth={2} aria-hidden /> <span className="truncate">{t("status.archive.shareAgain")}</span>
            </motion.button>
            <StageButton label={t("status.archive.delete")} onClick={() => setConfirm(true)} light={light} className="size-12">
              <Trash2 size={19} strokeWidth={1.9} />
            </StageButton>
          </div>
        </div>
      </motion.div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("status.archive.deleteTitle")} layer="z-[70]">
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("status.archive.deleteBody")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setConfirm(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirm(false);
                onDelete(u);
              }}
            >
              <Trash2 size={16} /> {t("common.delete")}
            </Button>
          </div>
        </div>
      </Sheet>
    </motion.div>
  );
}

// What the update was: its words on their background, the photo, the clip (with its own controls, as it was kept here), or the
// sound with its waveform.
function ArchivedBody({ update: u }: { update: ArchivedUpdate }) {
  const { t } = useI18n();
  if (u.kind === "text") return <ArchivedWords update={u} />;
  if (u.kind === "photo") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={revealWhenLoaded} src={fileUrl(u.file)} alt={u.meta.caption || t("status.tile.photo")} className="absolute inset-0 size-full object-contain" />;
  }
  if (u.kind === "video") {
    return <video src={fileUrl(u.file)} poster={fileUrl(u.poster)} controls playsInline autoPlay muted loop aria-label={u.meta.caption || t("status.tile.video")} className="absolute inset-0 size-full object-contain" data-archive-video />;
  }
  return <VoicePlayer update={u} />;
}

// The emoji, name tags and words put on it, where they were put: on a text update's card, or on a clip where the clip shows.
function ArchivedDecor({ update: u }: { update: ArchivedUpdate }) {
  const { state } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const card = useSize(ref);
  const decor = u.kind === "text" || u.kind === "video" ? cleanDecor(u.meta?.decor) : [];
  if (!decor.length) return null;
  const w = u.meta?.w;
  const h = u.meta?.h;
  const k = u.kind === "video" && w && h && card.w && card.h ? Math.min(card.w / w, card.h / h) : 0;
  const box = k ? { left: (card.w - w! * k) / 2, top: (card.h - h! * k) / 2, w: w! * k, h: h! * k } : { left: 0, top: 0, w: card.w, h: card.h };
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {card.w > 0 && (
        <div className="absolute" style={{ left: box.left, top: box.top, width: box.w, height: box.h }}>
          {decor.map((d, i) => (
            <PlacedView key={i} place={d} cardW={box.w} cardH={box.h}>
              {d.kind === "emoji" ? (
                <EmojiArt e={d.e} />
              ) : d.kind === "text" ? (
                <TextArt text={d.text} color={d.color} look={d.look} font={d.font} size={d.size} wrap={d.wrap} />
              ) : (
                <NameTag name={state.users[d.id]?.name ?? d.name} hue={state.users[d.id]?.hue} photo={state.users[d.id]?.photo} />
              )}
            </PlacedView>
          ))}
        </div>
      )}
    </div>
  );
}

// A text update's words as it was seen: fitted and broken as on the card it was made on (status-composer.tsx, textBox), grown
// with this card, and where it was put when the words were moved, made bigger or turned.
function ArchivedWords({ update: u }: { update: ArchivedUpdate }) {
  const ref = useRef<HTMLDivElement>(null);
  const card = useSize(ref);
  const fonts = useFontsTick();
  void fonts;
  const light = isLightStatus(u.bg);
  const w = card.w || 360;
  const box = textBox(360, ((card.h - 224) * 360) / w);
  const at = u.meta?.words && typeof u.meta.words === "object" ? u.meta.words : undefined;
  const shadow = !light && "drop-shadow-[0_2px_16px_rgb(0_0_0/0.28)]";
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      {card.w > 0 &&
        (at ? (
          <PlacedView place={at} cardW={card.w} cardH={card.h}>
            <div style={{ width: textBox(360).w }}>
              <StatusWords status={u} box={box} className={cn("w-full", shadow)} />
            </div>
          </PlacedView>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center py-24" style={{ paddingInline: STATUS_TEXT_INSET * (w / 360) }}>
            <StatusWords status={u} box={box} grow={w / 360} className={cn("w-full", shadow)} />
          </div>
        ))}
    </div>
  );
}

// A voice update as kept: its waveform filling as it plays, the time left, and a play button.
function VoicePlayer({ update: u }: { update: ArchivedUpdate }) {
  const { t, format: f } = useI18n();
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const light = isLightStatus(u.bg);
  const duration = u.meta.duration ?? 0;
  useEffect(() => {
    const a = ref.current;
    if (!a || !playing) return;
    let raf = 0;
    const tick = () => {
      setNow(a.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) void a.play().then(() => setPlaying(true), () => setPlaying(false));
    else a.pause();
  };
  const left = Math.max(0, Math.round(duration - now));
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-6 px-8", light ? "text-[#1d1b18]" : "text-white")}>
      <audio ref={ref} src={fileUrl(u.file)} preload="auto" onPause={() => setPlaying(false)} onEnded={() => (setPlaying(false), setNow(0))} className="hidden" data-archive-audio />
      {u.meta.wave?.length ? <WaveBars wave={u.meta.wave} progress={duration ? now / duration : 0} light={light} className="h-[120px] w-full max-w-[340px]" /> : null}
      <p className="text-[15px] font-semibold tabular-nums opacity-90" dir="ltr">
        {f.callDuration(left || Math.round(duration))}
      </p>
      <motion.button type="button" whileTap={{ scale: 0.92 }} transition={spring} onClick={toggle} aria-label={playing ? t("status.voice.pause") : t("status.voice.play")} className={cn("grid size-[68px] place-items-center rounded-full", light ? "metal-ink" : "metal-bright")}>
        {playing ? <Pause size={26} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ms-1 rtl:-scale-x-100" />}
      </motion.button>
    </div>
  );
}

// A round control on the stage, as the composers have it: dark glass on pictures and dark colours, a soft ink on light ones.
function StageButton({ label, onClick, light = false, disabled, className, children }: { label: string; onClick: () => void; light?: boolean; disabled?: boolean; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "hit-area relative grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] disabled:pointer-events-none disabled:opacity-0",
        light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.14] [--ring:rgb(29_27_24/0.6)]" : "glass-dark hover:bg-black/55 focus-light",
        className,
      )}
    >
      {children}
    </button>
  );
}
