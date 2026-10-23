"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Copy, Link2, Link2Off, Lock, MicOff, Phone, RotateCw, Send, Share2, ShieldCheck, Users, Video, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { sameDay } from "@/lib/format";
import type { CallLinkInfo, CallLog, CallMedia, Id } from "@/lib/types";
import type { CallLinkRoomInfo } from "@/lib/server/calls";
import { newCallLink, revokeCallLink, setLinkApproval } from "@/app/actions";
import { Tilt } from "@/components/marketing/motion-kit";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Avatar, Button, Group, Reveal, Row, Segmented, Sheet, Switch, useNow, ConfirmSheet } from "./ui";
import { ForwardSheet } from "./pickers";
import { CallButton, CallHalo, CallHeader, CallStatusLine, ControlBar, EncryptedLine, EndButton, EndedActions, LabelledKey, MinimiseIcon, PoorConnection, ProblemNote, StreamView, TopButton } from "./call-screen";
import { problemDevice } from "./call-media";
import { GROUP_END_KEY, type GroupView } from "./group-call-controller";
import { CameraChips, callTiles, GroupControls, GroupEffects, GroupStage, type CallLayout } from "./group-call-screen";
import { copyText, linkUrl, rememberLink, shareLink, useCanShare, useKnownLink } from "./call-link-store";

// How many people a call holds: PARLEY_CALL_MAX on the server, which the state carries (lib/server/sfu.ts).
const maxIn = (state: { callMax?: number }) => state.callMax ?? 16;

type LinkStatus = "open" | "expired" | "revoked";

export function linkStatus(info: Pick<CallLinkInfo, "expiresAt" | "endedAt">, now: number): LinkStatus {
  if (info.endedAt) return "revoked";
  return info.expiresAt <= now ? "expired" : "open";
}

// A link made late in the day works into tomorrow, and its texts say so: "until tomorrow, 3:45 pm".
const endsTomorrow = (at: number, now: number) => !sameDay(at, now);

const first = (name: string) => name.split(" ")[0];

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
export function NewCallLinkRow({ onClick }: { onClick: () => void }) {
  const t = useI18n().t;
  return (
    <Tilt max={3} className="mx-5 mt-4 md:mx-6">
      <button
        type="button"
        onClick={onClick}
        className="group glass-strong scroll-rise focus-inset flex w-full items-center gap-3.5 rounded-[24px] p-4 text-start transition-[transform,background-color] duration-200 hover:bg-foreground/[0.03] active:scale-[0.985]"
      >
        <span className="grid size-12 shrink-0 place-items-center transition-transform duration-200 group-active:scale-95">
          <span className="metal-sheen grid size-12 place-items-center rounded-full">
            <Link2 size={21} strokeWidth={1.9} />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold">{t("calls.link.new")}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{t("calls.link.newHint")}</span>
        </span>
      </button>
    </Tilt>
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
  const detail =
    status === "revoked"
      ? t("calls.link.detailRevoked")
      : status === "expired"
        ? t("calls.link.detailExpired")
        : live && live.count > 0
          ? t("calls.link.detailInCall", { count: live.count })
          : endsTomorrow(call.link.expiresAt, now)
            ? t("calls.link.detailWorksTomorrow", { time: until })
            : t("calls.link.detailWorks", { time: until });
  const from = creator?.name ?? t("calls.link.someone");
  return (
    <div
      className="group flex items-center gap-3.5 px-5 py-2.5 transition-colors hover:bg-foreground/[0.04] md:rounded-2xl md:px-3"
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(e.clientX, e.clientY);
      }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-start"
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
          className={cn("h-9 shrink-0 rounded-full px-4 text-[14px] font-semibold transition-transform active:scale-95", elsewhere ? "bg-(--call-accept) text-white" : "metal")}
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
  const { state, toast } = useApp();
  const { t, errorText } = useI18n();
  const [media, setMedia] = useState<CallMedia>("video");
  const [approval, setApproval] = useState(false);
  const [creating, setCreating] = useState(false);
  const [made, setMade] = useState<{ linkId: Id; media: CallMedia; expiresAt: number } | null>(null);

  // A fresh sheet for each new link.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setMade(null);
      setMedia("video");
      setApproval(false);
    }
  }

  const id = linkId ?? made?.linkId ?? null;
  const entry = id ? state.calls.find((c) => c.link?.id === id) : undefined;
  const info: LinkFacts | null = entry?.link
    ? { ...entry.link, media: entry.media }
    : made
      ? { id: made.linkId, creatorId: state.me.id, expiresAt: made.expiresAt, media: made.media, ...(approval ? { approval: true } : {}) }
      : (fallback ?? null);

  const create = async () => {
    setCreating(true);
    const res = await newCallLink(media, approval);
    setCreating(false);
    if (!res.ok) return toast(errorText(res));
    rememberLink(res.linkId, linkUrl(res.token));
    setMade({ linkId: res.linkId, media: res.media, expiresAt: res.expiresAt });
  };

  return (
    <Sheet open={open} onClose={onClose} title={info ? (info.media === "video" ? t("calls.link.videoTitle") : t("calls.link.voiceTitle")) : t("calls.link.new")}>
      {info ? (
        <LinkDetails info={info} onClose={onClose} />
      ) : (
        <div className="flex flex-col gap-5 px-5 pt-2 pb-6">
          <div className="flex items-center gap-4">
            <LinkMark media={media} size={56} />
            <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("calls.link.explain", { count: maxIn(state) })}</p>
          </div>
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
          <Group className="mb-0">
            <Row icon={ShieldCheck} title={t("calls.approval.title")} subtitle={t("calls.approval.sub")} chevron={false} trailing={<Switch checked={approval} onChange={setApproval} label={t("calls.approval.title")} />} />
          </Group>
          <Button className="w-full" disabled={creating} onClick={() => void create()}>
            <Link2 size={17} /> {creating ? t("calls.link.creating") : t("calls.link.create")}
          </Button>
        </div>
      )}
    </Sheet>
  );
}

function LinkDetails({ info, onClose }: { info: LinkFacts; onClose: () => void }) {
  const { state, toast, send } = useApp();
  const group = useGroupView();
  const { t, format, lang, errorText } = useI18n();
  const router = useRouter();
  const url = useKnownLink(info.id);
  const canShare = useCanShare();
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

  const copy = async () => {
    if (!url) return;
    toast((await copyText(url)) ? t("calls.link.copied") : t("calls.link.copyFailedSelect"));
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

  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      <div className="flex items-center gap-3.5">
        <LinkMark media={info.media} size={52} />
        <div className="min-w-0">
          <p className="text-[15.5px] font-semibold">{mine ? t("calls.link.yours") : t("calls.link.theirs", { name: first(state.users[info.creatorId]?.name ?? t("common.someone")) })}</p>
          <p className={cn("text-[13.5px]", status === "open" ? "text-muted-foreground" : "text-(--danger)")} role="status">
            {status === "revoked"
              ? t("calls.link.statusRevoked")
              : status === "expired"
                ? t("calls.link.statusExpired")
                : t(endsTomorrow(info.expiresAt, now) ? "calls.link.statusWorksTomorrow" : "calls.link.statusWorks", { time: format.clock(info.expiresAt), count: maxIn(state) })}
          </p>
        </div>
      </div>

      {status === "open" &&
        (url ? (
          <div className="glass rounded-[18px] px-4 py-3">
            <p className="text-[12px] font-medium text-muted-foreground">{t("calls.link.field")}</p>
            <p data-call-link={url} dir="ltr" className="mt-0.5 text-[14.5px] leading-snug break-all select-all">
              {url}
            </p>
          </div>
        ) : (
          <p className="glass rounded-[18px] px-4 py-3 text-[13.5px] leading-relaxed text-muted-foreground">
            {mine ? t("calls.link.madeElsewhere") : t("calls.link.askAgain")}
          </p>
        ))}

      {status === "open" && url && (
        <Reveal>
          <Group className="mb-0">
            <Row icon={Send} title={t("calls.link.sendInChat")} chevron={false} onClick={() => setPicking(true)} />
            <Row icon={Copy} title={t("calls.link.copy")} chevron={false} onClick={() => void copy()} />
            {canShare && <Row icon={Share2} title={t("calls.link.share")} chevron={false} onClick={() => void shareLink(url, info.media, lang)} />}
          </Group>
        </Reveal>
      )}

      {status === "open" && mine && (
        <Group className="mb-0">
          <Row icon={ShieldCheck} title={t("calls.approval.title")} subtitle={t("calls.approval.sub")} chevron={false} trailing={<Switch checked={approvalOn} onChange={(v) => void changeApproval(v)} label={t("calls.approval.title")} />} />
        </Group>
      )}

      {status === "open" && !inThis && (
        <Reveal>
          <Button
            className="w-full"
            onClick={() => {
              onClose();
              router.push(`/call-room/${info.id}`);
            }}
          >
            {info.media === "video" ? <Video size={17} /> : <Phone size={17} />} {t("calls.link.joinCall")}
          </Button>
        </Reveal>
      )}
      {status === "open" && mine && (
        <Reveal>
          <Button variant="danger" className="w-full" onClick={revoke}>
            <Link2Off size={16} /> {t("calls.link.revoke")}
          </Button>
        </Reveal>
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

// Names joined as the language joins a list ("Ben, Cy and Dee"), at most three, then "and 2 others".
function listNames(names: string[], lang: string): string {
  const shown = names.length > 3 ? [...names.slice(0, 3), `+${names.length - 3}`] : names;
  try {
    return new Intl.ListFormat(lang, { style: "short", type: "conjunction" }).format(shown);
  } catch {
    return shown.join(", ");
  }
}

// ----- The call -----

// A call link's room: the same call as a group call, for whoever holds the link.
// `guest`: this person joined without an account (lib/server/guests.ts). They have no Calls to go back to and no link to
// look after: leaving, cancelling or finishing calls `onLeave` instead, and there's no minimise or link details.
export function CallLinkRoom({ info, cameraOff = false, guest = false, onLeave }: { info: CallLinkRoomInfo; cameraOff?: boolean; guest?: boolean; onLeave?: () => void }) {
  const { state, groupController: controller, toast } = useApp();
  const group = useGroupView();
  const { t, format, lang, errorText } = useI18n();
  const router = useRouter();
  const now = useNow(1000);
  const [closed, setClosed] = useState<GroupView["error"]>(null);
  const [people, setPeople] = useState(false);
  // Where leaving goes: back to Calls, or for a guest, out of Parley.
  const leave = () => (guest && onLeave ? onLeave() : router.replace("/calls"));
  const [layout, setLayout] = useState<CallLayout>("grid");
  const started = useRef(false);
  const linkId = info.ok ? info.linkId : null;
  const url = useKnownLink(linkId);
  const canShare = useCanShare();
  const [details, setDetails] = useState(false);
  const [effects, setEffects] = useState(false);
  const onThis = !!linkId && group.room === "link" && group.chatId === linkId;
  // Waiting to be let in ("Require approval to join"), or turned away: the call hasn't been joined yet.
  const admission = onThis && group.phase === "live" ? group.admission : null;
  const inCall = onThis && group.phase === "live" && !admission;
  const ended = onThis && group.phase === "ended";
  // The link's maker, in its room: "Require approval to join" as it is now, changed from the list of people.
  const [approval, setApprovalShown] = useState(info.ok && info.approval);
  const elsewhere = !onThis && group.phase === "live";
  const title = info.ok ? (info.mine ? t("calls.room.yours") : t("calls.room.theirs", { name: first(info.creator.name) })) : t("calls.link.title");
  const hue = info.ok ? info.creator.hue : 210;

  // Joins once, when the screen opens. Coming back from the minimised bar finds the call already going, and a
  // call that then ends stays ended here rather than joining again.
  useEffect(() => {
    if (!info.ok || started.current) return;
    started.current = true;
    // Rung into this room (people were added to a one-to-one call) and answered: the ring gives way to the join.
    if (group.phase === "incoming" && group.chatId === info.linkId) controller.reset();
    else if (group.phase === "live" || group.phase === "incoming") return;
    void controller.enterLink(info.linkId, title, hue, info.media, { camera: !cameraOff });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info.ok]);

  // Leaving the screen while waiting to be let in takes the request back. (A call that has been joined goes on in the
  // call bar instead.)
  useEffect(
    () => () => {
      const v = controller.getView();
      if (v.room === "link" && v.chatId === linkId && v.admission) void controller.cancelWaiting();
    },
    [controller, linkId],
  );

  if (!info.ok) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-5 overflow-hidden bg-(--call-stage) px-8 text-center text-white">
        <span className="relative grid size-16 place-items-center rounded-[22px] bg-(--call-key)">
          <Link2Off size={28} strokeWidth={1.6} />
        </span>
        <div className="relative max-w-[34ch]">
          <h1 className="text-[22px] font-semibold tracking-[-0.01em]">{t("calls.room.cantJoin")}</h1>
          <p role="alert" className="mt-2 text-[15px] leading-relaxed text-(--call-dim)">{errorText(info)}</p>
        </div>
        <button onClick={leave} className="relative h-12 rounded-full bg-white px-8 text-[15px] font-semibold text-(--call-stage) transition-transform active:scale-[0.97] focus-light">
          {t("calls.backToCalls")}
        </button>
      </div>
    );
  }

  const elapsed = group.startedAt && now ? Math.max(0, Math.floor((now - group.startedAt) / 1000)) : 0;
  const others = inCall ? group.peers : [];
  const tiles = callTiles(group, inCall, { name: t("common.you"), full: state.me.name, hue: state.me.hue, photo: state.me.photo }, state.users, {
    someone: t("common.someone"),
    connecting: t("calls.status.connecting"),
    failed: t("calls.tile.failed"),
    guest: (name) => t("calls.guest.label", { name }),
  });
  const alone = inCall && others.length === 0;
  // Once others are in, the call is named after them ("Ben, Cy"), as a call that grew from a one-to-one call should be.
  const peerNames = others.length > 0 ? listNames(others.map((p) => { const u = state.users[p.id]; const n = first(u?.name ?? t("common.someone")); return u?.guest ? t("calls.guest.label", { name: n }) : n; }), lang) : "";
  const deviceStop = ended && group.endReason === "permission" && !!group.error;

  const removedBy = ended && group.endReason === "removed" ? (group.removedBy ? (state.users[group.removedBy]?.name ?? info.creator.name) : info.creator.name) : null;
  const statusText = (() => {
    if (elsewhere) return t("calls.status.elsewhere");
    if (removedBy) return t("group-call.end.removed", { name: removedBy });
    if (ended) return group.error && !problemDevice(group.error) ? errorText(group.error) : t(GROUP_END_KEY[group.endReason ?? ""] ?? "calls.status.ended");
    if (admission === "waiting") return t("calls.waitRoom.waiting", { name: first(info.creator.name) });
    if (admission === "denied") return t("calls.waitRoom.denied", { name: first(info.creator.name) });
    if (inCall) return alone ? t("calls.room.waiting") : format.callDuration(elapsed) || t("calls.status.connected");
    return t("calls.status.joining");
  })();

  const copy = async () => {
    if (url) toast((await copyText(url)) ? t("calls.link.copied") : t("calls.link.copyFailed"));
  };
  const retry = () => {
    controller.reset();
    void controller.enterLink(info.linkId, title, hue, info.media);
  };
  const pill = inCall && group.error && group.error !== closed ? group.error : null;

  return (
    <div className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-(--call-stage) text-white select-none">
      <CallHeader
        start={
          inCall && !guest ? (
            <TopButton label={t("calls.control.minimise")} onClick={() => router.push("/calls")}>
              <MinimiseIcon />
            </TopButton>
          ) : null
        }
        title={inCall ? (peerNames || title) : undefined}
        status={
          inCall ? (
            <>
              <Lock size={11} strokeWidth={2.5} className="shrink-0" role="img" aria-label={t("calls.screen.encrypted")} />
              <CallStatusLine className="truncate tabular-nums" text={group.reconnecting ? t("calls.status.reconnecting") : statusText} running={inCall && !alone && !ended && !elsewhere && !group.reconnecting} />
            </>
          ) : (
            <EncryptedLine className="pt-2.5" />
          )
        }
        end={
          <>
            {!guest && (
              <TopButton label={t("calls.room.details")} onClick={() => setDetails(true)}>
                <Link2 size={19} />
              </TopButton>
            )}
            {inCall && (
              <TopButton label={t("calls.participants.open")} onClick={() => setPeople(true)}>
                <Users size={19} strokeWidth={2.1} />
              </TopButton>
            )}
            {inCall && <CameraChips onEffects={() => setEffects(true)} />}
          </>
        }
      />
      {inCall && group.quality === "poor" && !group.reconnecting && <PoorConnection className="absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+60px)] z-20" />}

      {inCall && (
        <GroupStage
          tiles={tiles}
          others={[]}
          people={people}
          onPeople={setPeople}
          layout={layout}
          host={
            info.mine
              ? {
                  approval,
                  onApproval: (on) => {
                    setApprovalShown(on);
                    void controller.setApproval(on).then((res) => {
                      if (res.ok) return;
                      setApprovalShown(!on);
                      toast(errorText(res));
                    });
                  },
                }
              : undefined
          }
        />
      )}

      {!inCall && (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 pt-[calc(max(8px,env(safe-area-inset-top))+64px)] text-center">
          <div className="max-w-full">
            <h1 className="truncate text-[26px] font-semibold tracking-[-0.01em] md:text-[30px]">{title}</h1>
            {!deviceStop && (
              <p className="mt-1 text-[15px] text-(--call-dim)" role="status" aria-live="polite">
                {statusText}
              </p>
            )}
            {admission && <p className="mt-0.5 text-[13.5px] text-(--call-dim)">{admission === "waiting" ? t("calls.waitRoom.note") : t("calls.waitRoom.deniedNote")}</p>}
          </div>
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-6 py-6">
            {admission && group.cameraOn && group.localStream ? (
              // Waiting with the camera on: their own picture, as it will go into the call, with whose call it is on it.
              <div className="relative aspect-[3/4] h-full max-h-[min(52dvh,440px)] min-h-[200px] overflow-hidden rounded-[28px] bg-(--call-card) shadow-[0_24px_60px_-28px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.08]">
                <StreamView stream={group.localStream} muted mirror fit="cover" className="absolute inset-0 size-full" />
                <span className="absolute start-3 bottom-3 flex max-w-[calc(100%-24px)] items-center gap-2 rounded-full bg-black/45 py-1 ps-1 pe-3 backdrop-blur-md">
                  <Avatar name={info.creator.name} hue={hue} photo={info.creator.photo} size={26} />
                  <span className="truncate text-[13px] font-medium">{title}</span>
                </span>
              </div>
            ) : info.mine ? (
              <span className="grid size-[156px] place-items-center rounded-full bg-(--call-card) md:size-[168px]">
                <Link2 size={52} strokeWidth={1.6} className="text-(--call-ink)" />
              </span>
            ) : (
              <CallHalo name={info.creator.name} hue={hue} photo={info.creator.photo} size={156} ringing={admission === "waiting"} />
            )}
            {deviceStop && group.error && <ProblemNote problem={group.error} className="w-full max-w-[400px]" />}
          </div>
        </div>
      )}

      {/* Alone in the room: how to get people in, right where the call will be. (Someone asking to join takes its place.) */}
      {alone && group.lobby.length === 0 && (
        <div className="relative z-20 mx-auto mt-2 w-[calc(100%-32px)] max-w-[420px] rounded-[18px] bg-(--call-card) p-4 ring-1 ring-white/[0.06]">
          <p className="text-[15px] font-semibold">{t("calls.room.alone")}</p>
          <p className="mt-1 text-[13.5px] leading-relaxed text-(--call-dim)">
            {url ? t("calls.room.anyone", { count: maxIn(state) }) : info.mine ? t("calls.room.shareFromDevice") : t("calls.room.anyoneShort")}
          </p>
          {url && (
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => void copy()} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[14px] font-semibold text-(--call-stage) active:scale-[0.98]">
                <Copy size={16} /> {t("calls.link.copy")}
              </button>
              {canShare && (
                <button type="button" onClick={() => void shareLink(url, info.media, lang)} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-(--call-key) text-[14px] font-semibold hover:bg-(--call-key-hover) active:scale-[0.98]">
                  <Share2 size={16} /> {t("common.share")}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {pill && (
        <div className="relative z-20 mx-auto mt-2 w-[calc(100%-32px)] max-w-[420px]">
          <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
        </div>
      )}

      {inCall && <GroupControls onPeople={() => setPeople(true)} layout={layout} onLayout={setLayout} />}
      {effects && inCall && group.cameraOn && !group.sharing && <GroupEffects onClose={() => setEffects(false)} />}

      {/* Waiting to be let in: the microphone and camera can be set before joining, and Cancel gives up. Turned away:
          Ask again, or Done. */}
      {admission === "waiting" && (
        <ControlBar>
          {info.media === "video" && <CallButton label={group.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")} icon={Video} on={group.cameraOn} onClick={() => controller.toggleCamera()} />}
          <CallButton label={group.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={MicOff} on={group.muted} pressed={group.muted} onClick={() => controller.toggleMute()} />
          <EndButton
            label={t("common.cancel")}
            onClick={() => {
              void controller.cancelWaiting();
              leave();
            }}
          />
        </ControlBar>
      )}
      {admission === "denied" && (
        <div className="relative z-20 flex items-start justify-center gap-6 px-4 pt-2 pb-[max(32px,env(safe-area-inset-bottom))] md:gap-10">
          <LabelledKey
            label={t("common.done")}
            tone="light"
            onClick={() => {
              void controller.cancelWaiting();
              leave();
            }}
          >
            <X size={28} strokeWidth={2.2} aria-hidden />
          </LabelledKey>
          <LabelledKey label={t("calls.waitRoom.askAgain")} tone="accept" onClick={() => void controller.askAgain()}>
            <RotateCw size={26} strokeWidth={2.2} aria-hidden />
          </LabelledKey>
        </div>
      )}

      {ended && (
        <EndedActions
          onDone={() => {
            controller.reset();
            leave();
          }}
          again={deviceStop ? { label: t("calls.end.tryAgain"), onClick: retry } : undefined}
        />
      )}
      {elsewhere && (
        <div className="relative z-20 flex justify-center pb-[max(28px,env(safe-area-inset-bottom))]">
          <button onClick={() => router.replace("/calls")} className="metal h-12 rounded-full px-8 text-[15px] font-semibold">
            {t("calls.backToCalls")}
          </button>
        </div>
      )}

      <CallLinkSheet
        open={details}
        onClose={() => setDetails(false)}
        linkId={info.linkId}
        fallback={{ id: info.linkId, creatorId: info.creator.id, expiresAt: info.expiresAt, media: info.media }}
      />
    </div>
  );
}
