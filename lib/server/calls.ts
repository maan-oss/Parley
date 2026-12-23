import { screeningMode } from "../call-screening";
import { randomUUID } from "node:crypto";
import { liveFn } from "./live";
import { emit, isAttentive, isOnline } from "./bus";
import { userFor, userRow } from "./accounts";
import { isContact, knownBefore } from "./contacts";
import { screenKindOf } from "./screening";
import { quietFor, supervisionOf } from "./family-rules";
import { acceptRequestFrom, chatRow, commitOp, isBlocked, isMember, labelFor, makeContact, memberIds, send } from "./engine";
import { one, tx } from "./pg";
import { docPrivacy, readDoc } from "./docs";
import { pushToUser } from "./push";
import { stopRing } from "./native-push";
import { addGuest, audience, checkedStart, endLink, hasAccess, insertLink, linkById, linkByToken, linkState, logEntry, setApproval, type CallLinkRow, type LinkState } from "./call-links";
import { isGuestId } from "./guests";
import type { CallLog, CallMedia, CallResult, User } from "../types";
import { MAX_SIGNAL_CHARS, type CallEvent, type CallMode, type GroupEvent, type SealedSignal } from "../protocol";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";
import { parseLang, t } from "../i18n";
import { isMuted } from "../mute";
import { MAX_CONSUMERS, callMax, closePeer, closeRoom, connectTransport, consume, createTransport, onRoomLost, openRoom, layerChanges, producersOf, produce, restartTransportIce, routerCapabilities, setLayer, type ConsumerParams, type RemoteProducer, type TransportParams } from "./sfu";
import { takeTurn } from "./security";

// Live calls live in memory on the server: who is ringing whom, and whether it has been answered.
// Audio and video travel directly between the two browsers (WebRTC); the server only relays setup messages.

interface LiveCall {
  id: string;
  callerId: string;
  calleeId: string;
  media: CallMedia;
  ringingAt: number;
  answeredAt: number | null;
  timer: ReturnType<typeof setTimeout> | null;
  graceTimer: ReturnType<typeof setTimeout> | null;
  // A call that was screened (call filtering's "Ask why they're calling"): why the caller says they're calling, sealed
  // to the person called. Answering it is what makes the two contacts.
  reason?: string;
  // The browser tab each person has the call in (tabOf), so their other tabs and devices can offer to move it there (moveCall).
  tabs?: Record<string, string | undefined>;
  // What the caller sent while it rang (its offer, made ahead, and the addresses after it), still sealed: a tab of the person
  // called that opens while it rings is handed them with the ring, so it can answer as fast as one that was open all along.
  early?: SealedSignal[];
}

// The most signals kept for a call while it rings: an offer and its candidates come to a dozen or so.
const MAX_EARLY = 40;

// A sealed signal as a browser sent it: ciphertext of a sane size, or nothing. The server can't read it and doesn't try to.
function sealedOrNull(payload: unknown): SealedSignal | null {
  const p = payload as SealedSignal | null | undefined;
  return p?.kind === "sealed" && typeof p.cipher === "string" && p.cipher.length > 0 && p.cipher.length <= MAX_SIGNAL_CHARS ? { kind: "sealed", cipher: p.cipher } : null;
}

// Kept on globalThis, as every list of calls in progress here is: a call is placed through its own route (app/api/call) and
// carried on by server actions, which Next bundles apart, each with its own copy of this module.
type Globals = typeof globalThis & {
  __parleyLiveCalls?: Map<string, LiveCall>;
  __parleyScreening?: Map<string, ScreenedCall>;
  __parleySilenced?: Map<string, SilencedCall>;
  __parleyRungAt?: WeakMap<LiveGroup, Map<string, number>>;
};
const g = globalThis as Globals;
const live: Map<string, LiveCall> = (g.__parleyLiveCalls ??= new Map());

const RING_MS = 40_000;
const RECONNECT_GRACE_MS = 8_000;

// Refusals carry an error code (errors.calls.*), so each person sees them in their own language.
type Outcome = { ok: true; callId?: string; status?: "ringing" | "waiting" | "unavailable" | "busy" | "screen" } | Failure;

function callEvent(userId: string, event: CallEvent) {
  emit(userId, { type: "call", event });
}

function partyOf(call: LiveCall, userId: string): string | null {
  if (userId === call.callerId) return call.calleeId;
  if (userId === call.calleeId) return call.callerId;
  return null;
}

// Someone has a call ringing for them that they haven't answered yet.
function ringingFor(userId: string): boolean {
  for (const c of live.values()) if (c.calleeId === userId && !c.answeredAt) return true;
  return false;
}

function busy(userId: string): boolean {
  for (const c of live.values()) if (c.callerId === userId || c.calleeId === userId) return true;
  for (const c of silenced.values()) if (c.callerId === userId) return true;
  for (const c of screening.values()) if (c.callerId === userId) return true;
  return inGroupCall(userId);
}

// A call being screened: the caller has been asked why they're calling, and nothing rings yet. Kept apart from `live`, so
// the person called isn't busy meanwhile. The caller has SCREEN_MS to answer; then it's logged as missed.
interface ScreenedCall {
  id: string;
  callerId: string;
  calleeId: string;
  media: CallMedia;
  ringingAt: number;
  timer: ReturnType<typeof setTimeout> | null;
}
const screening: Map<string, ScreenedCall> = (g.__parleyScreening ??= new Map());
const SCREEN_MS = 60_000;
// The longest sealed reason the server passes on (a few hundred characters of text, sealed for each of the devices).
const MAX_REASON_CHARS = 60_000;

async function finishScreening(call: ScreenedCall) {
  if (call.timer) clearTimeout(call.timer);
  if (!screening.delete(call.id)) return;
  await tx(() => logCall(call, "missed", 0));
  callEvent(call.callerId, { kind: "ended", callId: call.id, reason: "missed" });
}

// A call from someone the person doesn't know, when they've chosen to silence those. Nothing rings and no alert goes
// out. The caller hears it ring until it runs out, as with someone who doesn't answer, and it is logged as missed.
// These calls are kept apart from `live`, so they don't make the person called busy.
interface SilencedCall {
  id: string;
  callerId: string;
  calleeId: string;
  media: CallMedia;
  ringingAt: number;
  timer: ReturnType<typeof setTimeout> | null;
}
const silenced: Map<string, SilencedCall> = (g.__parleySilenced ??= new Map());

// A supervised teen (lib/family.ts): calls from people who aren't their contacts never ring, whatever their own call filtering
// says, and in their quiet hours only their parent's calls ring. The caller hears an unanswered call, as with anyone silenced.
async function familySilences(callee: string, caller: string): Promise<boolean> {
  const sup = await supervisionOf(callee);
  if (!sup || caller === sup.parentId) return false;
  return quietFor(sup) || !(await isContact(callee, caller));
}

// Do Not Disturb (Settings.mode): no call rings. It is kept as a missed call, and the caller hears an unanswered one.
async function undisturbed(callee: string): Promise<boolean> {
  return (await readDoc(callee))?.settings.mode === "dnd";
}

async function silencesCallFrom(callee: string, caller: string): Promise<boolean> {
  if ((await familySilences(callee, caller)) || (await undisturbed(callee))) return true;
  return screeningMode((await readDoc(callee))?.settings) === "silence" && !(await isContact(callee, caller));
}

async function screensCallFrom(callee: string, caller: string): Promise<boolean> {
  if ((await familySilences(callee, caller)) || (await undisturbed(callee))) return false;
  return screeningMode((await readDoc(callee))?.settings) === "ask" && !(await isContact(callee, caller));
}

async function finishSilenced(call: SilencedCall) {
  if (call.timer) clearTimeout(call.timer);
  silenced.delete(call.id);
  await tx(() => logCall(call, "missed", 0));
  callEvent(call.callerId, { kind: "ended", callId: call.id, reason: "missed" });
}

// Writes a call log entry for each side, through the same path as every other change.
// A call's length as the clock on its screen has it: whole seconds gone by, never one that hadn't passed.
const wholeSeconds = (from: number | null) => (from ? Math.floor((Date.now() - from) / 1000) : 0);

async function logCall(call: Pick<LiveCall, "callerId" | "calleeId" | "media" | "ringingAt">, result: CallResult, duration: number) {
  const at = call.ringingAt;
  const entry = (userId: string, other: string, direction: "in" | "out"): CallLog => ({
    id: randomUUID(),
    userId: other,
    media: call.media,
    direction,
    result,
    at,
    duration,
  });
  await send(call.callerId, [{ type: "addCall", call: entry(call.callerId, call.calleeId, "out") }]);
  // The person called learns who called, as their privacy shows them, so a missed call from someone new has a row in Calls
  // (an unanswered call doesn't make the caller their contact, startCall).
  const caller = await userFor(call.calleeId, call.callerId);
  await send(call.calleeId, [...(caller ? [{ type: "upsertUsers" as const, users: [caller] }] : []), { type: "addCall", call: entry(call.calleeId, call.callerId, "in") }]);
}

async function finish(call: LiveCall, reason: "hangup" | "missed" | "timeout" | "declined") {
  if (call.timer) clearTimeout(call.timer);
  if (call.graceTimer) clearTimeout(call.graceTimer);
  live.delete(call.id);
  const duration = wholeSeconds(call.answeredAt);
  const result: CallResult = call.answeredAt ? "answered" : reason === "declined" ? "declined" : "missed";
  // Never answered: a phone of the callee's that is ringing for it stops now (lib/server/native-push.ts).
  if (!call.answeredAt) void stopRing(call.calleeId, call.id);
  await tx(() => logCall(call, result, duration));
  if (reason === "declined") {
    callEvent(call.callerId, { kind: "declined", callId: call.id });
    callEvent(call.calleeId, { kind: "ended", callId: call.id, reason: "hangup" });
    return;
  }
  const endReason = reason === "timeout" ? "timeout" : reason === "missed" ? "missed" : "hangup";
  callEvent(call.callerId, { kind: "ended", callId: call.id, reason: endReason });
  callEvent(call.calleeId, { kind: "ended", callId: call.id, reason: endReason });
  // Nobody picked up: the callee hears of it afterwards (not sent to a browser of theirs that is showing Parley, pushNow checks).
  if (!call.answeredAt && reason === "missed") void alertMissed(call.calleeId, call.callerId, call.media, call.id);
}

// A call to someone with no open tab is logged as missed. They get a Web Push alert, if their call alerts are on.
async function alertMissed(callee: string, caller: string, media: CallMedia, callId: string) {
  const doc = await readDoc(callee);
  if (!doc?.settings.notifications.calls) return;
  // In the language the person reads Parley in.
  const lang = parseLang(doc.settings.language);
  const who = (await userRow(caller))?.name.split(" ")[0] ?? t(lang, "calls.link.someone");
  void pushToUser(callee, {
    title: t(lang, media === "video" ? "calls.push.missedVideo" : "calls.push.missedVoice"),
    body: t(lang, "calls.push.from", { name: who }),
    tag: `call-${callId}`,
    url: "/calls",
  });
}

// A call to someone with no open tab rings their devices (a Capacitor app or a browser's push) for as long as an
// online call would. It is marked ring, so the alert goes out as urgent. Opening Parley in time shows the ring (connectionBack).
async function alertIncoming(callee: string, caller: string, media: CallMedia, callId: string) {
  const doc = await readDoc(callee);
  if (!doc?.settings.notifications.calls) return;
  const lang = parseLang(doc.settings.language);
  const full = (await userRow(caller))?.name;
  const who = full?.split(" ")[0] ?? t(lang, "calls.link.someone");
  void pushToUser(callee, {
    title: t(lang, media === "video" ? "calls.push.incomingVideo" : "calls.push.incomingVoice"),
    body: t(lang, "calls.push.from", { name: who }),
    tag: `call-${callId}`,
    url: "/calls",
    ring: true,
    actions: { accept: t(lang, "calls.accept"), decline: t(lang, "calls.decline") },
    caller: full ?? who,
    video: media === "video",
  });
}

async function startCall$impl(caller: string, callee: string, media: CallMedia, tab?: unknown): Promise<Outcome> {
  if (callee === caller || !(await userRow(callee))) return failure("calls.notOnParley");
  if (media !== "voice" && media !== "video") return failure("calls.pickMedia");
  if ((await isBlocked(callee, caller)) || (await isBlocked(caller, callee))) return failure("calls.blocked");
  if (busy(caller)) return failure("calls.busy");
  // Ringing someone over and over, or ringing many people, has a limit: a few tries at one person in ten minutes, and some
  // dozens of calls an hour.
  if (!takeTurn(`call-to:${caller}:${callee}`, 8, 600_000) || !takeTurn(`call-from:${caller}`, 60, 3_600_000)) return failure("channels.tooMany");

  // Screened: the caller is asked why they're calling; nothing rings until they say (screenReason).
  if (await screensCallFrom(callee, caller)) {
    const asked: ScreenedCall = { id: randomUUID(), callerId: caller, calleeId: callee, media, ringingAt: Date.now(), timer: null };
    screening.set(asked.id, asked);
    asked.timer = setTimeout(() => void finishScreening(asked), SCREEN_MS);
    return { ok: true, callId: asked.id, status: "screen" };
  }

  if (await silencesCallFrom(callee, caller)) {
    const quiet: SilencedCall = { id: randomUUID(), callerId: caller, calleeId: callee, media, ringingAt: Date.now(), timer: null };
    silenced.set(quiet.id, quiet);
    quiet.timer = setTimeout(() => void finishSilenced(quiet), RING_MS);
    return { ok: true, callId: quiet.id, status: "ringing" };
  }

  // Calling someone makes them the caller's contact (README: "people you've called" are contacts), so the person called can
  // see who is calling. The other way round waits for an answer: a call nobody picked up doesn't make a stranger the
  // contact of the person they rang (who would otherwise be shown their updates and contacts-only details).
  await makeContact(caller, callee, "call");
  // The contacts writes above wait on the database, so the caller is checked again before the call is recorded.
  if (busy(caller)) return failure("calls.busy");

  const id = randomUUID();
  const call: LiveCall = { id, callerId: caller, calleeId: callee, media, ringingAt: Date.now(), answeredAt: null, timer: null, graceTimer: null, tabs: { [caller]: tabOf(tab) } };

  // Someone on another call hears it as call waiting, as in WhatsApp: they can end that call and answer, or turn this one
  // down. Someone with a call already ringing, or with no tab open while on a call, is busy.
  const waiting = busy(callee);
  if (waiting && (ringingFor(callee) || !(await isOnline(callee)))) {
    await tx(() => logCall(call, "missed", 0));
    callEvent(caller, { kind: "ended", callId: id, reason: "busy" });
    return { ok: true, callId: id, status: "busy" };
  }
  live.set(id, call);
  if (await isOnline(callee)) {
    const from = await userFor(callee, caller);
    if (from) callEvent(callee, { kind: "ring", callId: id, from, media });
  }
  // The devices ring too (lib/server/push.ts decides which: all of them when no screen shows Parley, else the phones that
  // can be told the call is over), and a tab that opens while it rings gets the ring (connectionBack).
  await alertIncoming(callee, caller, media, id);
  call.timer = setTimeout(() => {
    if (live.has(id) && !call.answeredAt) finish(call, "missed").catch(logBackground("ending a call"));
  }, RING_MS);
  return { ok: true, callId: id, status: waiting ? "waiting" : "ringing" };
}

// `answer`: the answer to the offer the caller sent while it rang, sealed for the caller. It is passed on only when this
// answering is the one that takes the call, right after "accepted", so the caller connects without sending its offer again.
async function respondCall$impl(callee: string, callId: string, accept: boolean, tab?: unknown, answer?: unknown): Promise<Outcome> {
  const call = live.get(callId);
  if (!call || call.calleeId !== callee) return failure("calls.ended");
  // Answered already, on another tab or device: this one doesn't take it (it can move the call here instead, moveCall).
  if (call.answeredAt) return accept && call.tabs?.[callee] !== undefined && call.tabs[callee] !== tabOf(tab) ? failure("calls.answeredElsewhere") : { ok: true, callId };
  if (accept) {
    call.answeredAt = Date.now();
    if (call.timer) clearTimeout(call.timer);
    call.timer = null;
    call.tabs = { ...call.tabs, [callee]: tabOf(tab) };
    call.early = undefined;
    const sealed = sealedOrNull(answer);
    callEvent(call.callerId, sealed ? { kind: "accepted", callId, early: true } : { kind: "accepted", callId });
    if (sealed) callEvent(call.callerId, { kind: "signal", callId, payload: sealed });
    // A phone of theirs still ringing for it by push (its app closed) stops too. The one that answered has stopped already.
    void stopRing(callee, callId);
    // Each person's other tabs and devices: the ring stops there, and they can move the call to themselves.
    await announceLive(call);
    // Answering is what makes the caller the contact of the person called (and, for a screened call, the other way too).
    await makeContact(callee, call.callerId, "call");
    if (call.reason !== undefined) await makeContact(call.callerId, callee, "call");
    // Answering also says yes to a message request the caller had sent, as replying does (lib/server/screening.ts).
    await acceptRequestFrom(callee, call.callerId);
    return { ok: true, callId };
  }
  await finish(call, "declined");
  return { ok: true, callId };
}

async function endCall$impl(actor: string, callId: string): Promise<Outcome> {
  const asked = screening.get(callId);
  if (asked) {
    if (actor === asked.callerId) await finishScreening(asked);
    return { ok: true, callId };
  }
  const quiet = silenced.get(callId);
  if (quiet) {
    if (actor === quiet.callerId) await finishSilenced(quiet);
    return { ok: true, callId };
  }
  const call = live.get(callId);
  if (!call || !partyOf(call, actor)) return { ok: true, callId };
  if (!call.answeredAt && actor === call.calleeId) {
    await finish(call, "declined");
    return { ok: true, callId };
  }
  if (!call.answeredAt) {
    await finish(call, "missed");
    return { ok: true, callId };
  }
  await finish(call, "hangup");
  return { ok: true, callId };
}

// The caller of a screened call says why they're calling (text, sealed to the devices of the person called: the server
// can't read it). Now it rings, with the reason on the ring, as an ordinary call from them would.
async function screenReason$impl(caller: string, callId: string, cipher: string): Promise<Outcome> {
  const asked = screening.get(callId);
  if (!asked || asked.callerId !== caller) return failure("calls.ended");
  if (typeof cipher !== "string" || cipher.length === 0 || cipher.length > MAX_REASON_CHARS) return failure("calls.badSignal");
  if (asked.timer) clearTimeout(asked.timer);
  screening.delete(callId);
  const callee = asked.calleeId;
  const call: LiveCall = { id: callId, callerId: caller, calleeId: callee, media: asked.media, ringingAt: asked.ringingAt, answeredAt: null, timer: null, graceTimer: null, reason: cipher };
  // Busy meanwhile: as for any call.
  if (busy(callee) && (ringingFor(callee) || !(await isOnline(callee)))) {
    await tx(() => logCall(call, "missed", 0));
    callEvent(caller, { kind: "ended", callId, reason: "busy" });
    return { ok: true, callId, status: "busy" };
  }
  live.set(callId, call);
  if (await isOnline(callee)) {
    const from = await userFor(callee, caller);
    if (from) callEvent(callee, { kind: "ring", callId, from, media: call.media, reason: cipher });
  }
  await alertIncoming(callee, caller, call.media, callId);
  call.timer = setTimeout(() => {
    if (live.has(callId) && !call.answeredAt) finish(call, "missed").catch(logBackground("ending a call"));
  }, RING_MS);
  return { ok: true, callId, status: "ringing" };
}

// Tells each person in an answered call, on all their tabs and devices, that they're in it and on which tab. The others
// offer Join here (moveCall); a tab ringing for it stops.
async function announceLive(call: LiveCall, only?: string) {
  if (!call.answeredAt) return;
  for (const me of [call.callerId, call.calleeId]) {
    if (only && me !== only) continue;
    const other = partyOf(call, me);
    const them = other ? await userFor(me, other) : null;
    if (!them || !live.has(call.id)) continue;
    callEvent(me, { kind: "live", callId: call.id, with: them, media: call.media, since: call.answeredAt, tab: call.tabs?.[me] ?? null });
  }
}

// Moves this person's side of a call to another tab or device of theirs (WhatsApp's call transfer). The tab it was on is told
// first and leaves the call quietly; then the other person's side is told to take a new connection, which the new tab offers.
async function moveCall$impl(actor: string, callId: string, tab: unknown): Promise<Outcome> {
  const call = live.get(callId);
  const other = call ? partyOf(call, actor) : null;
  if (!call || !other || !call.answeredAt) return failure("calls.ended");
  const to = tabOf(tab);
  if (!to) return failure("calls.badSignal");
  if (call.tabs?.[actor] === to) return { ok: true, callId };
  call.tabs = { ...call.tabs, [actor]: to };
  if (call.graceTimer) {
    clearTimeout(call.graceTimer);
    call.graceTimer = null;
  }
  await announceLive(call, actor);
  callEvent(other, { kind: "handoff", callId });
  return { ok: true, callId };
}

function relaySignal$impl(actor: string, callId: string, payload: SealedSignal): Outcome {
  const call = live.get(callId);
  if (!call) return failure("calls.ended");
  const other = partyOf(call, actor);
  if (!other) return failure("calls.notYours");
  // Only sealed signals are passed on, and only as ciphertext of a sane size: the server can't read them, and it
  // doesn't try to. Anything else from a browser is dropped.
  const sealed = sealedOrNull(payload);
  if (!sealed) return failure("calls.badSignal");
  // The caller's while it rings: kept too, for a tab of the person called that opens before they answer (connectionBack).
  if (actor === call.callerId && !call.answeredAt && (call.early ??= []).length < MAX_EARLY) call.early.push(sealed);
  callEvent(other, { kind: "signal", callId, payload: sealed });
  return { ok: true, callId };
}

// Timers and other background work can't hand an error back to a request; this logs it instead.
function logBackground(what: string) {
  return (err: unknown) => console.error(`background work failed: ${what}`, err);
}

// When someone's last tab closes mid-call, the call ends unless they come back quickly (a network blip).
function connectionLost$impl(userId: string) {
  for (const call of Array.from(live.values())) {
    if (call.callerId !== userId && call.calleeId !== userId) continue;
    if (call.graceTimer) continue;
    call.graceTimer = setTimeout(() => {
      call.graceTimer = null;
      void (async () => {
        if (live.has(call.id) && !(await isOnline(userId))) await finish(call, call.answeredAt ? "hangup" : "missed");
      })().catch(logBackground("ending a call"));
    }, RECONNECT_GRACE_MS);
  }
  for (const grp of groupsByChat.values()) {
    if (!grp.members.has(userId) || grp.graces.has(userId)) continue;
    grp.graces.set(
      userId,
      setTimeout(() => {
        grp.graces.delete(userId);
        void (async () => {
          if (!(await isOnline(userId))) await leaveGroupCall$impl(userId, grp.id);
        })().catch(logBackground("leaving a group call"));
      }, RECONNECT_GRACE_MS),
    );
  }
}

async function connectionBack$impl(userId: string) {
  for (const call of live.values()) {
    if (call.callerId !== userId && call.calleeId !== userId) continue;
    if (call.graceTimer) {
      clearTimeout(call.graceTimer);
      call.graceTimer = null;
    }
    // A call still ringing for this person (started while they had no tab) rings on the tab that just opened.
    if (call.calleeId === userId && !call.answeredAt) {
      const from = await userFor(userId, call.callerId);
      if (from && live.has(call.id) && !call.answeredAt) {
        callEvent(userId, { kind: "ring", callId: call.id, from, media: call.media, ...(call.reason !== undefined ? { reason: call.reason } : {}) });
        // With what the caller has sent so far (its offer), so answering here is as quick as on a tab that was open.
        for (const payload of call.early ?? []) callEvent(userId, { kind: "signal", callId: call.id, payload });
      }
    }
    // A call they're in on another device: the tab that just opened can offer to move it here.
    if (call.answeredAt) await announceLive(call, userId);
  }
  for (const grp of groupsByChat.values()) {
    clearGrace(grp, userId);
    if (grp.missed.has(userId) && grp.invited.has(userId)) await reinvite(grp, userId);
  }
}

// A group call that started while this person had no tab rings again on the tab that just opened, until it ends or they decline.
async function reinvite(grp: LiveGroup, userId: string) {
  const chat = await chatRow(grp.chatId);
  const from = await userFor(userId, grp.startedBy);
  if (!chat || !from || groupsByChat.get(grp.chatId) !== grp || !grp.invited.has(userId)) return;
  groupEvent(userId, { kind: "invite", callId: grp.id, chatId: grp.chatId, chatName: await labelFor(userId, chat), chatHue: chat.hue, from, media: grp.media, inCall: [...grp.members.keys()] });
}

// ----- Group calls -----
// One live call per group, and anyone in the group can join it. Each person sends their microphone and camera to
// the media server once, and it sends them on to everyone else in the call (lib/server/sfu.ts), so a call holds up
// to callMax() people. This file keeps who is in each call and says so to the browsers; the media itself is in sfu.ts.

interface GroupMember {
  video: boolean;
  screen: boolean;
  // Whether their microphone is muted, so the others' tiles can show it.
  muted: boolean;
  // The browser tab the person is in the call from. Joining again from another one moves the call there (call transfer).
  tab?: string;
}

// The most people a mesh call holds. Each person in a mesh call connects directly to every other and sends each of them a
// copy of their video, so the cost grows with every person added. The pictures get smaller as the call grows (layerFor, in
// components/parley/video-layers.ts), which keeps each copy small. The same as a call through the server.
const MESH_MAX = 16;

interface LiveGroup {
  id: string;
  // The group's chat id, or for a call link the link's own room id.
  chatId: string;
  // Set for a call link's room: who may be in it comes from the link, not from a group.
  link: CallLinkRow | null;
  media: CallMedia;
  startedBy: string;
  startedAt: number;
  // When a second person joined. The length of the call is counted from here.
  answeredAt: number | null;
  members: Map<string, GroupMember>;
  // "mesh" once anyone joins from a browser that can't frame-encrypt media (they can't use the media server), and then
  // for the rest of the call: everyone connects directly. Otherwise "sfu", through the media server.
  mode: CallMode;
  // Everyone who has joined at any point, for the call log.
  attended: Set<string>;
  // Rung and still deciding, and the people who turned the ring down.
  invited: Set<string>;
  // Invited while they had no tab open: a tab that opens while the call rings gets the ring again.
  missed: Set<string>;
  declined: Set<string>;
  timer: ReturnType<typeof setTimeout> | null;
  // A call link's room closes when the link's 24 hours run out.
  expiry: ReturnType<typeof setTimeout> | null;
  graces: Map<string, ReturnType<typeof setTimeout>>;
  // A call link's room: the people its maker let in (each let in once, for one join), and the people they took out of
  // this call, who can't come back into it.
  admitted: Set<string>;
  removed: Set<string>;
  // A call link's room with only guests left in it ends after GUEST_ONLY_MS, as WhatsApp's does.
  guestsOnly: ReturnType<typeof setTimeout> | null;
  // A group's voice chat, as WhatsApp's: it rings nobody (the group sees it's on, and joins from the chat), it's voice
  // only, and it goes on until everyone has left, or until someone has been alone in it for VOICE_CHAT_ALONE_MS.
  voiceChat: boolean;
  // A call link's room its maker locked: nobody new joins or asks to (the people waiting can still be let in). It lasts as
  // long as this call does.
  locked: boolean;
}

// How long a voice chat waits with one person in it (nobody joined yet, or everyone else left) before it ends.
const VOICE_CHAT_ALONE_MS = 60 * 60_000;

// How long a call link's room goes on with nobody but guests in it.
const GUEST_ONLY_MS = 60 * 60_000;

type GroupGlobals = typeof globalThis & { __parleyGroupCalls?: Map<string, LiveGroup> };
const groupsByChat: Map<string, LiveGroup> = ((globalThis as GroupGlobals).__parleyGroupCalls ??= new Map());

// A call link's waiting room ("Require approval to join"): the people waiting for the link's maker to let them in, by link,
// with when each one asked. It outlives the room (someone may wait before anyone is in the call), and empties when a call
// through the link ends.
type LobbyGlobals = typeof globalThis & { __parleyLobbies?: Map<string, Map<string, number>> };
const lobbies: Map<string, Map<string, number>> = ((globalThis as LobbyGlobals).__parleyLobbies ??= new Map());
// WhatsApp's waiting room holds 128 people.
const LOBBY_MAX = 128;

export type GroupJoin =
  | { ok: true; callId: string; mode: CallMode; participants: { userId: string; video: boolean; screen: boolean; muted: boolean }[] }
  | Failure;

// Starting a group call: a new call that rings, or, for someone already in this chat's call (back on the page after a
// reload, say), the call they are in, joined again the way a join does it.
export type GroupStart =
  | { ok: true; callId: string; status: "ringing" }
  | { ok: true; callId: string; status: "joined"; mode: CallMode; participants: { userId: string; video: boolean; screen: boolean; muted: boolean }[] }
  | Failure;

function groupEvent(userId: string, event: GroupEvent) {
  emit(userId, { type: "group", event });
}

function groupById(callId: string): LiveGroup | undefined {
  for (const grp of groupsByChat.values()) if (grp.id === callId) return grp;
  return undefined;
}

function inGroupCall(userId: string): boolean {
  for (const grp of groupsByChat.values()) if (grp.members.has(userId)) return true;
  return false;
}

function clearGrace(grp: LiveGroup, userId: string) {
  const t = grp.graces.get(userId);
  if (t) clearTimeout(t);
  grp.graces.delete(userId);
}

function liveEvent(grp: LiveGroup): GroupEvent {
  return { kind: "live", chatId: grp.chatId, callId: grp.id, media: grp.media, count: grp.members.size, members: [...grp.members.keys()], ...(grp.voiceChat ? { voiceChat: true } : {}) };
}

// A voice chat with one person left in it (or none joined yet) ends after VOICE_CHAT_ALONE_MS; anyone joining stops that.
function voiceChatAlone(grp: LiveGroup) {
  if (!grp.voiceChat) return;
  if (grp.timer) clearTimeout(grp.timer);
  grp.timer = null;
  if (grp.members.size !== 1) return;
  grp.timer = setTimeout(() => {
    if (groupsByChat.get(grp.chatId) === grp && grp.members.size <= 1) void finishGroup(grp, "timeout");
  }, VOICE_CHAT_ALONE_MS);
}

// A voice chat that starts tells the members who have no open tab, quietly: it doesn't ring (WhatsApp's are silent).
async function alertVoiceChat(member: string, who: string, chatId: string, chatName: string) {
  const doc = await readDoc(member);
  if (!doc?.settings.notifications.groups) return;
  const chat = doc.chats.find((c) => c.id === chatId);
  // A group still on its safety card is as quiet as a muted one (lib/server/screening.ts).
  if (chat && (isMuted(chat) || (await screenKindOf(chatId, member)))) return;
  const lang = parseLang(doc.settings.language);
  if (chat?.locked) {
    void pushToUser(member, { title: "Parley", body: t(lang, "chats.alert.locked"), tag: "locked-chats", url: "/chats" });
    return;
  }
  void pushToUser(member, { title: t(lang, "group-call.voiceChat.push", { name: who.split(" ")[0] }), body: chatName, tag: `voice-chat-${chatId}`, url: `/chats/${chatId}` });
}

// Who hears that a call is up, how many are in it, or that it has ended: everyone in the group, or for a
// call link, whoever made it and everyone who has opened it.
async function roomAudience(grp: LiveGroup): Promise<string[]> {
  return grp.link ? audience(grp.link) : memberIds(grp.chatId);
}

async function tellRoom(grp: LiveGroup, event: GroupEvent) {
  for (const m of await roomAudience(grp)) groupEvent(m, event);
}

// Whether this person may be in the room: in the group, or holding a call link that still works.
async function mayEnter(grp: LiveGroup, userId: string): Promise<ErrorCode | null> {
  if (!grp.link) return (await isMember(grp.chatId, userId)) ? null : "calls.notMember";
  const row = await linkById(grp.link.id);
  if (!row || !(await hasAccess(row, userId))) return "calls.openLink";
  return linkRefusal(linkState(row));
}

// What someone who opens Parley mid-call needs to see the call in their group, or in a call link they hold.
async function liveGroupEventsFor$impl(userId: string): Promise<GroupEvent[]> {
  const events: GroupEvent[] = [];
  for (const grp of groupsByChat.values()) {
    const sees = grp.link ? await hasAccess(grp.link, userId) : await isMember(grp.chatId, userId);
    if (sees) events.push(liveEvent(grp));
  }
  return events;
}

// A call that starts in a group alerts the members who have no open tab. A muted group stays quiet, and a locked
// group's alert names neither the group nor the caller (as a locked chat's message alert does).
async function alertGroupCall(member: string, who: string, chatId: string, chatName: string) {
  const doc = await readDoc(member);
  if (!doc?.settings.notifications.calls) return;
  const chat = doc.chats.find((c) => c.id === chatId);
  if (chat && (isMuted(chat) || (await screenKindOf(chatId, member)))) return;
  const lang = parseLang(doc.settings.language);
  if (chat?.locked) {
    void pushToUser(member, { title: "Parley", body: t(lang, "chats.alert.locked"), tag: "locked-chats", url: "/chats" });
    return;
  }
  void pushToUser(member, {
    title: t(lang, "calls.push.groupStarted", { name: who.split(" ")[0] }),
    body: chatName,
    tag: `group-call-${chatId}`,
    url: `/chats/${chatId}`,
    ring: true,
    actions: { accept: t(lang, "calls.accept"), decline: t(lang, "calls.decline") },
    caller: chatName,
  });
}

// The people a group call rings: everyone in the group, or the ones picked (WhatsApp's Select people, at most one fewer than
// a call holds). The others can still join from the chat.
// `kind: "voiceChat"` starts the group's voice chat instead: voice only, and nobody is rung.
async function startGroupCall$impl(caller: string, chatId: string, media: CallMedia, plain: boolean, ring?: unknown, tab?: unknown, kind?: unknown): Promise<GroupStart> {
  const picked = Array.isArray(ring) ? new Set(ring.filter((id): id is string => typeof id === "string").slice(0, callMax() - 1)) : null;
  const voiceChat = kind === "voiceChat";
  if (voiceChat) media = "voice";
  if (media !== "voice" && media !== "video") return failure("calls.pickMedia");
  const chat = await chatRow(chatId);
  if (!chat || chat.kind !== "group" || !(await isMember(chatId, caller))) return failure("calls.notInGroup");
  // Someone already in this chat's call who starts it again (the page reloaded mid-call, say) is put back into that call.
  const current = groupsByChat.get(chatId);
  if (current?.members.has(caller)) {
    const joined = await enterRoom(current, caller, plain === true, tabOf(tab));
    return joined.ok ? { ok: true, status: "joined", callId: joined.callId, mode: joined.mode, participants: joined.participants } : joined;
  }
  if (busy(caller)) return failure("calls.busy");
  if (groupsByChat.has(chatId)) return failure("calls.groupBusy");
  // Starting a group's call over and over rings everyone in it each time: a few starts a group in ten minutes, some an hour.
  if (!takeTurn(`group-call:${caller}:${chatId}`, 6, 600_000) || !takeTurn(`group-calls:${caller}`, 30, 3_600_000)) return failure("channels.tooMany");

  const grp: LiveGroup = {
    id: randomUUID(),
    chatId,
    link: null,
    media,
    startedBy: caller,
    startedAt: Date.now(),
    answeredAt: null,
    members: new Map([[caller, { video: media === "video", screen: false, muted: false, tab: tabOf(tab) }]]),
    mode: plain === true ? "mesh" : "sfu",
    attended: new Set([caller]),
    invited: new Set(),
    missed: new Set(),
    declined: new Set(),
    timer: null,
    expiry: null,
    graces: new Map(),
    admitted: new Set(),
    removed: new Set(),
    guestsOnly: null,
    voiceChat,
    locked: false,
  };
  groupsByChat.set(chatId, grp);

  if (voiceChat) {
    const from = await userRow(caller);
    for (const m of await memberIds(chatId)) {
      if (m === caller || (await isAttentive(m))) continue;
      await alertVoiceChat(m, from?.name ?? "", chatId, await labelFor(m, chat));
    }
    voiceChatAlone(grp);
    await tellRoom(grp, liveEvent(grp));
    return { ok: true, callId: grp.id, status: "ringing" };
  }

  for (const m of await memberIds(chatId)) {
    // Someone in another group call can't take this one; someone on a one-to-one call hears it as call waiting.
    if (m === caller || inGroupCall(m)) continue;
    if (picked && !picked.has(m)) continue;
    // Not rung: someone who hasn't said Stay to the group yet (it stays quiet until then, lib/server/screening.ts), or a
    // supervised teen whose calls are silenced now (quiet hours). They still see the call in the chat and can join.
    if ((await screenKindOf(chatId, m)) || (await familySilences(m, caller)) || (await undisturbed(m))) continue;
    const from = await userFor(m, caller);
    if (!from) continue;
    // An encrypted group's name reads as "Group" here (lib/server/engine.ts labelFor).
    const label = await labelFor(m, chat);
    grp.invited.add(m);
    // No tab open: the invite is kept, and a tab that opens while the call rings gets it again.
    const online = await isOnline(m);
    if (online) groupEvent(m, { kind: "invite", callId: grp.id, chatId, chatName: label, chatHue: chat.hue, from, media, inCall: [...grp.members.keys()] });
    else grp.missed.add(m);
    // The push rings the phone unless a tab of theirs can ring by itself (not the app in the background).
    if (!online || !(await isAttentive(m))) await alertGroupCall(m, from.name, chatId, label);
  }
  // Nobody has joined after the ring time: the call ends.
  grp.timer = setTimeout(() => {
    if (groupsByChat.get(chatId) === grp && !grp.answeredAt) void finishGroup(grp, "timeout");
  }, RING_MS);
  await tellRoom(grp, liveEvent(grp));
  return { ok: true, callId: grp.id, status: "ringing" };
}

async function joinGroupCall$impl(userId: string, callId: string, plain: boolean, tab?: unknown): Promise<GroupJoin> {
  const grp = groupById(callId);
  if (!grp) return failure("calls.ended");
  const refused = await mayEnter(grp, userId);
  if (refused) return failure(refused);
  return enterRoom(grp, userId, plain === true, tabOf(tab));
}

// A tab's id, as the browser sends it with a join: a short random string, or nothing.
function tabOf(tab: unknown): string | undefined {
  return typeof tab === "string" && /^[A-Za-z0-9-]{8,64}$/.test(tab) ? tab : undefined;
}

// Someone who can't frame-encrypt media (plain) joins in mesh mode, and so does anyone once the call is mesh. A mesh call
// holds fewer people, since each one connects directly to every other.
// `tab`: the browser tab joining. Someone already in the call who joins from another tab (another device, say) moves the
// call there, as WhatsApp's call transfer does: the tab they were in is told, and leaves the call.
async function enterRoom(grp: LiveGroup, userId: string, plain: boolean, tab?: string): Promise<GroupJoin> {
  const callId = grp.id;
  let rejoining = grp.members.has(userId);
  let before = grp.members.get(userId)?.tab;
  const meshing = grp.mode === "mesh" || plain;
  const cap = meshing ? Math.min(MESH_MAX, callMax()) : callMax();
  if (!rejoining) {
    if (busy(userId)) return failure("calls.busy");
    if (grp.members.size >= cap) return failure("calls.full", { count: cap });
    // Someone in a call-link room who has blocked (or been blocked by) a person already in it, or the link's maker, can't
    // join it. Someone its maker took out of this call can't come back into it.
    if (grp.link) {
      if (grp.removed.has(userId)) return failure("calls.removedFromCall");
      // A locked room takes nobody new: only its maker, and whoever the maker let in from the waiting room.
      if (grp.locked && userId !== grp.link.creator_id && !grp.admitted.has(userId) && !lobbies.get(grp.link.id)?.has(userId)) return failure("calls.roomLocked");
      for (const m of new Set([grp.link.creator_id, ...grp.members.keys()])) {
        if (m === userId) continue;
        if ((await isBlocked(m, userId)) || (await isBlocked(userId, m))) return failure("calls.cantJoin");
      }
      // "Require approval to join": everyone but the link's maker waits until the maker lets them in.
      // A guest (no account) always waits, whatever the link's setting, as WhatsApp's guests do.
      if ((grp.link.approval || isGuestId(userId)) && userId !== grp.link.creator_id && !grp.admitted.has(userId)) return await waitInLobby(grp.link, userId);
    }
  }
  // People in a call link's room may share no chat, so each side gets the other's profile (as their
  // privacy allows) before the call links them, and the tiles show names rather than "Someone".
  if (grp.link) await introduce(userId, [...grp.members.keys()].filter((id) => id !== userId));
  // The waits above let others act: the room and the person are checked again before the join is recorded. A second join
  // from the same person that got in during those waits is a rejoin now, so it is taken as one, not as a new join.
  rejoining = grp.members.has(userId);
  before = grp.members.get(userId)?.tab;
  if (!rejoining) {
    if (busy(userId)) return failure("calls.busy");
    if (grp.members.size >= cap) return failure("calls.full", { count: cap });
  }
  const others = [...grp.members.entries()].filter(([id]) => id !== userId);

  // A call that was on the media server moves to direct connections for everyone, once a browser that can't encrypt
  // media joins it. Each person already in the call is told to connect to the people who joined before them; the
  // person who joins connects to all of them (the join's participants), so every pair has exactly one offer.
  const switching = grp.mode === "sfu" && meshing;
  if (switching) {
    grp.mode = "mesh";
    for (const [i, [id]] of others.entries()) {
      groupEvent(id, { kind: "mode", callId, mode: "mesh", offerTo: others.slice(0, i).map(([o]) => o) });
    }
    for (const [id] of others) dropMedia(grp, id);
  }
  // Someone who joins again (after a reload, say) has lost their media. Everyone drops it, then gets it again.
  if (rejoining) {
    dropMedia(grp, userId);
    for (const [id] of others) groupEvent(id, { kind: "left", callId, userId });
    // Out of the order and back in: a rejoiner connects to everyone, so they come last.
    grp.members.delete(userId);
  }
  clearGrace(grp, userId);
  grp.members.set(userId, { video: false, screen: false, muted: false, tab });
  if (rejoining && tab && before && before !== tab) groupEvent(userId, { kind: "moved", callId, tab });
  grp.attended.add(userId);
  grp.invited.delete(userId);
  grp.admitted.delete(userId);
  if (!grp.answeredAt && grp.members.size >= 2) {
    grp.answeredAt = Date.now();
    if (grp.timer) clearTimeout(grp.timer);
    grp.timer = null;
  }
  voiceChatAlone(grp);
  for (const [id] of others) groupEvent(id, { kind: "joined", callId, userId, video: false, screen: false, muted: false });
  await tellRoom(grp, liveEvent(grp));
  // The link's maker, coming into the call, sees who is waiting to be let in. Anyone let into a locked room sees it's locked.
  if (grp.link && userId === grp.link.creator_id) tellLobby(grp.link);
  if (grp.link && grp.locked) groupEvent(userId, { kind: "lock", linkId: grp.link.id, locked: true });
  if (!isGuestId(userId) && grp.guestsOnly) {
    clearTimeout(grp.guestsOnly);
    grp.guestsOnly = null;
  }
  return {
    ok: true,
    callId,
    mode: grp.mode,
    participants: others.map(([id, f]) => ({ userId: id, video: f.video, screen: f.screen, muted: f.muted })),
  };
}

async function introduce(userId: string, others: string[]) {
  if (others.length === 0) return;
  const theirs: User[] = [];
  for (const id of others) {
    const u = await userFor(userId, id);
    if (u) theirs.push(u);
  }
  if (theirs.length) await send(userId, [{ type: "upsertUsers", users: theirs }]);
  for (const id of others) {
    const me = await userFor(id, userId);
    if (me) await send(id, [{ type: "upsertUsers", users: [me] }]);
  }
}

// Leaves the call, or turns down the ring if the person was only invited.
async function leaveGroupCall$impl(userId: string, callId: string): Promise<Outcome> {
  const grp = groupById(callId);
  if (!grp) return { ok: true, callId };
  if (!grp.members.has(userId)) {
    if (grp.invited.delete(userId)) grp.declined.add(userId);
    return { ok: true, callId };
  }
  grp.members.delete(userId);
  clearGrace(grp, userId);
  dropMedia(grp, userId);
  // The call is over once nobody is left, or once one person is left alone after a real conversation.
  // A call link's room stays open while anyone is in it, as people come and go through the link.
  // A voice chat goes on until it's empty, as people drop in and out.
  if (grp.members.size === 0 || (!grp.link && !grp.voiceChat && grp.answeredAt && grp.members.size === 1)) {
    await finishGroup(grp, "hangup");
    return { ok: true, callId };
  }
  voiceChatAlone(grp);
  for (const id of grp.members.keys()) groupEvent(id, { kind: "left", callId, userId });
  await tellRoom(grp, liveEvent(grp));
  await checkGuestsOnly(grp);
  return { ok: true, callId };
}

// A call link's room where everyone left is a guest: while someone is still waiting to be let in, nobody can let them in,
// so the call ends for everyone; otherwise the guests may go on for an hour. As WhatsApp's guest calls do.
async function checkGuestsOnly(grp: LiveGroup) {
  if (!grp.link || groupsByChat.get(grp.chatId) !== grp || grp.members.size === 0) return;
  if ([...grp.members.keys()].some((id) => !isGuestId(id))) return;
  if ((lobbies.get(grp.link.id)?.size ?? 0) > 0) {
    await finishGroup(grp, "hangup");
    return;
  }
  grp.guestsOnly ??= setTimeout(() => void finishGroup(grp, "expired"), GUEST_ONLY_MS);
}

async function finishGroup(grp: LiveGroup, reason: "hangup" | "timeout" | "revoked" | "expired") {
  if (groupsByChat.get(grp.chatId) !== grp) return;
  groupsByChat.delete(grp.chatId);
  if (grp.timer) clearTimeout(grp.timer);
  if (grp.expiry) clearTimeout(grp.expiry);
  if (grp.guestsOnly) clearTimeout(grp.guestsOnly);
  for (const t of grp.graces.values()) clearTimeout(t);
  // The room's transports, producers and router close with the call.
  closeRoom(grp.id);
  await tx(() => (grp.link ? logLinkCall(grp) : logGroupCall(grp)));
  for (const id of new Set([...grp.members.keys(), ...grp.invited])) groupEvent(id, { kind: "ended", callId: grp.id, reason });
  await tellRoom(grp, { kind: "live", chatId: grp.chatId, callId: null, media: grp.media, count: 0, ...(grp.voiceChat ? { voiceChat: true } : {}) });
  // The waiting room empties with the call, as WhatsApp's does.
  if (grp.link) closeLobby(grp.link);
}

// ----- A call link's waiting room -----

// Puts someone in the link's waiting room and tells its maker. Their browser waits for the "admission" event.
async function waitInLobby(row: CallLinkRow, userId: string): Promise<Failure> {
  const lobby = lobbies.get(row.id) ?? new Map<string, number>();
  if (!lobby.has(userId)) {
    if (lobby.size >= LOBBY_MAX) return failure("calls.lobbyFull");
    // The maker gets their profile (as their privacy allows), so the request names them.
    await introduce(userId, [row.creator_id]);
    lobby.set(userId, Date.now());
    lobbies.set(row.id, lobby);
  }
  tellLobby(row);
  return failure("calls.waitApproval");
}

// Tells the link's maker who is waiting: the ones with a tab open, oldest first.
function tellLobby(row: CallLinkRow) {
  const lobby = lobbies.get(row.id);
  void (async () => {
    const waiting: string[] = [];
    for (const [id] of [...(lobby ?? new Map<string, number>()).entries()].sort((a, b) => a[1] - b[1])) if (await isOnline(id)) waiting.push(id);
    groupEvent(row.creator_id, { kind: "lobby", linkId: row.id, waiting });
  })();
}

function closeLobby(row: CallLinkRow) {
  const lobby = lobbies.get(row.id);
  lobbies.delete(row.id);
  if (!lobby?.size) return;
  for (const id of lobby.keys()) groupEvent(id, { kind: "admission", linkId: row.id, state: "closed" });
  groupEvent(row.creator_id, { kind: "lobby", linkId: row.id, waiting: [] });
}

// The link's maker, in its call, lets someone in or turns them away. Someone turned away can ask again.
async function answerJoinRequest$impl(actor: string, linkId: string, userId: string, allow: boolean): Promise<LinkResult> {
  const grp = groupsByChat.get(linkId);
  if (!grp?.link || grp.link.creator_id !== actor) return failure("calls.onlyCreatorApproves");
  if (!grp.members.has(actor)) return failure("calls.ended");
  const lobby = lobbies.get(linkId);
  if (!lobby?.delete(userId)) return { ok: true };
  if (allow) grp.admitted.add(userId);
  groupEvent(userId, { kind: "admission", linkId, state: allow ? "admitted" : "denied" });
  tellLobby(grp.link);
  return { ok: true };
}

// Someone waiting gives up (closes the screen, or taps Cancel).
async function cancelJoinRequest$impl(userId: string, linkId: string): Promise<LinkResult> {
  const lobby = lobbies.get(linkId);
  if (lobby?.delete(userId)) {
    const row = groupsByChat.get(linkId)?.link ?? (await linkById(linkId));
    if (row) tellLobby(row);
  }
  return { ok: true };
}

// "Require approval to join", turned on or off by the link's maker (when making it, or mid-call from the list of people).
// Turning it off lets everyone waiting in.
async function setLinkApproval$impl(actor: string, linkId: string, on: boolean): Promise<LinkResult> {
  const row = await linkById(linkId);
  if (!row || row.creator_id !== actor) return failure("calls.onlyCreatorApproves");
  const refused = linkRefusal(linkState(row));
  if (refused) return failure(refused);
  const next: CallLinkRow = { ...row, approval: on === true };
  await tx(async () => {
    await setApproval(row.id, next.approval);
    await upsertLinkLog(next, actor, undefined, true);
  });
  const grp = groupsByChat.get(linkId);
  if (grp?.link) grp.link = { ...grp.link, approval: next.approval };
  if (!next.approval) {
    const lobby = lobbies.get(linkId);
    lobbies.delete(linkId);
    for (const id of lobby?.keys() ?? []) {
      grp?.admitted.add(id);
      groupEvent(id, { kind: "admission", linkId, state: "admitted" });
    }
    tellLobby(next);
  }
  return { ok: true };
}

// The link's maker lets everyone waiting in at once (Admit all). One request however many are waiting, so a full waiting room
// comes in together rather than one by one.
async function admitAll$impl(actor: string, linkId: string): Promise<LinkResult<{ admitted: number }>> {
  const grp = groupsByChat.get(linkId);
  if (!grp?.link || grp.link.creator_id !== actor) return failure("calls.onlyCreatorApproves");
  if (!grp.members.has(actor)) return failure("calls.ended");
  const lobby = lobbies.get(linkId);
  const ids = [...(lobby?.keys() ?? [])];
  for (const id of ids) {
    lobby?.delete(id);
    grp.admitted.add(id);
    groupEvent(id, { kind: "admission", linkId, state: "admitted" });
  }
  tellLobby(grp.link);
  return { ok: true, admitted: ids.length };
}

// The link's maker locks the room, or unlocks it. Locked, nobody new can join or ask to join: the link's page says the call
// is locked. Whoever is in it stays, and the people already waiting can still be let in. Everyone in the call sees the lock.
async function lockCallRoom$impl(actor: string, linkId: string, on: boolean): Promise<LinkResult> {
  const grp = groupsByChat.get(linkId);
  if (!grp?.link || grp.link.creator_id !== actor) return failure("calls.onlyCreatorLocks");
  if (!grp.members.has(actor)) return failure("calls.ended");
  grp.locked = on === true;
  for (const id of grp.members.keys()) groupEvent(id, { kind: "lock", linkId, locked: grp.locked });
  return { ok: true };
}

// The link's maker takes someone out of its call, as WhatsApp's Remove does, and with Remove & block blocks them too. They
// see who removed them, and can't come back into this call.
async function removeFromCall$impl(actor: string, callId: string, userId: string, block: boolean): Promise<LinkResult> {
  const grp = groupById(callId);
  if (!grp?.link || grp.link.creator_id !== actor || !grp.members.has(actor)) return failure("calls.onlyCreatorRemoves");
  if (userId === actor || !grp.members.has(userId)) return { ok: true };
  grp.removed.add(userId);
  grp.admitted.delete(userId);
  grp.members.delete(userId);
  clearGrace(grp, userId);
  dropMedia(grp, userId);
  groupEvent(userId, { kind: "removed", callId, by: actor });
  for (const id of grp.members.keys()) groupEvent(id, { kind: "left", callId, userId });
  await tellRoom(grp, liveEvent(grp));
  // A guest has no account to block: they're removed only, as in WhatsApp.
  if (block === true && !isGuestId(userId)) await commitOp(actor, { type: "block", userId, value: true }, "calls");
  return { ok: true };
}

// ----- Guests (lib/server/guests.ts) -----

// What someone without an account sees on a call link's page before joining: whose call it is, the kind of call and who
// is in it, by name only (photos as their owners show them to anyone).
async function callLinkPreviewForGuest$impl(token: string): Promise<CallLinkPreview> {
  const row = await linkByToken(token);
  if (!row) return { state: "invalid", creatorName: "" };
  const state = linkState(row);
  const creator = await publicPerson(row.creator_id);
  if (state !== "open" || !creator) return { state: state === "open" ? "invalid" : state, creatorName: creator?.name ?? "" };
  const grp = groupsByChat.get(row.id);
  const inCall: LinkPerson[] = [];
  for (const id of grp?.members.keys() ?? []) {
    const p = await publicPerson(id);
    if (p) inCall.push(p);
  }
  return {
    state,
    linkId: row.id,
    media: row.media,
    creator,
    mine: false,
    expiresAt: row.expires_at,
    inCall,
    full: inCall.length >= callMax(),
    max: callMax(),
    approval: true,
    guest: true,
    ...(row.starts_at ? { startsAt: row.starts_at } : {}),
    ...(grp?.locked ? { locked: true } : {}),
  };
}

// A person as anyone may see them: the name and colour, and the photo only when its owner shows it to everyone.
async function publicPerson(id: string): Promise<LinkPerson | null> {
  const u = await userFor(id, id);
  if (!u) return null;
  const privacy = await docPrivacy(id);
  return { id: u.id, name: u.name, hue: u.hue, photo: privacy.photo === "everyone" ? u.photo : "" };
}

// The link a guest is joining through, while it works and has room.
async function linkForGuest$impl(token: string): Promise<LinkResult<{ link: CallLinkRow }>> {
  const row = await linkByToken(token);
  if (!row) return failure("calls.linkInvalid");
  const refused = linkRefusal(linkState(row));
  if (refused) return failure(refused);
  const grp = groupsByChat.get(row.id);
  if (grp && grp.members.size >= callMax()) return failure("calls.full", { count: callMax() });
  // A locked room makes no new guest account: there would be nothing for it to join.
  if (grp?.locked) return failure("calls.roomLocked");
  return { ok: true, link: row };
}

// A guest is leaving for good (their account is about to go): out of any call and any waiting room.
async function guestLeaving$impl(guestId: string): Promise<void> {
  if (!isGuestId(guestId)) return;
  for (const grp of [...groupsByChat.values()]) if (grp.members.has(guestId)) await leaveGroupCall$impl(guestId, grp.id);
  for (const [linkId, lobby] of lobbies) {
    if (!lobby.delete(guestId)) continue;
    const row = groupsByChat.get(linkId)?.link ?? (await linkById(linkId));
    if (row) tellLobby(row);
  }
}

// Whether two people are in the same group call or call link's call now. Being in a call together lets them reach each
// other's devices for the call's keys (lib/server/e2e.ts), as sharing a chat does; a call link joins strangers.
function sharesCall$impl(a: string, b: string): boolean {
  for (const grp of groupsByChat.values()) if (grp.members.has(a) && grp.members.has(b)) return true;
  // A one-to-one call, or one being screened: the caller seals why they're calling, and the call's signals, to the other.
  const pair = (c: { callerId: string; calleeId: string }) => (c.callerId === a && c.calleeId === b) || (c.callerId === b && c.calleeId === a);
  for (const c of live.values()) if (pair(c)) return true;
  for (const c of screening.values()) if (pair(c)) return true;
  return false;
}

// Whether this person is in any group call or call link's call now (the guest sweep leaves those alone).
function inAnyCall$impl(userId: string): boolean {
  return inGroupCall(userId);
}

// Before someone shares their screen: the people in their call who weren't their contacts before it began (a call makes the
// two people contacts as it is placed, so that one doesn't count), by name. Scammers ask for a shared screen to read one-time
// codes and banking apps, so the screen warns first. Guests in a call link's call are never contacts.
async function screenShareRisk$impl(actor: string, callId: string): Promise<{ ok: true; names: string[] } | Failure> {
  const call = live.get(callId);
  if (call) {
    const other = partyOf(call, actor);
    if (!other) return failure("calls.ended");
    if (await knownBefore(actor, other, call.ringingAt)) return { ok: true, names: [] };
    return { ok: true, names: [(await userRow(other))?.name ?? ""] };
  }
  const grp = groupById(callId);
  if (!grp || !grp.members.has(actor)) return failure("calls.ended");
  const names: string[] = [];
  for (const id of grp.members.keys()) {
    if (id === actor) continue;
    if (!isGuestId(id) && (await knownBefore(actor, id, grp.startedAt))) continue;
    names.push((await publicPerson(id))?.name ?? "");
  }
  return { ok: true, names };
}

// One entry for each person in the group, through the same path as every other change.
async function logGroupCall(grp: LiveGroup) {
  const duration = wholeSeconds(grp.answeredAt);
  // A voice chat is logged for everyone in the group, as a line in the chat with how long it went on (from its start) and
  // how many joined. It never rang, so it's no one's missed call.
  if (grp.voiceChat) {
    const length = Math.round((Date.now() - grp.startedAt) / 1000);
    for (const m of await memberIds(grp.chatId)) {
      const entry: CallLog = { id: randomUUID(), userId: grp.chatId, chatId: grp.chatId, media: "voice", direction: m === grp.startedBy ? "out" : "in", result: grp.attended.has(m) ? "answered" : "missed", at: grp.startedAt, duration: length, voiceChat: { joined: grp.attended.size } };
      await send(m, [{ type: "addCall", call: entry }]);
    }
    return;
  }
  for (const m of await memberIds(grp.chatId)) {
    const out = m === grp.startedBy;
    const result: CallResult = out
      ? grp.answeredAt ? "answered" : "missed"
      : grp.attended.has(m) ? "answered" : grp.declined.has(m) ? "declined" : "missed";
    const entry: CallLog = { id: randomUUID(), userId: grp.chatId, chatId: grp.chatId, media: grp.media, direction: out ? "out" : "in", result, at: grp.startedAt, duration };
    await send(m, [{ type: "addCall", call: entry }]);
  }
}

// Takes a person's media out of the room (their transports and producers), and tells the others which of their
// producers went. Used when they leave, and when they join again after a reload.
function dropMedia(grp: LiveGroup, userId: string) {
  for (const producerId of closePeer(grp.id, userId)) {
    for (const id of grp.members.keys()) if (id !== userId) groupEvent(id, { kind: "producerClosed", callId: grp.id, userId, producerId });
  }
  // What they were receiving no longer counts, so the others may now send less.
  sendLayerNeeds(grp.id);
}

// ----- Media (lib/server/sfu.ts) -----
// The browser's connections to the media server for a call. Each one checks that the person is in the call, and a
// producer is announced to everyone else in it as it starts.

type MediaResult<T = object> = ({ ok: true } & T) | Failure;

// The call this person is in, or null. Only someone in the call may use its media.
function callOf(callId: string, userId: string): LiveGroup | null {
  const grp = groupById(callId);
  return grp && grp.members.has(userId) ? grp : null;
}

// Why the media server won't carry this person's media, or null when it will. Once a call is mesh, the people in it
// connect directly, so the server carries none of its media.
function mediaRefusal(callId: string, userId: string): ErrorCode | null {
  const grp = callOf(callId, userId);
  if (!grp) return "calls.ended";
  return grp.mode === "mesh" ? "calls.mediaFailed" : null;
}

// A media worker that died took its rooms with it: the calls in them end for everyone, rather than sitting on screen.
onRoomLost((roomId) => {
  const grp = groupById(roomId);
  if (grp) void finishGroup(grp, "hangup");
});

// The media server's codecs, and everyone already sending, for someone who has just joined. Opens the room if it isn't yet.
// Also asked again mid-call by a page whose event stream dropped for a moment (GroupCallController.resync): `members` are the
// others in the call now, so it can catch up on whoever joined or left meanwhile.
async function mediaRoom$impl(userId: string, callId: string): Promise<MediaResult<{ rtpCapabilities: unknown; producers: RemoteProducer[]; members: { userId: string; video: boolean; screen: boolean; muted: boolean }[] }>> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  try {
    await openRoom(callId);
    // The call may have ended, or moved to mesh, while its room was being made.
    const again = mediaRefusal(callId, userId);
    if (again) return failure(again);
    const members = [...(callOf(callId, userId)?.members.entries() ?? [])].filter(([id]) => id !== userId).map(([id, m]) => ({ userId: id, video: m.video, screen: m.screen, muted: m.muted }));
    return { ok: true, rtpCapabilities: routerCapabilities(callId), producers: producersOf(callId, userId), members };
  } catch {
    return failure(callOf(callId, userId) ? "calls.mediaFailed" : "calls.ended");
  }
}

// Asked for alongside the room itself (mediaRoom) when joining, so the room is made here too if it isn't yet.
async function mediaTransport$impl(userId: string, callId: string, direction: "send" | "recv"): Promise<MediaResult<TransportParams>> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  try {
    await openRoom(callId);
    const again = mediaRefusal(callId, userId);
    if (again) return failure(again);
    return { ok: true, ...(await createTransport(callId, userId, direction)) };
  } catch {
    return failure("calls.mediaFailed");
  }
}

async function mediaConnect$impl(userId: string, callId: string, direction: "send" | "recv", dtlsParameters: unknown): Promise<MediaResult> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  try {
    await connectTransport(callId, userId, direction, dtlsParameters);
    return { ok: true };
  } catch {
    return failure("calls.mediaFailed");
  }
}

// A fresh route for this person's send or receive transport (sfu.ts, restartTransportIce): asked by their browser when its
// network changed or the route dropped, so the call carries on over the new one.
async function mediaRestartIce$impl(userId: string, callId: string, direction: "send" | "recv"): Promise<MediaResult<{ iceParameters: unknown }>> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  try {
    return { ok: true, iceParameters: await restartTransportIce(callId, userId, direction) };
  } catch {
    return failure("calls.mediaFailed");
  }
}

// Starts this person's microphone, or camera or screen, going up. Everyone else in the call is told of it.
async function mediaProduce$impl(userId: string, callId: string, track: "audio" | "video", rtpParameters: unknown): Promise<MediaResult<{ id: string }>> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  try {
    const producerId = await produce(callId, userId, track, rtpParameters);
    // Checked again after the wait: the person may have left, or the call moved to mesh, while their track was being made.
    const grp = callOf(callId, userId);
    if (!grp) return failure("calls.ended");
    if (grp.mode === "mesh") {
      closePeer(callId, userId);
      return failure("calls.mediaFailed");
    }
    for (const id of grp.members.keys()) if (id !== userId) groupEvent(id, { kind: "producer", callId, userId, producerId, track });
    return { ok: true, id: producerId };
  } catch {
    return failure("calls.mediaFailed");
  }
}

// Starts receiving some of someone else's producers, all in one request. Each one that can't be received (it has already
// closed, say) is null in the list, and the browser skips it.
async function mediaConsume$impl(userId: string, callId: string, producerIds: string[], rtpCapabilities: unknown): Promise<MediaResult<{ consumers: (ConsumerParams | null)[] }>> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  if (!Array.isArray(producerIds) || producerIds.length === 0 || producerIds.length > MAX_CONSUMERS) return failure("calls.mediaFailed");
  const consumers = await Promise.all(producerIds.map((producerId) => consume(callId, userId, String(producerId), rtpCapabilities).catch(() => null)));
  return { ok: true, consumers };
}

// What this person wants of someone's video: -1 nothing (its tile is off screen), or a simulcast layer, 0 smallest and 2
// largest (lib/server/sfu.ts, setLayer). Only people in the call may ask. The senders whose videos changed are told.
async function mediaLayer$impl(userId: string, callId: string, consumerId: string, layer: number): Promise<MediaResult> {
  const refused = mediaRefusal(callId, userId);
  if (refused) return failure(refused);
  if (!Number.isInteger(layer) || layer < -1 || layer > 2) return failure("calls.mediaFailed");
  try {
    await setLayer(callId, userId, consumerId, layer as -1 | 0 | 1 | 2);
    sendLayerNeeds(callId);
    return { ok: true };
  } catch {
    return failure("calls.mediaFailed");
  }
}

// Tells each sender which layers of their video anyone in the call still receives, where that changed. Their browser stops
// encoding the larger pictures nobody receives, and starts again once someone wants them.
function sendLayerNeeds(callId: string) {
  for (const { userId, producerId, top } of layerChanges(callId)) groupEvent(userId, { kind: "layers", callId, producerId, top });
}

// Tells the others whether this person's camera or screen is on, so their tile shows the right picture.
function setGroupState$impl(actor: string, callId: string, video: boolean, screen: boolean, muted: boolean): Outcome {
  const grp = groupById(callId);
  const me = grp?.members.get(actor);
  if (!grp || !me) return { ok: true, callId };
  me.video = video === true;
  me.screen = screen === true;
  me.muted = muted === true;
  for (const id of grp.members.keys()) if (id !== actor) groupEvent(id, { kind: "state", callId, userId: actor, video: me.video, screen: me.screen, muted: me.muted });
  return { ok: true, callId };
}

// When each person in a group was last rung mid-call, so one person can't be rung over and over (ringGroupMember).
const rungAt: WeakMap<LiveGroup, Map<string, number>> = (g.__parleyRungAt ??= new WeakMap());
// How soon the same person can be rung again.
const RING_AGAIN_MS = 15_000;

// Rings someone in the group who isn't in its call, from someone who is, as WhatsApp's "Ring" does in a call's list of
// people. The ring stops after the usual ring time if they don't answer it, and they can still join from the chat.
async function ringGroupMember$impl(actor: string, callId: string, userId: string): Promise<Outcome> {
  const grp = groupById(callId);
  if (!grp || !grp.members.has(actor)) return failure("calls.ended");
  if (grp.link || typeof userId !== "string" || userId === actor) return failure("calls.notYours");
  if (grp.members.has(userId)) return { ok: true, callId };
  if (!(await isMember(grp.chatId, userId))) return failure("calls.notMember");
  if (inGroupCall(userId)) return failure("calls.busy");
  const times = rungAt.get(grp) ?? new Map<string, number>();
  rungAt.set(grp, times);
  if (Date.now() - (times.get(userId) ?? 0) < RING_AGAIN_MS) return { ok: true, callId };
  // Quiet for them, as when the call started (startGroupCall): the ringer isn't told, as with a call silenced one-to-one.
  if ((await screenKindOf(grp.chatId, userId)) || (await familySilences(userId, actor)) || (await undisturbed(userId))) return { ok: true, callId };
  if (!takeTurn(`call-from:${actor}`, 60, 3_600_000)) return failure("channels.tooMany");
  times.set(userId, Date.now());
  const chat = await chatRow(grp.chatId);
  const from = await userFor(userId, actor);
  if (!chat || !from || groupsByChat.get(grp.chatId) !== grp) return failure("calls.ended");
  grp.declined.delete(userId);
  grp.invited.add(userId);
  const label = await labelFor(userId, chat);
  const online = await isOnline(userId);
  if (online) groupEvent(userId, { kind: "invite", callId: grp.id, chatId: grp.chatId, chatName: label, chatHue: chat.hue, from, media: grp.media, inCall: [...grp.members.keys()] });
  else grp.missed.add(userId);
  if (!online || !(await isAttentive(userId))) await alertGroupCall(userId, from.name, grp.chatId, label);
  // Unanswered, the ring stops: they're told the call is over for them (it isn't for the room, which they can still join).
  setTimeout(() => {
    if (groupsByChat.get(grp.chatId) !== grp || grp.members.has(userId) || !grp.invited.delete(userId)) return;
    grp.missed.delete(userId);
    groupEvent(userId, { kind: "ended", callId: grp.id, reason: "timeout" });
  }, RING_MS);
  return { ok: true, callId };
}

// Passes a sealed media key (lib/call-keys.ts) from one person in a group call, or a call link's room, to another. Only
// people in the call can send or receive one, and only as ciphertext of a sane size: the server never reads it.
// The same sealed message goes to each of these people, so it's sent in one request. Everyone is checked before any is sent.
function groupKey$impl(actor: string, callId: string, to: string[], cipher: string): Outcome {
  const grp = groupById(callId);
  if (!grp || !grp.members.has(actor)) return failure("calls.ended");
  if (!Array.isArray(to) || to.length === 0 || to.length > grp.members.size) return failure("calls.notYours");
  for (const person of to) if (typeof person !== "string" || person === actor || !grp.members.has(person)) return failure("calls.notYours");
  if (typeof cipher !== "string" || cipher.length === 0 || cipher.length > MAX_SIGNAL_CHARS) return failure("calls.badSignal");
  for (const person of new Set(to)) groupEvent(person, { kind: "keys", callId, from: actor, cipher });
  return { ok: true, callId };
}

// Passes a sealed WebRTC offer or answer (lib/call-signal.ts) from one person in a mesh call to another. The server
// relays ciphertext only, and only while the call is mesh: the two then connect directly.
function groupSignal$impl(actor: string, callId: string, to: string, cipher: string): Outcome {
  const grp = groupById(callId);
  if (!grp || !grp.members.has(actor)) return failure("calls.ended");
  if (grp.mode !== "mesh") return failure("calls.badSignal");
  if (typeof to !== "string" || to === actor || !grp.members.has(to)) return failure("calls.notYours");
  if (typeof cipher !== "string" || cipher.length === 0 || cipher.length > MAX_SIGNAL_CHARS) return failure("calls.badSignal");
  groupEvent(to, { kind: "signal", callId, from: actor, payload: { kind: "sealed", cipher } });
  return { ok: true, callId };
}

// ----- Call links -----
// A call link's room is a group call that belongs to no chat. Its id is the link's own id, and the people
// who may be in it are whoever made the link and everyone who has opened it while it works (call-links.ts).
// The same media server carries it, so it holds up to callMax() people at a time.

type LinkResult<T = object> = ({ ok: true } & T) | Failure;

function linkRefusal(state: LinkState): ErrorCode | null {
  if (state === "ended") return "calls.linkRevoked";
  if (state === "expired") return "calls.linkExpired";
  return null;
}

// Updates this person's call log entry for the link, keeping the time and length of their last call unless
// a new call gives new ones. With `onlyIfKept`, someone who deleted the entry doesn't get it back.
async function upsertLinkLog(row: CallLinkRow, userId: string, patch?: { at?: number; duration?: number }, onlyIfKept = false) {
  // A guest has no call log: their account goes when they leave (lib/server/guests.ts).
  if (isGuestId(userId)) return;
  const existing = (await readDoc(userId))?.calls.find((c) => c.id === `link-${row.id}`);
  if (!existing && onlyIfKept) return;
  const entry = logEntry(row, userId, { at: patch?.at ?? existing?.at, duration: patch?.duration ?? existing?.duration });
  await send(userId, [{ type: "addCall", call: entry }]);
}

// Everyone who was in the call gets their entry for the link updated with this call.
async function logLinkCall(grp: LiveGroup) {
  const row = grp.link;
  if (!row) return;
  const duration = wholeSeconds(grp.answeredAt);
  for (const id of grp.attended) await upsertLinkLog(row, id, { at: grp.startedAt, duration });
}

// `plan`: how long the link works (`expiresAt`, a week or a date its maker picked) and the time of its call (`startsAt`), for a
// link made with those choices (lib/server/call-links.ts linkExpiry). Without it, the link works for a day.
type MadeLink = LinkResult<{ linkId: string; token: string; expiresAt: number; media: CallMedia; startsAt?: number }>;
function createCallLink$impl(userId: string, media: CallMedia, approval?: boolean, until?: number, plan?: unknown): Promise<MadeLink> {
  if (media !== "voice" && media !== "video") return Promise.resolve(failure("calls.pickMedia"));
  const p = plan && typeof plan === "object" ? (plan as Record<string, unknown>) : {};
  const expiresAt = typeof p.expiresAt === "number" && Number.isFinite(p.expiresAt) ? p.expiresAt : undefined;
  const now = Date.now();
  // A start that isn't a time Parley can keep is refused, rather than made into a link with no time.
  const startsAt = p.startsAt === undefined ? undefined : (checkedStart(now, p.startsAt) ?? null);
  if (startsAt === null) return Promise.resolve(failure("calls.badStart"));
  if (expiresAt !== undefined && expiresAt < now) return Promise.resolve(failure("calls.badExpiry"));
  // The count of recent links, the insert and the log entry are one write, so the limit holds under concurrency.
  return tx(async (): Promise<MadeLink> => {
    const recent = await one<{ n: number }>("SELECT COUNT(*) AS n FROM call_links WHERE creator_id = ? AND created_at > ?", [userId, Date.now() - 3_600_000]);
    if ((recent?.n ?? 0) >= 30) return failure("calls.tooManyLinks");
    const { row, token } = await insertLink(userId, media, approval === true, typeof until === "number" ? until : undefined, { expiresAt, startsAt });
    await upsertLinkLog(row, userId);
    return { ok: true, linkId: row.id, token, expiresAt: row.expires_at, media, ...(row.starts_at ? { startsAt: row.starts_at } : {}) };
  });
}

export interface LinkPerson {
  id: string;
  name: string;
  hue: number;
  photo: string;
}

// `startsAt`: the link was made for a call at that time. `locked`: its maker locked the room, so nobody new can come in now.
export type CallLinkPreview =
  | {
      state: "open";
      linkId: string;
      media: CallMedia;
      creator: LinkPerson;
      mine: boolean;
      expiresAt: number;
      inCall: LinkPerson[];
      full: boolean;
      max: number;
      approval: boolean;
      guest?: boolean;
      startsAt?: number;
      locked?: boolean;
    }
  | { state: "expired" | "ended" | "invalid"; creatorName: string };

const person = (u: User): LinkPerson => ({ id: u.id, name: u.name, hue: u.hue, photo: u.photo });

// What the page behind a call link shows before joining: who made it, the kind of call, and who's in it now.
async function callLinkPreview$impl(viewerId: string, token: string): Promise<CallLinkPreview> {
  const row = await linkByToken(token);
  if (!row) return { state: "invalid", creatorName: "" };
  const state = linkState(row);
  const creator = await userFor(viewerId, row.creator_id);
  if (state !== "open" || !creator) return { state: state === "open" ? "invalid" : state, creatorName: creator?.name ?? "" };
  const grp = groupsByChat.get(row.id);
  const inCall: LinkPerson[] = [];
  if (grp) {
    for (const id of grp.members.keys()) {
      const u = await userFor(viewerId, id);
      if (u) inCall.push(person(u));
    }
  }
  return {
    state,
    linkId: row.id,
    media: row.media,
    creator: person(creator),
    mine: row.creator_id === viewerId,
    expiresAt: row.expires_at,
    inCall,
    full: inCall.length >= callMax() && !inCall.some((p) => p.id === viewerId),
    max: callMax(),
    approval: row.approval,
    ...(row.starts_at ? { startsAt: row.starts_at } : {}),
    ...(grp?.locked && row.creator_id !== viewerId ? { locked: true } : {}),
  };
}

// Opening a working link makes the person its guest, which is what lets them into its room.
async function openCallLink$impl(userId: string, token: string): Promise<LinkResult<{ linkId: string }>> {
  const row = await linkByToken(token);
  if (!row) return failure("calls.linkInvalid");
  const refused = linkRefusal(linkState(row));
  if (refused) return failure(refused);
  if ((await isBlocked(row.creator_id, userId)) || (await isBlocked(userId, row.creator_id))) return failure("calls.cantJoin");
  await tx(async () => {
    await addGuest(row, userId);
    // The guest's call log names who made the link.
    if (row.creator_id !== userId) await introduce(userId, [row.creator_id]);
    // The guest's call log gets a "Call link" entry, dated when they opened it.
    await upsertLinkLog(row, userId, row.creator_id === userId ? undefined : { at: Date.now() });
  });
  return { ok: true, linkId: row.id };
}

export type CallLinkRoomInfo =
  | { ok: true; linkId: string; media: CallMedia; creator: LinkPerson; mine: boolean; expiresAt: number; approval: boolean; startsAt?: number; locked?: boolean }
  | Failure;

// What the room screen needs before it joins, or why this person can't be in it.
async function callLinkRoomInfo$impl(userId: string, linkId: string): Promise<CallLinkRoomInfo> {
  const row = await linkById(linkId);
  if (!row || !(await hasAccess(row, userId))) return failure("calls.openLinkFirst");
  const refused = linkRefusal(linkState(row));
  if (refused) return failure(refused);
  const creator = await userFor(userId, row.creator_id);
  if (!creator) return failure("calls.linkGone");
  return {
    ok: true,
    linkId: row.id,
    media: row.media,
    creator: person(creator),
    mine: row.creator_id === userId,
    expiresAt: row.expires_at,
    approval: row.approval,
    ...(row.starts_at ? { startsAt: row.starts_at } : {}),
    ...(groupsByChat.get(row.id)?.locked ? { locked: true } : {}),
  };
}

// Joins the link's room, opening it if nobody is in it yet. Refused without the link, or once it has stopped working.
async function joinCallLink$impl(userId: string, linkId: string, plain: boolean, tab?: unknown): Promise<GroupJoin> {
  const row = await linkById(linkId);
  if (!row || !(await hasAccess(row, userId))) return failure("calls.openLink");
  const refused = linkRefusal(linkState(row));
  if (refused) return failure(refused);
  let grp = groupsByChat.get(row.id);
  if (!grp) {
    if (busy(userId)) return failure("calls.busy");
    grp = openLinkRoom(row, userId);
  }
  grp.link = row;
  const out = await enterRoom(grp, userId, plain === true, tabOf(tab));
  if (!out.ok && grp.members.size === 0) {
    groupsByChat.delete(grp.chatId);
    if (grp.expiry) clearTimeout(grp.expiry);
  }
  return out;
}

// A call link's room, open and waiting for people (or the one already open).
function openLinkRoom(row: CallLinkRow, startedBy: string): LiveGroup {
  const open = groupsByChat.get(row.id);
  if (open) return open;
  const room: LiveGroup = {
    id: randomUUID(),
    chatId: row.id,
    link: row,
    media: row.media,
    startedBy,
    startedAt: Date.now(),
    answeredAt: null,
    members: new Map(),
    // A plain browser that joins first makes it mesh (enterRoom); until then it's the media server's.
    mode: "sfu",
    attended: new Set(),
    invited: new Set(),
    missed: new Set(),
    declined: new Set(),
    timer: null,
    expiry: null,
    graces: new Map(),
    admitted: new Set(),
    removed: new Set(),
    guestsOnly: null,
    voiceChat: false,
    locked: false,
  };
  closeAtExpiry(room, row.expires_at);
  groupsByChat.set(row.id, room);
  return room;
}

// The room closes when its link stops working. A timer can wait at most about 24 days (a longer one fires at once), and a link
// can work for up to two years, so a far end is waited for in steps.
const TIMER_MAX_MS = 2_000_000_000;
function closeAtExpiry(room: LiveGroup, at: number) {
  const left = at - Date.now();
  room.expiry = setTimeout(
    () => {
      if (groupsByChat.get(room.chatId) !== room) return;
      if (left > TIMER_MAX_MS) closeAtExpiry(room, at);
      else void finishGroup(room, "expired");
    },
    Math.max(0, Math.min(left, TIMER_MAX_MS)),
  );
}

// Adds people to a one-to-one call, as WhatsApp's add-people button does. The call moves to a room of its own (a call
// link that only the people in it hold, so it stays out of every group), both people in it are moved there, and the people
// added are rung. The one-to-one call is logged as answered, up to the move.
async function addToCall$impl(actor: string, callId: string, invitees: unknown): Promise<LinkResult<{ linkId: string }>> {
  const call = live.get(callId);
  if (!call || !call.answeredAt) return failure("calls.ended");
  const other = partyOf(call, actor);
  if (!other) return failure("calls.notYours");
  const ids = Array.isArray(invitees) ? [...new Set(invitees.filter((x): x is string => typeof x === "string" && x !== actor && x !== other))].slice(0, callMax() - 2) : [];
  if (ids.length === 0) return failure("calls.notYours");
  // Someone whose call filtering would screen or silence the actor's call (or a supervised teen's, lib/family.ts) is added but
  // not rung: they find a missed call link in Calls, as a silenced one-to-one call leaves a missed call.
  const quiet = new Set<string>();
  for (const id of ids) {
    if (!(await userRow(id))) return failure("calls.notOnParley");
    if ((await isBlocked(id, actor)) || (await isBlocked(actor, id))) return failure("calls.blocked");
    if ((await screensCallFrom(id, actor)) || (await silencesCallFrom(id, actor))) quiet.add(id);
  }
  // Adding people rings them, so it counts as calling them (startCall's limits).
  for (const id of ids) if (!takeTurn(`call-to:${actor}:${id}`, 8, 600_000) || !takeTurn(`call-from:${actor}`, 60, 3_600_000)) return failure("channels.tooMany");
  // The checks above waited on the database: the call may have ended meanwhile.
  if (live.get(callId) !== call) return failure("calls.ended");
  const now = Date.now();
  const row = await tx(async () => {
    const { row } = await insertLink(actor, call.media);
    await upsertLinkLog(row, actor);
    for (const id of [other, ...ids]) {
      await addGuest(row, id);
      await upsertLinkLog(row, id, { at: now });
    }
    return row;
  });
  // People who share no chat get each other's profile (as their privacy allows), so the tiles show names.
  await introduce(other, ids);
  for (const id of ids) await introduce(id, [actor, other]);
  const grp = openLinkRoom(row, actor);
  // The one-to-one call ends here, and both people's browsers move to the room.
  if (call.timer) clearTimeout(call.timer);
  if (call.graceTimer) clearTimeout(call.graceTimer);
  live.delete(call.id);
  await tx(() => logCall(call, "answered", Math.round((now - (call.answeredAt ?? now)) / 1000)));
  callEvent(other, { kind: "upgrade", callId: call.id, linkId: row.id });
  for (const id of ids) {
    if (inGroupCall(id) || quiet.has(id)) continue;
    const from = await userFor(id, actor);
    if (!from) continue;
    grp.invited.add(id);
    const online = await isOnline(id);
    if (online) groupEvent(id, { kind: "invite", callId: grp.id, chatId: row.id, chatName: from.name, chatHue: from.hue, from, media: grp.media, inCall: [actor, other], room: "link" });
    else grp.missed.add(id);
    if (!online || !(await isAttentive(id))) await alertGroupCall(id, from.name, row.id, from.name);
    // Unanswered, the ring stops: they're told the call is over for them (it isn't for the room).
    setTimeout(() => {
      if (groupsByChat.get(row.id) !== grp || grp.members.has(id) || !grp.invited.delete(id)) return;
      grp.missed.delete(id);
      groupEvent(id, { kind: "ended", callId: grp.id, reason: "timeout" });
    }, RING_MS);
  }
  return { ok: true, linkId: row.id };
}

// The person who made the link revokes it. It stops working at once, and a call going on through it
// ends for everyone in it. Everyone's call log shows it as revoked.
async function revokeCallLink$impl(userId: string, linkId: string): Promise<LinkResult> {
  const row = await linkById(linkId);
  if (!row || row.creator_id !== userId) return failure("calls.onlyCreator");
  if (row.ended_at) return { ok: true };
  const ended: CallLinkRow = { ...row, ended_at: Date.now() };
  await endLink(row.id, ended.ended_at!);
  const grp = groupsByChat.get(row.id);
  if (grp) {
    grp.link = ended;
    await finishGroup(grp, "revoked");
  }
  await tx(async () => {
    for (const id of await audience(ended)) await upsertLinkLog(ended, id, undefined, id !== userId);
  });
  return { ok: true };
}

// Reached from the other machines through the live node (lib/server/live.ts). Each runs where its state is.
export const startCall = liveFn("calls.startCall", startCall$impl);
export const respondCall = liveFn("calls.respondCall", respondCall$impl);
export const endCall = liveFn("calls.endCall", endCall$impl);
export const relaySignal = liveFn("calls.relaySignal", relaySignal$impl);
export const moveCall = liveFn("calls.moveCall", moveCall$impl);
export const screenReason = liveFn("calls.screenReason", screenReason$impl);
export const connectionLost = liveFn("calls.connectionLost", connectionLost$impl);
export const connectionBack = liveFn("calls.connectionBack", connectionBack$impl);
export const liveGroupEventsFor = liveFn("calls.liveGroupEventsFor", liveGroupEventsFor$impl);
export const startGroupCall = liveFn("calls.startGroupCall", startGroupCall$impl);
export const joinGroupCall = liveFn("calls.joinGroupCall", joinGroupCall$impl);
export const leaveGroupCall = liveFn("calls.leaveGroupCall", leaveGroupCall$impl);
export const mediaRoom = liveFn("calls.mediaRoom", mediaRoom$impl);
export const mediaTransport = liveFn("calls.mediaTransport", mediaTransport$impl);
export const mediaConnect = liveFn("calls.mediaConnect", mediaConnect$impl);
export const mediaRestartIce = liveFn("calls.mediaRestartIce", mediaRestartIce$impl);
export const mediaProduce = liveFn("calls.mediaProduce", mediaProduce$impl);
export const mediaConsume = liveFn("calls.mediaConsume", mediaConsume$impl);
export const mediaLayer = liveFn("calls.mediaLayer", mediaLayer$impl);
export const setGroupState = liveFn("calls.setGroupState", setGroupState$impl);
export const ringGroupMember = liveFn("calls.ringGroupMember", ringGroupMember$impl);
export const groupKey = liveFn("calls.groupKey", groupKey$impl);
export const groupSignal = liveFn("calls.groupSignal", groupSignal$impl);
export const createCallLink = liveFn("calls.createCallLink", createCallLink$impl);
export const callLinkPreview = liveFn("calls.callLinkPreview", callLinkPreview$impl);
export const openCallLink = liveFn("calls.openCallLink", openCallLink$impl);
export const callLinkRoomInfo = liveFn("calls.callLinkRoomInfo", callLinkRoomInfo$impl);
export const joinCallLink = liveFn("calls.joinCallLink", joinCallLink$impl);
export const addToCall = liveFn("calls.addToCall", addToCall$impl);
export const answerJoinRequest = liveFn("calls.answerJoinRequest", answerJoinRequest$impl);
export const cancelJoinRequest = liveFn("calls.cancelJoinRequest", cancelJoinRequest$impl);
export const setLinkApproval = liveFn("calls.setLinkApproval", setLinkApproval$impl);
export const admitAll = liveFn("calls.admitAll", admitAll$impl);
export const lockCallRoom = liveFn("calls.lockCallRoom", lockCallRoom$impl);
export const removeFromCall = liveFn("calls.removeFromCall", removeFromCall$impl);
export const callLinkPreviewForGuest = liveFn("calls.callLinkPreviewForGuest", callLinkPreviewForGuest$impl);
export const linkForGuest = liveFn("calls.linkForGuest", linkForGuest$impl);
export const guestLeaving = liveFn("calls.guestLeaving", guestLeaving$impl);
export const sharesCall = liveFn("calls.sharesCall", sharesCall$impl);
export const inAnyCall = liveFn("calls.inAnyCall", inAnyCall$impl);
export const screenShareRisk = liveFn("calls.screenShareRisk", screenShareRisk$impl);
export const revokeCallLink = liveFn("calls.revokeCallLink", revokeCallLink$impl);
