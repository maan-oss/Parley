"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { AutoMediaKind, CallLog, Chat, ChatMediaDownload, Id, Message, State } from "@/lib/types";
import { waitReason, type MediaSource, type Network } from "@/lib/auto-download";
import { isRequest, knownSender, onSafetyCard } from "@/lib/requests";
import { nativeNetwork, subscribeNativeNetwork } from "@/lib/native/network";
import { mediaKey } from "@/lib/e2e/media";
import { sealedBytes } from "@/lib/e2e/chunks";
import {
  deviceFile,
  deviceRead,
  deviceVersion,
  downloadStateOf,
  isOnDevice,
  markLoaded,
  mediaIdsOf,
  noteMedia,
  prefetchMedia,
  progressOf,
  progressVersionNow,
  subscribeDevice,
  subscribeProgress,
  wasFreed,
  wasLoaded,
  type DownloadState,
  type Progress,
} from "@/lib/media-cache";
import { usePrefs } from "./provider";

// Media auto-download (Settings → Your data → Media auto-download), as in WhatsApp: photos, audio, videos and documents
// from other people load by themselves on mobile data, on Wi-Fi and while roaming as each list says. Media from someone
// who isn't your contact waits for a tap whatever the lists say (unless that is turned off), and each chat can say Always
// or Never for itself (lib/auto-download.ts, waitReason). A file that waits shows a tiny blurred picture of itself (sealed
// in its message) and its size, and loads when tapped. A file already on this device (lib/media-cache.ts) always shows,
// since it costs nothing. One taken off this device (Manage storage, or removed as old) doesn't load again by itself until
// it is tapped. Your own media shows unless you took it off this device.

type Connection = EventTarget & { type?: string };
const connection = (): Connection | undefined => (globalThis.navigator as (Navigator & { connection?: Connection }) | undefined)?.connection;

// The Android app says whether the phone is on mobile data and whether it is roaming (lib/native/network.ts). Otherwise
// only some phone browsers say which network they're on (Chrome on Android), and none says when it is roaming, so a phone
// there on mobile data counts as mobile data. Everywhere else counts as Wi-Fi, as a computer almost always is.
export function networkNow(): Network {
  const native = nativeNetwork();
  if (native) return native.roaming ? "roaming" : native.cellular ? "mobile" : "wifi";
  return connection()?.type === "cellular" ? "mobile" : "wifi";
}

function subscribeNetwork(listener: () => void) {
  const c = connection();
  c?.addEventListener("change", listener);
  const stop = subscribeNativeNetwork(listener);
  return () => {
    c?.removeEventListener("change", listener);
    stop();
  };
}

function useNetwork(): Network {
  return useSyncExternalStore(subscribeNetwork, networkNow, () => "wifi");
}

const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
const AUTO_MAX_BYTES = 100 * 1024 * 1024;

// ----- Where a message's media comes from -----

// One object for each answer, so a row hands its media the same value while nothing about the chat or the sender changes,
// and the bubbles under it aren't drawn again.
const SOURCES = new Map<string, MediaSource>();
function source(chat: ChatMediaDownload, stranger: boolean, screened: boolean): MediaSource {
  const key = `${chat}|${stranger ? 1 : 0}|${screened ? 1 : 0}`;
  let s = SOURCES.get(key);
  if (!s) {
    s = { chat, stranger, screened };
    SOURCES.set(key, s);
  }
  return s;
}

// The chat's own choice, whether the sender is one of your contacts (lib/requests.ts, knownSender), and whether you have
// said yes to the chat yet. A message row works it out from what it reads of the app's state (messages.tsx, useRowState).
type SourceState = Pick<State, "me"> & { chats: readonly (Pick<Chat, "id" | "kind" | "screen" | "memberIds"> & { mediaDownload?: ChatMediaDownload })[]; calls?: readonly CallLog[] };
export function mediaSourceOf(state: SourceState, chatId: Id, senderId: Id): MediaSource {
  const chat = state.chats.find((c) => c.id === chatId);
  const screened = !!chat && (isRequest(chat) || onSafetyCard(chat));
  return source(chat?.mediaDownload ?? "default", !knownSender(state, chat, senderId), screened);
}

// Given by each message row to the media inside it. Media drawn outside a row follows the lists alone.
export const MediaFrom = createContext<MediaSource>(source("default", false, false));

export interface MediaGate {
  // Whether the media is shown (and so fetched).
  show: boolean;
  // False in the server's render and the first one here, before this browser's lists are read: nothing is fetched yet,
  // and a placeholder shows quietly (no "tap to load"), since the media usually follows at once.
  ready: boolean;
  // Whether any of it is already on this device.
  onDevice: boolean;
  // It waits because the sender isn't one of your contacts, which the placeholder says.
  stranger: boolean;
  // Loads it now (a tap).
  load: () => void;
}

export function useMediaGate(m: Message, mine: boolean, kind: AutoMediaKind): MediaGate {
  const { settings, strangerChats } = usePrefs();
  const from = useContext(MediaFrom);
  // A supervised teen: media from people who aren't their contacts yet (a message request, a group on its safety card)
  // never loads by itself, whatever auto-download or the chat says (lib/family.ts). A tap still loads it.
  const supervisedStranger = strangerChats.has(m.chatId);
  const network = useNetwork();
  const ids = useMemo(() => mediaIdsOf(m), [m]);
  const key = ids.join(",");
  const ready = useSyncExternalStore(subscribeDevice, deviceRead, () => false);
  // Re-read whenever what this device keeps changes, or a message is tapped or taken off.
  const version = useSyncExternalStore(subscribeDevice, deviceVersion, () => -1);
  const onDevice = useMemo(() => version >= 0 && ids.some(isOnDevice), [version, ids]);
  const tapped = useMemo(() => version >= 0 && wasLoaded(m.id), [version, m.id]);
  const freed = useMemo(() => version >= 0 && wasFreed(m.id), [version, m.id]);
  // A file over 100 MB waits for a tap whatever the settings say, as in WhatsApp: it could be a 4 GB download. That holds
  // for your own too: the sender keeps no copy of a file that large here (components/parley/upload.ts), and it is still
  // on the disk it was sent from, so it isn't brought back down unless asked for.
  const size = useMediaSize(ids);
  const big = size !== null && size > AUTO_MAX_BYTES;
  const why = mine ? null : supervisedStranger ? "stranger" : waitReason(settings, kind, network, from);
  const auto = why === null && !big && !freed;
  const show = ready && (tapped || onDevice || auto);
  // Shown in a chat, its files are noted with the chat (and whether the message is starred), so Manage storage can sort
  // what is kept by chat, and removing old media keeps a starred message's files.
  const starred = !!m.starred;
  useEffect(() => {
    if (show && key && !m.meta.viewOnce) noteMedia(key.split(","), { c: m.chatId, m: m.id, k: m.kind, ...(starred ? { s: 1 as const } : {}) });
  }, [show, key, m.chatId, m.id, m.kind, m.meta.viewOnce, starred]);
  return { show, ready, onDevice, stranger: !show && why === "stranger", load: () => markLoaded(m.id) };
}

// How far the file's download has got, while the service worker is fetching it; undefined otherwise.
export function useDownloadProgress(id: string | undefined): Progress | undefined {
  const version = useSyncExternalStore(subscribeProgress, progressVersionNow, () => 0);
  return useMemo(() => (version >= 0 && id ? progressOf(id) : undefined), [version, id]);
}

// Where a file's download stands (lib/media-cache.ts, DownloadState): on its way, waiting for the network, paused or
// stopped; undefined when it is done or was never started.
export function useDownloadState(src: string | undefined): DownloadState | undefined {
  const version = useSyncExternalStore(subscribeProgress, progressVersionNow, () => 0);
  return useMemo(() => (version >= 0 && src ? downloadStateOf(src) : undefined), [version, src]);
}

// A file in parts as its key describes it: its plaintext size and how many parts it has. Null for a file sent in one
// request, or one this browser has no key for; undefined while its key is still being read.
type Shape = { size: number; parts: number };
const shapes = new Map<string, Shape | null>();
function useMediaShape(id: string | undefined): Shape | null | undefined {
  const [read, setRead] = useState<{ id: string; shape: Shape | null } | null>(() => (id && shapes.has(id) ? { id, shape: shapes.get(id) ?? null } : null));
  useEffect(() => {
    if (!id) return;
    let live = true;
    const known = shapes.has(id)
      ? Promise.resolve()
      : mediaKey(id).then(
          (r) => {
            if (r?.format === 2 && typeof r.size === "number" && r.parts) shapes.set(id, { size: r.size, parts: r.parts });
            // A key not here yet (its message is still being opened) is looked for again next time.
            else if (r) shapes.set(id, null);
          },
          () => undefined,
        );
    void known.then(() => {
      if (live) setRead({ id, shape: shapes.get(id) ?? null });
    });
    return () => {
      live = false;
    };
  }, [id]);
  if (!id) return null;
  return read?.id === id ? read.shape : undefined;
}

// How much of a file this device keeps: its sealed bytes here and in all, its plaintext size, and whether all of it is
// here (every part of a file in parts, or the whole of one sent in one request). While its key is still being read,
// anything of it here counts as all of it, so nothing is fetched on a guess.
export interface KeptShare {
  bytes: number;
  sealed: number | null;
  size: number | null;
  whole: boolean;
}
export function useKeptShare(id: string | undefined): KeptShare {
  const version = useSyncExternalStore(subscribeDevice, deviceVersion, () => -1);
  const shape = useMediaShape(id);
  return useMemo(() => {
    const f = version >= 0 && id ? deviceFile(id) : undefined;
    if (shape === undefined) return { bytes: f?.bytes ?? 0, sealed: null, size: null, whole: !!f };
    if (!shape) return { bytes: f?.bytes ?? 0, sealed: null, size: null, whole: !!f?.parts.has("w") };
    let have = 0;
    for (let i = 0; i < shape.parts; i++) if (f?.parts.has(String(i))) have++;
    return { bytes: f?.bytes ?? 0, sealed: sealedBytes(shape.size), size: shape.size, whole: have >= shape.parts };
  }, [version, id, shape]);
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
