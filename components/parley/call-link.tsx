"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import { AlarmClock, CalendarClock, CalendarDays, Clock3, Download, ExternalLink, Link2, Link2Off, ShieldCheck } from "lucide-react";
import { Send } from "./glyphs";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import { sameDay } from "@/lib/format";
import { EVENT_LENGTH_MS, EVENT_REMINDERS, beforeLabel, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import type { CallLinkInfo, CallLog, CallMedia, Id } from "@/lib/types";
import { newCallLink, revokeCallLink, setLinkApproval } from "@/app/actions";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Unfold, Button, ChoiceRow, choiceChip, Reveal, RowCard, Segmented, Sheet, SHEET_CARD, Switch, useNow, ConfirmSheet } from "./ui";
import { ForwardSheet } from "./pickers";
import { ShareLinkPanel } from "./invite";
import { DateTimeCard } from "./schedule";
import { reminderWhen, useLinkReminder, useReminderFor } from "./reminders";
import { linkUrl, rememberLink, useKnownLink } from "./call-link-store";

// How many people a call holds: PARLEY_CALL_MAX on the server, which the state carries (lib/server/sfu.ts).
export const maxIn = (state: { callMax?: number }) => state.callMax ?? 16;

type LinkStatus = "open" | "expired" | "revoked";

export function linkStatus(info: Pick<CallLinkInfo, "expiresAt" | "endedAt">, now: number): LinkStatus {
  if (info.endedAt) return "revoked";
  return info.expiresAt <= now ? "expired" : "open";
}

// A link made late in the day works into tomorrow, and its texts say so: "until tomorrow, 3:45 pm". One that works for a week
// or until a date names the date.
const DAY = 86_400_000;
const HOUR = 3_600_000;
const endsTomorrow = (at: number, now: number) => !sameDay(at, now);
const endsLater = (at: number, now: number) => !sameDay(at, now) && !sameDay(at, now + DAY);
// How far ahead a link can be made to work, or its call be set for: the server takes up to two years.
const AHEAD = 2 * 365 * DAY - DAY;

// How long a new link works: a day (as before), a week, or until a date its maker picks.
type Lasts = "day" | "week" | "until";

export const first = (name: string) => name.split(" ")[0];

// The round mark for a call link: a link on metal, with the kind of call in its corner.
function LinkMark({ media, size = 48 }: { media: CallMedia; size?: number }) {
  const badge = Math.round(size * 0.4);
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }} aria-hidden>
      <span className="metal grid size-full place-items-center rounded-full">
        <Link2 size={Math.round(size * 0.44)} strokeWidth={1.9} />
      </span>
      <span className="glass-strong absolute -end-0.5 -bottom-0.5 grid place-items-center rounded-full" style={{ width: badge, height: badge }}>
        {media === "video" ? <Video size={Math.round(badge * 0.55)} /> : <Phone size={Math.round(badge * 0.5)} />}
      </span>
    </span>
  );
}

// ----- The Calls screen -----

// The row at the top of Calls that makes a new link.
// It is the first thing on Calls, so it is a card of its own: it leans a little toward the pointer on a computer,
// and its metal disc sweeps when the card is hovered.
export function NewCallLinkRow({ onClick, on = false }: { onClick: () => void; on?: boolean }) {
  const t = useI18n().t;
  // A plain raised card: it answers a press by giving a little, and has no hover tint, tilt or glow. On a computer, while the new
  // link's form is open beside the log, its edge is drawn in ink.
  return (
    <div className="mx-5 mt-4 md:mx-6">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={on || undefined}
        className="group relative scroll-rise focus-inset flex w-full items-center gap-3.5 rounded-[24px] p-4 text-start transition-transform duration-200 active:scale-[0.98]"
      >
        <span aria-hidden className={cn("glass-strong absolute inset-0 rounded-[24px] transition-[box-shadow] duration-200", on && "shadow-[0_0_0_1.5px_var(--foreground),0_18px_40px_-24px_var(--glass-shadow)]")} />
        <span className="relative grid size-12 shrink-0 place-items-center">
          <span className="metal-sheen grid size-12 place-items-center rounded-full">
            <Link2 size={21} strokeWidth={1.9} />
          </span>
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold">{t("calls.link.new")}</span>
        </span>
      </button>
    </div>
  );
}

// One call link in the call log.
export function CallLinkEntry({ call, onOpen, onMenu }: { call: CallLog & { link: CallLinkInfo }; onOpen: () => void; onMenu: (x: number, y: number) => void }) {
  const { state } = useApp();
  const group = useGroupView();
  const { t, format, locale } = useI18n();
  const router = useRouter();
  const now = useNow(30_000) ?? call.at;
  const status = linkStatus(call.link, now);
  const mine = call.link.creatorId === state.me.id;
  const creator = state.users[call.link.creatorId];
  const live = group.live[call.link.id];
  const inThis = group.room === "link" && group.chatId === call.link.id && group.phase === "live";
  // In this link's call on another device: Join here moves it to this one.
  const elsewhere = !inThis && !!live?.members?.includes(state.me.id);
  const kind = call.media === "video" ? t("calls.video") : t("calls.voice");
  const until = format.clock(call.link.expiresAt);
  // A call set for later says when it starts, until it has.
  const starts = call.link.startsAt && call.link.startsAt > now ? call.link.startsAt : null;
  const detail =
    status === "revoked"
      ? t("calls.link.detailRevoked")
      : status === "expired"
        ? t("calls.link.detailExpired")
        : live && live.count > 0
          ? t("calls.link.detailInCall", { count: live.count })
          : starts
            ? t("calls.link.detailStarts", { when: reminderWhen(starts, now, t, format) })
            : endsLater(call.link.expiresAt, now)
              ? t("calls.link.detailWorksOn", { date: format.date(call.link.expiresAt) })
              : endsTomorrow(call.link.expiresAt, now)
                ? t("calls.link.detailWorksTomorrow", { time: until })
                : t("calls.link.detailWorks", { time: until });
  const from = creator?.name ?? t("calls.link.someone");
  return (
    <div
      className="group relative flex items-center gap-3.5 px-5 py-2.5 active:bg-foreground/[0.1] md:rounded-2xl md:px-3 md:active:bg-transparent"
      // In the call log, the log's one card comes under it with the pointer (calls.tsx, useHoverGlide).
      data-glide-row=""
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(e.clientX, e.clientY);
      }}
    >
      <RowCard />
      <button
        type="button"
        onClick={onOpen}
        className="relative flex min-w-0 flex-1 items-center gap-3.5 text-start"
        aria-label={mine ? t("calls.link.labelMine", { detail }) : t("calls.link.labelFrom", { name: from, detail })}
      >
        <LinkMark media={call.media} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-semibold">{t("calls.link.title")}</span>
          <span className="mt-0.5 flex items-center text-[13px] text-muted-foreground">
            <span className="truncate">
              {mine
                ? t("calls.link.entryMine", { kind, detail })
                : t("calls.link.entryFrom", { detail: detail.charAt(0).toLocaleUpperCase(locale) + detail.slice(1), name: first(from) })}
              {call.duration ? ` · ${format.callDuration(call.duration)}` : ""}
            </span>
            {/* While the link works, how long it works for says more than when it was made. */}
            {status !== "open" && (
              <span suppressHydrationWarning className="shrink-0 whitespace-pre">
                {" · "}
                {format.listTime(call.at)}
              </span>
            )}
          </span>
        </span>
      </button>
      {status === "open" && (
        <button
          type="button"
          onClick={() => router.push(`/call-room/${call.link.id}`)}
          aria-label={inThis ? t("calls.link.returnLabel") : elsewhere ? t("calls.start.joinHereLabel") : t("calls.link.joinLabel")}
          className={cn("h-9 shrink-0 rounded-full px-4 text-[14px] font-semibold transition-transform active:scale-[0.96]", elsewhere ? "bg-(--call-accept) text-white" : "metal")}
        >
          {inThis ? t("calls.link.return") : elsewhere ? t("calls.start.joinHere") : t("calls.link.join")}
        </button>
      )}
    </div>
  );
}

type LinkFacts = CallLinkInfo & { media: CallMedia };

// Making a link (no `linkId`), or a link that already exists: share it, join its call, or revoke it.
// The facts come from the person's call log entry for the link, or from `fallback` when they've deleted it.
export function CallLinkSheet({ open, onClose, linkId, fallback }: { open: boolean; onClose: () => void; linkId: Id | null; fallback?: LinkFacts }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [made, setMade] = useState<{ linkId: Id; media: CallMedia; expiresAt: number; approval: boolean; startsAt?: number } | null>(null);

  // A fresh sheet for each new link.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setMade(null);
  }

  const id = linkId ?? made?.linkId ?? null;
  const entry = id ? state.calls.find((c) => c.link?.id === id) : undefined;
  const info: LinkFacts | null = entry?.link
    ? { ...entry.link, media: entry.media }
    : made
      ? { id: made.linkId, creatorId: state.me.id, expiresAt: made.expiresAt, media: made.media, ...(made.approval ? { approval: true } : {}), ...(made.startsAt ? { startsAt: made.startsAt } : {}) }
      : (fallback ?? null);

  return (
    <Sheet open={open} onClose={onClose} title={info ? (info.media === "video" ? t("calls.link.videoTitle") : t("calls.link.voiceTitle")) : t("calls.link.new")}>
      {info ? <LinkDetails info={info} onClose={onClose} /> : <NewLinkForm onMade={setMade} />}
    </Sheet>
  );
}

// The same beside the log on a computer (calls.tsx): a new link's form, and once it is made (or for a link picked in the log)
// its details, framed by the pane with the title they call for. Keyed by the pane, so each new link starts from now.
export function CallLinkPane({ linkId, onClose, frame }: { linkId: Id | null; onClose: () => void; frame: (title: string, body: ReactNode) => ReactNode }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [made, setMade] = useState<{ linkId: Id; media: CallMedia; expiresAt: number; approval: boolean; startsAt?: number } | null>(null);
  const id = linkId ?? made?.linkId ?? null;
  const entry = id ? state.calls.find((c) => c.link?.id === id) : undefined;
  const info: LinkFacts | null = entry?.link
    ? { ...entry.link, media: entry.media }
    : made
      ? { id: made.linkId, creatorId: state.me.id, expiresAt: made.expiresAt, media: made.media, ...(made.approval ? { approval: true } : {}), ...(made.startsAt ? { startsAt: made.startsAt } : {}) }
      : null;
  const title = info ? (info.media === "video" ? t("calls.link.videoTitle") : t("calls.link.voiceTitle")) : t("calls.link.new");
  return frame(title, info ? <LinkDetails info={info} onClose={onClose} /> : <NewLinkForm onMade={setMade} />);
}

// Making a link: the kind of call; how long it works (a day, a week, or until a date); a time for its call, with a reminder,
// when it's for later; and whether its maker lets each person in. Mounted as the sheet opens, so each link starts from now.
function NewLinkForm({ onMade }: { onMade: (made: { linkId: Id; media: CallMedia; expiresAt: number; approval: boolean; startsAt?: number }) => void }) {
  const { state, toast } = useApp();
  const { t, errorText } = useI18n();
  const remind = useLinkReminder();
  const [opened] = useState(() => Date.now());
  const [media, setMedia] = useState<CallMedia>("video");
  const [approval, setApproval] = useState(false);
  const [lasts, setLasts] = useState<Lasts>("day");
  // Until a date: a week from now at the same hour, to start from.
  const [until, setUntil] = useState(() => Math.ceil((opened + 7 * DAY) / HOUR) * HOUR);
  const [scheduled, setScheduled] = useState(false);
  // The call's time: the next whole hour at least half an hour away, as a new event starts.
  const [startsAt, setStartsAt] = useState(() => Math.ceil((opened + HOUR / 2) / HOUR) * HOUR);
  const [before, setBefore] = useState<number | null>(15);
  const [creating, setCreating] = useState(false);
  // A time picked a while ago may have passed while the sheet stayed open.
  const tick = useNow(15_000);
  const pastStart = scheduled && tick !== null && startsAt < tick - 5 * 60_000;

  const create = async () => {
    if (pastStart) return;
    setCreating(true);
    const expiresAt = lasts === "week" ? Date.now() + 7 * DAY : lasts === "until" ? until : undefined;
    const res = await newCallLink(media, approval, undefined, { ...(expiresAt ? { expiresAt } : {}), ...(scheduled ? { startsAt } : {}) });
    setCreating(false);
    if (!res.ok) return toast(errorText(res));
    rememberLink(res.linkId, linkUrl(res.token));
    // The maker's own reminder, sealed as any other (reminders.tsx). Everyone else can add the call to their calendar.
    if (res.startsAt && before !== null) {
      const set = await remind({ id: res.linkId, startsAt: res.startsAt, media: res.media, creatorId: state.me.id }, before);
      if (set === "locked") toast(t("errors.chats.reminderLocked"));
    }
    onMade({ linkId: res.linkId, media: res.media, expiresAt: res.expiresAt, approval, ...(res.startsAt ? { startsAt: res.startsAt } : {}) });
  };

  const lastsChoices: { value: Lasts; label: string }[] = [
    { value: "day", label: t("calls.link.lastsDay") },
    { value: "week", label: t("calls.link.lastsWeek") },
    { value: "until", label: t("calls.link.lastsUntil") },
  ];
  const reminders: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...EVENT_REMINDERS.map((m) => ({ value: m, label: beforeLabel(m, t) }))];

  return (
    <div className="flex min-h-full flex-col">
      {/* No paragraph over it: the title says what it makes, and each card says what it sets. */}
      <div className="flex flex-col gap-3 px-5 pt-1 pb-4">
        <Segmented
          id="call-link-media"
          label={t("calls.callType")}
          value={media}
          onChange={setMedia}
          options={[
            { value: "video", label: t("calls.video") },
            { value: "voice", label: t("calls.voice") },
          ]}
        />
        {/* How long it works: a row of choices, the picked one in metal, as an event's reminder is picked. */}
        <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
          <p id="call-link-lasts" className="flex items-center gap-2 text-[15px]">
            <Clock3 size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("calls.link.lasts")}
          </p>
          <ChoiceRow chosen={String(lasts)} labelledBy="call-link-lasts" className="mt-2.5">
            {lastsChoices.map((c) => (
              <button key={c.value} type="button" role="radio" aria-checked={lasts === c.value} data-pill-on={lasts === c.value ? "" : undefined} onClick={() => setLasts(c.value)} className={choiceChip(lasts === c.value)}>
                {c.label}
              </button>
            ))}
          </ChoiceRow>
          <AnimatePresence initial={false}>
            {lasts === "until" && (
              <Unfold key="until" className="-mx-2 overflow-hidden">
                <div className="pt-3">
                  <DateTimeCard value={until} min={opened + HOUR} max={opened + AHEAD} onChange={setUntil} />
                </div>
              </Unfold>
            )}
          </AnimatePresence>
        </div>
        {/* A call for later: when it starts, and the maker's reminder. */}
        <div className="glass flex flex-col rounded-[22px]">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[15px]">
                <CalendarClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                {t("calls.link.schedule")}
              </span>
            </span>
            <Switch checked={scheduled} onChange={setScheduled} label={t("calls.link.schedule")} />
          </div>
          <AnimatePresence initial={false}>
            {scheduled && (
              <Unfold key="when" className="overflow-hidden">
                <div className="px-2 pb-2">
                  <DateTimeCard value={startsAt} min={opened} max={opened + AHEAD} onChange={setStartsAt} />
                </div>
                <div className="px-4 pt-1 pb-3.5">
                  <p id="call-link-remind" className="flex items-center gap-2 text-[15px]">
                    <AlarmClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                    {t("calls.link.remindLabel")}
                  </p>
                  <ChoiceRow chosen={String(before)} labelledBy="call-link-remind" className="mt-2.5">
                    {reminders.map((c) => (
                      <button key={String(c.value)} type="button" role="radio" aria-checked={before === c.value} data-pill-on={before === c.value ? "" : undefined} onClick={() => setBefore(c.value)} className={choiceChip(before === c.value)}>
                        {c.label}
                      </button>
                    ))}
                  </ChoiceRow>
                </div>
              </Unfold>
            )}
          </AnimatePresence>
        </div>
        {/* The same size of row as the two above it. */}
        <div className="glass flex items-center justify-between gap-3 rounded-[22px] px-4 py-3">
          <span className="flex min-w-0 items-center gap-2 text-[15px]">
            <ShieldCheck size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="truncate">{t("calls.approval.title")}</span>
          </span>
          <Switch checked={approval} onChange={setApproval} label={t("calls.approval.title")} />
        </div>
      </div>
      <div className="sheet-bar flex flex-col gap-2">
        {pastStart && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("calls.link.startPast")}
          </p>
        )}
        <Button className="w-full" disabled={creating || pastStart} onClick={() => void create()}>
          <Link2 size={17} /> {creating ? t("calls.link.creating") : scheduled ? t("calls.link.createScheduled") : t("calls.link.create")}
        </Button>
      </div>
    </div>
  );
}

function LinkDetails({ info, onClose }: { info: LinkFacts; onClose: () => void }) {
  const { state, toast, send } = useApp();
  const group = useGroupView();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const url = useKnownLink(info.id);
  const tick = useNow(15_000);
  const now = tick ?? info.expiresAt - 1;
  const status = linkStatus(info, now);
  const mine = info.creatorId === state.me.id;
  const inThis = group.room === "link" && group.chatId === info.id && group.phase === "live";
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [picking, setPicking] = useState(false);
  // "Require approval to join", as the call log has it, changed here at once and then by the server's answer.
  const [approval, setApprovalShown] = useState<boolean | null>(null);
  const approvalOn = approval ?? info.approval === true;
  const changeApproval = async (on: boolean) => {
    setApprovalShown(on);
    const res = await setLinkApproval(info.id, on);
    if (!res.ok) {
      setApprovalShown(!on);
      toast(errorText(res));
    }
  };

  const revoke = () =>
    setConfirm({
      title: t("calls.link.revokeTitle"),
      body: t("calls.link.revokeBody"),
      label: t("calls.link.revoke"),
      danger: true,
      run: () =>
        void revokeCallLink(info.id).then((res) => {
          toast(res.ok ? t("calls.link.revoked") : errorText(res));
          if (res.ok) onClose();
        }),
    });

  // What is there as the card opens is simply there, all at once: each block folding in on its own at the same moment pushed
  // the ones under it about, and the sheet's contents shuffled as they settled. Only a block that comes later folds in.
  const [atOpen] = useState(() => ({ share: status === "open" && !!url, join: status === "open" && !inThis, revoke: status === "open" && mine }));
  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      <div className="flex items-center gap-3.5">
        <LinkMark media={info.media} size={52} />
        <div className="min-w-0">
          <p className="text-[15.5px] font-semibold">{mine ? t("calls.link.yours") : t("calls.link.theirs", { name: first(state.users[info.creatorId]?.name ?? t("common.someone")) })}</p>
          <p className={cn("text-[13.5px]", status === "open" ? "text-muted-foreground" : "text-(--danger)")} role="status" suppressHydrationWarning>
            {status === "revoked"
              ? t("calls.link.statusRevoked")
              : status === "expired"
                ? t("calls.link.statusStopped")
                : endsLater(info.expiresAt, now)
                  ? t("calls.link.statusWorksOn", { date: format.date(info.expiresAt), time: format.clock(info.expiresAt), count: maxIn(state) })
                  : t(endsTomorrow(info.expiresAt, now) ? "calls.link.statusWorksTomorrow" : "calls.link.statusWorks", { time: format.clock(info.expiresAt), count: maxIn(state) })}
          </p>
        </div>
      </div>

      {status === "open" && info.startsAt && <ScheduledCard info={info as LinkFacts & { startsAt: number }} url={url} />}

      {status === "open" && !url && (
        <p className="glass rounded-[18px] px-4 py-3 text-[13.5px] leading-relaxed text-muted-foreground">
          {mine ? t("calls.link.madeElsewhere") : t("calls.link.askAgain")}
        </p>
      )}

      {/* The link and the six ways to send it, as Invite has them, with sending it in a Parley chat first. */}
      {status === "open" && url && (
        <Arrive now={atOpen.share}>
          <ShareLinkPanel
            url={url}
            message={(u) => t(info.media === "video" ? "calls.link.messageVideo" : "calls.link.messageVoice", { url: u })}
            lead={{ key: "chat", label: t("calls.link.sendInChat"), tile: "metal", mark: <Send size={26} />, run: () => setPicking(true) }}
          />
        </Arrive>
      )}

      {status === "open" && mine && (
        <div className="glass flex items-center justify-between gap-3 rounded-[22px] px-4 py-3">
          <span className="flex min-w-0 items-center gap-2 text-[15px]">
            <ShieldCheck size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="truncate">{t("calls.approval.title")}</span>
          </span>
          <Switch checked={approvalOn} onChange={(v) => void changeApproval(v)} label={t("calls.approval.title")} />
        </div>
      )}

      {status === "open" && !inThis && (
        <Arrive now={atOpen.join}>
          <Button
            className="w-full"
            onClick={() => {
              onClose();
              router.push(`/call-room/${info.id}`);
            }}
          >
            {info.media === "video" ? <Video size={17} /> : <Phone size={17} />} {t("calls.link.joinCall")}
          </Button>
        </Arrive>
      )}
      {status === "open" && mine && (
        <Arrive now={atOpen.revoke}>
          <Button variant="danger" className="w-full" onClick={revoke}>
            <Link2Off size={16} /> {t("calls.link.revoke")}
          </Button>
        </Arrive>
      )}

      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <ForwardSheet
        open={picking}
        onClose={() => setPicking(false)}
        chatIds={[]}
        title={t("calls.link.sendTo")}
        onPick={(chatId) => {
          setPicking(false);
          if (!url) return;
          const sent = send(chatId, { kind: "text", body: t(info.media === "video" ? "calls.link.messageVideo" : "calls.link.messageVoice", { url }) });
          const to = state.chats.find((c) => c.id === chatId)?.name;
          toast(sent ? (to ? t("calls.link.sentTo", { name: to }) : t("calls.link.sentToChat")) : t("calls.link.cantSend"));
        }}
      />
    </div>
  );
}

// A link made for a call at a set time: when it starts, Add to calendar (Google Calendar's page, or a calendar file for any
// other app, both made on this device by lib/events.ts, with the link in them when this device has it), and this person's own
// reminder. Anyone who has the link sees it, not only its maker.
function ScheduledCard({ info, url }: { info: LinkFacts & { startsAt: number }; url: string | null }) {
  const { state, act, toast } = useApp();
  const { t, format } = useI18n();
  const remind = useLinkReminder();
  const current = useReminderFor(info.id);
  const now = useNow(30_000) ?? info.startsAt;
  const mine = info.creatorId === state.me.id;
  const creator = first(state.users[info.creatorId]?.name ?? t("calls.link.someone"));
  const video = info.media === "video";
  const title = mine ? t(video ? "calls.link.calendarVideoMine" : "calls.link.calendarVoiceMine") : t(video ? "calls.link.calendarVideo" : "calls.link.calendarVoice", { name: creator });
  const event: CalendarEvent = {
    id: info.id,
    title,
    startsAt: info.startsAt,
    endsAt: info.startsAt + EVENT_LENGTH_MS,
    ...(url ? { callUrl: url } : {}),
    note: t("calls.link.calendarNote"),
    ...(current?.content.before !== undefined ? { before: current.content.before } : { before: 15 }),
  };
  const started = info.startsAt <= now;
  const download = () => {
    const href = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = icsName(title);
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    toast(t("thread.event.calendar.saved"));
  };
  const pick = async (before: number | null) => {
    if (before === null) {
      if (current) act({ type: "unremind", id: current.id });
      return toast(t("chats.reminder.removed"));
    }
    const res = await remind({ id: info.id, startsAt: info.startsAt, media: info.media, creatorId: info.creatorId }, before, current);
    if (res === "locked") return toast(t("errors.chats.reminderLocked"));
    if (res === "past") return toast(t("chats.reminder.badTime"));
    toast(t("thread.event.remind.done", { when: beforeLabel(before, t) }));
  };
  const row = "focus-inset flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]";
  const choices: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...EVENT_REMINDERS.map((m) => ({ value: m, label: beforeLabel(m, t) }))];
  const picked = current?.content.before ?? null;
  return (
    <>
      <div data-link-scheduled className="flex flex-col gap-3">
        <div className="glass flex items-center gap-3.5 rounded-[20px] px-4 py-3.5">
          <span className="metal grid size-11 shrink-0 place-items-center rounded-[14px]" aria-hidden>
            <CalendarClock size={20} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-medium text-muted-foreground">{started ? t("calls.link.startedAt") : t("calls.link.startsAt")}</span>
            <span className="block truncate text-[16px] font-semibold" suppressHydrationWarning>
              {reminderWhen(info.startsAt, now, t, format)}
            </span>
          </span>
          {!started && (
            <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums" suppressHydrationWarning>
              {countdown(info.startsAt - now, format)}
            </span>
          )}
        </div>
        <ul className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
          <li>
            <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={row} data-calendar-google>
              <CalendarDays size={20} strokeWidth={1.8} aria-hidden className="shrink-0" />
              <span className="min-w-0 flex-1 text-[15.5px] font-medium">{t("thread.event.calendar.google")}</span>
              <ExternalLink size={16} aria-hidden className="shrink-0 text-muted-foreground" />
            </a>
          </li>
          <li>
            <button type="button" onClick={download} className={row} data-calendar-file>
              <Download size={20} strokeWidth={1.8} aria-hidden className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{t("thread.event.calendar.file")}</span>
              </span>
            </button>
          </li>
        </ul>
        {!started && (
          <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
            <p id={`remind-${info.id}`} className="flex items-center gap-2 text-[15px]">
              <AlarmClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
              {t("calls.link.remindLabel")}
            </p>
            <ChoiceRow chosen={String(picked)} labelledBy={`remind-${info.id}`} className="mt-2.5">
              {choices.map((c) => {
                const past = c.value !== null && info.startsAt - c.value * 60_000 < now + 30_000;
                return (
                  <button key={String(c.value)} type="button" role="radio" aria-checked={picked === c.value} data-pill-on={picked === c.value ? "" : undefined} disabled={past} onClick={() => void pick(c.value)} className={cn(choiceChip(picked === c.value), "disabled:opacity-40")}>
                    {c.label}
                  </button>
                );
              })}
            </ChoiceRow>
          </div>
        )}
        <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("calls.link.calendarPrivacy")}</p>
      </div>
    </>
  );
}

// "in 2 h", "in 5 min", in the language's own words.
function countdown(ms: number, format: ReturnType<typeof useI18n>["format"]): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return format.relative(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 48) return format.relative(hours, "hour");
  return format.relative(Math.round(hours / 24), "day");
}

// Names joined as the language joins a list ("Ben, Cy and Dee"), at most three, then "and 2 others".
export function listNames(names: string[], lang: string): string {
  const shown = names.length > 3 ? [...names.slice(0, 3), `+${names.length - 3}`] : names;
  try {
    return new Intl.ListFormat(lang, { style: "short", type: "conjunction" }).format(shown);
  } catch {
    return shown.join(", ");
  }
}

// A block that is there from the start, as it is; one that comes later folds in (Reveal).
function Arrive({ now, children }: { now: boolean; children: ReactNode }) {
  return now ? <>{children}</> : <Reveal>{children}</Reveal>;
}
