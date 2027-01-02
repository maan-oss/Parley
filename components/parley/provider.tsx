"use client";

import { withCards } from "@/lib/contact-cards";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { clockOffset, learnServerTime, serverNow } from "@/lib/clock";
import { setPageTextScale, setPageTheme } from "@/lib/theme";
import { applyPlusLook } from "@/lib/plus-look";
import { useOffline } from "next/offline";
import { keepUnsent, reduce, withSelfPhoto, type Op } from "@/lib/ops";
import { mergeSettings } from "@/lib/settings-merge";
import { quietNow, supervisedBy } from "@/lib/family";
import { familyClock } from "@/app/family-actions";
import { TYPING_KINDS, type ServerEvent, type TypingKind } from "@/lib/protocol";
import type { Chat, Id, Message, MessageKind, Meta, SettingsPatch, State, User } from "@/lib/types";
import { messagePreview } from "@/lib/preview";
import { mentionsUser } from "@/lib/message-meta";
import { isMuted } from "@/lib/mute";
import { addToCall, admitAllWaiting, moveCallHere, answerJoinRequest, cancelJoinRequest, commit, lockCallRoom, fetchState, olderMessages, groupRing, meetIncomingCount, groupState, joinCallLink, joinGroupCall, leaveGroupCall, removeFromCall, scheduleMessage, screenReason, sealedMessages, setLinkApproval, startGroupCall, activeAccount } from "@/app/actions";
import { fastAnswerCall, fastHangUp, fastIceServers, fastPlaceCall, fastSignal } from "./call-route";
import { fastGroupIce, fastGroupKey, fastGroupSignal, fastMediaConnect, fastMediaConsume, fastMediaLayer, fastMediaProduce, fastMediaRestartIce, fastMediaRoom, fastMediaTransport } from "./group-route";
import type { CallController, CallView } from "./call-controller";
import type { GroupCallController, GroupView } from "./group-call-controller";
import { EMPTY_CALL, EMPTY_GROUP } from "./call-idle";
import { lazyController } from "./call-lazy";
import { lazyPart, whenIdle } from "./lazy";
import { FEEL_SOUNDS, playAppSound, playTone, primeAudio, setAppSounds, type AppSound } from "./tones";
import { AccountLanguage } from "./i18n";
import { t, type Lang } from "@/lib/i18n";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { newReactionKey } from "@/lib/e2e/reactions";
import type { Repeat } from "@/lib/repeat";
import { isWhenOnline } from "@/lib/when-online";
import { encryptsKind } from "@/lib/e2e/envelope";
import { HIDDEN_MEMBER, RESEAL_CODES, openFromKept, openMessage, openOps, openState, sealOp, findMessage, undoSealed } from "@/lib/e2e/flow";
import { clearDeviceCopy, loadOlderFromDevice, takeDeviceCopyNow, loadDeviceCopy, type DeviceCopy } from "@/lib/device-store";
import { announceSpace, heldForAdding, knownAccounts, onAccountMoved, pageAccount } from "@/lib/account-space";
import { catchMediaDownloads } from "@/lib/save-media";
import { trackInputMode } from "@/lib/input-mode";
import { modeQuiets } from "@/lib/presence";
import { focusQuiets } from "@/lib/focus";
import { advance } from "@/lib/sync";
import { keepEverything, keepScreens, registerWorker } from "@/lib/sw-client";
import { BootShell, bootWasShown } from "./boot-shell";
import { motionReduced } from "./spring-css";
import { setDrawingFromDevice } from "./first-draw";
import { groupKeysMayWait, storeGroupKeys, takeGroupKeys } from "@/lib/e2e/sender-keys";
import { grantKeylessKeys, grantKeysTo } from "@/lib/e2e/group";
import { pollMeta } from "@/lib/e2e/poll";
import { eventMeta } from "@/lib/e2e/event";
import { takeShares } from "@/lib/e2e/member-share";
import { toneFor, vibrationFor, silentChat } from "@/lib/chat-sound";
import { listenForTaps, setFeelSound, setHapticsOn, vibrate } from "@/lib/haptics";
import { openedReminders } from "./reminder-store";
import { keepLoadedHistory } from "@/lib/message-pages";
import { checkDevices, ownDevice, plainFor, signingOut } from "@/lib/e2e/client";
import { openCallSignal, sealCallSignal } from "@/lib/call-signal";
import { startUsage } from "@/lib/usage";
import { earlierOnStart, takeEarlier, takeEarlierFor } from "@/lib/e2e/history";
import { answerAskedAgain, takeAnswer } from "@/lib/e2e/resend";
import { fastCommit } from "./commit-route";
import { forgetPending, forgetPendingOp, forgetPendingSetting, forgetPendingUpload, keepPending, keepPendingOp, keepPendingSetting, keepPendingUpload, keepsAcrossReload, markPendingFailed, markPendingUploadPaused, pendingOps, pendingSends, pendingSettings, pendingUploads, sentAgainAfterReload } from "@/lib/outbox";
import { askFileAccess, forgetSend, holdSendLock, keepFileCopy, keepSend, markSendPaused, noteSendPart, openKeptFile, savedHandle, savedSends, type SavedSend } from "@/lib/outgoing-files";
import { rateMeter } from "@/lib/transfer-rate";
import { plainPartBytes, partCount } from "@/lib/e2e/chunks";
// The upload code loads when something is first sent (or a kept send carries on), so opening the app doesn't carry it.
import type { Report, SendFile, SendSpec, UploadOutcome } from "./upload";
// The offer to bring earlier messages to a device that has just signed in: it rises a moment after the app has drawn.
const EarlierOffer = lazyPart(() => import("./history-offer").then((m) => m.EarlierOffer));
const StorageLowSheet = lazyPart(() => import("./storage-low").then((m) => m.StorageLowSheet));

const uploadCode = () => import("./upload");
import { loadGlass } from "./glass-late";
import { EARLIER_STORED, HISTORY_EVENT, HistoryShare } from "./history-share";
import { BackupBoot } from "./backup-boot";
import { StatusArchiveKeeper } from "./status-archive-keeper";
import { DirectoryWatch } from "./key-directory";
import { ProfileKeyWatch, pokeProfileKeys } from "./profile-keys";

// The changes from the server after which this person's profile key may have to reach someone new, or be replaced.
const PROFILE_KEY_OPS: ReadonlySet<Op["type"]> = new Set<Op["type"]>(["profileKeys", "newChat", "setMembers", "removeMember", "exit", "remove", "screen", "block"]);

// The account's chat backup changed (a "backup" event from the server).
export const BACKUP_EVENT = "parley:backup";
// The comments on a channel post this person has open changed (a "channel" event). The event's detail is the post's id.
export const CHANNEL_EVENT = "parley:channel";
import { powerSaveOn, useBattery } from "./power";
import { bumpMatched } from "./bump-store";
import { openMyPhoto } from "@/lib/e2e/profile";
import { ctime } from "@/lib/client-timing";

interface Toast {
  id: string;
  text: string;
  // How long it stays, in milliseconds, unless paused.
  ms: number;
  again?: number;
}

// Someone typing or recording a voice message in a chat, as the server last said.
interface Typer {
  id: Id;
  kind: TypingKind;
}

// What the chat list shows: Chats, Archived, Locked chats (only once opened with the PIN), or Message requests.
type ListView = "chats" | "archived" | "locked" | "requests";

export type Link = "online" | "connecting" | "offline";

// A request that never reached the server (no network, or the server out of reach), as opposed to one the
// server answered with an error.
function isNetworkError(err: unknown) {
  return (typeof navigator !== "undefined" && !navigator.onLine) || err instanceof TypeError;
}

// Whether this tab can still alert its person while out of sight: a computer's browser tab with alerts allowed keeps
// running in the background and shows its own (showAlert). The app in the background and a phone's browser tab are
// paused, so they can't.
function canAlertHidden(): boolean {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (cap?.isNativePlatform?.()) return false;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return false;
  return "Notification" in window && Notification.permission === "granted";
}

export interface SendInput {
  kind: MessageKind;
  body?: string;
  meta?: Meta;
  replyToId?: Id | null;
  forwarded?: boolean;
}

// A message on its way out that the server doesn't have yet: a photo, video, voice message or document while
// its file uploads, or anything that couldn't be sent. It shows in its chat at once, after everything else,
// with the upload's progress on the bubble, or why it didn't go and a Retry. Two kinds are kept on this device too, so
// after a reload they are back here and go: a send with large files, carried on from the next part the server doesn't
// have (lib/outgoing-files.ts), and a smaller one whose files were sealed and kept here for want of a network (`files` on
// its run, lib/outbox.ts). Anything else is kept on this screen only.
export interface Outgoing {
  // As it's drawn here: while uploading, its pictures and sound play from this device (blob: addresses).
  message: Message;
  // 0 to 1 while the file goes up; null otherwise.
  progress: number | null;
  // "preparing" while a video is made smaller before it goes up (lib/media/video-compress.ts).
  phase?: "preparing" | null;
  error: Failure | null;
  // How far it had got (0 to 1), kept while it is paused, waiting or stopped, so its ring stays where it was.
  done?: number;
  // Paused by the person (Pause on its ring). Resume carries on from the next part the server doesn't have.
  paused?: boolean;
  // Waiting for the network, with its clock: sent without one (its files sealed and kept on this device,
  // components/parley/upload.ts), or stopped on the way when the network went. Either way it carries on by itself, from
  // the next part the server doesn't have, once the server can be reached again.
  waiting?: boolean;
  // Bytes of its files sent and in all, and about how many seconds are left at the recent rate (null until known), for
  // a large file's "1.2 GB of 3.4 GB · 4 min left".
  sent?: number;
  total?: number;
  left?: number | null;
}

// The files a message's meta points to (/media/<id>): its own, its still frame, a motion photo's clip, an album's photos.
const MEDIA_SRC = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
function fileIdsOf(meta: Meta): string[] {
  const srcs = [meta.src, meta.poster, meta.motionClip, ...(meta.items ?? []).map((i) => i.src), ...(meta.clips ?? []).map((c) => c.src)];
  return [...new Set(srcs.map((src) => MEDIA_SRC.exec(src ?? "")?.[1]).filter((id): id is string => !!id))];
}

// Sends the files of a message that waited on this device, one after another, the ring filling across all of them, then
// hands back what the message carries, as its first upload did.
function sendWaiting(files: string[], meta: Meta, kind?: MessageKind): UploadJob {
  return async (report, signal) => {
    const { sendKept } = await uploadCode();
    for (let i = 0; i < files.length; i++) {
      const res = await sendKept(files[i], { signal, onProgress: (p) => report((i + p) / files.length) });
      if (!res.ok) return res;
    }
    return { ok: true, meta, ...(kind ? { kind } : {}) };
  };
}

// Uploads a message's files, reporting how far it has got, and gives back what the message carries once they're
// on the server (the kind can change: an album whose other photos failed goes as one photo).
// `phase` says what the progress is of, when it isn't the upload itself ("preparing": a video being made smaller), and
// `bytes` how many bytes have gone of how many.
// `resumable`, when given, takes over once the job knows its files: it sends them as plain data (components/parley/
// upload.ts, SendSpec), so a Resume or a Retry sends them again without making them again, and a send with large files is
// kept on this device to carry on after a reload. A broadcast list's thread doesn't give one; the job then sends its
// files itself (uploadSpec).
// `from` is how much of the ring the job has filled already (a video made smaller first fills its first half), so the
// upload fills the rest.
export type UploadJob = (report: Report, signal: AbortSignal, resumable?: (spec: SendSpec, from?: number) => Promise<UploadOutcome>) => Promise<UploadOutcome>;

// An upload on its way, as this screen runs it.
interface UploadRun {
  input: SendInput;
  chatId: Id;
  upload: UploadJob;
  cleanup?: () => void;
  abort: AbortController | null;
  // Stopped by Pause (rather than by Delete, which lets go of it first). The network going stops a part by itself
  // (components/parley/upload.ts), and the upload then waits for it.
  stop?: "pause" | null;
  // Its files, once it has said what they are. The server is asked to clear their parts on Cancel.
  spec?: SendSpec;
  // Kept on this device to carry on after a reload (lib/outgoing-files.ts).
  kept?: boolean;
  // Lets go of this tab's hold on a send kept on this device, either way (holdSendLock), once it is sent or deleted.
  release?: (() => void) | null;
  // While it is being written down on this device, so it is forgotten only after.
  keeping?: Promise<void>;
  // A smaller send's files, sealed and kept on this device for want of a network (components/parley/upload.ts, keepToSend):
  // `upload` then sends those kept parts (sendWaiting), and the message is kept across a reload in lib/outbox.ts.
  files?: string[];
}

// The message's meta less what only this page can show (blob: addresses of its previews), as a kept send stores it.
function withoutLocal(meta: Meta): Meta {
  const out: Meta = { ...meta };
  if (out.src?.startsWith("blob:")) delete out.src;
  if (out.poster?.startsWith("blob:")) delete out.poster;
  return out;
}

// A send is kept on this device to carry on after a reload when its files come to more than this: a few seconds' upload
// on most connections. A smaller one simply goes; without a network, before it starts or on the way, its files are
// sealed and kept on this device instead and it waits for the network (`files` on its run), after a reload too.
const KEEP_SEND_BYTES = 8 * 1024 * 1024;

// How much of a kept send the server had taken when it was last heard from, in bytes, for its ring after a reload.
function keptBytes(saved: SavedSend): number {
  let n = 0;
  for (const f of saved.files) {
    const parts = partCount(f.size);
    for (const i of new Set(f.have ?? [])) if (i >= 0 && i < parts) n += plainPartBytes(f.size, i);
  }
  return n;
}

interface AppContext {
  state: State;
  act: (op: Op) => void;
  refresh: () => Promise<void>;
  sync: () => Promise<void>;
  // The state has come from the server, or been brought up to date by it, since the app started. Drawn from this device's
  // copy, it can lag behind a change made just before the last close (the copy is written a moment after a change), so
  // nothing is done on its say-so alone until then (the first-run setup, AppShell).
  confirmed: boolean;
  // Resolves once every change made so far has reached the server.
  flush: () => Promise<void>;
  // Returns the new message's id, or null when the chat can't take messages.
  send: (chatId: Id, input: SendInput) => Id | null;
  // A message with files: shown at once from `input` (previews from this device), sent once `upload` has put the
  // files on the server. `cleanup` runs when the previews are no longer needed.
  sendWithUpload: (chatId: Id, input: SendInput, upload: UploadJob, cleanup?: () => void) => Id | null;
  // Sends again what didn't go, or resumes a paused upload from the next part the server doesn't have.
  retrySend: (messageId: Id) => void;
  // Pauses an upload; the bubble stays, with Resume.
  cancelSend: (messageId: Id) => void;
  // Removes a message that hasn't gone, for good, and has the server clear the parts it had of its files.
  discardSend: (messageId: Id) => void;
  // Books a text to go at sendAt (lib/server/scheduled.ts). It isn't shown in the chat until it goes.
  // The booking's id comes back, so a booking made along with another (the notes of a booked status update) can be moved or
  // cancelled with it.
  // `repeat`: a repeating message (lib/repeat.ts), from sendAt on.
  scheduleSend: (chatId: Id, input: SendInput, sendAt: number, repeat?: Repeat) => Promise<{ ok: true; id?: string } | Failure>;
  // What this person is doing in a chat: typing, recording a voice message, or neither (null).
  notifyTyping: (chatId: Id, kind: TypingKind | null, wait?: number) => void;
  toast: (text: string) => void;
  dismissToast: (id: string) => void;
  refreshRequests: () => void;
  uid: () => string;
  user: (id: Id) => User | undefined;
  chat: (id: Id) => Chat | undefined;
  markRead: (chatId: Id) => void;
  controller: CallController;
  groupController: GroupCallController;
  listView: ListView;
  setListView: (view: ListView) => void;
  // Locked chats are open on this screen. Kept in memory only: a reload, the Lock button, or a minute
  // away from the tab closes them again.
  lockedOpen: boolean;
  setLockedOpen: (open: boolean) => void;
}

const Ctx = createContext<AppContext | null>(null);

// What changes many times a second or minute, each in a context of its own, so a typing dot, a toast, an upload's
// progress or a call's state redraws only the screens that show it, not everything that reads the app's state.
const TypingCtx = createContext<Record<Id, Typer[]>>({});
const ToastsCtx = createContext<Toast[]>([]);
const OutboxCtx = createContext<Record<Id, Outgoing>>({});
// The link to the server: "online", "connecting" (the device has a network but Parley can't reach the server) or
// "offline" (the device has no network). Changes made meanwhile wait and go once it's back.
const LinkCtx = createContext<Link>("online");
// How many people are waiting for an answer to a request to talk (the People tab's badge).
const RequestsCtx = createContext(0);
// The settings and Meet people's profile alone, for the parts of every message bubble that read a setting (media
// auto-download, translations): they change far less often than the rest of the state. `powerSave` is whether Power
// saving is on now on this device (components/parley/power.tsx).
// `strangerChats`: for a supervised teen, the chats whose people aren't their contacts yet (a message request, a group on
// its safety card), where media never loads by itself (lib/family.ts). Empty for everyone else.
type Prefs = Pick<State, "settings" | "meet"> & { powerSave: boolean; strangerChats: ReadonlySet<Id> };
const PrefsCtx = createContext<Prefs | null>(null);

export function usePrefs(): Prefs {
  const prefs = useContext(PrefsCtx);
  if (!prefs) throw new Error("usePrefs must be used inside AppProvider");
  return prefs;
}

// Whether motion is turned down now: Reduce motion, or Power saving while it is on.
export function useCalmMotion(): boolean {
  const { settings, powerSave } = usePrefs();
  return settings.reduceMotion || (powerSave && !settings.powerKeep?.includes("motion"));
}

// Who is typing or recording in each chat, as the server last said.
export function useTyping(): Record<Id, Typer[]> {
  return useContext(TypingCtx);
}
// The toasts on screen.
export function useToastList(): Toast[] {
  return useContext(ToastsCtx);
}
// What this screen is still sending (uploading, or not sent), by message id.
export function useOutbox(): Record<Id, Outgoing> {
  return useContext(OutboxCtx);
}
export function useLink(): Link {
  return useContext(LinkCtx);
}

// When Parley was last brought back into view (or opened).
let lastShownAt = 0;
if (typeof document !== "undefined") {
  lastShownAt = performance.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") lastShownAt = performance.now();
  });
}
// The connection as it is said on screen ("Connecting…", "Waiting for network"): offline at once, a dropped stream after a
// second (a blip doesn't flash it) or a few seconds just after Parley is brought back (a phone that slept reconnects then,
// as a matter of course), and gone as soon as it is back. `back`: for a moment after it went, so screen readers hear it.
// The bar across the top (shell.tsx) and a phone's chat header (thread.tsx) both say it from here.
export function useShownLink(): { shown: Link | null; back: boolean } {
  const link = useLink();
  const [shown, setShown] = useState<Link | null>(null);
  const [back, setBack] = useState(false);
  const wasShown = useRef(false);
  useEffect(() => {
    wasShown.current = wasShown.current || shown !== null;
  }, [shown]);
  useEffect(() => {
    if (link === "online") {
      const id = window.setTimeout(() => {
        setShown(null);
        if (wasShown.current) {
          wasShown.current = false;
          setBack(true);
        }
      }, 0);
      const off = window.setTimeout(() => setBack(false), 4000);
      return () => {
        window.clearTimeout(id);
        window.clearTimeout(off);
      };
    }
    // A stream dropped while online comes back within a second or two by itself (the server asks for a 1 s retry): "Connecting…"
    // shows only for a drop that lasts, not every time a phone's network blinks.
    const resumed = performance.now() - lastShownAt < 4000;
    const id = window.setTimeout(() => setShown(link), link === "offline" ? 150 : resumed ? 3200 : 2600);
    return () => window.clearTimeout(id);
  }, [link]);
  return { shown, back };
}
export function useRequests(): number {
  return useContext(RequestsCtx);
}
// The one-to-one call and the group call, as their controllers see them now.
export function useCallView(): CallView {
  const { controller } = useApp();
  return useSyncExternalStore(controller.subscribe, controller.getView, controller.getView);
}
export function useGroupView(): GroupView {
  const { groupController } = useApp();
  return useSyncExternalStore(groupController.subscribe, groupController.getView, groupController.getView);
}

export function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Changes that are shown at once, before the server confirms them. The server then
// sends them to the person's other tabs, but not back to this one.
const OPTIMISTIC = new Set<Op["type"]>([
  "meet",
  "remindCall",
  "unremindCall",
  "insert",
  "react",
  "edit",
  "vote",
  "rsvp",
  "delete",
  "star",
  "pin",
  "read",
  "clear",
  "remove",
  "chat",
  "settings",
  "favorite",
  "shortcut",
  "removeCall",
  "clearCalls",
  "viewStatus",
  "addStatus",
  "removeStatus",
  "statusReact",
  "statusVote",
  "muteUpdates",
  "profile",
  "photo",
  "banner",
  "chatPhoto",
  "chatBanner",
  "chatTone",
  "groupInfo",
  "groupPermissions",
  "admin",
  "removeMember",
  "broadcastList",
  "removeBroadcast",
  "broadcastMessage",
  "block",
  "report",
  "schedule",
  "reschedule",
  "unschedule",
  "onboarded",
  "liveLocation",
  "liveStop",
  "folders",
  "labels",
  "chatPrivacy",
  "joinApproval",
  "slowMode",
  "memberTag",
  "favorites",
  "remind",
  "unremind",
]);

const CALLABLE_API = { placeCall: fastPlaceCall, answerCall: fastAnswerCall, moveCallHere, hangUp: fastHangUp, signal: fastSignal, iceServers: fastIceServers, addToCall, screenReason, seal: sealCallSignal, open: openCallSignal, devices: (userId: string) => checkDevices([userId], 0) };
// Settings the controllers are given before any call: kept for them without loading their code (call-lazy.ts).
const QUIET_CALL = ["setRelayOnly", "setLessData", "applyEffects", "setAdmins"] as const;
const GROUP_API = {
  startGroupCall,
  joinGroupCall,
  joinCallLink,
  leaveGroupCall,
  groupState,
  iceServers: fastGroupIce,
  groupMediaRoom: fastMediaRoom,
  groupMediaTransport: fastMediaTransport,
  groupMediaConnect: fastMediaConnect,
  groupMediaRestartIce: fastMediaRestartIce,
  groupMediaProduce: fastMediaProduce,
  groupMediaConsume: fastMediaConsume,
  groupMediaLayer: fastMediaLayer,
  groupRing,
  sendKey: fastGroupKey,
  sendSignal: fastGroupSignal,
  answerJoinRequest,
  cancelJoinRequest,
  setLinkApproval,
  removeFromCall,
  admitAllWaiting,
  lockCallRoom,
};

// Linking a new browser: the sheet showing the code listens for these (see LinkDeviceSheet in settings).
export const LINK_EVENT = "parley:link";

// A request to talk was sent, answered or taken back. The People screen reloads its lists on this.
export const CONNECTIONS_EVENT = "parley:connections";

// Typing hints go to a route of their own (app/api/events/typing/route.ts), not a server action: the browser runs server
// actions one at a time, and a hint on its way would hold up the message sent after it.
// Each hint carries a rising number, so the server can drop one that reaches it after a newer one (the requests can pass each
// other on the way). From the clock, so a reloaded tab's numbers still come after the ones it sent before.
let typingCount = 0;
function postTyping(chatId: Id, kind: TypingKind | null): Promise<void> {
  const seq = Date.now() * 1000 + (typingCount++ % 1000);
  return fetch("/api/events/typing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chatId, kind, seq }) }).then(
    () => undefined,
    () => undefined,
  );
}

// Where the app's first state comes from: the server's page (a first open on this browser, sealed as the server keeps it),
// or this device's copy (lib/device-store.ts), already opened.
type Source = "server" | "device";

// The tabs' own screens. A page that loads into another account opens on the one it was on, or on Chats from anywhere deeper
// (a chat of one account means nothing to another).
const ROOT_SCREENS = ["/chats", "/updates", "/people", "/channels", "/calls", "/settings"];
export function rootScreen(): string {
  const path = typeof location === "undefined" ? "/chats" : location.pathname;
  return ROOT_SCREENS.includes(path) ? path : "/chats";
}

// This browser's active account has changed under this page: another tab switched it, or this page's session ended while
// another account here is still signed in (lib/server/wallet.ts). A page belongs to one account (lib/account-space.ts), so it
// loads again into the one active now. False when there is none to go to: nobody is signed in here, or it is this page's own.
// While this page is adding an account and showing its recovery code, it stays: it loads into the new account once the code is
// saved (holdForAdding).
// Whether this browser's session is really over: asked of the sync route, which answers 401 only then (app/api/sync/route.ts).
// A failure of anything else (no network, the server restarting for a deploy, a page on the last build whose server calls are
// gone) is not the end of the session, and never sends anyone to sign in again.
async function signedOutForSure(): Promise<boolean> {
  try {
    const res = await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", cache: "no-store" });
    return res.status === 401;
  } catch {
    return false;
  }
}

async function followActiveAccount(): Promise<boolean> {
  if (heldForAdding()) return true;
  const now = await activeAccount().catch(() => null);
  if (!now || now.id === pageAccount()) return false;
  await announceSpace(now.id);
  window.location.replace(rootScreen());
  return true;
}

// The app's state for the screens. `initial` is the state the server sent with the page; null when this browser keeps a copy
// on the device ((app)/layout.tsx), which is then drawn from at once, before anything is asked of the network. `expect` is
// the signed-in account: a copy kept for anyone else is never shown, and is cleared. `keep={false}`: nothing is kept on the
// device (a guest in a call link's call).
export function AppProvider({ initial, expect, keep = true, children }: { initial: State | null; expect: string; keep?: boolean; children: ReactNode }) {
  if (initial)
    return (
      <LiveApp initial={initial} from="server" keep={keep}>
        {children}
      </LiveApp>
    );
  return <DeviceBoot expect={expect}>{children}</DeviceBoot>;
}

// The page was sent without the state: draw from this device's copy. The page's early script has usually read it by the
// time this runs, so the first frame after the page starts already shows the chats. With no copy (the browser cleared its
// storage), the state is fetched, waiting for a network if there is none.
function DeviceBoot({ expect, children }: { expect: string; children: ReactNode }) {
  const router = useRouter();
  const [boot, setBoot] = useState<{ state: State; from: Source } | null>(null);
  const [waiting, setWaiting] = useState(false);
  // The splash, kept over the first screen for a moment while it fades, once it has been on screen: the chats are drawn whole
  // under it and it gives way to them, as a phone's launch screen does, rather than going first and leaving a blank frame.
  const [cover, setCover] = useState(false);
  useLayoutEffect(() => {
    let live = true;
    const handOver = () => {
      if (bootWasShown() && performance.getEntriesByName("first-contentful-paint").length && !motionReduced()) setCover(true);
    };
    const take = (copy: DeviceCopy | null | undefined): boolean => {
      if (!copy || copy.owner !== expect) return false;
      setDrawingFromDevice(true);
      handOver();
      setBoot({ state: { ...copy.state, cursor: copy.cursor }, from: "device" });
      return true;
    };
    const now = takeDeviceCopyNow();
    if (take(now)) return;
    void (async () => {
      const copy = now === undefined ? await loadDeviceCopy() : now;
      if (!live || take(copy)) return;
      // Another account's copy is never drawn from: it goes, and this account's state comes from the server.
      if (copy) await clearDeviceCopy(true).catch(() => undefined);
      setWaiting(true);
      // Asked until it comes: a failure only sends the page to sign in when the session is really over.
      for (let tries = 0; live; tries++) {
        try {
          const fresh = await fetchState();
          // The page was drawn for one account and the browser has moved to another since (another tab switched it).
          if (fresh.me.id !== expect) return void followActiveAccount();
          if (!live) return;
          handOver();
          setBoot({ state: fresh, from: "server" });
          return;
        } catch {
          if (!live || signingOut()) return;
          if (await signedOutForSure()) return void router.replace("/welcome");
          await new Promise((r) => setTimeout(r, Math.min(15_000, 1500 * (tries + 1))));
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [expect, router]);
  if (!boot) return <BootShell waiting={waiting} />;
  return (
    <>
      <LiveApp initial={boot.state} from={boot.from} keep>
        {children}
      </LiveApp>
      {cover && <BootShell waiting={false} cover onGone={() => setCover(false)} />}
    </>
  );
}

function LiveApp({ initial, from, keep, children }: { initial: State; from: Source; keep: boolean; children: ReactNode }) {
  const router = useRouter();
  // Read by callbacks that outlive a render, so they don't change (and re-run effects) when the router does.
  const routerRef = useRef(router);
  useLayoutEffect(() => {
    routerRef.current = router;
  }, [router]);
  // The first screen is in the page: what shows from now on rises in as usual (first-draw.ts).
  useLayoutEffect(() => setDrawingFromDevice(false), []);
  // The service worker learns which account is active as the app opens (its kept screens and files are that account's,
  // lib/account-space.ts). Another tab switching this browser to another account loads this page again: it belongs to the
  // account it was drawn for.
  const meId = initial.me.id;
  useEffect(() => {
    if (!keep) return;
    void announceSpace(meId);
    return onAccountMoved(() => window.location.replace(rootScreen()));
  }, [keep, meId]);
  // A sealed file saved from a chat is saved opened, not as the sealed bytes a plain download link would save (lib/save-media.ts).
  useEffect(() => catchMediaDownloads(), []);
  // Which input the person last used, so a focus ring shows only for the keyboard (lib/input-mode.ts).
  useEffect(() => trackInputMode(), []);
  // Glass that bends what is behind it at its rim, where the browser can (lib/liquid-glass.ts).
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const id = window.setTimeout(() => {
      void import("@/lib/liquid-glass").then((m) => {
        if (!gone) stop = m.startLiquidGlass();
      }).catch(() => undefined);
    }, 800);
    return () => {
      gone = true;
      window.clearTimeout(id);
      stop?.();
    };
  }, []);
  // How glass answers a finger, everywhere (lib/press-glass.ts), fetched once the first screen is up.
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void import("@/lib/press-glass").then((m) => {
      if (!gone) stop = m.trackGlassPress();
    }).catch(() => undefined);
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  const [state, dispatch] = useReducer(reduce, initial, withSelfPhoto);
  const keepRef = useRef(keep);
  // Where this copy's messages stand for delta sync (lib/sync.ts). It moves with the state, in the same render, so the copy
  // saved on the device and its cursor always describe the same moment.
  const [cursor, setCursor] = useState(initial.cursor ?? "");
  const cursorRef = useRef(cursor);
  // The copy on the device is written once the state is whole: opened (a first load), or with its older messages read
  // back from the device. Syncs wait for that too (`whole`, settled once the render that holds it is done), so a sync never
  // folds into a state that is about to be replaced by its opened self.
  const [copyReady, setCopyReady] = useState(false);
  // See AppContext.confirmed.
  const [confirmed, setConfirmed] = useState(from === "server");
  const [whole] = useState(() => {
    let resolve = () => {};
    const promise = new Promise<void>((r) => (resolve = r));
    return { promise, resolve: () => resolve() };
  });
  useLayoutEffect(() => {
    if (copyReady) whole.resolve();
  }, [copyReady, whole]);
  const [typing, setTypingState] = useState<Record<Id, Typer[]>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [clientId] = useState(() => uid());
  const queue = useRef<Promise<void>>(Promise.resolve());
  // The changes being sealed, one after another, ahead of the queue that sends them (persist).
  const sealing = useRef<Promise<unknown>>(Promise.resolve());
  // The copies kept for a reload of messages the server now has, let go of in order without holding up the sending.
  const letGo = useRef<Promise<unknown>>(Promise.resolve());
  // How many messages have been queued in each chat, for the drafts queued before them (persist).
  const sendsQueued = useRef(new Map<Id, number>());
  // Messages waiting for someone who has no device to seal them for yet, and how many times each has been tried.
  const waitingForKeys = useRef(new Map<Id, number>());
  // Counts the changes made here and the updates that came from the server. A fresh copy that was asked for before one of
  // them can be older than it, so resync checks this before it replaces anything.
  const changes = useRef(0);
  // Settings changes the server hasn't confirmed yet. A copy of the state that was taken before one of them (the first load
  // decrypts the state for a while, and a switch can be flipped in that time) must not put the old value back over it.
  const unsettled = useRef<SettingsPatch[]>([]);
  const withUnsettled = (fresh: State): State =>
    unsettled.current.reduce<State>((acc, patch) => ({ ...acc, settings: mergeSettings(acc.settings, patch) }), fresh);
  // Incoming operations are opened (decrypted) one batch at a time, in the order they came.
  const inbound = useRef<Promise<void>>(Promise.resolve());
  // Updates from the server are handled one at a time, in order. One that fails is reported and skipped, so the ones after
  // it still get handled (a rejected link would otherwise stop every later update).
  const queueInbound = useCallback((work: () => Promise<void>) => {
    inbound.current = inbound.current.then(work).catch((e) => console.error("[parley] an update could not be handled:", e));
  }, []);
  const stateRef = useRef(state);
  const typingTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  // The id of the last call event the stream brought (lib/server/bus.ts, missedSince), for the next stream to start after.
  const lastEventId = useRef("");
  const lastTypingSent = useRef(new Map<string, { kind: TypingKind | null; at: number }>());
  // The call controllers' code loads the first time a call needs it (call-lazy.ts), and once the app has been idle a while.
  const [calls] = useState(() => ({
    one: lazyController<CallController>(() => import("./call-controller").then((m) => new m.CallController(CALLABLE_API)), EMPTY_CALL, QUIET_CALL),
    group: lazyController<GroupCallController>(() => import("./group-call-controller").then((m) => new m.GroupCallController(GROUP_API)), EMPTY_GROUP, QUIET_CALL),
  }));
  const controller = calls.one.controller;
  const groupController = calls.group.controller;
  useEffect(() => whenIdle(() => Promise.all([calls.one.preload(), calls.group.preload()]), 4000), [calls]);
  // The updates kept in this device's archive are read once the app has settled, so the Updates page has them from its first
  // frame rather than its rows moving down as they arrive (status-archive.ts keeps them for the visit).
  useEffect(() => (meId ? whenIdle(() => import("@/lib/status-archive").then((m) => void m.subscribeArchive(meId, () => {})), 1200) : undefined), [meId]);
  // The channels list too, for the same reason (channel-list.tsx); the server leaves it out for an account with channels off.
  useEffect(() => (meId ? whenIdle(() => import("./channel-list").then((m) => m.warmChannels()).catch(() => undefined), 1200) : undefined), [meId]);
  // The Communities directory and Connect's people too, so those tabs open on their lists rather than a spinner (tab-data.ts).
  const meetOn = !!state.meet?.area || (state.meet?.languages.length ?? 0) > 0 || (state.meet?.interests.length ?? 0) > 0;
  useEffect(() => (meId ? whenIdle(() => import("./tab-data").then((m) => m.warmTabs(meetOn)).catch(() => undefined), 1400) : undefined), [meId, meetOn]);
  // The empty screens' pictures too, so a tab opened for the first time draws its picture with its words (empty-art.tsx).
  // The lens of a switch and the melt of a menu (glass-late.ts): at the first touch, or once the page has settled.
  useEffect(() => {
    const now = () => void loadGlass();
    window.addEventListener("pointerdown", now, { capture: true, once: true, passive: true });
    const stop = whenIdle(loadGlass, 500);
    return () => {
      window.removeEventListener("pointerdown", now, { capture: true });
      stop();
    };
  }, []);
  useEffect(() => (meId ? whenIdle(() => import("./empty-art").then((m) => m.warmEmptyArt()).catch(() => undefined), 600) : undefined), [meId]);
  // "Use less data for calls" applies to the call in progress, and to every call after it.
  const lessDataCalls = state.settings.lessDataCalls;
  const protectCallIp = state.settings.protectCallIp === true;
  useEffect(() => {
    controller.setRelayOnly(protectCallIp);
    groupController.setRelayOnly(protectCallIp);
  }, [controller, groupController, protectCallIp]);
  // Settings → Your data → Remove old media from this device (lib/media-cleanup.ts): once the app has settled after it
  // opens, then checked each hour while it stays open, so it runs about once a day. Off, nothing runs.
  const mediaCleanup = state.settings.mediaCleanup ?? "off";
  useEffect(() => {
    if (mediaCleanup === "off") return;
    const run = () => import("@/lib/media-cleanup").then((m) => m.cleanUpIfDue(stateRef.current, mediaCleanup));
    const stop = whenIdle(run, 10_000);
    const hourly = window.setInterval(() => void run().catch(() => undefined), 60 * 60 * 1000);
    return () => {
      stop();
      window.clearInterval(hourly);
    };
  }, [mediaCleanup]);
  // Manage storage → Storage limit (lib/media-room.ts), kept the same way: this device's own, looked at each hour.
  useEffect(() => {
    if (!meId) return;
    const run = () => import("@/lib/media-room").then((m) => (m.mediaLimit() ? m.makeRoom(stateRef.current) : undefined));
    const stop = whenIdle(run, 14_000);
    const hourly = window.setInterval(() => void run().catch(() => undefined), 60 * 60 * 1000);
    return () => {
      stop();
      window.clearInterval(hourly);
    };
  }, [meId]);
  // Every web link that leads out of Parley opens in the Parley browser first (link-open.ts, link-browser.tsx).
  // And rows that scroll sideways scroll with a mouse's wheel and a drag too (side-scroll.ts).
  useEffect(() => {
    void import("./link-open").then((m) => m.installLinkCatcher());
    void import("./side-scroll").then((m) => m.installSideScroll());
  }, []);
  // "Allow camera effects": off takes any effects off the camera in a call going on, and keeps them off. The switch lives
  // with the camera effects, whose code loads with a call, so it is only sent there once it is off or has changed.
  const cameraEffects = state.settings.allowCameraEffects !== false;
  const effectsSent = useRef(false);
  useEffect(() => {
    const apply = () => {
      void controller.applyEffects();
      void groupController.applyEffects();
    };
    if (!cameraEffects || effectsSent.current) {
      effectsSent.current = true;
      // The calls apply the effects once the switch is set, not before.
      void import("./camera-effects").then((m) => {
        m.setEffectsAllowed(cameraEffects);
        apply();
      });
      return;
    }
    apply();
  }, [controller, groupController, cameraEffects]);
  useEffect(() => {
    controller.setLessData(lessDataCalls);
    groupController.setLessData(lessDataCalls);
  }, [controller, groupController, lessDataCalls]);
  // Counts what this browser sends and receives, for Settings → Storage and data (lib/usage.ts).
  useEffect(() => startUsage(), []);
  const [listView, setListView] = useState<ListView>("chats");
  const [lockedOpen, setLockedOpen] = useState(false);
  const [outbox, setOutbox] = useState<Record<Id, Outgoing>>({});
  const jobs = useRef(new Map<Id, UploadRun>());

  // ----- The link to the server -----
  // Up while the event stream is open and the device has a network. Anything that fails for want of a network
  // waits for `whenLinked()` and tries again, in order, the way WhatsApp holds messages with a clock.
  const [streamUp, setStreamUp] = useState(true);
  // Bumped to open the event stream again after it closed without the session ending.
  const [streamTry, setStreamTry] = useState(0);
  // The pending requests to talk, for the People tab's badge. Refreshed on mount and on every connections event.
  const [requests, setRequests] = useState(0);
  const refreshRequests = useCallback(() => {
    meetIncomingCount().then(setRequests, () => {});
  }, []);
  useEffect(() => {
    refreshRequests();
  }, [refreshRequests]);
  const [netUp, setNetUp] = useState(true);
  const linkUp = useRef(true);
  const linkWaiters = useRef<(() => void)[]>([]);
  // Uploads that failed because the network went: they start again by themselves once it's back.
  const waitingUploads = useRef(new Set<Id>());
  const runUploadRef = useRef<((id: Id) => void) | null>(null);
  const setLinkUp = useCallback((up: boolean) => {
    linkUp.current = up;
    if (!up) return;
    const waiters = linkWaiters.current.splice(0);
    for (const resolve of waiters) resolve();
  }, []);
  // Resolves when the server can be reached again, or after a few seconds anyway (the caller just tries again).
  const whenLinked = useCallback(
    () =>
      new Promise<void>((resolve) => {
        if (linkUp.current && navigator.onLine) return resolve();
        const done = () => {
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(() => {
          linkWaiters.current = linkWaiters.current.filter((w) => w !== done);
          resolve();
        }, 5000);
        linkWaiters.current.push(done);
      }),
    [],
  );
  useEffect(() => {
    const sync = () => setNetUp(navigator.onLine);
    sync();
    const online = () => {
      sync();
      // The event stream reconnects on its own; this only wakes what is waiting so it tries now.
      const waiters = linkWaiters.current.splice(0);
      for (const resolve of waiters) resolve();
    };
    const offline = () => {
      sync();
      linkUp.current = false;
    };
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, []);
  // Next.js also notices when a request can't reach the server though the device says it's online (and holds
  // navigation until it can).
  const routerOffline = useOffline();
  const link: Link = !netUp ? "offline" : streamUp && !routerOffline ? "online" : "connecting";

  // Locked chats close again after the tab has been out of sight for a minute.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onVisibility = () => {
      clearTimeout(timer);
      if (document.hidden) timer = setTimeout(() => setLockedOpen(false), 60_000);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Message tones need the page to have been tapped once; this listens for that.
  useEffect(() => primeAudio(), []);

  // Kept current before any screen's effects run: an open chat marks a message read in its own effect
  // as soon as the message arrives, and that check reads this ref. Updated in a passive effect, the ref
  // still held the state from before the message, so the chat stayed counted as unread.
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);
  useLayoutEffect(() => {
    cursorRef.current = cursor;
  }, [cursor]);
  const outboxRef = useRef(outbox);
  useLayoutEffect(() => {
    outboxRef.current = outbox;
  }, [outbox]);

  const toast = useCallback((text: string) => pushToast(setToasts, text), []);
  const dismissToast = useCallback((id: string) => setToasts((list) => list.filter((x) => x.id !== id)), []);

  // The older messages of each chat, a page at a time, once the newest page is on screen (lib/message-pages.ts). A clear
  // that happens while a page is on its way drops that page, and a message removed here is never brought back by one.
  const clearGen = useRef<Record<string, number>>({});
  const removedIds = useRef(new Set<string>());
  const noteOp = useCallback((op: Op) => {
    if (op.type === "clear") clearGen.current[op.chatId] = (clearGen.current[op.chatId] ?? 0) + 1;
    if (op.type === "delete") removedIds.current.add(op.messageId);
  }, []);
  const backfilling = useRef(false);
  // Counts the times the older pages should be fetched again (after a full load, or a chat replaced by a sync). The fetch runs
  // in an effect, once the render that holds the new state is done, so it starts from the messages now in it.
  const [backfills, setBackfills] = useState(0);
  const clockWarned = useRef(false);
  const loadOlder = useCallback(async (chatId: string) => {
    const oldestAt = () => {
      const list = stateRef.current.messages[chatId];
      return list?.length ? list.reduce((min, m) => Math.min(min, m.createdAt), Infinity) : undefined;
    };
    let cursor = oldestAt() ?? Date.now();
    let generation = clearGen.current[chatId] ?? 0;
    let failures = 0;
    for (;;) {
      let res: Awaited<ReturnType<typeof olderMessages>>;
      try {
        res = await olderMessages(chatId, cursor);
      } catch {
        // No connection, or the server is busy: try again shortly, a few times, then leave the rest for the next start.
        if (++failures > 5) return;
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }
      // The chat was cleared while this page was on its way: start again from what is here now.
      if ((clearGen.current[chatId] ?? 0) !== generation) {
        generation = clearGen.current[chatId] ?? 0;
        cursor = oldestAt() ?? Date.now();
        continue;
      }
      if (!res.ok) return;
      const kept = res.messages.filter((m) => !removedIds.current.has(m.id));
      dispatch({ type: "older", chatId, messages: await Promise.all(kept.map(openMessage)), more: res.more });
      if (!res.more || res.messages.length === 0) return;
      // The page is oldest first. A page that reaches no older time (equal times) stops here rather than loop.
      const next = res.messages[0].createdAt;
      if (next >= cursor) return;
      cursor = next;
    }
  }, []);
  const startBackfill = useCallback(async () => {
    if (backfilling.current) return;
    backfilling.current = true;
    // Each chat is loaded once per run. One that stays unfinished is picked up at the next start.
    const done = new Set<string>();
    try {
      for (;;) {
        const chat = stateRef.current.chats.find((c) => c.historyMore && !done.has(c.id));
        if (!chat) return;
        done.add(chat.id);
        try {
          await loadOlder(chat.id);
        } catch (err) {
          console.error("[history] older messages could not be loaded:", err);
        }
      }
    } finally {
      backfilling.current = false;
    }
  }, [loadOlder]);
  useEffect(() => {
    if (copyReady) void startBackfill();
  }, [copyReady, backfills, startBackfill]);
  // Once the app has settled: files people in this person's chats are waiting for, sent back if this device kept them
  // (lib/file-supply-work.ts).
  useEffect(() => {
    if (!copyReady) return;
    const timer = window.setTimeout(() => void import("@/lib/file-supply-work").then((m) => m.answerWanted()).catch(() => undefined), 6000);
    return () => window.clearTimeout(timer);
  }, [copyReady]);

  // Messages this browser holds but couldn't open, opened now if they can be: from text kept here since (earlier messages
  // shared by another device), or, with `askServer`, from their envelopes again (a group session's key that has come since).
  const reopenWaiting = useCallback(async (askServer: boolean, chatIds?: ReadonlySet<string>) => {
    const waiting: Message[] = [];
    for (const [chatId, list] of Object.entries(stateRef.current.messages)) {
      if (chatIds && !chatIds.has(chatId)) continue;
      for (const m of list) if (m.meta.undecryptable && !m.deleted) waiting.push(m);
    }
    if (waiting.length === 0) return;
    const opened: Message[] = [];
    const rest: Message[] = [];
    for (const m of waiting) {
      const kept = await openFromKept(m).catch(() => null);
      if (kept) opened.push(kept);
      else rest.push(m);
    }
    if (askServer && rest.length) {
      try {
        for (const m of await sealedMessages(rest.slice(-500).map((x) => x.id))) {
          const open = await openMessage(m);
          if (!open.meta.undecryptable) opened.push(open);
        }
      } catch {
        // Tried again with the next key that comes.
      }
    }
    if (opened.length) dispatch({ type: "opened", messages: opened });
  }, []);

  // Earlier messages just stored from another device are opened in what this browser holds at that moment. A message can
  // reach the state a moment later than that (the chats loading as the app opens, a sync landing alongside), already tried
  // and still sealed; so for a while after a store, each change to the messages is tried against the kept text again.
  const keptAt = useRef(0);
  const afterKept = useCallback(
    (stored: number) => {
      if (!stored) return;
      keptAt.current = Date.now();
      void reopenWaiting(false);
    },
    [reopenWaiting],
  );
  useEffect(() => {
    if (keptAt.current && Date.now() - keptAt.current < 60_000) void reopenWaiting(false);
  }, [state.messages, reopenWaiting]);

  // `inSlot` is set when called from inside the send queue: the queue can't be waited for from there (it is this very
  // job), so a copy that predates changes still queued is left out, and the next resync after the queue drains puts it back.
  // `drop`: the device's copy can't be brought up to date (lib/sync.ts reset), so older messages loaded before are let go too
  // and load again.
  const resync = useCallback(async (inSlot = false, drop = false) => {
    try {
      await whole.promise;
      for (;;) {
        const before = changes.current;
        const fresh = await fetchState();
        // Another tab switched this browser to another account: that account's state is never folded into this page.
        if (fresh.me.id !== stateRef.current.me.id) return void followActiveAccount();
        const openedFresh = await openState(fresh);
        const opened = keepUnsent(drop ? openedFresh : keepLoadedHistory(openedFresh, stateRef.current), stateRef.current);
        if (changes.current === before) {
          dispatch({ type: "replace", state: withUnsettled(opened) });
          setCursor(fresh.cursor ?? "");
          setConfirmed(true);
          grantKeylessKeys(opened.chats, opened.me.id);
          setBackfills((n) => n + 1);
          return;
        }
        if (inSlot) {
          await inbound.current;
          return;
        }
        // Something changed while this copy was on its way (a change made here, or one from the server). Wait for
        // those to land, then ask again, rather than put back a copy that predates them.
        await Promise.all([queue.current, inbound.current]);
      }
    } catch {
      // A copy that fails while this browser is signing out is expected: the sign-out itself sends the page on, once the
      // wipe is done. Otherwise only a session that is really over goes to sign in; anything else (no network, a server
      // restarting, a newer build) keeps what is on screen, and the next sync asks again.
      if (signingOut()) return;
      if (await signedOutForSure()) routerRef.current.replace("/welcome");
    }
  }, [whole]);

  // Asks the server only for what changed since this copy's cursor (lib/sync.ts), and folds it in. A copy without a cursor,
  // or one the server can't bring up to date from it, loads everything instead. A sync that can't reach the server tries
  // again a few times, then waits for the next connection.
  const syncing = useRef<Promise<void> | null>(null);
  // Until the send queue and the inbound queue have both run dry, and stayed so.
  const drained = useCallback(async () => {
    for (;;) {
      const sending = queue.current;
      const receiving = inbound.current;
      await Promise.all([sending, receiving]);
      if (sending === queue.current && receiving === inbound.current) return;
    }
  }, []);
  const syncDelta = useCallback((): Promise<void> => {
    if (syncing.current) return syncing.current;
    const run = (async () => {
      await whole.promise;
      if (!cursorRef.current) return resync();
      // The hashes and the opening load with the first sync, once the app has drawn, rather than with its first scripts.
      let client: typeof import("@/lib/sync-client");
      try {
        client = await import("@/lib/sync-client");
      } catch {
        return resync();
      }
      const { fetchDelta, haveOf, openDelta } = client;
      let failures = 0;
      for (let tries = 0; tries < 6; tries++) {
        // Asked only once everything made here has reached the server and everything received has been applied: an
        // answer from before a change still on its way would put back what that change replaced.
        await drained();
        if (!cursorRef.current) return resync();
        const before = changes.current;
        const answer = await fetchDelta(cursorRef.current, haveOf(stateRef.current), stateRef.current.me.id);
        if (answer.kind === "moved") return void followActiveAccount();
        if (answer.kind === "signed-out") {
          // A guest's sync is always refused (app/api/sync/route.ts): the guest's session is still good, so it isn't over.
          if (stateRef.current.me.guest) return;
          // The session is over: what this device keeps for it goes, as at sign-out. Another account still signed in on this
          // browser takes over; with none, the welcome screen.
          if (signingOut()) return;
          await clearDeviceCopy().catch(() => undefined);
          if (await followActiveAccount()) return;
          routerRef.current.replace("/welcome");
          return;
        }
        if (answer.kind === "failed") {
          if (++failures > 3 || !navigator.onLine) return;
          await new Promise((r) => setTimeout(r, 1500 * failures));
          continue;
        }
        const { delta } = answer;
        if (delta.reset) return resync(false, true);
        const opened = await openDelta(delta, stateRef.current.me.id, stateRef.current.settings.language, (id) => stateRef.current.chats.find((c) => c.id === id));
        if (changes.current === before) {
          // Settings changes still on their way stay as made here (as in resync). What was opened of the delta stays opened:
          // the opened settings carry the quick replies (lib/e2e/own.ts), which the server's copy holds only sealed.
          const settings = (opened.delta.one?.settings ?? delta.one?.settings) as State["settings"] | undefined;
          if (settings) opened.delta = { ...opened.delta, one: { ...opened.delta.one, settings: withUnsettled({ ...stateRef.current, settings }).settings } };
          dispatch({ type: "synced", delta: opened, at: Date.now() });
          setCursor(delta.cursor);
          setConfirmed(true);
          if (opened.chats?.set.length) grantKeylessKeys(opened.chats.set, stateRef.current.me.id);
          if (delta.fresh) setBackfills((n) => n + 1);
          return;
        }
        // Something changed while the answer was on its way: once that has landed, ask again from where things stand now.
        // A copy that keeps changing is left as it is after a few tries; its cursor hasn't moved, so the next sync has it all.
      }
    })().finally(() => {
      syncing.current = null;
    });
    syncing.current = run;
    return run;
  }, [drained, resync, whole]);

  const persist = useCallback(
    (op: Op, resumeKey?: string) => {
      changes.current += 1;
      // The op's kind in the timing log (lib/client-timing.ts): a message has its id there instead.
      const opKind = op.type === "insert" ? undefined : op.type === "chat" ? `chat:${Object.keys(op.patch).join(",")}` : op.type;
      // A draft still waiting its turn when a message is sent in its chat is dropped: sending clears the draft anyway
      // (lib/ops.ts), and the message needn't wait behind it.
      if (op.type === "insert") sendsQueued.current.set(op.message.chatId, (sendsQueued.current.get(op.message.chatId) ?? 0) + 1);
      const draftOnly = op.type === "chat" && op.patch.draft !== undefined && Object.keys(op.patch).length === 1 ? op.chatId : null;
      const sendsBefore = draftOnly ? (sendsQueued.current.get(draftOnly) ?? 0) : 0;
      if (op.type === "settings") unsettled.current = [...unsettled.current, op.patch];
      const kept = keepsAcrossReload(op);
      // Kept the moment it is queued, not when the queue reaches it: a send queued behind a request that is cut off
      // (going offline) would otherwise be lost on a reload (lib/outbox.ts).
      if (kept && op.type === "insert") void keepPending(op);
      // A settings change is kept the same way until the server has it, and is sent again after a reload; so is a change to
      // this person's own things that sending twice can't harm (a chat archived, a folder, a broadcast list: lib/outbox.ts).
      const again = op.type !== "settings" && sentAgainAfterReload(op);
      const settingKey = op.type === "settings" || again ? (resumeKey ?? uid()) : undefined;
      if (settingKey && !resumeKey) void (op.type === "settings" ? keepPendingSetting(settingKey, op) : keepPendingOp(settingKey, op));
      const settled = () => {
        if (op.type === "settings") unsettled.current = unsettled.current.filter((patch) => patch !== op.patch);
        if (!settingKey) return undefined;
        return again ? forgetPendingOp(settingKey) : forgetPendingSetting(settingKey);
      };
      // A text that fails is marked, so it waits for a Retry after a reload (lib/outbox.ts).
      const failedHere = async () => {
        if (kept && op.type === "insert") await markPendingFailed(op.message.id);
      };
      // Sealed with the chats as this browser shows them. A group listing someone not shown here (added a moment ago, before
      // this browser has heard) is sealed once more against the chats read afresh; someone the group lists who still isn't
      // shown after that doesn't get its key, and the message isn't sent (lib/e2e/sender-keys.ts, e2e.groupHidden).
      const sealSeeingAll = async (o: Op, refresh = false) => {
        const first = await sealOp(o, stateRef.current, refresh ? { refresh: true } : {});
        if (!("ok" in first) || first.code !== HIDDEN_MEMBER) return first;
        const fresh = await fetchState().catch(() => null);
        return fresh ? sealOp(o, { ...stateRef.current, chats: fresh.chats }, { refresh: true }) : first;
      };
      // Sealed in its turn on a queue of its own, so the next change is sealed while this one is on its way to the server: a
      // burst of messages goes out at the pace of the slower of the two, not of both added together. Still sealed one at a
      // time and in the order queued, and still sent in that order below.
      const sealedEarly = sealing.current.then(async () => {
        ctime("seal-start", op.type === "insert" ? op.message.id : undefined, opKind);
        const out = await sealSeeingAll(op);
        ctime("sealed", op.type === "insert" ? op.message.id : undefined, opKind);
        // The card of a link in it was fetched as it was sealed: the sender sees it too, not only the people it went to.
        if (op.type === "insert" && op.message.kind === "text" && !op.message.meta.viewOnce && !op.message.meta.preview && !("ok" in out)) {
          const card = (await plainFor(op.message.id).catch(() => undefined))?.meta.preview as Message["meta"]["preview"];
          if (card) dispatch({ type: "linkPreview", messageId: op.message.id, preview: card });
        }
        return out;
      });
      sealing.current = sealedEarly.catch(() => undefined);
      queue.current = queue.current
        .then(async () => {
          // Encrypted before it leaves the browser (lib/e2e/flow.ts). A message that can't be encrypted is not sent.
          const sealed = await sealedEarly;
          if (draftOnly && (sendsQueued.current.get(draftOnly) ?? 0) !== sendsBefore) {
            // A draft overtaken by a message in its chat: what sealing it kept here is taken back.
            if (!("ok" in sealed)) await undoSealed(sealed);
            return;
          }
          if ("ok" in sealed) {
            // Only a draft can fail to seal here (no connection, or no device to seal it for). It is saved with the next change.
            if (op.type === "chat") {
              await settled();
              return;
            }
            // Nobody to seal it for yet (they haven't opened Parley on a device since signing up, or are signed out everywhere):
            // the message isn't refused. It waits in the chat with its clock, as one does with no connection, and is sealed
            // again now and then, so it goes as soon as they have a device. It is kept for a reload meanwhile (lib/outbox.ts).
            if (op.type === "insert" && sealed.code === "e2e.noDevices") {
              const id = op.message.id;
              const tries = (waitingForKeys.current.get(id) ?? 0) + 1;
              waitingForKeys.current.set(id, tries);
              window.setTimeout(
                () => {
                  if (stateRef.current.messages[op.message.chatId]?.some((m) => m.id === id)) persistRef.current(op);
                  else waitingForKeys.current.delete(id);
                },
                Math.min(60_000, 4_000 * tries),
              );
              return;
            }
            if (op.type === "insert") {
              await failedHere();
              dispatch({ type: "delete", messageId: op.message.id, forEveryone: false });
              setOutbox((o) => ({ ...o, [op.message.id]: { message: op.message, progress: null, error: failure(sealed.code as ErrorCode) } }));
            } else {
              pushToast(setToasts, failure(sealed.code as ErrorCode).error);
            }
            await settled();
            return;
          }
          let wire: Op = sealed;
          let res: Awaited<ReturnType<typeof commit>>;
          for (let attempt = 0; ; attempt++) {
            for (;;) {
              try {
                ctime("commit-sent", op.type === "insert" ? op.message.id : undefined, opKind);
                res = await fastCommit(wire, clientId);
                ctime("commit-acked", op.type === "insert" ? op.message.id : undefined, opKind);
                break;
              } catch (err) {
                if (!isNetworkError(err)) {
                  // The server failed on it: a message stays on screen as not sent, with a Retry. Anything else
                  // keeps the usual notice. What was kept here for it is taken back.
                  await undoSealed(wire);
                  if (op.type !== "insert") {
                    await settled();
                    throw err;
                  }
                  await failedHere();
                  dispatch({ type: "delete", messageId: op.message.id, forEveryone: false });
                  setOutbox((o) => ({ ...o, [op.message.id]: { message: op.message, progress: null, error: failure("message.notSent") } }));
                  return;
                }
                // No connection: it waits, with its clock, and goes (in order, after anything before it) once
                // the server can be reached again. Nothing is lost by closing the bar or switching chats.
                linkUp.current = false;
                await whenLinked();
              }
            }
            // A group message on a session that must reach a new device first, or be replaced (someone left): sealed again and
            // sent again, a couple of times at most (lib/e2e/sender-keys.ts).
            if (res.ok || !res.code || !RESEAL_CODES.has(res.code) || attempt >= 2) break;
            // What the refused try kept here is taken back first, so the next one starts from the same place.
            await undoSealed(wire);
            const again = await sealSeeingAll(op, true);
            // Sealing it again can stop on its own (a verified contact's new safety number holds it): that reason is the one shown.
            if ("ok" in again) {
              res = failure(again.code as ErrorCode);
              break;
            }
            wire = again;
          }
          if (!res.ok) {
            await undoSealed(wire);
            if (op.type === "insert") {
              // Refused: the bubble says why and offers Retry, rather than vanishing behind a passing notice. It leaves the
              // chat first, so the copy taken next keeps only what is still on its way.
              dispatch({ type: "delete", messageId: op.message.id, forEveryone: false });
              playAppSound("error");
              await resync(true);
              const landed = stateRef.current.messages[op.message.chatId]?.some((m) => m.id === op.message.id);
              if (landed) {
                if (kept) await forgetPending(op.message.id);
              } else {
                await failedHere();
                setOutbox((o) => ({ ...o, [op.message.id]: { message: op.message, progress: null, error: res.ok ? null : res } }));
              }
              return;
            }
            pushToast(setToasts, res.code ? t(stateRef.current.settings.language, `errors.${res.code}`, res.vars) : res.error);
            await settled();
            await resync(true);
            return;
          }
          if (op.type === "insert") {
            // The tick first: the server has it now, and letting go of the copy kept for a reload is this browser's own
            // bookkeeping (a store write the person needn't wait for).
            const sending = stateRef.current.messages[op.message.chatId]?.find((m) => m.id === op.message.id)?.ticks === "sending";
            if (sending) dispatch({ type: "ticks", messageIds: [op.message.id], ticks: "sent" });
            // Not waited for: the next message needn't stand behind a store write (they still go in order, one after another).
            if (kept) letGo.current = letGo.current.then(() => forgetPending(op.message.id)).catch(() => undefined);
          }
          // A draft's sealed copy, as the server now keeps it, goes beside the words here, so the chat compares equal to the
          // server's at the next sync (lib/sync.ts).
          if (wire.type === "chat" && wire.patch.draftCipher !== undefined) dispatch({ type: "chat", chatId: wire.chatId, patch: { draftCipher: wire.patch.draftCipher } });
          // So do a sealed profile's and a sealed group photo's sealed copies (lib/e2e/profile.ts, lib/e2e/group.ts): the server
          // sends them to this person's other tabs, not back to this one.
          if (op.type === "profile" && wire.type === "profile" && wire.aboutCipher !== undefined) dispatch({ ...op, aboutCipher: wire.aboutCipher });
          // A sealed photo's path here is the one its reference opens to (a moving photo carries its mark); the op's own path is the
          // plain file, which a sealed profile does not show.
          if ((op.type === "photo" || op.type === "banner") && wire.type === op.type && wire.cipher !== undefined) {
            const shown = wire.cipher ? await openMyPhoto(stateRef.current.me, op.type, wire.cipher) : "";
            dispatch({ ...op, src: shown ?? op.src, cipher: wire.cipher });
          }
          // The screens kept on the device are drawn in the account's language: kept again in the new one (lib/sw-client.ts).
          if (op.type === "settings" && op.patch.language !== undefined && keepRef.current) keepScreens(true);
          await settled();
        })
        .catch(() => pushToast(setToasts, t(stateRef.current.settings.language, "errors.sync.offline")));
    },
    [clientId, resync, whenLinked],
  );

  // The latest persist, for the effect that sends settings again after a reload (it runs once, on mount).
  const persistRef = useRef(persist);
  useEffect(() => {
    persistRef.current = persist;
  }, [persist]);

  // Desktop alerts only show while Parley is in a background tab, and only for the kinds switched on in settings.
  // When Parley has just played its own tone, the alert stays silent so the two don't double up.
  const showAlert = useCallback((title: string, body: string, tag: string, toned = false) => {
    if (typeof window === "undefined" || !document.hidden) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    // With more than one account on this device, the alert says which one it is for, as their push alerts do.
    const s = stateRef.current;
    const named = knownAccounts().length > 1 ? t(s.settings.language, "chats.alert.forAccount", { title, account: `@${s.me.handle}` }) : title;
    const n = new Notification(named, { body, tag, silent: toned || !s.settings.notifications.sounds });
    // A reminder's alert (a scheduled call's, a call-back's, a message's) stays until it is seen: its toast may be long gone.
    if (!/^(sched|back|rem)-/.test(tag)) {
      shownAlerts.current.add(n);
      n.onclose = () => shownAlerts.current.delete(n);
    }
    n.onclick = () => {
      window.focus();
      n.close();
    };
  }, []);
  // Back in view, the message and call alerts this tab showed while it was hidden go: what they said is on screen now.
  const shownAlerts = useRef(new Set<Notification>());
  useEffect(() => {
    const seen = () => {
      if (document.hidden) return;
      for (const n of shownAlerts.current) n.close();
      shownAlerts.current.clear();
    };
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);

  // Realtime: one event stream per tab. A fresh copy is fetched on every (re)connect so nothing is missed.
  // Being mentioned by name gets through a muted group, as it does in WhatsApp, and the alert says so.
  const notifyIncoming = useCallback(
    (op: Op) => {
      if (op.type !== "insert") return;
      const s = stateRef.current;
      const m = op.message;
      const chat = s.chats.find((c) => c.id === m.chatId);
      // A pin message (lib/pins.ts) only changes what is pinned: no sound and no alert.
      if (!chat || m.senderId === s.me.id || m.kind === "pin") return;
      const lang = s.settings.language;
      // A message request, or a group still on its safety card, is silent until the person decides, mentions and all.
      if (chat.screen) return;
      // A supervised teen's quiet hours, on this device's clock: no sound and no alert (lib/family.ts).
      if (quietNow(s.family)) return;
      const mention = mentionsUser(m, s.me.id);
      // A muted chat makes no sound and shows no alert until its mute runs out.
      // Being named, or reached through a role you hold, gets through a mute; @everyone does not (as on the server).
      if (isMuted(chat) && mention !== "direct" && mention !== "role") return;
      if (s.settings.quietPeople?.includes(m.senderId) && mention !== "direct") return;
      // Focus or Do Not Disturb (lib/presence.ts), as on the server.
      if (modeQuiets(s.settings, s.favorites, m.senderId, mention === "direct")) return;
      // A focus time (Parley Plus): only its folder's chats alert while it runs.
      if (s.plus?.plus && focusQuiets(s.settings, s.folders, chat, Date.now())) return;
      // Groups set to mentions and replies only.
      if (chat.kind !== "direct" && s.settings.groupsMentionsOnly && !mention && !(m.replyToId && s.messages[chat.id]?.find((x) => x.id === m.replyToId)?.senderId === s.me.id)) return;
      const enabled = chat.kind === "direct" ? s.settings.notifications.messages : s.settings.notifications.groups;
      if (!enabled) return;
      // A note that someone mentioned you in their status update is quiet when Status is off (Settings → Notifications).
      if (m.meta.statusMention && !s.settings.notifications.status) return;
      // The tone plays unless this very chat is open in front of the person: the chat's own (Chat info → Notifications), the
      // app's, or none for a chat set to Silent. A chat with its own vibration buzzes too, where the device can.
      const watching = !document.hidden && window.location.pathname.startsWith(`/chats/${chat.id}`);
      const tone = toneFor(chat, s.settings, s.folders);
      // `toned` also keeps the desktop alert quiet: it has played its own tone, or the chat (or its list) is set to Silent.
      // A message sent without sound (its sender held Send and chose so) alerts quietly: no tone, no buzz.
      const hushed = m.meta.silent === true;
      const toned = (s.settings.notifications.sounds && !watching && tone && !hushed ? playTone(tone) : false) || hushed || silentChat(chat, s.folders);
      const pattern = hushed ? null : vibrationFor(chat, s.folders);
      if (pattern && !watching && !document.hidden) vibrate(pattern);
      // A locked chat's alert names neither the chat nor the sender, and shows no text.
      if (chat.locked) return showAlert("Parley", t(lang, "chats.alert.locked"), "locked-chats", toned);
      const sender = s.users[m.senderId]?.name.split(" ")[0] ?? chat.name;
      const previews = s.settings.notifications.previews;
      // A note that someone mentioned you in their status update (status-mentions.tsx) says so, and what the update says.
      if (m.meta.statusMention) {
        const words = previews && m.meta.statusMention.text ? m.meta.statusMention.text : t(lang, "status.mention.alertBody");
        return showAlert(t(lang, "status.mention.alert", { name: sender }), words, chat.id, toned);
      }
      const body = previews ? messagePreview(m, lang) : t(lang, "chats.alert.newMessage");
      if (mention) {
        // "@everyone" is what people type to mention a whole group, so it stays as it is. A role or everyone alert has its own title.
        const words = previews ? body : mention === "direct" ? `@${s.me.name}` : mention === "everyone" ? "@everyone" : body;
        const title =
          mention === "role"
            ? t(lang, "chats.alert.mentionedRole", { name: sender, chat: chat.name })
            : mention === "everyone"
              ? t(lang, "chats.alert.mentionedEveryone", { name: sender, chat: chat.name })
              : t(lang, "chats.alert.mentioned", { name: sender, chat: chat.name });
        return showAlert(title, words, chat.id, toned);
      }
      showAlert(chat.kind === "direct" ? sender : chat.name, chat.kind === "direct" ? body : t(lang, "chats.alert.fromSender", { name: sender, text: body }), chat.id, toned);
    },
    [showAlert],
  );

  const dropTyper = useCallback((chatId: Id, userId: Id) => {
    const key = `${chatId}:${userId}`;
    clearTimeout(typingTimers.current.get(key));
    typingTimers.current.delete(key);
    setTypingState((t) => (t[chatId]?.some((x) => x.id === userId) ? { ...t, [chatId]: t[chatId].filter((x) => x.id !== userId) } : t));
  }, []);

  // On load: this browser's device is set up, the service worker is in place, and the state is made whole: the saved messages
  // the server sent (encrypted) are opened, or, from this device's copy, its older messages are read back. Queued before
  // anything that arrives live, so nothing applied later is overwritten.
  const fromRef = useRef(from);
  useEffect(() => {
    registerWorker();
    let stopped = false;
    let retryIn = 1500;
    // Once the device is set up: a new device asks for its earlier messages, and any already waiting are stored (lib/e2e/history.ts).
    const setUpDevice = (): Promise<void> => ownDevice(stateRef.current.me.id).then(
      () => {
        // Recent messages of a group shared with this person as they were added (lib/e2e/member-share.ts).
        void takeShares().then(
          (kept) => {
            if (kept) void resync();
          },
          (err) => {
            // A dropped connection isn't a fault: the shared messages wait on the server for the next time Parley opens.
            if (!signingOut() && !isNetworkError(err)) console.error("[e2e] shared messages could not be stored:", err);
          },
        );
        // Group session keys waiting for this device are taken now, so the server lets go of them (lib/e2e/sender-keys.ts).
        // Messages that waited for one open with it.
        void takeGroupKeys().then(
          (stored) => {
            if (stored > 0) void reopenWaiting(true);
          },
          () => 0,
        );
        return earlierOnStart(stateRef.current.me.id).then(
          afterKept,
          (err) => {
            // Signing out ends the connection, so an interrupted fetch is expected then, not a fault; so is a dropped
            // connection, after which the batch waits on the server for the stream's next connect (takeEarlier).
            if (!signingOut() && !isNetworkError(err)) console.error("[e2e] earlier messages could not be stored:", err);
          },
        );
      },
      async (e) => {
        if (signingOut() || stopped) return;
        // Opened out of reach of the server (a phone in a lift, say): the device is set up once the server can be reached
        // again, rather than at the next time Parley opens, so what waits on it (the shared and earlier messages, the chat
        // backup) carries on in this visit.
        if (isNetworkError(e)) {
          await whenLinked();
          await new Promise((r) => setTimeout(r, retryIn));
          retryIn = Math.min(retryIn * 2, 30_000);
          if (!stopped && !signingOut()) return setUpDevice();
          return;
        }
        console.error("[e2e] this browser could not set up its device:", e);
      },
    );
    void setUpDevice();
    queueInbound(async () => {
      if (fromRef.current === "server") {
        const opened = await openState(stateRef.current);
        dispatch({ type: "replace", state: withUnsettled(opened) });
        grantKeylessKeys(opened.chats, opened.me.id);
      } else {
        const older = await loadOlderFromDevice();
        if (Object.keys(older).length) dispatch({ type: "kept", messages: older });
        grantKeylessKeys(stateRef.current.chats, stateRef.current.me.id);
        // What the copy holds unopened is tried again: from text kept since it was saved (earlier messages from another device),
        // then from its envelopes on the server, since a group key that came after the copy (a chat backup's restore brings
        // them) can open a message the copy still shows as waiting.
        void reopenWaiting(true);
      }
      setCopyReady(true);
    });
    return () => {
      stopped = true;
    };
  }, [queueInbound, reopenWaiting, resync, afterKept, whenLinked]);

  // The copy on the device follows the state: written a moment after it changes (all changes of a burst at once), and at
  // once when the app goes out of sight, since a phone may close it then.
  // The writing loads once the app has drawn (lib/device-save.ts), so it is there by the first save.
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // When the save the timer waits for is due.
  const saveDue = useRef(0);
  const firstUnsaved = useRef(0);
  const saver = useRef<typeof import("@/lib/device-save") | null>(null);
  useEffect(() => {
    if (!copyReady || !keep) return;
    void import("@/lib/device-save").then((m) => void (saver.current = m)).catch(() => undefined);
  }, [copyReady, keep]);
  const saveNow = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    firstUnsaved.current = 0;
    if (signingOut() || !cursorRef.current) return;
    const s = stateRef.current;
    const cursor = cursorRef.current;
    const write = (m: typeof import("@/lib/device-save")) => m.saveDeviceCopy(s, cursor, s.me.id);
    const saved = saver.current ? write(saver.current) : import("@/lib/device-save").then((m) => write((saver.current = m)));
    saved.catch((err) => console.error("[device] the copy could not be saved:", err));
  }, []);
  // What the copy last followed of the things a reload must not get wrong: which updates and which chats there are, what
  // people show of themselves, and the settings. One coming or going (an update posted or taken back, a chat started or
  // deleted), a person's name, photo or about line changing (hidden from you, say), or a setting changing is written at
  // once: a reload within the burst's delay would otherwise open on the old state. Presence (online, last seen) changes
  // all the time and waits as usual.
  const copiedStatuses = useRef<Set<string> | null>(null);
  const copiedChats = useRef<Set<string> | null>(null);
  const copiedUsers = useRef<State["users"] | null>(null);
  const copiedSettings = useRef<State["settings"] | null>(null);
  const copiedMessages = useRef<State["messages"] | null>(null);
  useEffect(() => {
    if (!copyReady || !keep) return;
    const now = Date.now();
    const differs = (before: Set<string> | null, ids: string[]) => {
      if (before === null) return false;
      return before.size !== ids.length || ids.some((id) => !before.has(id));
    };
    const statusIds = state.statuses.map((s) => s.id);
    const chatIds = state.chats.map((c) => c.id);
    const movedStatuses = differs(copiedStatuses.current, statusIds);
    const movedChats = differs(copiedChats.current, chatIds);
    copiedStatuses.current = new Set(statusIds);
    copiedChats.current = new Set(chatIds);
    const before = copiedUsers.current;
    const users = state.users;
    copiedUsers.current = users;
    const peopleChanged =
      before !== null &&
      before !== users &&
      Object.keys(users).some((id) => {
        const a = before[id];
        const b = users[id];
        if (a === b) return false;
        if (!a || !b) return true;
        return (Object.keys(b) as (keyof typeof b)[]).some((k) => k !== "online" && k !== "lastSeen" && a[k] !== b[k]);
      });
    // A setting changed (a language, a privacy choice, the wallpaper): rare, and a reload must open on it.
    const settingsChanged = copiedSettings.current !== null && copiedSettings.current !== state.settings;
    copiedSettings.current = state.settings;
    if (movedStatuses || movedChats || peopleChanged || settingsChanged) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = null;
      firstUnsaved.current = 0;
      saveNow();
      return;
    }
    firstUnsaved.current ||= now;
    // A message that came or went is written sooner than the rest: a reload or a closed tab moments after a message arrived
    // would otherwise open on a copy without it, and without a network nothing brings it back (e2e/offline.mjs).
    const messagesMoved = copiedMessages.current !== null && copiedMessages.current !== state.messages;
    copiedMessages.current = state.messages;
    // A burst of changes waits at most four seconds. A save already due sooner (a message that just came) isn't put off by a
    // smaller change after it, such as someone coming online.
    const delay = now - firstUnsaved.current > 4000 ? 0 : messagesMoved ? 120 : 700;
    if (saveTimer.current && saveDue.current <= now + delay) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveDue.current = now + delay;
    saveTimer.current = setTimeout(saveNow, delay);
  }, [state, cursor, copyReady, keep, saveNow]);
  // Once the copy is on the device, the service worker keeps the app's screens for this account, so Parley opens without a
  // network (lib/sw-client.ts). They are drawn in the account's language, so they are kept again once the server has a new
  // one (persist, above). The rest of the build's code follows once the app has settled.
  const hasCursor = cursor !== "";
  useEffect(() => {
    if (!copyReady || !hasCursor || !keep) return;
    const timer = window.setTimeout(() => keepScreens(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copyReady, hasCursor, keep]);
  useEffect(() => (copyReady && keep ? whenIdle(async () => keepEverything(), 8000) : undefined), [copyReady, keep]);

  useEffect(() => {
    const away = () => {
      if (document.visibilityState === "hidden" && saveTimer.current) saveNow();
    };
    const leaving = () => {
      if (saveTimer.current) saveNow();
    };
    document.addEventListener("visibilitychange", away);
    window.addEventListener("pagehide", leaving);
    return () => {
      document.removeEventListener("visibilitychange", away);
      window.removeEventListener("pagehide", leaving);
    };
  }, [saveNow]);

  useEffect(() => {
    const timers = typingTimers.current;
    // `as`: the stream is only ever this page's account's (app/api/events/route.ts).
    // `after`: the last call event this tab had, so a stream opened again is sent the call events it missed meanwhile (lib/server/bus.ts).
    const after = lastEventId.current ? `&after=${encodeURIComponent(lastEventId.current)}` : "";
    const es = new EventSource(`/api/events?client=${encodeURIComponent(clientId)}&as=${encodeURIComponent(stateRef.current.me.id)}${after}`);
    // Checks in with the server now and then, so a tab whose network dropped quietly is let go within about two minutes
    // (and reconnects by itself once it is back). Checks in at once when the tab comes back into view.
    // Out of sight where it can't alert by itself (the app in the background, a phone's browser put away, or alerts not
    // allowed), it says it is away, so the server alerts the devices instead of counting on this tab (lib/server/bus.ts).
    // Sent as it goes, kept alive past the page being put away.
    // Opened again at once, rather than left to the browser's own retry (seconds later): a phone that slept dropped the
    // stream, and coming back to Parley it showed "Connecting…" while the browser waited to try again, or (the stream still
    // looking open here) heard nothing new at all.
    let restarted = false;
    const restart = () => {
      if (restarted || signingOut()) return;
      restarted = true;
      es.close();
      setStreamTry((n) => n + 1);
    };
    const checkIn = () => {
      const away = document.visibilityState === "hidden" && !canAlertHidden();
      // (A stream closed for good is the error handler's to deal with: a session over, or another account now.)
      if (!away && es.readyState === EventSource.CONNECTING && navigator.onLine) return restart();
      void fetch(`/api/events/alive?client=${encodeURIComponent(clientId)}${away ? "&away=1" : ""}`, { cache: "no-store", keepalive: away }).then(
        // The server no longer has this tab's stream open (dropped while the phone slept, though it looks open here).
        (res) => {
          if (res.status === 404 && document.visibilityState === "visible") restart();
        },
        () => {},
      );
    };
    const pinger = setInterval(checkIn, 30_000);
    document.addEventListener("visibilitychange", checkIn);
    window.addEventListener("online", checkIn);
    es.onopen = () => {
      setStreamUp(true);
      setLinkUp(true);
    };
    // What the stream brings is opened and shown in batches: everything that arrived while the last batch was being opened
    // goes into the next one, opened in order and shown in one render. One render per message made a burst (a forwarded
    // batch, a paste, a bot) show minutes late, each new message drawing every chat and bubble again.
    type Arrival = { ops?: Extract<ServerEvent, { type: "ops" }>["ops"]; rev?: Extract<ServerEvent, { type: "ops" }>["rev"] };
    const arrived: Arrival[] = [];
    const drain = async () => {
      // At most 40 at a time, so a long burst shows as it opens rather than all at the end.
      const batch = arrived.splice(0, 40);
      const opened: { ops?: Awaited<ReturnType<typeof openOps>>; rev?: Arrival["rev"] }[] = [];
      for (const a of batch) {
        if (!a.ops) {
          opened.push({ rev: a.rev });
          continue;
        }
        const ops = await openOps(a.ops, {
          messageOf: (id) => findMessage(stateRef.current, id),
          chatOf: (id) => stateRef.current.chats.find((c) => c.id === id),
          statusOf: (id) => stateRef.current.statuses.find((s) => s.id === id),
          me: () => stateRef.current.me,
          userId: stateRef.current.me.id,
          lang: stateRef.current.settings.language,
        });
        ctime("opened", ops.find((o) => o.type === "insert")?.message.id);
        opened.push({ ops, rev: a.rev });
      }
      // All in one render, in the order they came, each change's numbers with it so the copy on the device never runs ahead of
      // what it holds.
      for (const { ops, rev } of opened) {
        if (rev) setCursor((c) => advance(c, rev));
        for (const op of ops ?? []) {
          noteOp(op);
          dispatch(op);
          ctime("dispatched", op.type === "insert" ? op.message.id : undefined, op.type === "insert" ? undefined : op.type);
          notifyIncoming(op);
          // A message from someone who was typing or recording ends that at once, before the server's "off".
          if (op.type === "insert") dropTyper(op.message.chatId, op.message.senderId);
          // A member joined without the group's key: this browser sends it, when it holds the key (lib/e2e/group.ts).
          if (op.type === "keyNeeded") {
            const chat = stateRef.current.chats.find((c) => c.id === op.chatId);
            if (chat) void grantKeysTo(chat, stateRef.current.me.id, op.userId).catch(() => undefined);
          }
          // Who should hold this person's profile key may have changed (lib/e2e/profile.ts): people came or went, a block,
          // a privacy choice, or the server said so.
          if (PROFILE_KEY_OPS.has(op.type)) pokeProfileKeys();
        }
      }
      if (arrived.length) queueInbound(drain);
    };
    const arrive = (a: Arrival) => {
      arrived.push(a);
      // The first to arrive queues the batch; the rest join it until it starts opening, or the one after.
      if (arrived.length === 1) queueInbound(drain);
    };
    es.onmessage = (raw) => {
      if (raw.lastEventId) lastEventId.current = raw.lastEventId;
      const event = JSON.parse(raw.data) as ServerEvent;
      switch (event.type) {
        case "hello":
          if (typeof event.at === "number") {
            learnServerTime(event.at);
            // A clock more than two minutes off puts wrong times on what this device sends. Said once a session.
            const off = clockOffset();
            if (Math.abs(off) > 120_000 && !clockWarned.current) {
              clockWarned.current = true;
              const lang = stateRef.current.settings.language;
              toast(t(lang, "settings.clockOff", { minutes: Math.round(Math.abs(off) / 60_000) }));
            }
          }
          setStreamUp(true);
          setLinkUp(true);
          // Group session keys given to this device while the stream was down are taken when a message needs one.
          groupKeysMayWait();
          // A group call going on here may have missed someone joining (and the voice they started sending) while the stream
          // was down: it is checked against the server now.
          groupController.resync();
          // Imported chats: whatever changed while this device was away is fetched now (lib/import/vault.ts).
          void import("@/lib/import/vault").then((m) => m.syncVault()).catch(() => undefined);
          void import("@/lib/status-archive").then((m) => m.archiveChanged(stateRef.current.me.id)).catch(() => undefined);
          void import("@/lib/custom-sounds").then((m) => m.soundsChanged(stateRef.current.me.id)).catch(() => undefined);
          // What changed while this tab was away (lib/sync.ts), once whatever waited for the connection has gone, so nothing
          // sent meanwhile is briefly missing from it.
          void queue.current.then(syncDelta, syncDelta);
          // Batches of earlier messages sent while the stream was down are still waiting on the server.
          void takeEarlier(stateRef.current.me.id).then(
            afterKept,
            (err) => {
              // Signing out ends the connection, so an interrupted fetch is expected then, not a fault; so is a dropped
              // connection, after which the batch waits on the server for the stream's next connect.
              if (!signingOut() && !isNetworkError(err)) console.error("[e2e] earlier messages could not be stored:", err);
            },
          );
          return;
        case "rev": {
          // The numbers of a change this tab made itself (it applied it already): its sync cursor moves on (lib/sync.ts), in
          // turn with the changes that came before it.
          arrive({ rev: event.rev });
          return;
        }
        case "ops":
          changes.current += 1;
          ctime("recv", event.ops.find((o) => o.type === "insert")?.message.id, event.ops.map((o) => o.type).join("+"));
          arrive({ ops: event.ops, rev: event.rev });
          return;
        case "typing": {
          const key = `${event.chatId}:${event.userId}`;
          clearTimeout(typingTimers.current.get(key));
          // Older servers sent no kind: that was always typing.
          const kind: TypingKind = TYPING_KINDS.includes(event.kind) ? event.kind : "typing";
          setTypingState((t) => {
            const current = (t[event.chatId] ?? []).filter((x) => x.id !== event.userId);
            return { ...t, [event.chatId]: event.on ? [...current, { id: event.userId, kind }] : current };
          });
          if (event.on) {
            // The server ends it after six seconds without a refresh; this is the fallback if that "off" is lost.
            typingTimers.current.set(key, setTimeout(() => dropTyper(event.chatId, event.userId), 7000));
          } else {
            typingTimers.current.delete(key);
          }
          return;
        }
        case "call":
          if (event.event.kind === "ring" && stateRef.current.settings.notifications.calls) {
            const lang = stateRef.current.settings.language;
            showAlert(t(lang, "calls.alert.calling", { name: event.event.from.name }), t(lang, event.event.media === "video" ? "calls.videoCall" : "calls.voiceCall"), "call");
          }
          controller.handle(event.event);
          return;
        case "group": {
          const e = event.event;
          if (e.kind === "invite" && stateRef.current.settings.notifications.calls) {
            const lang = stateRef.current.settings.language;
            showAlert(t(lang, "calls.alert.calling", { name: e.from.name }), t(lang, "calls.alert.groupIn", { chat: e.chatName }), `group-call-${e.callId}`);
          }
          groupController.handle(e);
          return;
        }
        case "bump":
          // The server paired this phone with another one (lib/server/bump.ts). The sheet shows the other card.
          bumpMatched(event.event.id, event.event.person);
          return;
        // Imported chats changed on one of this person's devices, or a device needs the key to them (lib/import/vault.ts).
        case "vault":
          void import("@/lib/import/vault").then((m) => m.syncVault()).catch(() => undefined);
          // The status archive is in the vault too (lib/status-archive.ts): what another device kept or deleted.
          void import("@/lib/status-archive").then((m) => m.archiveChanged(stateRef.current.me.id)).catch(() => undefined);
          // So are the person's own sounds (lib/custom-sounds.ts).
          void import("@/lib/custom-sounds").then((m) => m.soundsChanged(stateRef.current.me.id)).catch(() => undefined);
          return;
        case "backup":
          // The chat backup screen, if it is open, asks the server again (components/parley/chat-backup.tsx).
          window.dispatchEvent(new Event(BACKUP_EVENT));
          return;
        case "channel":
          // A channel post's comments sheet, if it is open on that post, asks the server again (components/parley/channel-comments.tsx).
          window.dispatchEvent(new CustomEvent<string>(CHANNEL_EVENT, { detail: event.postId }));
          return;
        case "connections":
          refreshRequests();
          window.dispatchEvent(new Event(CONNECTIONS_EVENT));
          return;
        // A message's file that left the server: someone in the chat wants it (sent back from here if this device has it), or
        // it is back (lib/file-supply-work.ts).
        case "file":
          void import("@/lib/file-supply-work").then((m) => m.onFileEvent(event)).catch(() => undefined);
          return;
        // Recent messages of a group were shared with this person: their text is taken, then the copy is read again, so
        // the messages show with their words (lib/e2e/member-share.ts).
        case "groupShare":
          void takeShares().then(
            (kept) => {
              if (kept) void resync();
            },
            (err) => {
              // A dropped connection isn't a fault: the shared messages wait on the server for the next time Parley opens.
              if (!signingOut() && !isNetworkError(err)) console.error("[e2e] shared messages could not be stored:", err);
            },
          );
          return;
        case "history": {
          const e = event.event;
          if (e.kind === "batch") {
            // A sealed batch for this device (only the device it is for takes it). The note that waits for them
            // (history-share.tsx, EarlierNotice) hears of each, and of the last once it is stored.
            window.dispatchEvent(new CustomEvent(HISTORY_EVENT, { detail: e }));
            void takeEarlierFor(e.to, stateRef.current.me.id).then(
              (kept) => {
                afterKept(kept);
                if (e.last) window.dispatchEvent(new CustomEvent(EARLIER_STORED, { detail: e.to }));
              },
              (err) => {
                // Signing out ends the connection, so an interrupted fetch is expected then, not a fault; so is a dropped
                // connection, after which the batch waits on the server for the stream's next connect (takeEarlier).
                if (!signingOut() && !isNetworkError(err)) console.error("[e2e] earlier messages could not be stored:", err);
              },
            );
          } else {
            window.dispatchEvent(new CustomEvent(HISTORY_EVENT, { detail: e }));
          }
          return;
        }
        case "groupKeys": {
          // A group session's key for this device, sent ahead of the messages sealed with it. Kept in the same order as the
          // messages that follow. A message that arrived before its key (and so shows as waiting) opens with its envelope again.
          const keys = event.keys;
          queueInbound(async () => {
            const stored = await storeGroupKeys(keys).catch(() => 0);
            if (stored > 0) return void reopenWaiting(true, new Set(keys.map((k) => k.chatId)));
            // None could be kept just now (the sender's devices couldn't be looked up): tried again in a moment, from the
            // server, so a message that came with it doesn't wait for the next reconnect.
            window.setTimeout(() => {
              void takeGroupKeys().then((n) => {
                if (n > 0) void reopenWaiting(true);
              }, () => 0);
            }, 4000);
          });
          return;
        }
        case "resend": {
          // Someone asked for a message again (this device answers if it still holds the text), or the answer is here.
          const e = event.event;
          if (e.kind === "request") {
            void answerAskedAgain(e).catch((err) => console.error("[e2e] a message could not be sent again:", err));
          } else {
            // The answer's text is kept here; a group session it carries opens the messages after it too.
            void takeAnswer(e).then(
              (stored) => {
                if (stored) void reopenWaiting(true);
              },
              (err) => console.error("[e2e] a message could not be read again:", err),
            );
          }
          return;
        }
        case "link":
          window.dispatchEvent(new CustomEvent(LINK_EVENT, { detail: event.event }));
          return;
      }
    };
    es.onerror = () => {
      // Closed for good: the session is over, or the browser's active account is another one now, and another account signed
      // in here takes over (followActiveAccount); with none, the welcome screen. A stream closed for anything else (the server
      // restarting for a deploy, a gateway error) is opened again, the "Connecting…" bar up meanwhile.
      if (es.readyState === EventSource.CLOSED) {
        if (signingOut()) return;
        setStreamUp(false);
        linkUp.current = false;
        void (async () => {
          if (await followActiveAccount()) return;
          if (await signedOutForSure()) return void router.replace("/welcome");
          window.setTimeout(() => setStreamTry((n) => n + 1), 2500);
        })();
        return;
      }
      // Reconnecting by itself: the "Connecting…" bar shows until it's back.
      setStreamUp(false);
      linkUp.current = false;
    };
    return () => {
      es.close();
      clearInterval(pinger);
      document.removeEventListener("visibilitychange", checkIn);
      window.removeEventListener("online", checkIn);
      for (const t of timers.values()) clearTimeout(t);
    };
  }, [clientId, controller, dropTyper, groupController, notifyIncoming, queueInbound, noteOp, refreshRequests, reopenWaiting, afterKept, router, showAlert, setLinkUp, syncDelta, resync, toast, streamTry]);

  // Uploads that stopped for want of a network carry on, from the next part the server doesn't have, once the server can
  // be reached. One paused in the meantime stays paused.
  useEffect(() => {
    if (link !== "online" || waitingUploads.current.size === 0) return;
    const ids = [...waitingUploads.current];
    waitingUploads.current.clear();
    for (const id of ids) if (jobs.current.has(id) && !outboxRef.current[id]?.paused) runUploadRef.current?.(id);
  }, [link]);

  // Scheduled calls: a reminder five minutes before each one, and it stays up for ten minutes after the start time.
  // Reminders to call back alert when their time comes.
  const reminded = useRef(new Set<string>());
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      for (const call of stateRef.current.scheduled) {
        const minutes = (call.at - now) / 60_000;
        if (minutes > 5 || minutes < -10 || reminded.current.has(call.id)) continue;
        reminded.current.add(call.id);
        // In the language the person reads Parley in, each sentence whole: "Video call with Ben in 5 min".
        const lang = stateRef.current.settings.language;
        const who = stateRef.current.users[call.userId]?.name.split(" ")[0] ?? t(lang, "calls.link.someone");
        const video = call.media === "video";
        const soon = minutes > 0.5;
        const count = Math.round(minutes);
        pushToast(
          setToasts,
          soon ? t(lang, video ? "calls.reminder.videoIn" : "calls.reminder.voiceIn", { name: who, count }) : t(lang, video ? "calls.reminder.videoNow" : "calls.reminder.voiceNow", { name: who }),
        );
        showAlert(
          t(lang, "calls.reminder.alertTitle", { name: stateRef.current.users[call.userId]?.name ?? who }),
          soon ? t(lang, "calls.reminder.startsIn", { count }) : t(lang, "calls.reminder.startsNow"),
          `sched-${call.id}`,
        );
      }
      // Reminders to call back: the card shows in the app (call-reminders.tsx); with Parley in the background, an alert too.
      for (const r of stateRef.current.callbacks) {
        const key = `back:${r.id}`;
        if (r.at > now || r.at < now - 10 * 60_000 || reminded.current.has(key)) continue;
        reminded.current.add(key);
        const lang = stateRef.current.settings.language;
        const name = stateRef.current.users[r.userId]?.name ?? t(lang, "calls.link.someone");
        showAlert(t(lang, "calls.callback.dueTitle", { name }), t(lang, r.media === "video" ? "calls.callback.alertVideo" : "calls.callback.alertVoice", { name: name.split(" ")[0] }), `back-${r.id}`);
      }
      // Reminders about messages and events: the card shows in the app (reminders.tsx); in the background, the alert too, with
      // the words it was set with.
      for (const r of openedReminders()) {
        const key = `rem:${r.id}`;
        if (r.at > now || r.at < now - 10 * 60_000 || reminded.current.has(key)) continue;
        reminded.current.add(key);
        showAlert(r.content.title || t(stateRef.current.settings.language, "chats.reminder.alertTitle"), r.content.body, `rem-${r.id}`);
      }
    };
    const id = window.setInterval(check, 15_000);
    return () => window.clearInterval(id);
  }, [showAlert]);

  const act = useCallback(
    (made: Op) => {
      // A message to be encrypted gets its reaction key as it is made (lib/e2e/reactions.ts), so reactions to it are sealed from
      // the first one, and a forwarded or resent copy gets its own.
      const op: Op =
        made.type === "insert" && encryptsKind(made.message.kind, made.message.meta)
          ? { ...made, message: { ...made.message, meta: { ...made.message.meta, rk: newReactionKey() } } }
          : made;
      noteOp(op);
      if (op.type === "insert") {
        // A message starts on its way first: its sealing begins (asking for the store's lock and reading the session)
        // before the page draws it, so the store's reads go on while the bubble is drawn instead of after. The drawing
        // still happens at once, in this same turn. (Drawn as a transition instead, it was put off again and again by
        // everything else going on at the moment of sending: up to two seconds late on a slow phone.)
        persist(op);
        dispatch(op);
        return;
      }
      if (OPTIMISTIC.has(op.type)) dispatch(op);
      persist(op);
    },
    [noteOp, persist],
  );
  const actRef = useRef(act);
  useEffect(() => {
    actRef.current = act;
  }, [act]);

  // After a reload: texts that were on their way go out again, and ones that failed wait for a Retry (lib/outbox.ts).
  // Drawn from this device's copy, the state can predate the chat a text was sent in (the copy is written a moment after a
  // change, longer in a burst of them): such a text is held until the server has had its say, rather than dropped as if
  // its chat were gone.
  const heldSends = useRef<Awaited<ReturnType<typeof pendingSends>>>([]);
  const resumeSends = useCallback(async (list: Awaited<ReturnType<typeof pendingSends>>, sure: boolean) => {
    for (const pending of list) {
      const { op, failed } = pending;
      const id = op.message.id;
      const chatId = op.message.chatId;
      const current = stateRef.current;
      // A copy the server already has holds it with its tick. (This device's copy never keeps one still on its way.)
      const landed = current.messages[chatId]?.some((m) => m.id === id && m.ticks !== "sending");
      const chat = current.chats.find((c) => c.id === chatId);
      if (!chat && !landed && !sure) {
        heldSends.current.push(pending);
      } else if (landed || !chat || chat.exited) {
        await forgetPending(id);
      } else if (failed) {
        setOutbox((o) => ({ ...o, [id]: { message: op.message, progress: null, error: failure("message.notSent") } }));
      } else {
        actRef.current({ type: "insert", message: { ...op.message, ticks: "sending" }, bumpUnread: false });
      }
    }
  }, []);
  const confirmedAtStart = useRef(confirmed);
  useEffect(() => {
    queueInbound(async () => resumeSends(await pendingSends(), confirmedAtStart.current));
  }, [queueInbound, resumeSends]);
  useEffect(() => {
    if (!confirmed) return;
    queueInbound(async () => {
      const held = heldSends.current.splice(0);
      if (held.length) await resumeSends(held, true);
    });
  }, [confirmed, queueInbound, resumeSends]);

  // Interface sounds (tones.ts): on while the Sounds setting and Sounds in the app are both on. Only moments that mean
  // something make one (a send, a recording starting, something done or deleted, an error); a plain tap, and a sheet opening
  // or closing, make none: a click on every button was noise.
  const soundsOn = state.settings.notifications.sounds && state.settings.notifications.appSounds;
  useEffect(() => {
    setAppSounds(soundsOn);
  }, [soundsOn]);
  useEffect(() => {
    setFeelSound((kind, sound) => {
      const name = sound ?? FEEL_SOUNDS[kind];
      if (name) playAppSound(name as AppSound);
    });
    return () => setFeelSound(null);
  }, []);

  // Settings, and the other changes kept for a reload (lib/outbox.ts), that the server hadn't taken when the page was left (a
  // reload straight after a change): sent again, in the order they were made, and shown at once.
  useEffect(() => {
    queueInbound(async () => {
      for (const { key, op } of await pendingSettings()) {
        dispatch(op);
        persistRef.current(op, key);
      }
      for (const { key, op } of await pendingOps()) {
        dispatch(op);
        persistRef.current(op, key);
      }
    });
  }, [queueInbound]);

  const flush = useCallback(() => queue.current, []);

  const refresh = useCallback(async () => {
    await queue.current;
    await resync();
    pushToast(setToasts, t(stateRef.current.settings.language, "chats.refreshed"));
  }, [resync]);

  // Sent at most every 2.5 seconds while it lasts (the server forgets it after six without a refresh), and at
  // once when it changes: typing to recording, or either to nothing.
  // `wait`: said that much later, unless something else is said in that chat first.
  const quietTimers = useRef(new Map<string, number>());
  const notifyTyping = useCallback(function notify(chatId: Id, kind: TypingKind | null, wait = 0) {
    window.clearTimeout(quietTimers.current.get(chatId));
    if (wait) {
      quietTimers.current.set(chatId, window.setTimeout(() => notify(chatId, kind), wait));
      return;
    }
    const now = Date.now();
    const last = lastTypingSent.current.get(chatId);
    if (kind && last?.kind === kind && now - last.at < 2500) return;
    if (!kind && !last?.kind) return;
    lastTypingSent.current.set(chatId, { kind, at: now });
    // Typing is only a hint: without a connection it is simply not said.
    if (!navigator.onLine) return;
    if (kind) {
      void postTyping(chatId, kind);
      return;
    }
    // Stopping goes after the changes queued so far, so the dots end as the message arrives rather than just before. A
    // setTimeout, since the box says it stopped just before it sends. Not said at all if typing has started again.
    window.setTimeout(() => {
      void queue.current.then(() => (lastTypingSent.current.get(chatId)?.kind ? undefined : postTyping(chatId, null)));
    }, 0);
  }, []);

  // The app as the person sees it: someone they named themselves shows by that name (lib/contact-cards.ts). Only what is shown
  // changes; what is kept and synced is the account's copy as it is.
  const shown = useMemo(() => withCards(state), [state]);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const user = useCallback((id: Id) => shownRef.current.users[id], []);
  const chat = useCallback((id: Id) => shownRef.current.chats.find((c) => c.id === id), []);

  const markRead = useCallback(
    (chatId: Id) => {
      const c = stateRef.current.chats.find((x) => x.id === chatId);
      if (c && c.unread > 0) act({ type: "read", chatId });
    },
    [act],
  );

  // The theme (Settings → Appearance): Light, Dark, or Automatic, which follows the phone while Parley is open. The head
  // script drew the first paint in it already and follows the phone (lib/theme.ts); this keeps the page in step when the
  // choice changes, here or on another device.
  const theme = state.settings.theme;
  const darkBlack = state.settings.darkBlack === true;
  const hoursFrom = state.settings.darkHours?.from;
  const hoursTo = state.settings.darkHours?.to;
  useEffect(() => {
    setPageTheme(theme, { black: darkBlack, hours: hoursFrom !== undefined && hoursTo !== undefined ? { from: hoursFrom, to: hoursTo } : undefined });
  }, [theme, darkBlack, hoursFrom, hoursTo]);
  // Plus's colours and icon, here and on every device the account is on. A lapsed account keeps what it chose.
  const plusTheme = state.settings.plusTheme;
  const appIcon = state.settings.appIcon;
  useEffect(() => {
    applyPlusLook(plusTheme, appIcon);
  }, [plusTheme, appIcon]);
  // The Plus "Portrait" chat header (portrait-head.tsx): said on the page's root, so the info's back key knows to fly the
  // picture home into it (chat-morph.ts).
  const portrait = state.settings.chatStyle === "portrait";
  useEffect(() => {
    document.documentElement.toggleAttribute("data-chat-portrait", portrait);
  }, [portrait]);

  // Reduced motion: the app setting and the OS setting both turn motion down, and so does Power saving while it is on.
  // Power saving also draws the glass solid (app/globals.css, data-power-save).
  const battery = useBattery();
  const saving = powerSaveOn(state.settings.powerSaving, battery, (state.settings.powerSavingAt ?? 20) / 100);
  const powerKeep = state.settings.powerKeep;
  // What it turns down, less what the person keeps on: movement, glass, and what plays by itself (`powerSave`, read by those).
  const savesMotion = saving && !powerKeep?.includes("motion");
  const savesGlass = saving && !powerKeep?.includes("glass");
  const powerSave = saving && !powerKeep?.includes("loops");
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = state.settings.reduceMotion || savesMotion ? "true" : "false";
    document.documentElement.dataset.powerSave = savesGlass ? "true" : "false";
    setPageTextScale(state.settings.textScale);
    document.documentElement.dataset.contrast = state.settings.highContrast ? "high" : "normal";
    // Message corners (Appearance): the plain bubble's roundness (app/globals.css, --corners).
    const corners = state.settings.bubbleCorners;
    if (typeof corners === "number") document.documentElement.style.setProperty("--corners", `${corners}px`);
    else document.documentElement.style.removeProperty("--corners");
    // Message text size: the words in messages alone.
    const size = state.settings.messageSize;
    if (size) document.documentElement.style.setProperty("--msg-text", `${size / 16}rem`);
    else document.documentElement.style.removeProperty("--msg-text");
  }, [state.settings.messageSize, state.settings.reduceMotion, state.settings.textScale, state.settings.highContrast, state.settings.bubbleCorners, savesMotion, savesGlass]);

  // Haptics (Settings → Appearance): on unless turned off, whatever Reduce motion and Power saving say (lib/haptics.ts). The
  // listener gives every choice in the app (a radio, a tab, a switch) its tick, so no control has to remember to.
  const hapticsWanted = state.settings.haptics !== false;
  useEffect(() => {
    setHapticsOn(hapticsWanted);
  }, [hapticsWanted]);
  useEffect(() => listenForTaps(), []);

  const send = useCallback(
    (chatId: Id, input: SendInput) => {
      const current = stateRef.current;
      const target = current.chats.find((c) => c.id === chatId);
      if (!target || target.exited) return null;
      const message: Message = {
        id: uid(),
        chatId,
        senderId: current.me.id,
        kind: input.kind,
        body: input.body ?? "",
        meta: input.kind === "poll" ? pollMeta(input.meta) : input.kind === "event" ? eventMeta(input.meta) : (input.meta ?? {}),
        replyToId: input.replyToId ?? null,
        forwarded: input.forwarded ?? false,
        createdAt: serverNow(),
        ticks: "sending",
        starred: false,
        deleted: false,
        edited: false,
        reactions: {},
      };
      act({ type: "insert", message, bumpUnread: false });
      // Sound for outgoing messages (Settings → Notifications): the chat's own tone when you send, if it has one.
      if (current.settings.notifications.outgoingSound && input.kind !== "pin") {
        const tone = toneFor(target, current.settings, current.folders);
        if (tone) playTone(tone);
      }
      return message.id;
    },
    [act],
  );

  // Books a text to go at a later time. It is sealed here like any message, so the server keeps only the sealed copy,
  // and it joins the chat when it goes.
  const scheduleSend = useCallback(
    async (chatId: Id, input: SendInput, sendAt: number, repeat?: Repeat): Promise<{ ok: true; id?: string } | Failure> => {
      const current = stateRef.current;
      const target = current.chats.find((c) => c.id === chatId);
      if (!target || target.exited) return failure("chats.gone");
      if (input.kind !== "text") return failure("schedule.textOnly");
      // Each time of a repeating message is sealed on its own, by code loaded only for it.
      if (repeat && !isWhenOnline(sendAt)) return (await import("./repeat-send")).bookSeries(current, chatId, input, sendAt, repeat, uid);
      const message: Message = {
        id: uid(),
        chatId,
        senderId: current.me.id,
        kind: "text",
        body: input.body ?? "",
        meta: input.meta ?? {},
        replyToId: input.replyToId ?? null,
        forwarded: false,
        // A send held until someone is online has no time yet: it is stamped when it is booked (the server stamps it again when it goes).
        createdAt: isWhenOnline(sendAt) ? Date.now() : sendAt,
        ticks: "sending",
        starred: false,
        deleted: false,
        edited: false,
        reactions: {},
      };
      // Sealed for each device even in a group: it goes later, when the group's session may have been replaced.
      const wire = await sealOp({ type: "insert", message, bumpUnread: false }, current, { pairwise: true });
      if ("ok" in wire) return failure(wire.code as ErrorCode);
      const res = await scheduleMessage(wire, sendAt);
      if (!res.ok) await undoSealed(wire);
      return res.ok ? { ok: true, id: res.id } : res;
    },
    [],
  );

  // One outgoing message's state, changed if it is still here.
  const patchOut = useCallback((id: Id, patch: Partial<Outgoing>) => {
    setOutbox((o) => (o[id] ? { ...o, [id]: { ...o[id], ...patch } } : o));
  }, []);

  // A send whose files have said what they are (SendSpec) goes as plain data from then on: a Resume, a Retry, or a run
  // after a reload sends the same files again, from the next part the server doesn't have, without making them again.
  const specJob = useCallback(
    (id: Id, job: UploadRun, spec: SendSpec): UploadJob =>
      async (report, signal) =>
        (await uploadCode()).uploadSpec(spec, report, signal, {
          open: openKeptFile,
          onPart: (media, idx) => {
            if (job.kept) void noteSendPart(id, media, idx);
          },
        }),
    [],
  );

  // A send with large files is kept on this device (lib/outgoing-files.ts) so it carries on after a reload: its record
  // first, then each file's handle or copy, in the background while it goes up. This tab holds it while it runs here.
  const keepRun = useCallback((id: Id, job: UploadRun, spec: SendSpec) => {
    if (job.kept || spec.files.reduce((n, f) => n + f.size, 0) <= KEEP_SEND_BYTES) return;
    job.kept = true;
    const shown = outboxRef.current[id]?.message;
    const saved: SavedSend = {
      id,
      chatId: job.chatId,
      kind: job.input.kind,
      body: job.input.body ?? "",
      replyToId: job.input.replyToId ?? null,
      forwarded: job.input.forwarded ?? false,
      shown: withoutLocal(shown?.meta ?? job.input.meta ?? {}),
      meta: spec.meta,
      ...(spec.kind ? { sentKind: spec.kind } : {}),
      files: spec.files.map(({ media, size, type, role }) => ({ media, size, type, ...(role ? { role } : {}) })),
      at: shown?.createdAt ?? serverNow(),
    };
    job.keeping = (async () => {
      if (job.release === undefined) job.release = await holdSendLock(id);
      await keepSend(saved);
      for (const f of spec.files) await keepFileCopy(f);
    })();
  }, []);

  // A send waiting for the network: the link coming back starts it (the effect on `link`). This looks again every few
  // seconds as well, for a network that was back before the stop was noticed here.
  const waitForLink = useCallback((id: Id) => {
    const look = () => {
      if (!waitingUploads.current.has(id)) return;
      if (!navigator.onLine || !linkUp.current) return void window.setTimeout(look, 5000);
      waitingUploads.current.delete(id);
      if (jobs.current.has(id) && !outboxRef.current[id]?.paused) runUploadRef.current?.(id);
    };
    window.setTimeout(look, 5000);
  }, []);

  // Runs (or runs again) a message's upload, then sends it. The message keeps its place at the end of the chat while
  // it goes up, and joins the chat for real, with the time it was sent, once the server has its files.
  const runUpload = useCallback(
    (id: Id) => {
      const job = jobs.current.get(id);
      if (!job) return;
      job.abort?.abort();
      const abort = new AbortController();
      job.abort = abort;
      job.stop = null;
      waitingUploads.current.delete(id);
      if (job.kept) void markSendPaused(id, false);
      if (job.files) void markPendingUploadPaused(id, false);
      // It starts again from where it had got to: the share of its bytes the server had, as last heard.
      setOutbox((o) => {
        const cur = o[id];
        if (!cur) return o;
        const from = cur.sent !== undefined && cur.total ? cur.sent / cur.total : (cur.done ?? 0);
        return { ...o, [id]: { ...cur, progress: job.spec || job.files ? from : 0, phase: null, error: null, paused: false, waiting: false, left: null } };
      });
      let last = -1;
      let lastAt = 0;
      let lastPhase: "preparing" | null = null;
      const meter = rateMeter();
      const report: Report = (fraction, phase, bytes) => {
        const now = phase ?? null;
        const at = performance.now();
        const left = bytes && !now ? meter.note(bytes.done, bytes.total, at) : null;
        // At most one repaint for each hundredth of the way, or a few a second while a large file's sizes change.
        if (fraction < 1 && fraction - last < 0.01 && now === lastPhase && (!bytes || at - lastAt < 400)) return;
        last = fraction;
        lastAt = at;
        lastPhase = now;
        setOutbox((o) => {
          const cur = o[id];
          if (!cur || cur.progress === null) return o;
          const p = Math.max(cur.progress, fraction);
          return { ...o, [id]: { ...cur, progress: p, done: p, phase: now, ...(bytes ? { sent: bytes.done, total: bytes.total, left } : {}) } };
        });
      };
      // A chat message's files may wait on this device without a network, sealed (components/parley/upload.ts), unless the
      // send is one lib/outgoing-files.ts keeps: that one carries on from the server's parts instead. The upload code is
      // already here once anything has been sent from this page; a message restored after a reload, with no network to
      // fetch the code with, waits like any other.
      const started = uploadCode().then(
        (up) => {
          up.keepWhileOffline(abort.signal, !job.kept);
          const resumable = async (spec: SendSpec, from = 0): Promise<UploadOutcome> => {
            job.spec = spec;
            job.upload = specJob(id, job, spec);
            keepRun(id, job, spec);
            if (job.kept) up.keepWhileOffline(abort.signal, false);
            return job.upload((f, phase, bytes) => report(from + (1 - from) * f, phase, bytes), abort.signal);
          };
          return job.upload(report, abort.signal, resumable).then((out) => ({ out, waitingFile: up.isWaitingFile }));
        },
        () => ({ out: failure("media.uploadFailed"), waitingFile: () => false }),
      );
      void started.then(({ out, waitingFile }) => {
        if (job.abort !== abort) return;
        job.abort = null;
        job.stop = null;
        if (abort.signal.aborted) {
          // Paused (its ring, or the message's menu): it stays where it got to, with Resume, after a reload too.
          patchOut(id, { progress: null, phase: null, paused: true, waiting: false, error: null, left: null });
          if (job.kept) void markSendPaused(id, true);
          if (job.files) void markPendingUploadPaused(id, true);
          return;
        }
        if (!out.ok) {
          // Lost the network on the way: it waits with its clock, and carries on by itself from the next part the server
          // doesn't have once it's back. A smaller send's files were sealed and kept here as the network went (below), so
          // what reaches this is a send kept by lib/outgoing-files.ts, a server out of reach, or a file too large to keep.
          if (out.code === "media.uploadFailed" && (!navigator.onLine || !linkUp.current)) {
            waitingUploads.current.add(id);
            patchOut(id, { progress: null, phase: null, waiting: true, error: null, left: null });
            waitForLink(id);
            return;
          }
          patchOut(id, { progress: null, phase: null, waiting: false, error: out, left: null });
          return;
        }
        // Its files were sealed and kept here, for want of a network: the message waits with its clock, kept across a reload
        // (lib/outbox.ts), and goes once the network is back, sending only the parts the server doesn't have.
        const kept = fileIdsOf(out.meta).filter(waitingFile);
        if (kept.length) {
          const shown = outboxRef.current[id]?.message;
          const message: Message = {
            id,
            chatId: job.chatId,
            senderId: stateRef.current.me.id,
            kind: out.kind ?? job.input.kind,
            body: job.input.body ?? "",
            meta: out.meta,
            replyToId: job.input.replyToId ?? null,
            forwarded: job.input.forwarded ?? false,
            createdAt: shown?.createdAt ?? serverNow(),
            ticks: "sending",
            starred: false,
            deleted: false,
            edited: false,
            reactions: {},
          };
          // This tab holds it while it is open, so another tab opened meanwhile doesn't send it too (holdSendLock).
          job.keeping = (async () => {
            if (job.release === undefined) job.release = await holdSendLock(id);
            await keepPendingUpload({ message, files: kept });
          })();
          job.upload = sendWaiting(kept, out.meta, out.kind);
          job.files = kept;
          patchOut(id, { progress: null, phase: null, error: null, waiting: true, left: null });
          waitingUploads.current.add(id);
          // The network may have come back while it was being sealed.
          if (navigator.onLine && linkUp.current) window.setTimeout(() => runUploadRef.current?.(id), 0);
          else waitForLink(id);
          return;
        }
        const current = stateRef.current;
        const target = current.chats.find((c) => c.id === job.chatId);
        const shownAt = outboxRef.current[id]?.message.createdAt;
        setOutbox((o) => {
          const next = { ...o };
          delete next[id];
          return next;
        });
        jobs.current.delete(id);
        // The previews stay a little longer, while the pictures switch over to the server's copies.
        if (job.cleanup) window.setTimeout(job.cleanup, 60_000);
        // Its files are on the server: the copy kept on this device goes (the message itself is kept by lib/outbox.ts
        // until the server has it), and this tab lets go of it.
        if (job.kept) {
          const media = job.spec?.files.map((f) => f.media) ?? [];
          void (job.keeping ?? Promise.resolve()).then(() => forgetSend(id, media)).finally(() => job.release?.());
        }
        // One whose files waited here: the text list keeps the message from now on, until the server has it (lib/outbox.ts),
        // so it leaves the waiting list once it has joined that one (act, below, writes it there first).
        const waited = () => {
          if (job.files) void (job.keeping ?? Promise.resolve()).then(() => forgetPendingUpload(id)).finally(() => job.release?.());
        };
        if (!target || target.exited) return waited();
        const message: Message = {
          id,
          chatId: job.chatId,
          senderId: current.me.id,
          kind: out.kind ?? job.input.kind,
          body: job.input.body ?? "",
          meta: out.meta,
          replyToId: job.input.replyToId ?? null,
          forwarded: job.input.forwarded ?? false,
          // One that waited for the network keeps the time it was sent at, as a text that waited does.
          createdAt: job.files ? (shownAt ?? serverNow()) : serverNow(),
          ticks: "sending",
          starred: false,
          deleted: false,
          edited: false,
          reactions: {},
        };
        act({ type: "insert", message, bumpUnread: false });
        waited();
      });
    },
    [act, keepRun, patchOut, specJob, waitForLink],
  );

  useEffect(() => {
    runUploadRef.current = runUpload;
  }, [runUpload]);

  // Messages whose files waited on this device when Parley was last open: shown again with their clock, from the kept files,
  // and sent once the network is back; one that was paused stays paused. One that has already gone (or reached the text
  // list) isn't sent again, and another tab of this browser that has it already keeps it.
  useEffect(() => {
    queueInbound(async () => {
      const list = await pendingUploads();
      if (!list.length) return;
      const texts = new Set((await pendingSends()).map((p) => p.op.message.id));
      for (const { message, files, paused } of list) {
        const id = message.id;
        const current = stateRef.current;
        const landed = current.messages[message.chatId]?.some((m) => m.id === id);
        const chat = current.chats.find((c) => c.id === message.chatId);
        if (landed || texts.has(id) || (chat && chat.exited)) {
          await forgetPendingUpload(id);
          continue;
        }
        if (jobs.current.has(id)) continue;
        const release = await holdSendLock(id);
        if (!release) continue;
        const input: SendInput = { kind: message.kind, body: message.body, meta: message.meta, replyToId: message.replyToId, forwarded: message.forwarded };
        jobs.current.set(id, { input, chatId: message.chatId, upload: sendWaiting(files, message.meta, message.kind), abort: null, files, release });
        setOutbox((o) => (o[id] ? o : { ...o, [id]: { message, progress: null, error: null, waiting: !paused, paused: !!paused } }));
        if (paused) continue;
        waitingUploads.current.add(id);
        if (navigator.onLine && linkUp.current) window.setTimeout(() => runUploadRef.current?.(id), 0);
        else waitForLink(id);
      }
    });
  }, [queueInbound, waitForLink]);

  const sendWithUpload = useCallback(
    (chatId: Id, input: SendInput, upload: UploadJob, cleanup?: () => void) => {
      const current = stateRef.current;
      const target = current.chats.find((c) => c.id === chatId);
      if (!target || target.exited) {
        cleanup?.();
        return null;
      }
      const message: Message = {
        id: uid(),
        chatId,
        senderId: current.me.id,
        kind: input.kind,
        body: input.body ?? "",
        meta: input.meta ?? {},
        replyToId: input.replyToId ?? null,
        forwarded: input.forwarded ?? false,
        createdAt: serverNow(),
        ticks: "sending",
        starred: false,
        deleted: false,
        edited: false,
        reactions: {},
      };
      jobs.current.set(message.id, { input, chatId, upload, cleanup, abort: null });
      setOutbox((o) => ({ ...o, [message.id]: { message, progress: 0, error: null } }));
      runUpload(message.id);
      return message.id;
    },
    [runUpload],
  );

  const retrySend = useCallback(
    (id: Id) => {
      const job = jobs.current.get(id);
      if (job) {
        // A file chosen with the system picker is read again from the disk after a reload, which the browser allows only
        // from a tap: so it is asked here, in the tap, before anything else.
        const handles = (job.spec?.files ?? []).flatMap((f) => (!f.blob && f.handle ? [f.handle] : []));
        if (handles.length) return void askFileAccess(handles).then(() => runUpload(id));
        return runUpload(id);
      }
      // A message without files: send it again as it was, now.
      const found = outboxRef.current[id]?.message;
      if (!found) return;
      setOutbox((o) => {
        const next = { ...o };
        delete next[id];
        return next;
      });
      act({ type: "insert", message: { ...found, createdAt: serverNow(), ticks: "sending" }, bumpUnread: false });
    },
    [act, runUpload],
  );

  // Pause: the part on its way stops, and what the server has stays there (a day after its last part) for Resume.
  const cancelSend = useCallback(
    (id: Id) => {
      const job = jobs.current.get(id);
      if (!job) return;
      waitingUploads.current.delete(id);
      if (job.abort) {
        job.stop = "pause";
        job.abort.abort();
        return;
      }
      // Not running (waiting for the network): it stays where it is, paused, and no longer carries on by itself.
      patchOut(id, { progress: null, paused: true, waiting: false, error: null, left: null });
      if (job.kept) void markSendPaused(id, true);
      if (job.files) void markPendingUploadPaused(id, true);
    },
    [patchOut],
  );

  const discardSend = useCallback((id: Id) => {
    const job = jobs.current.get(id);
    if (job) {
      // Let go first, so the upload stopping here isn't taken for a pause.
      const running = job.abort;
      job.abort = null;
      running?.abort();
      job.cleanup?.();
      // The server clears what it has of the files now, rather than keeping their parts for a day.
      const media = job.spec?.files.map((f) => f.media) ?? [];
      const cleared = [...new Set([...media, ...(job.files ?? [])])];
      if (cleared.length) void uploadCode().then(async ({ cancelUpload, dropUpload }) => {
        // The ones that waited here (job.files) are taken off below, once nothing marks them as waiting.
        for (const m of cleared) await (job.files?.includes(m) ? cancelUpload(m) : dropUpload(m));
      });
      if (job.kept) void (job.keeping ?? Promise.resolve()).then(() => forgetSend(id, media)).finally(() => job.release?.());
      // Files that waited here to be sent are the only copy, and nothing needs them now.
      if (job.files) {
        const files = job.files;
        void (job.keeping ?? Promise.resolve())
          .then(() => forgetPendingUpload(id))
          .then(async () => {
            const { mediaKey, rememberMediaKey } = await import("@/lib/e2e/media");
            for (const f of files) {
              const record = await mediaKey(f);
              if (record?.waiting) await rememberMediaKey(f, { ...record, waiting: false });
            }
            await (await import("@/lib/media-cache")).dropFromDevice(files);
          })
          .finally(() => job.release?.());
      }
    }
    jobs.current.delete(id);
    waitingUploads.current.delete(id);
    void forgetPending(id);
    setOutbox((o) => {
      if (!o[id]) return o;
      const next = { ...o };
      delete next[id];
      return next;
    });
  }, []);

  // After a reload, or the browser opened again: sends with large files that were on their way are back in their chats and
  // carry on from the next part the server doesn't have (lib/outgoing-files.ts); one that was paused stays paused. One the
  // server has by now (its message went just before the reload, and lib/outbox.ts has it) is let go, and so is one whose
  // chat is gone. Another tab of this browser that has it already keeps it. As with texts on their way, a send whose chat
  // isn't in this device's copy yet waits for the server's word.
  const heldKept = useRef<SavedSend[]>([]);
  const restoreKept = useCallback(
    async (list: SavedSend[], sure: boolean) => {
      if (!list.length) return;
      const pending = new Set((await pendingSends()).map((p) => p.op.message.id));
      for (const saved of list) {
        const id = saved.id;
        if (jobs.current.has(id)) continue;
        const current = stateRef.current;
        const landed = pending.has(id) || !!current.messages[saved.chatId]?.some((m) => m.id === id);
        const chat = current.chats.find((c) => c.id === saved.chatId);
        if (!chat && !landed && !sure) {
          heldKept.current.push(saved);
          continue;
        }
        if (landed || !chat || chat.exited) {
          await forgetSend(id, saved.files.map((f) => f.media));
          continue;
        }
        const release = await holdSendLock(id);
        if (!release) continue;
        const files: SendFile[] = [];
        for (const f of saved.files) {
          const handle = await savedHandle(f.media);
          files.push({ media: f.media, size: f.size, type: f.type, ...(f.role ? { role: f.role } : {}), ...(handle ? { handle } : {}) });
        }
        // A photo or clip shows again from the copy kept here. A document shows its card, and needs no preview.
        const shown: Meta = { ...saved.shown };
        const urls: string[] = [];
        if (saved.kind !== "document") {
          for (const f of files) {
            if (!f.role || f.handle) continue;
            const blob = await openKeptFile(f);
            if (!(blob instanceof Blob)) continue;
            const url = URL.createObjectURL(blob);
            urls.push(url);
            shown[f.role] = url;
          }
        }
        const spec: SendSpec = { files, meta: saved.meta, ...(saved.sentKind ? { kind: saved.sentKind } : {}) };
        const input: SendInput = { kind: saved.kind, body: saved.body, meta: shown, replyToId: saved.replyToId, forwarded: saved.forwarded };
        const job: UploadRun = { input, chatId: saved.chatId, upload: () => Promise.resolve(failure("media.uploadFailed")), cleanup: () => urls.forEach((u) => URL.revokeObjectURL(u)), abort: null, spec, kept: true, release };
        job.upload = specJob(id, job, spec);
        jobs.current.set(id, job);
        const total = saved.files.reduce((n, f) => n + f.size, 0);
        const sent = keptBytes(saved);
        const message: Message = {
          id,
          chatId: saved.chatId,
          senderId: current.me.id,
          kind: saved.kind,
          body: saved.body,
          meta: shown,
          replyToId: saved.replyToId,
          forwarded: saved.forwarded,
          createdAt: saved.at,
          ticks: "sending",
          starred: false,
          deleted: false,
          edited: false,
          reactions: {},
        };
        setOutbox((o) => ({ ...o, [id]: { message, progress: null, done: total ? sent / total : 0, sent, total, left: null, error: null, paused: !!saved.paused } }));
        if (!saved.paused) runUpload(id);
      }
    },
    [runUpload, specJob],
  );
  // Once for this page: a send finishing here forgets its record a moment after it goes, and must not be taken up again.
  const restoredKept = useRef(false);
  useEffect(() => {
    if (restoredKept.current) return;
    restoredKept.current = true;
    queueInbound(async () => restoreKept(await savedSends(), confirmedAtStart.current));
  }, [queueInbound, restoreKept]);
  useEffect(() => {
    if (!confirmed) return;
    queueInbound(async () => {
      const held = heldKept.current.splice(0);
      if (held.length) await restoreKept(held, true);
    });
  }, [confirmed, queueInbound, restoreKept]);

  // Folder, label and broadcast list names and quick replies an older Parley kept in the clear are sealed once, here, for the
  // person's own devices (lib/e2e/own.ts). Only with the account's vault key on this device, so nothing fails on load.
  const resealed = useRef(false);
  useEffect(() => {
    if (!confirmed || resealed.current) return;
    resealed.current = true;
    void (async () => {
      const own = await import("@/lib/e2e/own");
      const plain = own.plainOwn(stateRef.current);
      if (!plain.folders && !plain.labels && !plain.broadcasts.length && !plain.quick) return;
      const key = await (await import("@/lib/import/vault")).accountKey(true).catch(() => null);
      if (!key) return;
      const s = stateRef.current;
      if (plain.folders) actRef.current({ type: "folders", folders: s.folders });
      if (plain.labels) actRef.current({ type: "labels", labels: s.labels ?? [] });
      for (const b of plain.broadcasts) actRef.current({ type: "broadcastList", list: b });
      if (plain.quick) actRef.current({ type: "settings", patch: { quickReplies: s.settings.quickReplies ?? [] } });
    })();
  }, [confirmed]);

  // The account's language is the app's language; choosing one saves it like any other setting.
  const setLanguage = useCallback((language: Lang) => act({ type: "settings", patch: { language } }), [act]);

  const value = useMemo<AppContext>(
    () => ({ state: shown, act, refresh, sync: syncDelta, confirmed, flush, send, scheduleSend, sendWithUpload, retrySend, cancelSend, discardSend, notifyTyping, toast, dismissToast, refreshRequests, uid, user, chat, markRead, controller, groupController, listView, setListView, lockedOpen, setLockedOpen }),
    [shown, act, refresh, syncDelta, confirmed, flush, send, scheduleSend, sendWithUpload, retrySend, cancelSend, discardSend, notifyTyping, toast, dismissToast, refreshRequests, user, chat, markRead, controller, groupController, listView, lockedOpen],
  );

  // Kept as a joined list of ids, so the set (and every bubble that reads it) changes only when the chats in it do.
  const supervised = !!supervisedBy(state.family);
  const strangerKey = supervised ? state.chats.filter((c) => c.screen).map((c) => c.id).join(",") : "";
  const strangerChats = useMemo<ReadonlySet<Id>>(() => new Set(strangerKey ? strangerKey.split(",") : []), [strangerKey]);
  const prefs = useMemo<Prefs>(() => ({ settings: state.settings, meet: state.meet, powerSave, strangerChats }), [state.settings, state.meet, powerSave, strangerChats]);

  // A supervised teen's browser says which time zone its clock is in, so their quiet hours fall at the right hours for the
  // alerts the server sends while Parley is closed (lib/server/family-rules.ts quietFor).
  const quietSet = !!supervisedBy(state.family)?.rules.quiet;
  useEffect(() => {
    if (!quietSet) return;
    try {
      void familyClock(Intl.DateTimeFormat().resolvedOptions().timeZone).catch(() => {});
    } catch {
      // A browser that won't say its zone keeps the one it gave when the account joined the family.
    }
  }, [quietSet]);

  return (
    <Ctx.Provider value={value}>
      <PrefsCtx.Provider value={prefs}>
        <LinkCtx.Provider value={link}>
          <RequestsCtx.Provider value={requests}>
            <OutboxCtx.Provider value={outbox}>
              <TypingCtx.Provider value={typing}>
                <ToastsCtx.Provider value={toasts}>
                  <AccountLanguage lang={state.settings.language} onChange={setLanguage}>
                    {children}
                    <HistoryShare state={state} />
                    <EarlierOffer />
                    <BackupBoot userId={state.me.id} />
                    <StorageLowSheet />
                    <StatusArchiveKeeper statuses={state.statuses} me={state.me.id} on={state.settings.statusArchive !== false} />
                    <DirectoryWatch userId={state.me.id} alerts={state.settings.securityAlerts !== false} toast={toast} />
                    <ProfileKeyWatch me={state.me} />
                  </AccountLanguage>
                </ToastsCtx.Provider>
              </TypingCtx.Provider>
            </OutboxCtx.Provider>
          </RequestsCtx.Provider>
        </LinkCtx.Provider>
      </PrefsCtx.Provider>
    </Ctx.Provider>
  );
}

// A toast stays about four seconds (longer for a long one), at most three at a time, the newest at the foot.
// The same words again while one is still up don't stack a copy, or go and come back: that one gives a small bump where it is and
// starts its time over (`again`). The Toasts
// component pauses the time while it is pointed at or focused, and has a close button.
const TOAST_MS = 4000;
function pushToast(set: Dispatch<SetStateAction<Toast[]>>, text: string) {
  const id = uid();
  const ms = Math.min(8000, TOAST_MS + Math.max(0, text.length - 60) * 40);
  set((list) => (list.some((x) => x.text === text) ? list.map((x) => (x.text === text ? { ...x, ms, again: (x.again ?? 0) + 1 } : x)) : [...list.slice(-2), { id, text, ms }]));
}

// The app, where there is one (a plan's page opened from its link has none).
export function useAppMaybe() {
  return useContext(Ctx);
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
