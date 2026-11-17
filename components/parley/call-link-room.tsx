"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Copy, Link2, Link2Off, Lock, LockKeyhole, MicOff, RotateCw, Share2, Users, X } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import type { CallLinkRoomInfo } from "@/lib/server/calls";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useApp, useGroupView } from "./provider";
import { Avatar, useNow } from "./ui";
import { CallButton, callGlow, CallHalo, CallHeader, CallStatusLine, ControlBar, EncryptedLine, EndButton, EndedActions, LabelledKey, MinimiseIcon, PoorConnection, ProblemNote, StreamView, TopButton } from "./call-screen";
import { problemDevice } from "./call-media";
import { GROUP_END_KEY, type GroupView } from "./group-call-controller";
import { CameraChips, callTiles, GroupControls, GroupEffects, GroupStage, type CallLayout } from "./group-call-screen";
import { copyText, shareLink, useCanShare, useKnownLink } from "./call-link-store";
import { CallLinkSheet, first, listNames, maxIn } from "./call-link";

// A call link's call, for its members and for guests (app/(app)/call-room, guest-call.tsx). Kept apart from the Calls list's
// link rows and sheet (call-link.tsx), so the Calls list doesn't load the call screen.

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
  const joinOnce = useEffectEvent(() => {
    if (!info.ok || started.current) return;
    started.current = true;
    // Rung into this room (people were added to a one-to-one call) and answered: the ring gives way to the join.
    if (group.phase === "incoming" && group.chatId === info.linkId) controller.reset();
    else if (group.phase === "live" || group.phase === "incoming") return;
    void controller.enterLink(info.linkId, title, hue, info.media, { camera: !cameraOff });
  });
  const ready = info.ok;
  useEffect(() => {
    joinOnce();
  }, [ready]);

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
  // Alone with the camera off: the link's picture in the middle (its mark for its maker, the maker's picture for anyone
  // else), as before the room opened, not a large empty tile.
  const solo = alone && !group.cameraOn && !group.sharing;
  const soloArt = info.mine ? (
    <span className="grid size-[156px] place-items-center rounded-full bg-(--call-card) md:size-[168px]">
      <Link2 size={52} strokeWidth={1.6} className="text-(--call-ink)" />
    </span>
  ) : (
    <CallHalo name={info.creator.name} hue={hue} photo={info.creator.photo} size={156} />
  );
  // Once others are in, the call is named after them ("Ben, Cy"), as a call that grew from a one-to-one call should be.
  const peerNames = others.length > 0 ? listNames(others.map((p) => { const u = state.users[p.id]; const n = first(u?.name ?? t("common.someone")); return u?.guest ? t("calls.guest.label", { name: n }) : n; }), lang) : "";
  const deviceStop = ended && group.endReason === "permission" && !!group.error;
  // Over: the name stays at the top, large, over how it ended, as on every call's end.
  const over = ended && !deviceStop && !admission;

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
      {/* Outside the call (waiting to be let in, or after it) and while alone in it, the link maker's colour lights the
          stage, as on every call. */}
      {(!inCall || solo) && <div aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out", ended ? "opacity-40" : "opacity-100")} style={{ background: callGlow(hue) }} />}
      <CallHeader
        large={solo || over}
        start={
          inCall && !guest ? (
            <TopButton label={t("calls.control.minimise")} onClick={() => router.push("/calls")}>
              <MinimiseIcon />
            </TopButton>
          ) : null
        }
        title={inCall ? (peerNames || title) : over ? title : undefined}
        status={
          over ? (
            <CallStatusLine className="truncate" text={statusText} running={false} />
          ) : inCall ? (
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
          solo={solo ? soloArt : undefined}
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
                  locked: group.locked,
                  onLock: (on) => {
                    void controller.setLocked(on).then((res) => toast(res.ok ? t(on ? "calls.lock.done" : "calls.lock.undone") : errorText(res)));
                  },
                }
              : undefined
          }
        />
      )}

      {/* A locked room, for everyone in it: nobody new comes in. Its maker can unlock it from here. It floats under the call's
          name, clear of the controls and of anyone asking to join, who stack above the controls. */}
      {inCall && group.locked && (
        <div className="absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+52px)] z-30 mx-auto flex w-fit max-w-[calc(100%-32px)] items-center gap-2 rounded-full bg-(--call-card)/95 py-1.5 ps-3 pe-1.5 text-[13.5px] shadow-[0_10px_28px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/[0.07] backdrop-blur-md" role="status" data-room-locked>
          <LockKeyhole size={14} strokeWidth={2.4} aria-hidden className="shrink-0 text-[#ffd666]" />
          <span className="min-w-0 truncate">
            <span className="font-semibold">{t("calls.lock.on")}</span>
            <span className="text-(--call-dim)"> · {t("calls.lock.onLine")}</span>
          </span>
          {info.mine ? (
            <button
              type="button"
              onClick={() => void controller.setLocked(false).then((res) => toast(res.ok ? t("calls.lock.undone") : errorText(res)))}
              className="h-8 shrink-0 rounded-full bg-white/[0.12] px-3 text-[13px] font-semibold transition-colors hover:bg-white/[0.2] focus-light"
            >
              {t("calls.lock.unlock")}
            </button>
          ) : (
            <span className="w-1.5" aria-hidden />
          )}
        </div>
      )}

      {!inCall && (
        <div className={cn("relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 text-center", over ? "pt-[calc(max(8px,env(safe-area-inset-top))+96px)]" : "pt-[calc(max(8px,env(safe-area-inset-top))+64px)]")}>
          {!over && (
            <div className="max-w-full">
              <h1 className="truncate text-[26px] font-semibold tracking-[-0.01em] md:text-[30px]">{title}</h1>
              {!deviceStop && (
                <p className="mt-1 text-[15px] text-(--call-dim)" role="status" aria-live="polite">
                  {statusText}
                </p>
              )}
            </div>
          )}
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
              soloArt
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
      <AnimatePresence>{effects && inCall && group.cameraOn && !group.sharing && <GroupEffects key="effects" onClose={() => setEffects(false)} />}</AnimatePresence>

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
