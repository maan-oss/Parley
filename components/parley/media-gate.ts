"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Message, AutoMediaKind } from "@/lib/types";
import { downloadsOn, type Network } from "@/lib/auto-download";
import { mediaKey } from "@/lib/e2e/media";
import {
  deviceRead,
  deviceVersion,
  isOnDevice,
  markLoaded,
  noteMedia,
  prefetchMedia,
  progressOf,
  progressVersionNow,
  subscribeDevice,
  subscribeProgress,
  wasFreed,
  wasLoaded,
  type Progress,
} from "@/lib/media-cache";
import { usePrefs } from "./provider";

// Media auto-download (Settings → Your data → Media auto-download), as in WhatsApp: photos, audio, videos and documents
// from other people load by themselves on mobile data and on Wi-Fi as each list says. A file waits for a tap otherwise: it
// shows a tiny blurred picture of itself (sealed in its message) and its size, and loads when tapped. A file already on
// this device (lib/media-cache.ts) always shows, since it costs nothing. One taken off this device (Manage storage) doesn't
// load again by itself until it is tapped. Your own media shows unless you took it off this device.

type Connection = EventTarget & { type?: string };
const connection = (): Connection | undefined => (globalThis.navigator as (Navigator & { connection?: Connection }) | undefined)?.connection;

// Only some phone browsers say which network they're on (Chrome on Android, and the Android app). Everywhere else counts as
// Wi-Fi, as a computer almost always is.
function networkNow(): Network {
  return connection()?.type === "cellular" ? "mobile" : "wifi";
}

function subscribeNetwork(listener: () => void) {
  const c = connection();
  c?.addEventListener("change", listener);
  return () => c?.removeEventListener("change", listener);
}

export function useNetwork(): Network {
  return useSyncExternalStore(subscribeNetwork, networkNow, () => "wifi");
}

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
const AUTO_MAX_BYTES = 100 * 1024 * 1024;

// The files a message points to: its own file, its still frame, and each photo of an album.
export function mediaIdsOf(m: Pick<Message, "meta">): string[] {
  const srcs = [m.meta.src, m.meta.poster, ...(m.meta.items ?? []).map((i) => i.src)];
  const ids: string[] = [];
  for (const s of srcs) {
    const id = MEDIA_PATH.exec(s ?? "")?.[1];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

export interface MediaGate {
  // Whether the media is shown (and so fetched).
  show: boolean;
  // False in the server's render and the first one here, before this browser's lists are read: nothing is fetched yet,
  // and a placeholder shows quietly (no "tap to load"), since the media usually follows at once.
  ready: boolean;
  // Whether any of it is already on this device.
  onDevice: boolean;
  // Loads it now (a tap).
  load: () => void;
}

export function useMediaGate(m: Message, mine: boolean, kind: AutoMediaKind): MediaGate {
  const { settings, strangerChats } = usePrefs();
  // A supervised teen: media from people who aren't their contacts yet (a message request, a group on its safety card)
  // never loads by itself, whatever auto-download says (lib/family.ts). A tap still loads it.
  const stranger = strangerChats.has(m.chatId);
  const pref = settings.mediaAutoDownload[kind];
  const network = useNetwork();
  const ids = useMemo(() => mediaIdsOf(m), [m]);
  const key = ids.join(",");
  const ready = useSyncExternalStore(subscribeDevice, deviceRead, () => false);
  // Re-read whenever what this device keeps changes, or a message is tapped or taken off.
  const version = useSyncExternalStore(subscribeDevice, deviceVersion, () => -1);
  const onDevice = useMemo(() => version >= 0 && ids.some(isOnDevice), [version, ids]);
  const tapped = useMemo(() => version >= 0 && wasLoaded(m.id), [version, m.id]);
  const freed = useMemo(() => version >= 0 && wasFreed(m.id), [version, m.id]);
  // A file over 100 MB waits for a tap whatever the settings say, as in WhatsApp: it could be a 2 GB download.
  const size = useMediaSize(ids);
  const big = size !== null && size > AUTO_MAX_BYTES;
  const auto = (mine || (downloadsOn(pref, network) && !big && !stranger)) && !freed;
  const show = ready && (tapped || onDevice || auto);
  // Shown in a chat, its files are noted with the chat, so Manage storage can sort what is kept by chat.
  useEffect(() => {
    if (show && key && !m.meta.viewOnce) noteMedia(key.split(","), { c: m.chatId, m: m.id, k: m.kind });
  }, [show, key, m.chatId, m.id, m.kind, m.meta.viewOnce]);
  return { show, ready, onDevice, load: () => markLoaded(m.id) };
}

// How far the file's download has got, while the service worker is fetching it; undefined otherwise.
export function useDownloadProgress(id: string | undefined): Progress | undefined {
  const version = useSyncExternalStore(subscribeProgress, progressVersionNow, () => 0);
  return useMemo(() => (version >= 0 && id ? progressOf(id) : undefined), [version, id]);
}

// The plaintext size of a message's files, from the keys this browser holds (lib/e2e/media.ts), for a placeholder's
// "1.2 MB". Null until known, or when a key has no size (a file sent in one request).
const sizes = new Map<string, number | null>();
export function useMediaSize(ids: string[]): number | null {
  const key = ids.join(",");
  const [size, setSize] = useState<number | null>(() => sumKnown(ids));
  useEffect(() => {
    let live = true;
    const list = key ? key.split(",") : [];
    void Promise.all(
      list.map(async (id) => {
        if (!sizes.has(id)) sizes.set(id, (await mediaKey(id).catch(() => undefined))?.size ?? null);
        return sizes.get(id) ?? null;
      }),
    ).then((each) => {
      if (live) setSize(each.length && each.every((n) => typeof n === "number") ? each.reduce<number>((a, n) => a + (n ?? 0), 0) : null);
    });
    return () => {
      live = false;
    };
  }, [key]);
  return size;
}

function sumKnown(ids: string[]): number | null {
  if (!ids.length || !ids.every((id) => typeof sizes.get(id) === "number")) return null;
  return ids.reduce((a, id) => a + (sizes.get(id) ?? 0), 0);
}

// Whether an element has come near the screen (within a screen's height or so). It stays true once it has, so a file
// that started coming in finishes when it is scrolled away.
export function useNearScreen<T extends Element>(): [(el: T | null) => void, boolean] {
  const [el, setEl] = useState<T | null>(null);
  // Without IntersectionObserver (old browsers) everything counts as near.
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) setNear(true);
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [el, near]);
  return [setEl, near];
}

// Reads a file through once in the background while `on` (a video or a document that auto-download allows, or one that
// was tapped, once it is near the screen), unless this device already keeps it. The service worker keeps each part as it
// goes.
export function usePrefetch(src: string | undefined, on: boolean, kept: boolean) {
  useEffect(() => {
    if (!on || kept || !src || !MEDIA_PATH.test(src)) return;
    void prefetchMedia(src);
  }, [on, kept, src]);
}
