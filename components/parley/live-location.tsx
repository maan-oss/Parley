"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LIVE_EVERY_MS, liveState } from "@/lib/message-meta";
import { useT } from "./i18n";
import { useApp } from "./provider";
import { spaced } from "@/lib/account-space";

// Live location, on the sharing device. The browser that started a share keeps sending its position
// while Parley is open there: at most every 15 seconds, when it has moved, or once a minute to show it's
// still live. It stops at the share's end time, or when the person stops sharing from any device.
// Which shares this browser started is remembered here, so a reload carries on.

const KEY = "parley.liveShares";
const HEARTBEAT_MS = 60_000;

function readShares(): string[] {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(spaced(KEY)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeShares(ids: string[]) {
  try {
    globalThis.localStorage?.setItem(spaced(KEY), JSON.stringify(ids.slice(-20)));
  } catch {
    // Not remembered after a reload; this page still shares until it closes.
  }
}

export function rememberLiveShare(id: string) {
  writeShares([...readShares().filter((x) => x !== id), id]);
}

export function forgetLiveShare(id: string) {
  writeShares(readShares().filter((x) => x !== id));
}

export function LiveLocationSharer() {
  const { state, act, toast } = useApp();
  // The warning is worded when it's shown, in the language of the moment, without restarting the watch.
  const t = useT();
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);
  const meId = state.me.id;

  // Bumped when a share reaches its end time, so the watch below stops.
  const [epoch, setEpoch] = useState(0);
  // This browser's shares that haven't been stopped, by id. Recomputed as messages change.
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
  const latest = useRef<{ lat: number; lng: number } | null>(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const now = Date.now();
    const untilOf = (id: string) => Object.values(stateRef.current.messages).flat().find((x) => x.id === id)?.meta.live?.until ?? 0;
    const all = activeKey ? activeKey.split(",") : [];
    for (const id of all) if (untilOf(id) <= now) forgetLiveShare(id);
    const ids = all.filter((id) => untilOf(id) > now);
    if (!ids.length || !navigator.geolocation) return;
    let warned = false;

    const sendAll = (force: boolean) => {
      const pos = latest.current;
      if (!pos) return;
      const now = Date.now();
      for (const id of ids) {
        const m = Object.values(stateRef.current.messages).flat().find((x) => x.id === id);
        if (!m || liveState(m.meta, now) !== "live") {
          if (m && m.meta.live && (m.meta.live.ended || now >= m.meta.live.until)) forgetLiveShare(id);
          continue;
        }
        const prev = last.current.get(id) ?? { lat: m.meta.lat ?? 0, lng: m.meta.lng ?? 0, at: m.meta.live?.at ?? 0 };
        const since = now - prev.at;
        const moved = Math.abs(prev.lat - pos.lat) > 1e-6 || Math.abs(prev.lng - pos.lng) > 1e-6;
        if (since < LIVE_EVERY_MS - 500) continue;
        if (!moved && !force && since < HEARTBEAT_MS) continue;
        last.current.set(id, { ...pos, at: now });
        act({ type: "liveLocation", messageId: id, lat: pos.lat, lng: pos.lng, at: now });
      }
    };

    const watch = navigator.geolocation.watchPosition(
      (p) => {
        latest.current = { lat: p.coords.latitude, lng: p.coords.longitude };
        sendAll(false);
      },
      (err) => {
        if (warned || err.code !== err.PERMISSION_DENIED) return;
        warned = true;
        toast(tRef.current("errors.location.off"));
      },
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 30_000 },
    );
    const tick = window.setInterval(() => sendAll(false), LIVE_EVERY_MS);
    // Stops on time even if nothing else changes.
    const endTimer = window.setTimeout(() => setEpoch((e) => e + 1), Math.min(...ids.map(untilOf)) - now + 200);
    return () => {
      navigator.geolocation.clearWatch(watch);
      window.clearInterval(tick);
      window.clearTimeout(endTimer);
    };
  }, [activeKey, act, toast]);

  return null;
}
