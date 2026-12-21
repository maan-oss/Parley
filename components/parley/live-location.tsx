"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { ARRIVE_ACCURACY_M, ARRIVE_WITHIN_M, LIVE_EVERY_MS, liveState, metersBetween } from "@/lib/message-meta";
import { serverNow } from "@/lib/clock";
import { findMessage } from "@/lib/e2e/flow";
import { hasNativePlugin } from "@/lib/native/plugin";
import type { NativeShareInfo } from "@/lib/native/location-service";
import type { Message, State } from "@/lib/types";
import { useAppRouter } from "./app-nav";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { spaced } from "@/lib/account-space";
import { LIVE_SHARES_KEY } from "./live-location-host";

// Live location, on the sharing device. The device that started a share keeps sending its position: at most every 15
// seconds, when it has moved, or once a minute to show it's still live. It stops at the share's end time, or when the
// person stops sharing from any device. Which shares this device started is remembered here, so a reload carries on.
//
// Where the positions come from:
// - In a browser, from the page's own watch on the position, so the share runs while Parley is open there. Where the
//   browser has a Wake Lock, the screen is kept on while it shares, since a phone that locks stops the page.
// - In the Android app, from ParleyLocationService (lib/native/location-service.ts), which keeps finding them in the
//   background and with the screen off. Each one is still sealed here, in the page, before it leaves.
//
// "Until I arrive": a share with a destination (meta.dest, sealed in its payload) stops by itself once a position is within
// ARRIVE_WITHIN_M of it, and the device posts a sealed arrival note in the chat (meta.arrived) before it stops the share.

const ARRIVED_KEY = "parley.liveArrived";
const HEARTBEAT_MS = 60_000;

function readList(key: string): string[] {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(spaced(key)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, ids: string[]) {
  try {
    globalThis.localStorage?.setItem(spaced(key), JSON.stringify(ids.slice(-20)));
  } catch {
    // Not remembered after a reload; this page still shares until it closes.
  }
}

const readShares = () => readList(LIVE_SHARES_KEY);

export function rememberLiveShare(id: string) {
  writeList(LIVE_SHARES_KEY, [...readShares().filter((x) => x !== id), id]);
}

export function forgetLiveShare(id: string) {
  writeList(LIVE_SHARES_KEY, readShares().filter((x) => x !== id));
}

// Check in (location-sheet.tsx): the held message that tells them if a share with a destination hasn't arrived by its time,
// by share: "share id|held message id". Arriving, or stopping the share, takes the message back before it goes.
const CHECK_INS_KEY = "parley.checkIns";
export function rememberCheckIn(shareId: string, heldId: string) {
  writeList(CHECK_INS_KEY, [...readList(CHECK_INS_KEY).filter((x) => !x.startsWith(`${shareId}|`)), `${shareId}|${heldId}`]);
}
export function takeBackCheckIn(shareId: string) {
  const all = readList(CHECK_INS_KEY);
  const mine = all.filter((x) => x.startsWith(`${shareId}|`));
  if (!mine.length) return;
  writeList(CHECK_INS_KEY, all.filter((x) => !x.startsWith(`${shareId}|`)));
  void import("@/app/actions").then(({ cancelScheduledMessage }) => {
    for (const x of mine) void cancelScheduledMessage(x.slice(shareId.length + 1));
  });
}

// Whether this browser can keep the screen on while it shares (the share sheet says so).
export function canKeepScreenOn(): boolean {
  return typeof navigator !== "undefined" && "wakeLock" in navigator;
}

// Two tabs of the same browser both share (they read the same list): only one of them posts the arrival note. The claim is
// kept in this browser's storage, taken under a Web Lock where there is one, so two tabs seeing the same position at once
// can't both take it.
async function claimArrival(id: string): Promise<boolean> {
  const claim = () => {
    const ids = readList(ARRIVED_KEY);
    if (ids.includes(id)) return false;
    writeList(ARRIVED_KEY, [...ids, id]);
    return true;
  };
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks) return claim();
  try {
    return await locks.request("parley-live-arrival", () => claim());
  } catch {
    return claim();
  }
}

type Position = { lat: number; lng: number; accuracy: number };

// This device's shares that are still running, with what the sharing needs of each.
function liveSharesOf(state: State, ids: string[], now: number): Message[] {
  return ids.map((id) => findMessage(state, id)).filter((m): m is Message => !!m && !m.deleted && liveState(m.meta, now) === "live");
}

export function LiveLocationSharer() {
  const { state, act, toast, uid, confirmed } = useApp();
  // Words are put together when they are used, in the language of the moment, without restarting the watch.
  const { t, format } = useI18n();
  const router = useAppRouter();
  const meId = state.me.id;

  // Bumped when a share reaches its end time, so the watch below stops.
  const [epoch, setEpoch] = useState(0);
  // This device's shares that haven't been stopped, by id. Recomputed as messages change.
  const activeKey = useMemo(() => {
    void epoch;
    const mine = new Set(typeof window === "undefined" ? [] : readShares());
    if (!mine.size) return "";
    const ids: string[] = [];
    for (const list of Object.values(state.messages)) {
      for (const m of list) {
        if (m.senderId === meId && mine.has(m.id) && !m.deleted && m.meta.live && !m.meta.live.ended) ids.push(m.id);
      }
    }
    return ids.sort().join(",");
  }, [state.messages, meId, epoch]);

  const last = useRef(new Map<string, { lat: number; lng: number; at: number }>());
  const latest = useRef<Position | null>(null);
  const arrived = useRef(new Set<string>());
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Sends the newest position to each running share that is due one.
  const sendAll = useEffectEvent((ids: string[], force: boolean) => {
    const pos = latest.current;
    if (!pos) return;
    const now = Date.now();
    for (const id of ids) {
      const m = findMessage(stateRef.current, id);
      if (!m || liveState(m.meta, now) !== "live" || arrived.current.has(id)) {
        if (m && m.meta.live && (m.meta.live.ended || now >= m.meta.live.until)) {
          forgetLiveShare(id);
          // Stopped by hand before arriving: they aren't told later that you didn't arrive.
          if (m.meta.live.ended && !arrived.current.has(id)) takeBackCheckIn(id);
        }
        continue;
      }
      const prev = last.current.get(id) ?? { lat: m.meta.lat ?? 0, lng: m.meta.lng ?? 0, at: m.meta.live?.at ?? 0 };
      const since = now - prev.at;
      const moved = Math.abs(prev.lat - pos.lat) > 1e-6 || Math.abs(prev.lng - pos.lng) > 1e-6;
      if (since < LIVE_EVERY_MS - 500) continue;
      if (!moved && !force && since < HEARTBEAT_MS) continue;
      last.current.set(id, { lat: pos.lat, lng: pos.lng, at: now });
      act({ type: "liveLocation", messageId: id, lat: pos.lat, lng: pos.lng, at: now });
    }
  });

  // A share has reached its destination: its last position (wherever it was found), the arrival note, then the stop, in that
  // order, so the people watching see "Arrived" rather than a share that just ended. `at` is when it was within reach, which
  // for one the Android service saw while the page wasn't running is earlier than now.
  const arrive = useEffectEvent((id: string, pos: { lat: number; lng: number }, at: number) => {
    if (arrived.current.has(id)) return;
    const m = findMessage(stateRef.current, id);
    const dest = m?.meta.dest;
    if (!m || m.deleted || !m.meta.live || m.meta.live.ended || !dest) return;
    arrived.current.add(id);
    void claimArrival(id).then((ours) => {
      if (!ours) return;
      const now = Date.now();
      act({ type: "liveLocation", messageId: id, lat: pos.lat, lng: pos.lng, at: now });
      const chat = stateRef.current.chats.find((c) => c.id === m.chatId);
      if (chat && !chat.exited) {
        const note: Message = {
          id: uid(),
          chatId: m.chatId,
          senderId: stateRef.current.me.id,
          kind: "location",
          body: "",
          meta: { ...(dest.name ? { place: dest.name } : {}), lat: dest.lat, lng: dest.lng, arrived: { share: id, at: Math.min(at, now), from: m.createdAt } },
          replyToId: null,
          forwarded: false,
          createdAt: serverNow(),
          ticks: "sending",
          starred: false,
          deleted: false,
          edited: false,
          reactions: {},
        };
        act({ type: "insert", message: note, bumpUnread: false });
      }
      act({ type: "liveStop", messageId: id, at: now });
      forgetLiveShare(id);
      takeBackCheckIn(id);
      setEpoch((e) => e + 1);
    });
  });

  // A new position, from the browser or the Android service: a share with a destination may have arrived, and the rest
  // get it if they are due. A rough fix (a computer's Wi-Fi guess) never counts as arriving.
  const onPosition = useEffectEvent((ids: string[], pos: Position, at = Date.now()) => {
    latest.current = pos;
    for (const id of ids) {
      const dest = findMessage(stateRef.current, id)?.meta.dest;
      if (dest && metersBetween(pos, dest) <= ARRIVE_WITHIN_M && pos.accuracy <= ARRIVE_ACCURACY_M) arrive(id, pos, at);
    }
    sendAll(ids, false);
  });

  // Stop on the Android notification: every share of this device ends.
  const stopAll = useEffectEvent(() => {
    const now = Date.now();
    for (const id of readShares()) {
      const m = findMessage(stateRef.current, id);
      if (m && m.senderId === stateRef.current.me.id && m.meta.live && !m.meta.live.ended && now < m.meta.live.until) act({ type: "liveStop", messageId: id, at: now });
      forgetLiveShare(id);
    }
    setEpoch((e) => e + 1);
  });

  // What the Android notification says: the chat (or how many), and until when or where to.
  const noticeOf = useEffectEvent((shares: Message[]): NativeShareInfo => {
    const s = stateRef.current;
    const first = shares[0];
    const chatName = s.chats.find((c) => c.id === first.chatId)?.name ?? "";
    const chats = new Set(shares.map((m) => m.chatId)).size;
    const dest = shares.length === 1 ? first.meta.dest : undefined;
    const pos = latest.current;
    const text = dest
      ? pos
        ? dest.name
          ? t("thread.location.toGoPlace", { distance: format.distance(metersBetween(pos, dest)), place: dest.name })
          : t("thread.location.toGo", { distance: format.distance(metersBetween(pos, dest)) })
        : dest.name
          ? t("thread.location.notify.untilArrivePlace", { place: dest.name })
          : t("thread.location.notify.untilArrive")
      : t("thread.location.liveUntil", { time: format.clock(Math.max(...shares.map((m) => m.meta.live?.until ?? 0))) });
    return {
      shares: shares.map((m) => ({ id: m.id, chatId: m.chatId, until: m.meta.live?.until ?? 0, ...(m.meta.dest ? { dest: { lat: m.meta.dest.lat, lng: m.meta.dest.lng } } : {}) })),
      title: chats > 1 ? t("thread.location.notify.titleMany", { count: chats }) : t("thread.location.notify.title", { chat: chatName }),
      text,
      hidden: t("thread.location.notify.hidden"),
      stop: t("thread.location.stop"),
      channel: t("thread.location.notify.channel"),
      paused: t("thread.location.notify.paused"),
      radius: ARRIVE_WITHIN_M,
      accuracy: ARRIVE_ACCURACY_M,
    };
  });

  const openChat = useEffectEvent((chatId: string) => router.push(`/chats/${chatId}`));
  const warnOff = useEffectEvent(() => toast(t("errors.location.off")));

  // The Android app: what happened while the page wasn't running (a Stop on the notification, an arrival, the newest
  // position) is taken once when the page starts and each time it comes back into view.
  const native = typeof window !== "undefined" && hasNativePlugin("ParleyLocation", "android");
  useEffect(() => {
    if (!native) return;
    let alive = true;
    const take = () => {
      void import("@/lib/native/location-service").then(async (mod) => {
        const pending = await mod.takePending();
        if (!alive) return;
        if (pending.stopped) stopAll();
        const now = Date.now();
        const ids = liveSharesOf(stateRef.current, readShares(), now).map((m) => m.id);
        for (const a of pending.arrived) arrive(a.id, a, a.at);
        if (pending.position) onPosition(ids, pending.position, pending.position.at);
      });
    };
    take();
    const onShow = () => {
      if (document.visibilityState === "visible") take();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [native]);

  // Whether this page has the Android service running: null until it has said, since a service started before a reload may
  // still be running for a share that has since ended (stopped once the state is the server's, so a share still loading
  // doesn't stop it).
  const nativeOn = useRef<boolean | null>(null);
  const noticeSig = useRef("");
  useEffect(() => {
    const now = Date.now();
    const untilOf = (id: string) => findMessage(stateRef.current, id)?.meta.live?.until ?? 0;
    const all = activeKey ? activeKey.split(",") : [];
    for (const id of all) if (untilOf(id) <= now) forgetLiveShare(id);
    const ids = all.filter((id) => untilOf(id) > now && !arrived.current.has(id));
    if (!ids.length) {
      if (native && (nativeOn.current === true || (nativeOn.current === null && confirmed))) {
        nativeOn.current = false;
        noticeSig.current = "";
        void import("@/lib/native/location-service").then((mod) => mod.stopLocationService());
      }
      return;
    }
    let alive = true;
    const cleanups: (() => void)[] = [];
    // Stops on time even if nothing else changes.
    const endTimer = window.setTimeout(() => setEpoch((e) => e + 1), Math.min(...ids.map(untilOf)) - now + 200);
    cleanups.push(() => window.clearTimeout(endTimer));

    if (native) {
      void import("@/lib/native/location-service").then((mod) => {
        if (!alive) return;
        // Starts the service, or changes what its notification says when that has changed (the distance left, mostly). A
        // start the phone refused is tried again with the next position.
        const say = async () => {
          const shares = liveSharesOf(stateRef.current, ids, Date.now());
          if (!alive || !shares.length) return;
          const info = noticeOf(shares);
          const sig = JSON.stringify(info);
          if (nativeOn.current && sig === noticeSig.current) return;
          noticeSig.current = sig;
          if (nativeOn.current) await mod.updateLocationService(info);
          else nativeOn.current = await mod.startLocationService(info);
        };
        cleanups.push(
          mod.onLocationServiceEvent((e) => {
            if (e.kind === "position") {
              onPosition(ids, e.position, e.position.at);
              void say();
            } else if (e.kind === "arrived") arrive(e.arrival.id, e.arrival, e.arrival.at);
            else if (e.kind === "stop") stopAll();
            else if (e.kind === "open") openChat(e.chatId);
          }),
        );
        void say();
      });
      // A heartbeat once a minute, so a share whose sharer stands still still shows as live.
      const tick = window.setInterval(() => sendAll(ids, false), LIVE_EVERY_MS);
      cleanups.push(() => window.clearInterval(tick));
    } else if (navigator.geolocation) {
      let warned = false;
      const watch = navigator.geolocation.watchPosition(
        (p) => onPosition(ids, { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy || 0 }),
        (err) => {
          if (warned || err.code !== err.PERMISSION_DENIED) return;
          warned = true;
          warnOff();
        },
        { enableHighAccuracy: true, maximumAge: 5_000, timeout: 30_000 },
      );
      const tick = window.setInterval(() => sendAll(ids, false), LIVE_EVERY_MS);
      cleanups.push(() => {
        navigator.geolocation.clearWatch(watch);
        window.clearInterval(tick);
      });
      // The screen stays on while this page shares, where the browser allows it: a phone that locks stops the page, and the
      // share with it. The lock lapses whenever the page is hidden, so it is taken again each time it shows.
      if (canKeepScreenOn()) {
        let lock: WakeLockSentinel | null = null;
        const hold = () => {
          if (document.visibilityState !== "visible" || lock) return;
          navigator.wakeLock.request("screen").then(
            (l) => {
              if (!alive) {
                void l.release();
                return;
              }
              lock = l;
              l.addEventListener("release", () => {
                if (lock === l) lock = null;
              });
            },
            () => {
              // Refused (a battery saver, or the page lost focus): the share goes on while the screen stays on by itself.
            },
          );
        };
        hold();
        document.addEventListener("visibilitychange", hold);
        cleanups.push(() => {
          document.removeEventListener("visibilitychange", hold);
          void lock?.release();
          lock = null;
        });
      }
    }
    return () => {
      alive = false;
      for (const c of cleanups.splice(0)) c();
    };
  }, [activeKey, native, confirmed]);

  return null;
}
