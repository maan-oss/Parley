"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useState } from "react";
import { CalendarClock, Pencil, Trash2, X } from "lucide-react";
import { Send } from "./glyphs";
import { cancelScheduledMessage, cancelScheduledStatusUpdate, listScheduledStatuses, rescheduleStatusUpdate, scheduleStatusUpdate, shareScheduledStatusNow } from "@/app/actions";
import { openStatus, sealOp, undoSealed } from "@/lib/e2e/flow";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { STATUS_NOTE_GAP_MS, STATUS_SCHEDULE_MAX_MS, STATUS_SCHEDULE_MIN_MS } from "@/lib/status";
import type { ScheduledStatus } from "@/lib/server/scheduled-statuses";
import type { Status } from "@/lib/types";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { Button, IconButton, Sheet, spring, stagger, useFirstShow, useNow } from "./ui";
import { DateTimeCard, quickAt } from "./schedule";
import { SCHEDULED_EVENT, useScheduleWhen, useShareChoice } from "./status-share";
import { ClosePill, CloseMark, UpdateThumb } from "./status-bits";
import { describeStatus } from "./status-strip";
import { directChatWith, quoteOf } from "./status-mentions";
import { useI18n } from "./i18n";

// Status updates booked for later. In a composer, Schedule picks a date and a time (ScheduleStatusSheet), and the update is
// sealed and booked as it is shared (bookStatus) instead of going at once. My status lists what is waiting (ScheduledUpdates),
// each opened on this device from its sealed copy, with a way to move it, share it now or cancel it. The server holds the
// sealed update and shares it at its time (lib/server/scheduled-statuses.ts).

const MIN = 60_000;
type App = ReturnType<typeof useApp>;

// Seals an update as it would be shared now, and books it for `at`. The notes to the people it mentions are booked to go just
// after it, as scheduled messages, and travel with it: moved or cancelled with it. If the booking is refused, they are taken
// back, and so is what the sealing kept on this device.
export async function bookStatus(app: Pick<App, "state" | "chat" | "sync" | "scheduleSend">, s: Status, at: number): Promise<{ ok: true } | Failure> {
  if (at < Date.now() + STATUS_SCHEDULE_MIN_MS / 2) return failure("schedule.statusBadTime");
  const wire = await sealOp({ type: "addStatus", status: s }, app.state);
  if ("ok" in wire) return failure(wire.code as ErrorCode);
  if (wire.type !== "addStatus") return failure("status.cantShare");
  const notes: string[] = [];
  for (const m of s.meta?.mentions ?? []) {
    const chat = await directChatWith(app, m.id);
    if (!chat.ok) continue;
    const res = await app.scheduleSend(chat.chatId, { kind: "text", body: "", meta: { statusMention: quoteOf(s) } }, at + STATUS_NOTE_GAP_MS).catch(() => null);
    if (res?.ok && res.id) notes.push(res.id);
  }
  const res = await scheduleStatusUpdate(wire.status, at, notes).catch(() => null);
  if (res?.ok) return { ok: true };
  await undoSealed(wire);
  for (const id of notes) await cancelScheduledMessage(id).catch(() => undefined);
  return res ?? failure("sync.offline");
}

// The quick picks (an hour on, this evening, tomorrow morning) and the date and time card, as a scheduled message has them.
function WhenPicker({ value, now, onChange }: { value: number; now: number; onChange: (at: number) => void }) {
  const { t } = useI18n();
  const quick = [
    { key: "hour", label: t("thread.schedule.quickHour") },
    { key: "evening", label: t("thread.schedule.quickEvening") },
    { key: "morning", label: t("thread.schedule.quickMorning") },
  ] as const;
  return (
    <>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:-mx-6 md:px-6">
        {quick.map((q) => {
          const on = Math.abs(quickAt(q.key, now) - value) < MIN;
          return (
            <button
              key={q.key}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(quickAt(q.key, Date.now()))}
              className={cn("h-11 shrink-0 rounded-full px-4 text-[14px] font-medium transition-[background-color,color] duration-150", on ? "metal" : "glass hover:bg-foreground/[0.05]")}
            >
              {q.label}
            </button>
          );
        })}
      </div>
      <DateTimeCard value={value} min={now} max={now + STATUS_SCHEDULE_MAX_MS} onChange={onChange} />
    </>
  );
}

// The buttons at the foot sit on the sheet itself, with no band of their own behind them.
const FOOT = "mt-auto flex flex-col gap-2 px-5 pt-1 pb-5 md:px-6";

// ----- In a composer -----

// Picks when the update in the open composer goes. It sets the composer's choice (status-share.tsx); the update is booked only
// when the person shares it. Opened over the composer's stage, so it sits on the layer above it.
export function ScheduleStatusSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useI18n().t;
  return (
    <Sheet open={open} onClose={onClose} title={t("status.schedule.title")} layer="z-[80]">
      <ScheduleStatusForm onDone={onClose} />
    </Sheet>
  );
}

function ScheduleStatusForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const when = useScheduleWhen();
  const { choice, setChoice } = useShareChoice();
  const liveNow = useNow(15_000);
  const [opened] = useState(() => Date.now());
  const now = liveNow ?? opened;
  // Opens on the time already picked, or an hour from now on the next five minutes.
  const [at, setAt] = useState(() => choice.at ?? Math.ceil((opened + 60 * MIN) / (5 * MIN)) * 5 * MIN);
  const bad = at < now + STATUS_SCHEDULE_MIN_MS || at > now + STATUS_SCHEDULE_MAX_MS;
  return (
    <div className="flex min-h-full flex-col" data-status-schedule>
      <div className="flex flex-col gap-4 px-5 pb-4 md:px-6">
        <WhenPicker value={at} now={now} onChange={setAt} />
      </div>
      <div className={FOOT}>
        {bad && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("errors.schedule.statusBadTime")}
          </p>
        )}
        <Button
          className="w-full"
          disabled={bad}
          onClick={() => {
            setChoice({ at });
            onDone();
          }}
        >
          <CalendarClock size={16} />
          <span suppressHydrationWarning className="truncate">
            {t("status.schedule.confirm", { when: when(at, now) })}
          </span>
        </Button>
        {choice.at !== null && (
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setChoice({ at: null });
              onDone();
            }}
          >
            {t("status.schedule.clear")}
          </Button>
        )}
      </div>
    </div>
  );
}

// ----- In My status -----

// The updates waiting to be shared, under My status. The list is read from the server when the screen opens, when this tab books
// or changes one, around the time the next one goes, and when the person's own updates change while something is waiting (one
// going out arrives as one of them). Each is opened on this device from its sealed copy (its key is sealed to the owner's own
// devices too), so it shows as it will be shared; one this device can't open shows as booked on another device.
// What the list holds, carried over when it is drawn again in the other layout (a window widened or narrowed past the
// split, a tablet turned): its rows and an open sheet stay as they were, instead of the sheet closing under the person's
// hand. Let go a moment after the list leaves the page for good.
const carry: { rows: ScheduledStatus[]; editing: { id: string; open: boolean } | null; cancelling: string | null; drop: number } = {
  rows: [],
  editing: null,
  cancelling: null,
  drop: 0,
};

export function ScheduledUpdates({ mine }: { mine: Status[] }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const when = useScheduleWhen();
  const now = useNow(30_000);
  const firstShow = useFirstShow("scheduled-updates");
  const [rows, setRows] = useState<ScheduledStatus[]>(() => carry.rows);
  const [opened, setOpened] = useState<Record<string, Status>>({});
  // The update being moved, kept after its sheet closes so the sheet still shows it on its way out.
  const [editing, setEditingState] = useState<{ id: string; open: boolean } | null>(() => carry.editing);
  const setEditing = (id: string | null) => setEditingState((e) => (id ? { id, open: true } : e && { ...e, open: false }));
  const [cancelling, setCancelling] = useState<string | null>(() => carry.cancelling);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    carry.rows = rows;
    carry.editing = editing;
    carry.cancelling = cancelling;
  }, [rows, editing, cancelling]);
  useEffect(() => {
    window.clearTimeout(carry.drop);
    return () => {
      carry.drop = window.setTimeout(() => {
        carry.rows = [];
        carry.editing = null;
        carry.cancelling = null;
      }, 1000);
    };
  }, []);

  const load = useCallback(
    () =>
      listScheduledStatuses()
        .then((res) => {
          if (res.ok) setRows(res.scheduled);
        })
        .catch(() => {}),
    [],
  );
  const watched = rows.length ? mine.map((s) => s.id).join() : "";
  useEffect(() => {
    void load();
  }, [load, watched]);
  useEffect(() => {
    const again = () => void load();
    window.addEventListener(SCHEDULED_EVENT, again);
    return () => window.removeEventListener(SCHEDULED_EVENT, again);
  }, [load]);
  // A few seconds after the next one is due, the list is read again, so it leaves the list as it goes.
  useEffect(() => {
    const next = rows.filter((r) => !r.failed).reduce((soonest, r) => Math.min(soonest, r.sendAt), Number.POSITIVE_INFINITY);
    if (!Number.isFinite(next)) return;
    const id = window.setTimeout(() => void load(), Math.min(2 ** 31 - 1, Math.max(5_000, next - Date.now() + 7_000)));
    return () => window.clearTimeout(id);
  }, [rows, load]);
  useEffect(() => {
    let live = true;
    void (async () => {
      const next: Record<string, Status> = {};
      for (const r of rows) next[r.id] = await openStatus(r.status).catch((): Status => ({ ...r.status, meta: { undecryptable: true } }));
      if (live) setOpened(next);
    })();
    return () => {
      live = false;
    };
  }, [rows]);

  const editingRow = rows.find((r) => r.id === editing?.id) ?? null;
  const cancellingRow = rows.find((r) => r.id === cancelling) ?? null;
  const changed = () => {
    window.dispatchEvent(new Event(SCHEDULED_EVENT));
  };
  const run = async (job: () => Promise<{ ok: true } | Failure>, done: string) => {
    setBusy(true);
    const res = await job().catch(() => null);
    setBusy(false);
    if (!res) toast(t("errors.sync.offline"));
    else if (!res.ok) toast(errorText(res));
    else toast(done);
    changed();
    return !!res?.ok;
  };

  if (rows.length === 0) return null;
  return (
    <section aria-labelledby="updates-scheduled" className="flex flex-col gap-3" data-scheduled-updates>
      <h3 id="updates-scheduled" className="flex items-center gap-1.5 px-1 text-[12.5px] font-semibold text-muted-foreground">
        <CalendarClock size={14} strokeWidth={2} aria-hidden />
        <span className="flex-1">{t("status.scheduled.title")}</span>
        <span className="tabular-nums">{rows.length}</span>
      </h3>
      <ul role="list" className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {rows.map((r, i) => {
            const shown = opened[r.id] ?? r.status;
            const hidden = !opened[r.id] || !!shown.meta?.undecryptable;
            const what = hidden ? t("status.scheduled.hidden") : describeStatus(shown, t) || t("status.tile.photo");
            const close = r.status.audience === "close";
            const at = when(r.sendAt, now ?? undefined);
            return (
              <motion.li
                key={r.id}
                layout="position"
                initial={firstShow ? { opacity: 0, y: 8 } : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ ...spring, delay: firstShow ? stagger(i, 0.04) : 0 }}
                className="flex items-center gap-0.5 rounded-[22px] bg-card p-2 pe-1 text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)]"
                data-scheduled-update={r.status.id}
              >
                <button
                  type="button"
                  onClick={() => setEditing(r.id)}
                  aria-label={t("status.scheduled.label", { what, when: at })}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-[16px] px-1.5 py-1 text-start transition-colors outline-none focus-light hover:bg-foreground/[0.04] active:bg-foreground/[0.06]"
                >
                  <span className="relative h-[60px] w-[42px] shrink-0 overflow-hidden rounded-[12px] bg-[#12110f]">
                    {!hidden && <UpdateThumb status={shown} size={42} />}
                    {close && <CloseMark size={16} className="absolute end-1 top-1 shadow-[0_0_0_2px_var(--card)]" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[15px] leading-tight font-semibold">
                      <span suppressHydrationWarning className="truncate tabular-nums">
                        {at}
                      </span>
                    </span>
                    {r.failed ? (
                      <span className="mt-1 line-clamp-2 block text-[12.5px] leading-snug text-(--danger)">{errorText(failure(r.failed))}</span>
                    ) : (
                      <span dir="auto" className="mt-1 block truncate text-start text-[13px] text-muted-foreground">
                        {close ? t("status.scheduled.closeLine", { what }) : what}
                      </span>
                    )}
                  </span>
                </button>
                <IconButton label={t("status.scheduled.edit")} icon={Pencil} tone="ghost" size="md" onClick={() => setEditing(r.id)} />
                <IconButton label={t("status.scheduled.cancel")} icon={X} tone="ghost" size="md" onClick={() => setCancelling(r.id)} />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <Sheet open={!!editing?.open && !!editingRow} onClose={() => setEditing(null)} title={t("status.scheduled.editTitle")}>
        {editingRow && (
          <EditScheduled
            key={editingRow.id}
            row={editingRow}
            shown={opened[editingRow.id]}
            busy={busy}
            onSave={async (at) => {
              if (await run(() => rescheduleStatusUpdate(editingRow.id, at), t("status.scheduled.moved", { when: when(at) }))) setEditing(null);
            }}
            onShareNow={async () => {
              if (await run(() => shareScheduledStatusNow(editingRow.id), t("status.scheduled.sharedNow"))) setEditing(null);
            }}
            onCancel={() => {
              setEditing(null);
              setCancelling(editingRow.id);
            }}
          />
        )}
      </Sheet>

      <Sheet open={!!cancellingRow} onClose={() => setCancelling(null)} title={t("status.scheduled.cancelTitle")}>
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("status.scheduled.cancelBody")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setCancelling(null)}>
              {t("status.scheduled.keep")}
            </Button>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={async () => {
                const id = cancellingRow?.id;
                setCancelling(null);
                if (id) await run(() => cancelScheduledStatusUpdate(id), t("status.scheduled.cancelled"));
              }}
            >
              <Trash2 size={16} /> {t("status.scheduled.cancelConfirm")}
            </Button>
          </div>
        </div>
      </Sheet>
    </section>
  );
}

// One booked update, to move: how it will look, its new time, and Save, Share now and Cancel.
function EditScheduled({
  row,
  shown,
  busy,
  onSave,
  onShareNow,
  onCancel,
}: {
  row: ScheduledStatus;
  shown: Status | undefined;
  busy: boolean;
  onSave: (at: number) => void;
  onShareNow: () => void;
  onCancel: () => void;
}) {
  const { t, errorText } = useI18n();
  const when = useScheduleWhen();
  const liveNow = useNow(15_000);
  const [opened] = useState(() => Date.now());
  const now = liveNow ?? opened;
  const [at, setAt] = useState(() => Math.max(row.sendAt, Math.ceil((opened + 2 * MIN) / MIN) * MIN));
  const bad = at < now + STATUS_SCHEDULE_MIN_MS || at > now + STATUS_SCHEDULE_MAX_MS;
  const hidden = !shown || !!shown.meta?.undecryptable;
  const what = hidden ? t("status.scheduled.hidden") : describeStatus(shown, t) || t("status.tile.photo");
  const close = row.status.audience === "close";
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-4 px-5 pb-4 md:px-6">
        <div className="flex items-center gap-3.5">
          <span className="relative h-[96px] w-[54px] shrink-0 overflow-hidden rounded-[14px] bg-[#12110f] shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)]">
            {!hidden && shown && <UpdateThumb status={shown} size={54} />}
          </span>
          <div className="min-w-0 flex-1">
            <p dir="auto" className="line-clamp-2 text-start text-[15px] leading-snug font-semibold">
              {what}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{close && <ClosePill />}</div>
            {row.failed && <p className="mt-1.5 text-[12.5px] leading-snug text-(--danger)">{errorText(failure(row.failed))}</p>}
          </div>
        </div>
        <WhenPicker value={at} now={now} onChange={setAt} />
      </div>
      <div className={FOOT}>
        {bad && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("errors.schedule.statusBadTime")}
          </p>
        )}
        <Button className="w-full" disabled={bad || busy} onClick={() => onSave(at)}>
          <CalendarClock size={16} />
          <span suppressHydrationWarning className="truncate">
            {t("status.scheduled.save", { when: when(at, now) })}
          </span>
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="glass" disabled={busy} onClick={onShareNow}>
            <Send size={16} /> {t("status.scheduled.shareNow")}
          </Button>
          <Button variant="danger" disabled={busy} onClick={onCancel}>
            <Trash2 size={16} /> {t("status.scheduled.cancelShort")}
          </Button>
        </div>
      </div>
    </div>
  );
}
