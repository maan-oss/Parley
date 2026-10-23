"use client";

import { useRouter } from "next/navigation";
import { answered } from "@/lib/i18n/errors";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as motion from "motion/react-m";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { BarChart3, Bell, BellOff, Camera, ChevronDown, CircleDashed, Lock, MessageCircle, MessageCircleQuestion, Mic, MoreHorizontal, Pencil, Plus, RotateCw, X, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { isLightStatus, statusBackground } from "@/lib/look";
import { COLLAGE_MIN, STATUS_VIDEO_MAX_BYTES, STATUS_VIDEO_TYPES, isLive } from "@/lib/status";
import type { Id, Status, StatusMeta, User } from "@/lib/types";
import { openDirect } from "@/app/actions";
import { useApp } from "./provider";
import { statusRingFade, progressSpring, ActionMenu, Avatar, Button, Empty, IconButton, spring, useNow } from "./ui";
import { ScrollPage } from "./shell";
import { useFileInput } from "./pickers";
import { PhotoComposer, TextComposer, VideoComposer, discardStatus, readVideo, retryStatus, usePendingStatuses, type PendingStatus, type PickedVideo, type TextStart } from "./status-composer";
import { CollageComposer } from "./status-collage";
import { VoiceComposer, WaveBars, type VoiceTake } from "./status-voice";
import { StatusViewer, StatusWords, useStatusTime } from "./status-viewer";
import { useI18n } from "./i18n";

// The Updates tab: My status, then the people with updates you haven't seen, the ones you have, and the
// people you've muted, folded away at the foot. Each person's picture is their newest update, in a ring with a
// segment for each of their updates: the metal for ones still to see, grey once seen.

// One person's live updates, oldest first.
interface Person {
  user: User;
  items: Status[];
  latest: Status;
  unseen: number;
}

type Reshare = StatusMeta["reshare"];
type Compose =
  | { mode: "text"; start?: TextStart }
  | { mode: "photo"; file: File; reshare?: Reshare }
  | { mode: "video"; video: PickedVideo; reshare?: Reshare }
  | { mode: "voice"; bg?: string; take?: VoiceTake; reshare?: Reshare }
  | { mode: "collage"; files: File[] }
  | null;

// What the list shows while the viewer is open and just after: the updates and people as they were when it
// opened. When it closes, the rings turn grey, and a moment later people move from Recent to Viewed.
interface Snapshot {
  seen: Set<Id> | null;
  recent: Set<Id>;
}

export function UpdatesScreen() {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const now = useNow(30_000);
  const pending = usePendingStatuses();
  const [compose, setCompose] = useState<Compose>(null);
  // The run of updates the viewer steps through, by id, so ones deleted or hidden while it's open drop out.
  const [viewing, setViewing] = useState<{ ids: Id[]; start: number; origin: { x: number; y: number; w: number; h: number } | null } | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [menu, setMenu] = useState<{ person: Person; anchor: { x: number; y: number } | null } | null>(null);
  const [showMuted, setShowMuted] = useState(false);
  const meId = state.me.id;

  // Updates last a day. The server drops them; the screen stops showing them on the minute too.
  const live = useMemo(() => (now === null ? state.statuses : state.statuses.filter((s) => isLive(s, now))), [state.statuses, now]);
  const mine = useMemo(() => live.filter((s) => s.userId === meId).sort((a, b) => a.createdAt - b.createdAt), [live, meId]);
  const people = useMemo(() => {
    const by = new Map<Id, Status[]>();
    for (const s of live) {
      if (s.userId === meId) continue;
      const list = by.get(s.userId);
      if (list) list.push(s);
      else by.set(s.userId, [s]);
    }
    const out: Person[] = [];
    for (const [id, items] of by) {
      const user = state.users[id];
      if (!user) continue;
      items.sort((a, b) => a.createdAt - b.createdAt);
      out.push({ user, items, latest: items[items.length - 1], unseen: items.filter((s) => !s.viewed).length });
    }
    return out.sort((a, b) => b.latest.createdAt - a.latest.createdAt);
  }, [live, state.users, meId]);
  const muted = useMemo(() => new Set(state.mutedUpdates ?? []), [state.mutedUpdates]);
  const isRecent = (p: Person) => p.unseen > 0 || !!snap?.recent.has(p.user.id);
  const recent = people.filter((p) => !muted.has(p.user.id) && isRecent(p));
  const seen = people.filter((p) => !muted.has(p.user.id) && !isRecent(p));
  const quiet = people.filter((p) => muted.has(p.user.id));
  const shownSeen = (s: Status) => s.viewed && !(snap?.seen && !snap.seen.has(s.id));

  // After the viewer has closed and the rings have turned, people settle into their sections.
  useEffect(() => {
    if (!snap || viewing || snap.seen) return;
    const id = window.setTimeout(() => setSnap(null), 800);
    return () => clearTimeout(id);
  }, [snap, viewing]);

  // Opening someone plays their updates from the first one not yet seen, then carries on through the people after
  // them. The viewer grows out of their picture. Read through a ref, so each row keeps the same handler.
  const sections = useRef({ recent, seen, quiet, live });
  useEffect(() => {
    sections.current = { recent, seen, quiet, live };
  });
  const open = useCallback((section: "recent" | "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => {
    const s = sections.current;
    const list = s[section];
    const at = list.findIndex((p) => p.user.id === personId);
    if (at === -1) return;
    const run = list.slice(at);
    const first = list[at].items.findIndex((x) => !x.viewed);
    setSnap({ seen: new Set(s.live.filter((x) => x.viewed).map((x) => x.id)), recent: new Set(s.recent.map((p) => p.user.id)) });
    setViewing({ ids: run.flatMap((p) => p.items.map((x) => x.id)), start: Math.max(0, first), origin: originOf(e) });
  }, []);
  const openMenu = useCallback((personId: Id, anchor: { x: number; y: number } | null) => {
    const s = sections.current;
    const person = [...s.recent, ...s.seen, ...s.quiet].find((p) => p.user.id === personId);
    if (person) setMenu({ person, anchor });
  }, []);
  const openMine = (e: ReactMouseEvent<HTMLElement>) => setViewing({ ids: mine.map((s) => s.id), start: 0, origin: originOf(e) });
  const closeViewer = () => {
    setViewing(null);
    setSnap((s) => (s ? { seen: null, recent: s.recent } : s));
  };

  const setMutedFor = (person: Person, value: boolean) => {
    act({ type: "muteUpdates", userId: person.user.id, value });
    toast(t(value ? "status.mutedToast" : "status.unmutedToast", { name: person.user.name.split(" ")[0] }));
  };
  const message = async (person: Person) => {
    let chatId = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(person.user.id) && c.memberIds.includes(meId))?.id;
    if (!chatId) {
      const res = await answered(() => openDirect(person.user.id));
      if (!res.ok) return;
      chatId = res.chatId;
    }
    router.push(`/chats/${chatId}`);
  };

  // One picker for photos and videos, wherever it's opened from. Two or more photos picked together make a collage.
  const videoProblem = (reason: "type" | "size" | "length" | "unreadable") => {
    if (reason === "type") toast(t("status.compose.videoType"));
    else if (reason === "size") toast(t("status.compose.videoSize", { size: t("common.size.megabytes", { n: STATUS_VIDEO_MAX_BYTES / 1024 / 1024 }) }));
    else if (reason === "length") toast(t("status.compose.lengthUnknown"));
    else toast(t("status.compose.unreadable"));
  };
  const choose = async (files: File[]) => {
    const photos = files.filter((f) => f.type.startsWith("image/"));
    if (photos.length >= COLLAGE_MIN) return setCompose({ mode: "collage", files: photos });
    const file = files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) return setCompose({ mode: "photo", file });
    const res = await readVideo(file);
    if (res.ok) return setCompose({ mode: "video", video: res.video });
    videoProblem(res.reason);
  };
  const media = useFileInput(`image/*,${STATUS_VIDEO_TYPES.join(",")}`, true, (files) => void choose([...files]));
  // The photos for a collage: from the Layout button, or more for a collage already open.
  const moreFor = useRef<((files: File[]) => void) | null>(null);
  const layoutPicker = useFileInput("image/*", true, (files) => {
    const list = [...files];
    const take = moreFor.current;
    moreFor.current = null;
    if (take) return take(list);
    setCompose({ mode: "collage", files: list });
  });
  // The clip's address is freed once the composer showing it has gone.
  useEffect(() => {
    const src = compose?.mode === "video" ? compose.video.src : null;
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [compose]);

  // Reshare an update that mentioned you, with whose it was: its words and look, or its picture, clip or sound, fetched
  // through the service worker (which opens it) and shared again as your own, under a key of your own.
  const reshare = useCallback(
    async (s: Status) => {
      const owner = state.users[s.userId];
      const from = { id: s.userId, name: owner?.name ?? t("common.someone") };
      setViewing(null);
      if (s.kind === "text") return setCompose({ mode: "text", start: { body: s.body, bg: s.bg, font: s.meta?.font, preview: s.meta?.preview, reshare: from } });
      try {
        const res = await fetch(s.body);
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (s.kind === "voice") return setCompose({ mode: "voice", bg: s.bg, take: { blob, duration: s.meta?.duration ?? 0, wave: s.meta?.wave ?? [] }, reshare: from });
        const type = blob.type || (s.kind === "video" ? "video/mp4" : "image/jpeg");
        const file = new File([blob], s.kind === "video" ? "status.mp4" : "status.jpg", { type });
        if (s.kind === "photo") return setCompose({ mode: "photo", file, reshare: from });
        const read = await readVideo(file);
        if (read.ok) return setCompose({ mode: "video", video: read.video, reshare: from });
        videoProblem(read.reason);
      } catch {
        toast(t("status.reshare.failed"));
      }
    },
    // The helpers above read the latest state when called.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.users, t, toast],
  );
  // From a mention note in a chat: /updates?view=<id> opens the update, /updates?reshare=<id> reshares it.
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get("reshare") ?? params.get("view");
    if (!id) return;
    const s = state.statuses.find((x) => x.id === id);
    if (!s) return;
    asked.current = true;
    router.replace("/updates");
    const person = state.statuses.filter((x) => x.userId === s.userId && isLive(x)).sort((a, b) => a.createdAt - b.createdAt);
    // Opened once the screen has drawn, as a tap on the update would.
    window.setTimeout(() => {
      if (s.meta?.undecryptable || !isLive(s)) return toast(t("status.reshare.gone"));
      if (params.has("reshare")) return void reshare(s);
      setViewing({ ids: person.map((x) => x.id), start: Math.max(0, person.findIndex((x) => x.id === s.id)), origin: null });
    }, 0);
  }, [state.statuses, reshare, router, toast, t]);

  // Off in Settings → Chats: this screen goes back to the chat list, and shows nothing meanwhile.
  const showUpdates = state.settings.showUpdates;
  useEffect(() => {
    if (!showUpdates) router.replace("/chats");
  }, [showUpdates, router]);
  if (!showUpdates) return null;

  const rows = (key: "recent" | "seen" | "quiet", section: Person[], dim = false) => (
    <ul role="list" className="md:mx-2">
      <AnimatePresence initial={false}>
        {section.map((p) => (
          <PersonRow key={p.user.id} section={key} person={p} dim={dim} now={now} seenKey={p.items.map((s) => (dim || shownSeen(s) ? "1" : "0")).join("")} onOpen={open} onMenu={openMenu} />
        ))}
      </AnimatePresence>
    </ul>
  );

  return (
    <>
      <header className="flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" onClick={() => (window.history.length > 1 ? router.back() : router.push("/chats"))} />
        <h1 className="min-w-0 flex-1 truncate text-[20px] leading-tight font-bold tracking-[-0.01em]">{t("chats.nav.updates")}</h1>
        <IconButton label={t("status.privacyButton")} icon={Lock} tone="glass" size="md" onClick={() => router.push("/settings/privacy#status")} />
      </header>
      <ScrollPage>
        {media.input}
        {layoutPicker.input}
        <MyStatusRow
          mine={mine}
          pending={pending}
          now={now}
          onView={openMine}
          onText={() => setCompose({ mode: "text" })}
          onMedia={() => media.open()}
        />

        <LayoutGroup>
          {recent.length > 0 && <SectionHeading>{t("status.recent")}</SectionHeading>}
          {recent.length > 0 && rows("recent", recent)}
          {seen.length > 0 && <SectionHeading>{t("status.viewed")}</SectionHeading>}
          {seen.length > 0 && rows("seen", seen)}

          {quiet.length > 0 && (
            <motion.div layout="position" transition={spring}>
              <button
                type="button"
                aria-expanded={showMuted}
                onClick={() => setShowMuted((v) => !v)}
                className="flex w-full items-center gap-2 px-5 pt-6 pb-2 text-start transition-colors hover:text-foreground md:px-6"
              >
                <span className="flex-1 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">{t("status.muted")}</span>
                <span className="text-[12.5px] font-medium text-muted-foreground tabular-nums">{quiet.length}</span>
                <ChevronDown size={16} aria-hidden className={cn("text-muted-foreground transition-transform duration-300", showMuted && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {showMuted && (
                  <motion.div key="muted" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                    {rows("quiet", quiet, true)}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </LayoutGroup>

        {people.length === 0 && (
          <Empty
            icon={CircleDashed}
            title={t("status.empty.title")}
            text={t("status.empty.text")}
            action={
              <Button onClick={() => setCompose({ mode: "text" })}>
                <Plus size={17} strokeWidth={2} /> {t("status.empty.add")}
              </Button>
            }
          />
        )}
      </ScrollPage>

      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu?.anchor}
        title={menu ? menu.person.user.name : undefined}
        items={
          menu
            ? [
                muted.has(menu.person.user.id)
                  ? { key: "unmute", label: t("status.unmute"), icon: Bell, onSelect: () => setMutedFor(menu.person, false) }
                  : { key: "mute", label: t("status.mute"), icon: BellOff, onSelect: () => setMutedFor(menu.person, true) },
                { key: "message", label: t("status.story.message", { name: menu.person.user.name.split(" ")[0] }), icon: MessageCircle, onSelect: () => void message(menu.person) },
              ]
            : []
        }
      />

      {viewing && <StatusViewer key={`${viewing.ids[0]}-${viewing.start}`} ids={viewing.ids} start={viewing.start} origin={viewing.origin} onClose={closeViewer} onReshare={(s) => void reshare(s)} />}

      <AnimatePresence>
        {compose?.mode === "text" && (
          <TextComposer
            key="text"
            start={compose.start}
            onClose={() => setCompose(null)}
            onMedia={() => media.open()}
            onLayout={() => layoutPicker.open()}
            onVoice={(bg) => setCompose({ mode: "voice", bg })}
          />
        )}
        {compose?.mode === "video" && <VideoComposer key={compose.video.src} video={compose.video} reshare={compose.reshare} onClose={() => setCompose(null)} onPickAnother={() => media.open()} />}
        {compose?.mode === "voice" && <VoiceComposer key="voice" initialBg={compose.bg} take={compose.take} reshare={compose.reshare} onClose={() => setCompose(null)} />}
        {compose?.mode === "collage" && (
          <CollageComposer
            key="collage"
            files={compose.files}
            onClose={() => setCompose(null)}
            onAddMore={(take) => {
              moreFor.current = take;
              layoutPicker.open();
            }}
          />
        )}
      </AnimatePresence>
      {compose?.mode === "photo" && <PhotoComposer key={`${compose.file.name}-${compose.file.lastModified}`} file={compose.file} reshare={compose.reshare} onClose={() => setCompose(null)} />}
    </>
  );
}

// The picture a tap was on, for the viewer to grow out of.
function originOf(e: ReactMouseEvent<HTMLElement>) {
  const el = e.currentTarget.querySelector<HTMLElement>("[data-status-thumb]");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

// A heading in the list. It moves with the rows (layout), and draws again only when its words change: a layout member that
// draws again makes every row in the group measure itself, which a long list shouldn't pay for on every change.
const SectionHeading = memo(function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <motion.h3 layout="position" transition={spring} className="px-5 pt-6 pb-2 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase md:px-6">
      {children}
    </motion.h3>
  );
});

// ----- The ring and the picture in it -----

// A ring with a segment for each update, starting at the top. A segment still to see is the theme's metal; once
// seen it unwinds to the grey under it. With `progress` it's an upload's progress instead, and `failed` turns it red.
function StatusRing({
  segments,
  size,
  progress = null,
  failed = false,
  children,
}: {
  segments: { id: Id; seen: boolean }[];
  size: number;
  progress?: number | null;
  failed?: boolean;
  children: ReactNode;
}) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const stroke = 2.5;
  const box = size + 10;
  const c = box / 2;
  const r = c - stroke / 2;
  const n = Math.max(1, segments.length);
  const gap = n > 1 ? Math.min(12, 150 / n) : 0;
  const arc = (from: number, to: number) => {
    const a = ((from - 90) * Math.PI) / 180;
    const b = ((to - 90) * Math.PI) / 180;
    const large = to - from > 180 ? 1 : 0;
    return `M ${c + r * Math.cos(a)} ${c + r * Math.sin(a)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(b)} ${c + r * Math.sin(b)}`;
  };
  const grey = "color-mix(in oklab, var(--foreground) 20%, transparent)";
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: box, height: box }}>
      <svg viewBox={`0 0 ${box} ${box}`} width={box} height={box} aria-hidden className={cn("absolute inset-0", progress !== null && progress < 0.02 && !failed && "animate-spin [animation-duration:1.4s]")}>
        <defs>
          <linearGradient id={`${gid}-m`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--metal-top)" }} />
            <stop offset=".55" style={{ stopColor: "var(--metal-mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--metal-bottom)" }} />
          </linearGradient>
        </defs>
        {progress !== null || failed ? (
          <>
            <circle cx={c} cy={c} r={r} fill="none" strokeWidth={stroke} style={{ stroke: failed ? "var(--danger)" : grey }} />
            {!failed && (
              <motion.circle
                cx={c}
                cy={c}
                r={r}
                fill="none"
                stroke={`url(#${gid}-m)`}
                strokeWidth={stroke}
                strokeLinecap="round"
                transform={`rotate(-90 ${c} ${c})`}
                initial={false}
                animate={{ pathLength: Math.max(0.12, progress ?? 0) }}
                transition={progressSpring}
              />
            )}
          </>
        ) : (
          segments.map((s, i) => {
            const from = (360 / n) * i + gap / 2;
            const to = (360 / n) * (i + 1) - gap / 2;
            const d = n === 1 ? undefined : arc(from, to);
            return (
              <g key={s.id}>
                {d ? <path d={d} fill="none" strokeWidth={stroke} strokeLinecap="round" style={{ stroke: grey }} /> : <circle cx={c} cy={c} r={r} fill="none" strokeWidth={stroke} style={{ stroke: grey }} />}
                {d ? (
                  <motion.path d={d} fill="none" stroke={`url(#${gid}-m)`} strokeWidth={stroke} strokeLinecap="round" initial={false} animate={{ pathLength: s.seen ? 0 : 1, opacity: s.seen ? 0 : 1 }} transition={statusRingFade} />
                ) : (
                  <motion.circle cx={c} cy={c} r={r} fill="none" stroke={`url(#${gid}-m)`} strokeWidth={stroke} transform={`rotate(-90 ${c} ${c})`} initial={false} animate={{ pathLength: s.seen ? 0 : 1, opacity: s.seen ? 0 : 1 }} transition={statusRingFade} />
                )}
              </g>
            );
          })
        )}
      </svg>
      {children}
    </span>
  );
}

// An update as a small round picture: the words on their background, the photo, a video's still frame, or a voice update's
// waveform on its colour. A text update that is only a sticker shows the sticker's question.
function StatusThumb({ status, size, dim = false, owner }: { status: Status; size: number; dim?: boolean; owner: Id }) {
  const coloured = status.kind === "text" || status.kind === "voice";
  const sticker = status.meta?.sticker;
  const light = isLightStatus(status.bg);
  return (
    <span
      data-status-thumb={owner}
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full transition-[opacity,filter] duration-300", dim && "opacity-55 saturate-50")}
      style={{ width: size, height: size, background: coloured ? statusBackground(status.bg) : "#12110f" }}
    >
      {status.kind === "text" ? (
        status.body ? (
          <span className="line-clamp-4 px-[14%]">
            <StatusWords status={status} scale={size / 300} />
          </span>
        ) : sticker ? (
          <span className={light ? "text-[#1d1b18]" : "text-white"}>{sticker.kind === "poll" ? <BarChart3 size={size * 0.4} strokeWidth={2} /> : <MessageCircleQuestion size={size * 0.4} strokeWidth={2} />}</span>
        ) : null
      ) : status.kind === "voice" ? (
        <span className={cn("flex flex-col items-center gap-0.5", light ? "text-[#1d1b18]" : "text-white")}>
          <Mic size={size * 0.3} strokeWidth={2} />
          {status.meta?.wave && <WaveBars wave={status.meta.wave.filter((_, i) => i % 4 === 0)} progress={1} light={light} className="h-[22%] w-[60%] gap-[1.5px] [&>span]:w-[2px]" />}
        </span>
      ) : (
        <>
          {status.meta?.thumb && <span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-[2px]" style={{ backgroundImage: `url(${status.meta.thumb})` }} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={status.kind === "video" ? status.meta?.poster : status.body} alt="" draggable={false} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        </>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_0_rgb(255_255_255/0.18)]" />
    </span>
  );
}

// ----- My status -----

function MyStatusRow({
  mine,
  pending,
  now,
  onView,
  onText,
  onMedia,
}: {
  mine: Status[];
  pending: PendingStatus[];
  now: number | null;
  onView: (e: ReactMouseEvent<HTMLElement>) => void;
  onText: () => void;
  onMedia: () => void;
}) {
  const { state } = useApp();
  const { t, locale, errorText } = useI18n();
  const when = useStatusTime();
  const me = state.me;
  const failed = pending.filter((p) => p.error);
  // A network failure is worth another try; anything else (a video still too big once made smaller) says why.
  const reason = failed[0]?.error;
  const lasting = !!reason?.code && reason.code !== "network";
  const going = pending.find((p) => !p.error);
  const shown = failed[0] ?? going;
  const latest = mine[mine.length - 1];
  const percent = going ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(going.progress) : "";

  const subtitle = failed.length ? (
    <span className="text-(--danger)" data-status-error={reason?.code ?? "unknown"}>
      {lasting && reason ? errorText(reason) : t("status.mine.failed")}
    </span>
  ) : going ? (
    t("status.mine.sending", { percent })
  ) : mine.length ? (
    t("status.mine.summary", { count: mine.length, time: when(latest.createdAt, now) })
  ) : (
    t("status.mine.tapToAdd")
  );
  const label = failed.length ? t("status.mine.retryLabel") : mine.length ? t("status.mine.label", { count: mine.length }) : t("status.mine.add");

  const picture = shown ? (
    <StatusRing segments={[]} size={52} progress={shown.error ? null : shown.progress} failed={!!shown.error}>
      <span data-status-thumb={me.id} className="relative grid size-[52px] place-items-center overflow-hidden rounded-full bg-[#12110f]" style={shown.kind === "voice" ? { background: statusBackground(shown.bg ?? "") } : undefined}>
        {shown.preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown.preview} alt="" className="size-full object-cover" />
        ) : (
          <Mic size={20} strokeWidth={2} className={isLightStatus(shown.bg) ? "text-[#1d1b18]" : "text-white"} />
        )}
        {shown.error && (
          <span className="absolute inset-0 grid place-items-center bg-black/45 text-white">
            <RotateCw size={20} strokeWidth={2.2} />
          </span>
        )}
      </span>
    </StatusRing>
  ) : latest ? (
    <StatusRing segments={mine.map((s) => ({ id: s.id, seen: true }))} size={52}>
      <StatusThumb status={latest} size={52} owner={me.id} />
    </StatusRing>
  ) : (
    <span className="grid size-[62px] place-items-center">
      <span data-status-thumb={me.id} className="block rounded-full">
        <Avatar name={me.name} hue={me.hue} photo={me.photo} size={54} />
      </span>
    </span>
  );

  return (
    <div className="group relative flex items-center gap-1 px-3 md:mx-2 md:rounded-2xl md:px-1">
      <button
        type="button"
        onClick={(e) => {
          if (failed.length) return failed.forEach((p) => retryStatus(p.key));
          if (mine.length) return onView(e);
          onText();
        }}
        aria-label={label}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-2 text-start transition-colors outline-none hover:bg-foreground/[0.04] active:bg-foreground/[0.06]"
      >
        <span className="relative shrink-0">{picture}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold">{t("status.mine.title")}</span>
          <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground tabular-nums">
            {subtitle}
          </span>
        </span>
      </button>
      {/* The badge on the picture adds another update; it sits beside the row's button, so both are real buttons. */}
      <motion.button
        type="button"
        aria-label={t("status.mine.addMore")}
        title={t("status.mine.addMore")}
        onClick={onText}
        whileTap={{ scale: 0.86 }}
        className="metal hit-area absolute start-[56px] bottom-[11px] grid size-[22px] place-items-center rounded-full ring-[2.5px] ring-background md:start-[52px]"
      >
        <Plus size={13} strokeWidth={2.6} />
      </motion.button>
      {failed.length > 0 ? (
        <IconButton label={t("status.mine.discard")} icon={X} tone="ghost" size="md" onClick={() => failed.forEach((p) => discardStatus(p.key))} />
      ) : (
        <>
          <IconButton label={t("status.compose.photoOrVideo")} icon={Camera} tone="ghost" size="md" onClick={onMedia} />
          <IconButton label={t("status.newText")} icon={Pencil} tone="ghost" size="md" onClick={onText} />
        </>
      )}
    </div>
  );
}

// ----- Someone else -----

// One person's row. It draws again only when what it shows changes (their updates, how each is seen, the minute), so a
// long list stays quick while messages and presence change around it.
const PersonRow = memo(
  function PersonRow({
    section,
    person,
    dim,
    now,
    seenKey,
    onOpen,
    onMenu,
  }: {
    section: "recent" | "seen" | "quiet";
    person: Person;
    dim: boolean;
    now: number | null;
    // Whether each update shows as seen, one digit each.
    seenKey: string;
    onOpen: (section: "recent" | "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => void;
    onMenu: (personId: Id, anchor: { x: number; y: number } | null) => void;
  }) {
    const { t, dir } = useI18n();
    const when = useStatusTime();
    const { user, latest: s, items } = person;
    const sticker = s.meta?.sticker;
    const what = s.meta?.undecryptable
      ? t("thread.waiting")
      : s.kind === "photo"
        ? s.meta?.collage
          ? t("status.tile.collage")
          : t("status.tile.photo")
        : s.kind === "video"
          ? t("status.tile.video")
          : s.kind === "voice"
            ? t("status.tile.voice")
            : s.body || (sticker?.kind === "question" ? sticker.prompt : sticker?.kind === "poll" ? sticker.question : "");
    const label = items.length > 1 ? t("status.tile.labelMany", { name: user.name, what, count: items.length }) : t("status.tile.label", { name: user.name, what });
    return (
      <motion.li
        layout="position"
        layoutId={`status-person-${user.id}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={spring}
      >
        <div
          className="group flex items-center gap-1 px-3 select-none [-webkit-touch-callout:none] md:rounded-2xl md:px-1"
          onContextMenu={(e) => {
            e.preventDefault();
            onMenu(user.id, { x: e.clientX, y: e.clientY });
          }}
        >
          <button
            type="button"
            onClick={(e) => onOpen(section, user.id, e)}
            aria-label={label}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-1.5 text-start transition-colors outline-none hover:bg-foreground/[0.04] active:bg-foreground/[0.06]"
          >
            <StatusRing segments={items.map((it, i) => ({ id: it.id, seen: seenKey[i] === "1" }))} size={52}>
              <StatusThumb status={s} size={52} dim={dim} owner={user.id} />
            </StatusRing>
            <span className={cn("min-w-0 flex-1 transition-opacity duration-300", dim && "opacity-60")}>
              <span className="block truncate text-[15.5px] font-semibold">{user.name}</span>
              <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
                {when(s.createdAt, now)}
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label={t("status.tile.more", { name: user.name })}
            title={t("status.tile.more", { name: user.name })}
            aria-haspopup="menu"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              onMenu(user.id, { x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
            className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,opacity] duration-fast hover:bg-foreground/[0.07] hover:text-foreground md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          >
            <MoreHorizontal size={19} />
          </button>
        </div>
      </motion.li>
    );
  },
  (a, b) =>
    a.section === b.section &&
    a.dim === b.dim &&
    a.now === b.now &&
    a.seenKey === b.seenKey &&
    a.onOpen === b.onOpen &&
    a.onMenu === b.onMenu &&
    a.person.user.id === b.person.user.id &&
    a.person.user.name === b.person.user.name &&
    a.person.user.photo === b.person.user.photo &&
    a.person.user.hue === b.person.user.hue &&
    a.person.items.length === b.person.items.length &&
    a.person.items.every((s, i) => s === b.person.items[i]),
);
