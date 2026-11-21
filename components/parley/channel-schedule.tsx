"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BarChart3, CalendarClock, ChevronDown, Clock3, MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { failure } from "@/lib/i18n/errors";
import { CHANNEL_POST_MAX, CHANNEL_SCHEDULE_AHEAD_MS, CHANNEL_SCHEDULE_LEAD_MS, type ChannelRole, type ScheduledChannelPost } from "@/lib/channel";
import { useI18n } from "./i18n";
import { ActionMenu, Button, CharCount, ConfirmSheet, Sheet, fade, spring, useNow, type MenuItem, revealWhenLoaded } from "./ui";
import { DateTimeCard, quickAt } from "./schedule";

const MIN = 60_000;
// The strip shows this many posts until it is opened up.
const STRIP_SHOWN = 3;

// When a booked post goes, as a person says it: "Today, 18:00", "Tomorrow, 09:00", or the day and the time.
function useWhen() {
  const { t, format } = useI18n();
  return (at: number) => {
    const day = new Date(at);
    const today = new Date();
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const label =
      day.toDateString() === today.toDateString() ? t("channels.scheduled.today") : day.toDateString() === tomorrow.toDateString() ? t("channels.scheduled.tomorrow") : format.date(at);
    return `${label}, ${format.clock(at)}`;
  };
}

// What a booked post shows in a line: its words, or its poll's question, or that it is a picture.
function lineOf(item: { body: string; media: string | null; poll: { question: string } | null }, picture: string): string {
  return item.body.split("\n")[0] || item.poll?.question || (item.media ? picture : "");
}

// The posts waiting to go out, at the top of the feed for the owner and admins. Each shows its words (or its picture or
// poll), when it goes or why it couldn't, and a menu to change it, post it now or cancel it. An admin can change only their
// own; the owner any. After three it folds, with a button to show the rest.
export function ScheduledStrip({
  items,
  role,
  busy,
  onEdit,
  onSendNow,
  onCancel,
}: {
  items: ScheduledChannelPost[];
  role: ChannelRole;
  busy: string | null;
  onEdit: (item: ScheduledChannelPost) => void;
  onSendNow: (item: ScheduledChannelPost) => void;
  onCancel: (item: ScheduledChannelPost) => void;
}) {
  const { t, format, errorText } = useI18n();
  const when = useWhen();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<{ item: ScheduledChannelPost; x: number; y: number } | null>(null);
  const [cancelling, setCancelling] = useState<ScheduledChannelPost | null>(null);
  if (items.length === 0) return null;
  const shown = open ? items : items.slice(0, STRIP_SHOWN);
  const menuItems: MenuItem[] = menu
    ? [
        { key: "edit", label: t("channels.scheduled.edit"), icon: Pencil, onSelect: () => onEdit(menu.item) },
        { key: "now", label: t("channels.scheduled.postNow"), icon: Send, onSelect: () => onSendNow(menu.item) },
        { key: "cancel", label: t("channels.scheduled.cancel"), icon: Trash2, danger: true, divider: true, onSelect: () => setCancelling(menu.item) },
      ]
    : [];
  return (
    <section aria-label={t("channels.scheduled.title")} data-scheduled-strip className="glass-strong rounded-[22px] px-4 pt-3 pb-1.5 shadow-[0_18px_44px_-28px_rgb(0_0_0/0.45)]">
      <h2 className="flex items-center gap-2 text-[12.5px] font-semibold text-muted-foreground">
        <Clock3 size={14} strokeWidth={2} aria-hidden />
        <span className="flex-1">{t("channels.scheduled.title")}</span>
        <span className="tabular-nums">{format.number(items.length)}</span>
      </h2>
      <ul className="mt-1 flex flex-col">
        <AnimatePresence initial={false}>
          {shown.map((item) => {
            const mine = role === "owner" || item.byMe;
            return (
              <motion.li
                key={item.id}
                data-scheduled-row
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={spring}
                className="overflow-hidden"
              >
                <div className={cn("flex min-h-[56px] items-center gap-3 border-t border-foreground/[0.06] py-2", busy === item.id && "opacity-50")}>
                  {item.media ? (
                    // The picture is served to the owner and admins only until the post goes out (by the media route, so not
                    // through next/image).
                    // eslint-disable-next-line @next/next/no-img-element
                    <img ref={revealWhenLoaded} src={`/media/${encodeURIComponent(item.media)}`} alt="" loading="lazy" decoding="async" className="size-10 shrink-0 rounded-[10px] bg-foreground/[0.05] object-cover" />
                  ) : item.poll ? (
                    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-foreground/[0.06]">
                      <BarChart3 size={18} strokeWidth={1.8} />
                    </span>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className="truncate text-start text-[14.5px]">
                      {lineOf(item, t("channels.picture"))}
                    </p>
                    {item.failed ? (
                      <p className="text-[12.5px] leading-snug text-(--danger)">{errorText(failure(item.failed))}</p>
                    ) : (
                      <p suppressHydrationWarning className="text-[12.5px] text-muted-foreground tabular-nums">
                        {t("channels.scheduled.goesAt", { when: when(item.sendAt) })}
                      </p>
                    )}
                  </div>
                  {mine && (
                    <button
                      type="button"
                      aria-label={t("channels.scheduled.options")}
                      title={t("channels.scheduled.options")}
                      aria-haspopup="menu"
                      disabled={busy === item.id}
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        setMenu({ item, x: r.right, y: r.bottom });
                      }}
                      className="hit-area relative -me-1.5 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                    >
                      <MoreHorizontal size={17} strokeWidth={1.9} aria-hidden />
                    </button>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {items.length > STRIP_SHOWN && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex h-11 w-full items-center justify-center gap-1.5 border-t border-foreground/[0.06] text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {open ? t("channels.scheduled.fewer") : t("channels.scheduled.all", { n: items.length })}
          <ChevronDown size={16} aria-hidden className={cn("transition-transform duration-200", open && "rotate-180")} />
        </button>
      )}
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menuItems} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ConfirmSheet
        state={
          cancelling
            ? { title: t("channels.scheduled.cancelTitle"), body: t("channels.scheduled.cancelText"), label: t("channels.scheduled.cancelConfirm"), danger: true, run: () => onCancel(cancelling) }
            : null
        }
        onClose={() => setCancelling(null)}
      />
    </section>
  );
}

// What the composer holds, shown at the top of the Schedule post sheet as it will go.
export interface ComposerPreview {
  body: string;
  picture: string | null;
  poll: string | null;
}

// Books the composer's post to go later: three quick picks, then the date and the time (the same card as Schedule message).
export function SchedulePostSheet({ open, preview, onClose, onSchedule }: { open: boolean; preview: ComposerPreview; onClose: () => void; onSchedule: (sendAt: number) => Promise<boolean> }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("channels.scheduled.sheetTitle")}>
      <WhenForm preview={preview} onDone={onClose} onSave={onSchedule} />
    </Sheet>
  );
}

// Changes a booked post's words and time. Its picture and poll stay as booked.
export function EditScheduledSheet({ item, onClose, onSave }: { item: ScheduledChannelPost | null; onClose: () => void; onSave: (body: string, sendAt: number) => Promise<boolean> }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!item} onClose={onClose} title={t("channels.scheduled.editTitle")}>
      {item && <WhenForm key={item.id} item={item} preview={{ body: item.body, picture: item.media ? `/media/${encodeURIComponent(item.media)}` : null, poll: item.poll?.question ?? null }} onDone={onClose} onSave={(at, body) => onSave(body ?? item.body, at)} />}
    </Sheet>
  );
}

// The two sheets' shared body. Mounted as a sheet opens, so each starts from now: an hour on, on the next five minutes (or,
// for a booked post, its own time). With `item` the words can be changed too.
function WhenForm({ preview, item, onDone, onSave }: { preview: ComposerPreview; item?: ScheduledChannelPost; onDone: () => void; onSave: (sendAt: number, body?: string) => Promise<boolean> }) {
  const { t } = useI18n();
  const when = useWhen();
  const liveNow = useNow(15_000);
  const [opened] = useState(() => Date.now());
  const now = liveNow ?? opened;
  const [at, setAt] = useState(() => (item && item.sendAt > opened + CHANNEL_SCHEDULE_LEAD_MS ? item.sendAt : Math.ceil((opened + 60 * MIN) / (5 * MIN)) * 5 * MIN));
  const [body, setBody] = useState(item?.body ?? "");
  const [busy, setBusy] = useState(false);
  const bad = at < now + CHANNEL_SCHEDULE_LEAD_MS || at > now + CHANNEL_SCHEDULE_AHEAD_MS;
  const empty = !!item && !body.trim() && !item.media && !item.poll;
  const quick = [
    { key: "hour", label: t("thread.schedule.quickHour") },
    { key: "evening", label: t("thread.schedule.quickEvening") },
    { key: "morning", label: t("thread.schedule.quickMorning") },
  ] as const;

  const submit = async () => {
    if (bad || busy || empty) return;
    setBusy(true);
    // A request that can't reach the server counts as not saved, so the sheet can be used again.
    const saved = await onSave(at, item ? body : undefined).catch(() => false);
    setBusy(false);
    if (saved) onDone();
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-4 px-5 pb-4">
        {item ? (
          <div className="flex flex-col gap-1.5">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value.slice(0, CHANNEL_POST_MAX))}
              aria-label={t("channels.scheduled.words")}
              placeholder={t("channels.composer.placeholder")}
              dir="auto"
              rows={4}
              className="glass min-h-[104px] w-full resize-none rounded-[18px] px-4 py-3 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
            />
            <div className="flex items-center justify-between gap-3 px-1">
              <p className="text-[12.5px] text-muted-foreground">{item.media || item.poll ? undefined : ""}</p>
              <CharCount value={body} max={CHANNEL_POST_MAX} />
            </div>
          </div>
        ) : (
          (preview.body || preview.picture || preview.poll) && (
            <div className="glass flex items-start gap-3 rounded-[18px] p-3">
              {preview.picture && (
                // A browser address for the picture not yet sent, or the media route's for one already booked.
                // eslint-disable-next-line @next/next/no-img-element
                <img ref={revealWhenLoaded} src={preview.picture} alt="" className="size-14 shrink-0 rounded-[12px] object-cover" />
              )}
              <div className="min-w-0 flex-1">
                {preview.body && (
                  <p dir="auto" className="line-clamp-3 text-start text-[14.5px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {preview.body}
                  </p>
                )}
                {preview.poll && (
                  <p className={cn("flex items-center gap-1.5 text-[13.5px] font-medium", preview.body && "mt-1.5")}>
                    <BarChart3 size={14} aria-hidden className="shrink-0 text-muted-foreground" />
                    <span dir="auto" className="min-w-0 truncate">
                      {preview.poll}
                    </span>
                  </p>
                )}
              </div>
            </div>
          )
        )}

        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {quick.map((q) => {
            const on = Math.abs(quickAt(q.key, now) - at) < MIN;
            return (
              <button
                key={q.key}
                type="button"
                aria-pressed={on}
                onClick={() => setAt(quickAt(q.key, Date.now()))}
                className={cn("h-10 shrink-0 rounded-full px-4 text-[14px] font-medium transition-[background-color,color] duration-150", on ? "metal" : "glass hover:bg-foreground/[0.05]")}
              >
                {q.label}
              </button>
            );
          })}
        </div>

        <DateTimeCard value={at} min={now} max={now + CHANNEL_SCHEDULE_AHEAD_MS} onChange={setAt} />
      </div>

      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 border-t border-foreground/[0.06] bg-[color-mix(in_oklab,var(--card)_86%,transparent)] px-5 pt-3 pb-4 backdrop-blur-xl">
        <AnimatePresence initial={false}>
          {bad && (
            <motion.p key="bad" role="alert" initial={{ opacity: 0, transform: "translateY(4px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(0px)" }} transition={fade} className="text-center text-[12.5px] leading-snug text-(--danger)">
              {t("errors.channels.scheduleBadTime")}
            </motion.p>
          )}
        </AnimatePresence>
        <Button className="w-full" disabled={busy || bad || empty} onClick={() => void submit()}>
          <CalendarClock size={16} aria-hidden />
          <span suppressHydrationWarning className="truncate">
            {item ? t("channels.scheduled.saveAt", { when: when(at) }) : t("thread.schedule.actionAt", { when: when(at) })}
          </span>
        </Button>
      </div>
    </div>
  );
}
