"use client";

// Where live shares are, for the live bubble (messages.tsx), the chat's Live now map (live-now.tsx) and the share sheet.
// A share's latest position is sealed (meta.liveCipher) and opens with the share's key, which the message carries; until it
// opens there is no point, so nothing is drawn. A pin, or a share from before positions were sealed, has its point in
// meta.lat and meta.lng.
import { useEffect, useMemo, useState } from "react";
import { openWith } from "@/lib/e2e/secret";
import { isPoint, liveState } from "@/lib/message-meta";
import type { LatLng } from "@/lib/google-maps";
import type { Id, Message, Meta } from "@/lib/types";

async function openPoint(meta: Pick<Meta, "liveCipher" | "key">): Promise<LatLng | null> {
  if (!meta.liveCipher || !meta.key) return null;
  const p = await openWith<LatLng>(meta.key, meta.liveCipher);
  return isPoint(p) ? { lat: p.lat, lng: p.lng } : null;
}

function plainPoint(meta: Meta): LatLng | null {
  return typeof meta.lat === "number" && typeof meta.lng === "number" ? { lat: meta.lat, lng: meta.lng } : null;
}

export function useLivePoint(meta: Meta): LatLng | null {
  const sealed = meta.liveCipher;
  const key = meta.key;
  const [opened, setOpened] = useState<{ sealed: string; point: LatLng | null } | null>(null);
  useEffect(() => {
    if (!sealed || !key) return;
    let alive = true;
    void openPoint({ liveCipher: sealed, key }).then((point) => {
      if (alive) setOpened({ sealed, point });
    });
    return () => {
      alive = false;
    };
  }, [sealed, key]);
  // The point last opened stays on screen while the next one opens, so the map doesn't blink between positions.
  if (sealed) return key ? (opened?.point ?? null) : null;
  return plainPoint(meta);
}

// The points of several shares at once, by message id, for one map of them all.
export function useLivePoints(shares: Message[]): Record<Id, LatLng | null> {
  const sig = shares.map((m) => `${m.id}|${m.meta.liveCipher ?? ""}|${m.meta.lat ?? ""},${m.meta.lng ?? ""}`).join(";");
  const [opened, setOpened] = useState<Record<Id, LatLng | null>>({});
  useEffect(() => {
    let alive = true;
    void Promise.all(shares.map(async (m) => [m.id, m.meta.liveCipher ? await openPoint(m.meta) : plainPoint(m.meta)] as const)).then((rows) => {
      if (!alive) return;
      setOpened((prev) => {
        const next: Record<Id, LatLng | null> = {};
        // A sealed point that doesn't open (yet) keeps the one before it.
        for (const [id, point] of rows) next[id] = point ?? prev[id] ?? null;
        return next;
      });
    });
    return () => {
      alive = false;
    };
    // `sig` names every part of the shares that changes a point.
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return opened;
}

// The live shares going on in a chat now: each sharer's newest one that is still running, newest update first.
export function runningShares(messages: Message[] | undefined, now: number): Message[] {
  const bySender = new Map<Id, Message>();
  for (const m of messages ?? []) {
    if (m.deleted || m.kind !== "location" || !m.meta.live || liveState(m.meta, now) !== "live") continue;
    const before = bySender.get(m.senderId);
    if (!before || before.createdAt < m.createdAt) bySender.set(m.senderId, m);
  }
  return [...bySender.values()].sort((a, b) => (b.meta.live?.at ?? 0) - (a.meta.live?.at ?? 0));
}

export function useRunningShares(messages: Message[] | undefined, now: number | null): Message[] {
  return useMemo(() => (now === null ? [] : runningShares(messages, now)), [messages, now]);
}

// The arrival note a share left in its chat, if it arrived.
export function arrivalOf(messages: Message[] | undefined, shareId: Id): Message | undefined {
  return messages?.find((m) => !m.deleted && m.kind === "location" && m.meta.arrived?.share === shareId);
}

// The compass direction from one point to another, in degrees clockwise from north.
export function bearing(from: LatLng, to: LatLng): number {
  const rad = Math.PI / 180;
  const y = Math.sin((to.lng - from.lng) * rad) * Math.cos(to.lat * rad);
  const x = Math.cos(from.lat * rad) * Math.sin(to.lat * rad) - Math.sin(from.lat * rad) * Math.cos(to.lat * rad) * Math.cos((to.lng - from.lng) * rad);
  return (Math.atan2(y, x) / rad + 360) % 360;
}

// Points laid out on the drawn map (map-art.tsx), which has no real streets: their true directions and distances from one
// another, scaled to fit a box of w × h with `pad` to spare, never closer in than `minSpan` metres across. Offsets in pixels
// from the box's middle, by key, and the scale (pixels a metre) so a caller can draw more at the same scale.
export function layOut(points: Record<string, LatLng>, w: number, h: number, pad: number, minSpan: number): { at: Record<string, { x: number; y: number }>; scale: number; middle: LatLng | null } {
  const list = Object.values(points);
  if (!list.length) return { at: {}, scale: 1, middle: null };
  const lats = list.map((p) => p.lat);
  const lngs = list.map((p) => p.lng);
  const middle = { lat: (Math.min(...lats) + Math.max(...lats)) / 2, lng: (Math.min(...lngs) + Math.max(...lngs)) / 2 };
  const perLng = 111_320 * Math.cos((middle.lat * Math.PI) / 180);
  const perLat = 110_574;
  const spanX = Math.max(minSpan, (Math.max(...lngs) - Math.min(...lngs)) * perLng);
  const spanY = Math.max(minSpan, (Math.max(...lats) - Math.min(...lats)) * perLat);
  const scale = Math.min((w - 2 * pad) / spanX, (h - 2 * pad) / spanY);
  const at: Record<string, { x: number; y: number }> = {};
  for (const [key, p] of Object.entries(points)) at[key] = { x: (p.lng - middle.lng) * perLng * scale, y: -(p.lat - middle.lat) * perLat * scale };
  return { at, scale, middle };
}
