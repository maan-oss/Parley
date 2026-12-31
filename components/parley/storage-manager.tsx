"use client";

// Settings → Your data → Manage storage, as WhatsApp's and then some: what Parley keeps on this device and how big it is,
// split by kind (photos, videos, audio, documents) in the bar at the top, then by chat and largest first, with the files
// over 5 MB, every file largest first with its chat and date (Biggest files), and the files kept here more than once
// (Duplicates). Any of them can be deleted from this device, a whole chat's space freed while its messages stay, and a
// duplicate cut down to one copy. What it manages is the media this device keeps (lib/media-cache.ts): each file's sealed
// parts, kept the first time it was opened or sent here. Nothing here touches the server or anyone else's copy: a file
// taken off downloads again when it is next opened, and the page says so.

import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ChevronRight, CircleDashed, CopyCheck, Copy, FileText, Files, HardDrive, Mic, Trash2, type LucideIcon } from "lucide-react";
import { VideoGlyph as Video } from "./call-glyphs";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Chat, Id, Message, State, Status } from "@/lib/types";
import { isVideoNote } from "@/lib/message-meta";
import {
  deviceVersion,
  dropFromDevice,
  isOnDevice,
  markFreed,
  mediaIdsOf,
  mediaOwners,
  readDevice,
  storageEstimate,
  subscribeDevice,
  type MediaOwner,
  type OnDevice,
} from "@/lib/media-cache";
import { findDuplicates, type DupeProgress } from "@/lib/media-dupes";
import { LIMITS, makeRoom, mayGo, mediaLimit, overBy, setMediaLimit, subscribeLimit } from "@/lib/media-room";
import { StopSlider } from "./appearance";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Empty, Group, Row, Segmented, Spinner, fadeFast, spring, useReduceMotion, revealWhenLoaded, PickMark } from "./ui";
import { ScrollPage } from "./shell";
import { SubHeader } from "./settings";
import { ConfirmSheet } from "./ui";
import { BlurThumb } from "./media-preview";

const LARGE = 5 * 1024 * 1024;
// The Biggest files list draws this many rows at a time.
const LIST_PAGE = 100;
const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
const idOf = (src: string | undefined) => MEDIA_PATH.exec(src ?? "")?.[1];

type Kind = "photo" | "video" | "voice" | "document" | "other";
type Place = { kind: "chat"; chatId: string } | { kind: "status" } | { kind: "other" };
const KINDS: readonly Kind[] = ["photo", "video", "voice", "document", "other"];

// One thing kept here: a photo (each photo of an album on its own), a video with its still frame, a voice message, a
// document. Its size is what this device keeps for it.
interface Item {
  key: string;
  ids: string[];
  // The file the thing is (a video rather than its still frame): the largest of its files. Duplicates compare these.
  main: string;
  bytes: number;
  at: number;
  // When it was sent, when that is known (its message or status is on this screen); `at` stands in otherwise.
  sentAt?: number;
  place: Place;
  kind: Kind;
  messageId?: string;
  // Starred, or saved in Message yourself: the copy a duplicate keeps first.
  kept?: boolean;
  src?: string;
  poster?: string;
  thumb?: string;
  name?: string;
  duration?: number;
  round?: boolean;
}

function kindOf(kind: Message["kind"] | Status["kind"] | string): Kind {
  if (kind === "image" || kind === "album" || kind === "sticker" || kind === "photo") return "photo";
  if (kind === "video") return "video";
  if (kind === "voice") return "voice";
  if (kind === "document") return "document";
  return "other";
}

const isSelfChat = (chat: Pick<Chat, "kind" | "memberIds"> | undefined, me: Id) => !!chat && chat.kind === "direct" && chat.memberIds.every((id) => id === me);

// Every file kept here, matched to its message: from the messages this screen has (an album's photos one by one, a
// video's still frame with its video), then statuses, then the note each file got when it was shown in a chat, and
// whatever is left as "other".
function itemsOf(files: Map<string, OnDevice>, state: Pick<State, "messages" | "statuses" | "chats" | "me">, owners: Record<string, MediaOwner>): Item[] {
  const self = new Set(state.chats.filter((c) => isSelfChat(c, state.me.id)).map((c) => c.id));
  // A file is kept first when any message with it is starred or in Message yourself: a saved copy carries the same file
  // as the message it was saved from.
  const keptIds = new Set<string>();
  const byId = new Map<string, { m: Message; index: number | null }>();
  for (const [chatId, list] of Object.entries(state.messages)) {
    for (const m of list) {
      if (m.deleted) continue;
      if (m.starred || self.has(chatId)) for (const id of mediaIdsOf(m)) keptIds.add(id);
      if (m.kind === "album") (m.meta.items ?? []).forEach((it, index) => { const id = idOf(it.src); if (id) byId.set(id, { m, index }); });
      for (const id of mediaIdsOf(m)) if (!byId.has(id)) byId.set(id, { m, index: null });
    }
  }
  const byStatus = new Map<string, Status>();
  for (const s of state.statuses) for (const id of [idOf(s.body), idOf(s.meta?.src), idOf(s.meta?.poster)]) if (id) byStatus.set(id, s);

  const items = new Map<string, Item>();
  const add = (key: string, id: string, f: OnDevice, base: () => Omit<Item, "key" | "ids" | "main" | "bytes" | "at">) => {
    const it = items.get(key) ?? { key, ids: [], main: id, bytes: 0, at: 0, ...base() };
    it.ids.push(id);
    if (keptIds.has(id)) it.kept = true;
    if (f.bytes > (files.get(it.main)?.bytes ?? 0)) it.main = id;
    it.bytes += f.bytes;
    it.at = Math.max(it.at, f.at);
    items.set(key, it);
  };
  for (const [id, f] of files) {
    const hit = byId.get(id);
    if (hit) {
      const { m, index } = hit;
      const src = index !== null ? m.meta.items?.[index]?.src : m.meta.src;
      add(index !== null ? `${m.id}:${index}` : m.id, id, f, () => ({
        place: { kind: "chat", chatId: m.chatId },
        kind: kindOf(m.kind),
        messageId: m.id,
        sentAt: m.createdAt,
        src,
        poster: m.meta.poster,
        thumb: index !== null ? m.meta.thumbs?.[index] : m.meta.thumb,
        name: m.meta.name,
        duration: m.meta.duration,
        round: isVideoNote(m),
      }));
      continue;
    }
    const s = byStatus.get(id);
    if (s) {
      add(`status:${s.id}`, id, f, () => ({ place: { kind: "status" }, kind: kindOf(s.kind), sentAt: s.createdAt, src: s.meta?.src ?? s.body, poster: s.meta?.poster, thumb: s.meta?.thumb }));
      continue;
    }
    const owner = owners[id];
    if (owner) {
      add(owner.k === "album" ? `${owner.m}:${id}` : owner.m, id, f, () => ({
        place: { kind: "chat", chatId: owner.c },
        kind: kindOf(owner.k),
        messageId: owner.m,
        kept: !!owner.s || self.has(owner.c),
        src: owner.k === "video" ? undefined : `/media/${id}`,
      }));
      continue;
    }
    add(id, id, f, () => ({ place: { kind: "other" }, kind: "other" }));
  }
  return [...items.values()];
}

function useStorage() {
  const { state } = useApp();
  const version = useSyncExternalStore(subscribeDevice, deviceVersion, () => -1);
  const [files, setFiles] = useState<Map<string, OnDevice> | null>(null);
  const [owners, setOwners] = useState<Record<string, MediaOwner>>({});
  const [estimate, setEstimate] = useState<{ usage: number; quota: number } | null>(null);
  // Read afresh on opening, so files another tab kept are counted too.
  useEffect(() => {
    void readDevice(true);
    void mediaOwners().then((o) => setOwners({ ...o }));
  }, []);
  useEffect(() => {
    if (version < 0) return;
    let live = true;
    void readDevice().then((f) => {
      if (live) setFiles(new Map(f));
    });
    void storageEstimate().then((e) => {
      if (live) setEstimate(e);
    });
    return () => {
      live = false;
    };
  }, [version]);
  const { messages, statuses, chats, me } = state;
  const items = useMemo(() => (files ? itemsOf(files, { messages, statuses, chats, me }, owners) : null), [files, messages, statuses, chats, me, owners]);
  return { items, files, estimate };
}

// The groups of things kept here more than once (lib/media-dupes.ts), worked out in the background while Manage storage is
// open. Null until the first answer; the last answer stays while a later one is worked out, and a thing deleted meanwhile
// leaves its group at once.
interface Dupes {
  groups: Item[][] | null;
  progress: DupeProgress | null;
}
function useDuplicates(items: Item[] | null, files: Map<string, OnDevice> | null, on: boolean): Dupes {
  const [found, setFound] = useState<string[][] | null>(null);
  const [progress, setProgress] = useState<DupeProgress | null>(null);
  useEffect(() => {
    if (!on || !items || !files) return;
    let stopped = false;
    void findDuplicates(
      items.map((it) => it.main),
      files,
      (p) => {
        if (!stopped) setProgress(p);
      },
      () => stopped,
    ).then((groups) => {
      if (!stopped) setFound(groups);
    });
    return () => {
      stopped = true;
    };
  }, [on, items, files]);
  const groups = useMemo(() => {
    if (!found || !items) return null;
    const byMain = new Map(items.map((it) => [it.main, it]));
    return found.map((g) => g.map((id) => byMain.get(id)).filter((it): it is Item => !!it)).filter((g) => g.length > 1);
  }, [found, items]);
  return { groups, progress };
}

// The copy a group keeps unless the person picks another: one that is starred or saved, otherwise the newest kept here.
function suggestedKeep(group: Item[]): Item {
  return [...group].sort((a, b) => Number(!!b.kept) - Number(!!a.kept) || b.at - a.at)[0];
}
const extraBytes = (group: Item[], keep: Item) => group.reduce((n, it) => (it === keep ? n : n + it.bytes), 0);

// Deletes things from this device, and keeps their messages from loading them again by themselves. Returns the bytes freed.
async function removeFromDevice(gone: Item[]): Promise<number> {
  // The server keeps what it still has of them for good, as the words over the button say.
  const chat = (it: Item) => (it.place.kind === "chat" ? it.place.chatId : "");
  void mayGo(gone.flatMap((it) => it.ids.map((id) => ({ id, chatId: chat(it) }))), false).catch(() => undefined);
  const freed = await dropFromDevice(gone.flatMap((it) => it.ids));
  markFreed(gone.map((it) => it.messageId).filter((x): x is string => !!x));
  return freed;
}

export function ManageStorage() {
  const params = useSearchParams();
  const chatId = params.get("chat");
  const view = params.get("view");
  const { items, files, estimate } = useStorage();
  // Worked out on the overview (its Duplicates row) and the Duplicates page only.
  const dupes = useDuplicates(items, files, !chatId && (!view || view === "dupes"));
  const { state } = useApp();
  const { t } = useI18n();
  const chat = chatId ? state.chats.find((c) => c.id === chatId) : undefined;
  if (view === "dupes") {
    return (
      <>
        <SubHeader title={t("settings.manage.dupes")} back="/settings/manage-storage" backLabel={t("settings.manage.back")} />
        <ScrollPage>
          <Duplicates dupes={dupes} />
        </ScrollPage>
      </>
    );
  }
  if (chatId || view) {
    const title = chatId
      ? chatName(chat, state.me.id, state.me.name, t("settings.manage.other"))
      : view === "large"
        ? t("settings.manage.large")
        : view === "biggest"
          ? t("settings.manage.biggest")
          : view === "status"
            ? t("settings.manage.statuses")
            : t("settings.manage.other");
    const shown = (items ?? []).filter((it) =>
      chatId ? it.place.kind === "chat" && it.place.chatId === chatId : view === "large" ? it.bytes > LARGE : view === "biggest" ? true : view === "status" ? it.place.kind === "status" : it.place.kind === "other",
    );
    return (
      <>
        <SubHeader title={title} back="/settings/manage-storage" backLabel={t("settings.manage.back")} />
        {/* No padding of the page's own at the foot, so the bar of picked files sticks to the bottom of the screen. */}
        <ScrollPage className="pb-0 md:pb-0">
          <FileGrid items={items ? shown : null} freeUp={!!chatId} layout={view === "biggest" ? "list" : "grid"} />
        </ScrollPage>
      </>
    );
  }
  return (
    <>
      <SubHeader title={t("settings.section.manageStorage")} back="/settings/storage" />
      <ScrollPage>
        <Overview items={items} estimate={estimate} dupes={dupes} />
      </ScrollPage>
    </>
  );
}

function chatName(chat: Chat | undefined, me: string, myName: string, fallback: string): string {
  if (!chat) return fallback;
  return isSelfChat(chat, me) ? myName : chat.name;
}

// The bar's colours, one per kind, in the app's own ink: the metal for photos, then steps of the text colour, so the bar
// reads in light and dark alike. Other data is hatched, since it isn't media at all.
const COLOUR: Record<Kind, string> = { photo: "#3e8bff", video: "#7d6bf2", voice: "#d766c4", document: "#f2894b", other: "#f0b73e" };

function Overview({ items, estimate, dupes }: { items: Item[] | null; estimate: { usage: number; quota: number } | null; dupes: Dupes }) {
  const { state } = useApp();
  const { t, format: f, locale } = useI18n();
  const reduce = useReduceMotion();
  if (!items) return <div className="px-4 md:px-8"><div className="glass h-[212px] animate-pulse rounded-[24px]" /></div>;
  const media = items.reduce((n, it) => n + it.bytes, 0);
  const byKind = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<Kind, number>;
  for (const it of items) byKind[it.kind] += it.bytes;
  const large = items.filter((it) => it.bytes > LARGE);
  const largeBytes = large.reduce((n, it) => n + it.bytes, 0);
  const groups = new Map<string, { bytes: number; count: number }>();
  for (const it of items) {
    const key = it.place.kind === "chat" ? it.place.chatId : `:${it.place.kind}`;
    const g = groups.get(key) ?? { bytes: 0, count: 0 };
    g.bytes += it.bytes;
    g.count += 1;
    groups.set(key, g);
  }
  const chats = [...groups.entries()].filter(([k]) => !k.startsWith(":")).sort((a, b) => b[1].bytes - a[1].bytes);
  const status = groups.get(":status");
  const other = groups.get(":other");
  const usage = estimate ? Math.max(estimate.usage, media) : media;
  const otherData = Math.max(0, usage - media);
  const free = estimate ? Math.max(0, estimate.quota - usage) : 0;
  const kindLabel: Record<Kind, string> = {
    photo: t("settings.manage.legendPhotos"),
    video: t("settings.manage.legendVideos"),
    voice: t("settings.manage.legendAudio"),
    document: t("settings.manage.legendDocuments"),
    other: t("settings.manage.legendOtherMedia"),
  };
  const shownKinds = KINDS.filter((k) => byKind[k] > 0);
  const kindsText = new Intl.ListFormat(locale, { style: "short", type: "unit" }).format(shownKinds.map((k) => t("settings.manage.kindValue", { kind: kindLabel[k], size: f.bytes(byKind[k]) })));
  const dupeGroups = dupes.groups;
  const dupeCount = dupeGroups ? dupeGroups.reduce((n, g) => n + g.length - 1, 0) : 0;
  const dupeBytes = dupeGroups ? dupeGroups.reduce((n, g) => n + extraBytes(g, suggestedKeep(g)), 0) : 0;
  // The ring: what is kept here, each kind its own colour, with the app's own data after them. Each part at least a small arc, so
  // a small one still reads, and a thin gap between them.
  const parts = [...shownKinds.map((k) => ({ key: k as string, n: byKind[k], colour: COLOUR[k] })), ...(estimate && otherData > 0 ? [{ key: "app", n: otherData, colour: "color-mix(in oklab, var(--foreground) 22%, transparent)" }] : [])];
  const sum = parts.reduce((n, p) => n + p.n, 0) || 1;
  // Round-ended pieces, evenly apart, each as long as its share: a round end reaches past where its line stops, so every piece has
  // that at both ends and the same space after it, and the rest of the circle is shared out by size.
  const R = 85.5;
  const W = 17;
  const cap = (W / 2 / (2 * Math.PI * R)) * 100;
  const own = parts.length > 1 ? 2 * cap + 0.9 : 0;
  const spare = 100 - own * parts.length;
  const arcs = parts.map((p, i) => ({ ...p, from: parts.slice(0, i).reduce((n, x) => n + (x.n / sum) * spare + own, 0) + (parts.length > 1 ? cap + 0.45 : 0), size: (p.n / sum) * spare }));
  const whole = media + otherData || 1;
  const biggest = [...items].sort((a, b) => b.bytes - a.bytes).slice(0, 12);
  return (
    <div className="px-4 pb-10 md:px-8">
      <section className="glass scroll-rise mb-3 overflow-hidden rounded-[24px] p-5" aria-labelledby="storage-media">
        <div className="flex flex-col items-center gap-5 min-[420px]:flex-row min-[420px]:gap-7">
          <div role="img" data-storage-bar aria-label={t("settings.manage.barKinds", { kinds: kindsText || f.bytes(0), other: f.bytes(otherData), free: f.bytes(free) })} className="relative size-[188px] shrink-0">
            <svg viewBox="0 0 188 188" className="size-full -rotate-90" aria-hidden>
              {parts.length < 2 && <circle cx="94" cy="94" r={R} fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth={W} />}
              {arcs.map((x, i) => (
                <motion.circle
                  key={x.key}
                  {...(x.key === "app" ? {} : { "data-bar-kind": x.key })}
                  cx="94"
                  cy="94"
                  r={R}
                  fill="none"
                  strokeWidth={W}
                  strokeLinecap="round"
                  style={{ stroke: x.colour }}
                  pathLength={100}
                  strokeDashoffset={-x.from}
                  initial={reduce ? false : { strokeDasharray: "0 100" }}
                  animate={{ strokeDasharray: `${Math.max(0.05, x.size)} 100` }}
                  transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.8, bounce: 0, delay: 0.06 * i }}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-[28px] leading-tight font-bold tracking-[-0.02em] tabular-nums" data-device-bytes={media}>{f.bytes(media)}</p>
              <p id="storage-media" className="mt-0.5 max-w-[104px] text-[12px] leading-tight text-muted-foreground">{t("settings.manage.onDevice")}</p>
            </div>
          </div>
          <dl className="w-full min-w-0 flex-1 divide-y divide-foreground/[0.07] text-[15px]">
            {shownKinds.map((k) => <Legend key={k} colour={COLOUR[k]} label={kindLabel[k]} value={f.bytes(byKind[k])} share={byKind[k] / whole} />)}
            {estimate && <Legend colour="color-mix(in oklab, var(--foreground) 22%, transparent)" label={t("settings.manage.legendOther")} value={f.bytes(otherData)} share={otherData / whole} />}
            {estimate && <Legend label={t("settings.manage.legendFree")} value={f.bytes(free)} />}
          </dl>
        </div>
      </section>

      <LimitCard media={media} />

      {items.length === 0 ? (
        <Empty icon={HardDrive} art="storage" title={t("settings.manage.emptyTitle")} text={t("settings.manage.emptyText")} />
      ) : (
        <>
          {/* The biggest, as they look, side by side; a tap on any of them, or their title, opens the whole list. */}
          <section className="mb-6">
            <Link scroll={false} href="/settings/manage-storage?view=biggest" className="flex items-center px-1 pt-3 pb-2.5 text-[17px] font-semibold">
              <span className="flex-1">{t("settings.manage.biggest")}</span>
              <ChevronRight size={18} aria-hidden className="text-muted-foreground/60 rtl:-scale-x-100" />
            </Link>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:-mx-8 md:px-8" data-storage-biggest>
              {biggest.map((it) => (
                <Link key={it.key} scroll={false} href="/settings/manage-storage?view=biggest" aria-label={f.bytes(it.bytes)} className="relative block size-[108px] shrink-0 overflow-hidden rounded-[14px] glass-tile transition-transform active:scale-[0.96]">
                  <Face item={it} />
                  <span className="absolute end-1.5 bottom-1.5 rounded-full bg-black/50 px-1.5 py-0.5 text-[10.5px] leading-[1.35] text-white tabular-nums">{f.bytes(it.bytes)}</span>
                </Link>
              ))}
            </div>
          </section>
          <Group title={t("settings.manage.review")}>
            <Row
              icon={Files}
              title={t("settings.manage.large")}
              subtitle={large.length ? t("settings.manage.count", { count: large.length, size: f.bytes(largeBytes) }) : t("settings.storage.none")}
              href={large.length ? "/settings/manage-storage?view=large" : undefined}
              chevron={large.length > 0}
            />
            <Row
              icon={Copy}
              title={t("settings.manage.dupes")}
              subtitle={
                <span data-dupes-summary={dupeGroups ? dupeCount : undefined}>
                  {!dupeGroups ? t("settings.manage.dupesChecking") : dupeCount ? t("settings.manage.dupesFound", { count: dupeCount, size: f.bytes(dupeBytes) }) : t("settings.manage.dupesNone")}
                </span>
              }
              href={dupeCount ? "/settings/manage-storage?view=dupes" : undefined}
              chevron={dupeCount > 0}
            />
          </Group>
          <Group title={t("settings.manage.chats")} className="mb-0">
            {chats.map(([id, g]) => {
              const chat = state.chats.find((c) => c.id === id);
              const name = chatName(chat, state.me.id, state.me.name, t("settings.manage.other"));
              return (
                <Row
                  key={id}
                  title={
                    <span className="flex items-center gap-3">
                      <Avatar name={isSelfChat(chat, state.me.id) ? state.me.name : (chat?.name ?? name)} hue={chat?.hue ?? 0} photo={chat?.photo} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{name}</span>
                        <span className="block text-[13px] font-normal text-muted-foreground">{t("settings.manage.files", { count: g.count })}</span>
                      </span>
                    </span>
                  }
                  value={f.bytes(g.bytes)}
                  href={`/settings/manage-storage?chat=${encodeURIComponent(id)}`}
                />
              );
            })}
            {status && <PlaceRow icon={CircleDashed} title={t("settings.manage.statuses")} sub={t("settings.manage.files", { count: status.count })} bytes={status.bytes} href="/settings/manage-storage?view=status" />}
            {other && <PlaceRow icon={FileText} title={t("settings.manage.other")} bytes={other.bytes} href="/settings/manage-storage?view=other" />}
          </Group>
        </>
      )}
    </div>
  );
}

// How much this device may keep. A lower limit than what is here now is asked about first, with what it would free.
function LimitCard({ media }: { media: number }) {
  const { state, toast } = useApp();
  const { t, format: f, locale } = useI18n();
  const limit = useSyncExternalStore(subscribeLimit, mediaLimit, () => 0);
  const [live, setLive] = useState<number | null>(null);
  const [ask, setAsk] = useState<{ limit: number; size: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const shown = live ?? ask?.limit ?? limit;
  const name = (v: number) => (!v ? t("settings.limit.none") : v % 1024 ** 3 ? f.bytes(v) : new Intl.NumberFormat(locale, { style: "unit", unit: "gigabyte", unitDisplay: "short" }).format(v / 1024 ** 3));
  const pick = async (v: number) => {
    // It stays where it was let go while this is looked up and asked.
    setLive(v);
    setLeft(0);
    const size = await overBy(state, v).catch(() => 0);
    if (size > 0) setAsk({ limit: v, size });
    else setMediaLimit(v);
    setLive(null);
  };
  const go = async () => {
    if (!ask) return;
    setMediaLimit(ask.limit);
    setAsk(null);
    setBusy(true);
    const made = await makeRoom(state, ask.limit).catch(() => null);
    setBusy(false);
    setLeft(made?.left ?? 0);
    if (made?.freed) toast(t("settings.manage.freed", { size: f.bytes(made.freed) }));
  };
  return (
    <section className="glass mb-3 rounded-[24px] p-5" data-storage-limit={limit}>
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold">{t("settings.limit.title")}</h2>
        {busy ? <Spinner size={18} /> : <span className={cn("text-[17px] tabular-nums", shown ? "font-semibold" : "text-muted-foreground")} data-storage-limit-value>{shown > 0 && <span className="font-normal text-muted-foreground">{f.bytes(media)} / </span>}{name(shown)}</span>}
      </div>
      <StopSlider label={t("settings.limit.title")} values={LIMITS} value={LIMITS.includes(shown) ? shown : (LIMITS.find((v) => v >= shown) ?? 0)} valueText={name} onSlide={setLive} onChange={(v) => void pick(v)} start={null} end={null} />
      {(left > 1024 * 1024 || shown > 0) && <p className="mt-3 text-[13px] leading-snug text-muted-foreground">{left > 1024 * 1024 ? t("settings.limit.wifi", { size: f.bytes(left) }) : t("settings.limit.note")}</p>}
      <ConfirmSheet state={ask ? { title: t("settings.manage.freeUpTitle", { size: f.bytes(ask.size) }), body: t("settings.limit.back"), label: t("settings.manage.freeUp"), run: () => void go() } : null} onClose={() => setAsk(null)} />
    </section>
  );
}

function PlaceRow({ icon: Icon, title, sub, bytes, href }: { icon: LucideIcon; title: string; sub?: string; bytes: number; href: string }) {
  const { format: f } = useI18n();
  return (
    <Row
      title={
        <span className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full glass-tile"><Icon size={18} strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate">{title}</span>
            {sub && <span className="block text-[13px] font-normal text-muted-foreground">{sub}</span>}
          </span>
        </span>
      }
      value={f.bytes(bytes)}
      href={href}
    />
  );
}

function Legend({ colour, label, value, share }: { colour?: string; label: string; value: string; share?: number }) {
  return (
    <div className="flex h-[42px] items-center gap-3">
      <span aria-hidden className={cn("size-3 shrink-0 rounded-full", !colour && "border-2 border-foreground/18")} style={{ background: colour }} />
      <dt className="min-w-0 flex-1 truncate">{label}</dt>
      {share !== undefined && <span className="text-[13.5px] text-muted-foreground tabular-nums">{share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`}</span>}
      <dd className="min-w-16 text-end text-[14.5px] font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

// Where a thing is from and when, for a list row or a duplicate's caption: the chat (or Status updates, or Other files)
// and the day it was sent.
function usePlaceOf() {
  const { state } = useApp();
  const { t, format: f } = useI18n();
  return (it: Item) => {
    const where = it.place;
    let place: string;
    if (where.kind === "chat") {
      const chatId = where.chatId;
      place = chatName(state.chats.find((c) => c.id === chatId), state.me.id, state.me.name, t("settings.manage.other"));
    } else {
      place = where.kind === "status" ? t("settings.manage.statuses") : t("settings.manage.other");
    }
    return { place, date: f.date(it.sentAt ?? it.at) };
  };
}

// A place's files, largest or newest first, each with a box to pick it; the picked ones are deleted from this device from
// the bar at the foot. A chat's page also frees the whole chat's space at once. As a grid of tiles (a chat, Larger than
// 5 MB), or as a list with each file's chat and date (Biggest files).
function FileGrid({ items, freeUp, layout }: { items: Item[] | null; freeUp: boolean; layout: "grid" | "list" }) {
  const { toast } = useApp();
  const { t, format: f } = useI18n();
  const router = useRouter();
  const reduce = useReduceMotion();
  const placeOf = usePlaceOf();
  const [sort, setSort] = useState<"largest" | "newest">("largest");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [limit, setLimit] = useState(LIST_PAGE);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const list = useMemo(() => [...(items ?? [])].sort((a, b) => (sort === "largest" ? b.bytes - a.bytes : b.at - a.at)), [items, sort]);
  if (!items) {
    return layout === "list" ? (
      <div className="px-4 md:px-8"><div className="glass h-[320px] animate-pulse rounded-[22px]" /></div>
    ) : (
      <div className="grid grid-cols-3 gap-1.5 px-4 sm:grid-cols-4 md:px-8">{Array.from({ length: 6 }, (_, i) => <span key={i} className="glass aspect-square animate-pulse rounded-[14px]" />)}</div>
    );
  }
  const total = list.reduce((n, it) => n + it.bytes, 0);
  const chosen = list.filter((it) => picked.has(it.key));
  const chosenBytes = chosen.reduce((n, it) => n + it.bytes, 0);
  const remove = async (gone: Item[]) => {
    const freed = await removeFromDevice(gone);
    setPicked(new Set());
    toast(t("settings.manage.freed", { size: f.bytes(freed) }));
  };
  const toggle = (key: string) =>
    setPicked((p) => {
      const next = new Set(p);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  if (list.length === 0) {
    return (
      <div className="px-4 md:px-8">
        <Empty icon={HardDrive} art="storage" title={t("settings.manage.chatEmpty")} action={<Button variant="glass" onClick={() => router.push("/settings/manage-storage")}>{t("settings.manage.back")}</Button>} />
      </div>
    );
  }
  const allPicked = chosen.length === list.length;
  const rows = layout === "list" ? list.slice(0, limit) : list;
  return (
    <div className="px-4 pb-28 md:px-8 md:pb-12">
      <div className="glass mb-4 flex items-center gap-3 rounded-[22px] p-4">
        <span className="min-w-0 flex-1">
          <span className="block text-[22px] leading-tight font-bold tracking-[-0.01em] tabular-nums">{f.bytes(total)}</span>
          <span className="block text-[13px] text-muted-foreground">{t("settings.manage.files", { count: list.length })}</span>
        </span>
        {freeUp && (
          <Button
            variant="danger"
            size="sm"
            onClick={() =>
              setConfirm({
                title: t("settings.manage.freeUpTitle", { size: f.bytes(total) }),
                body: t("settings.manage.freeUpBody"),
                label: t("settings.manage.freeUp"),
                danger: true,
                run: () => void remove(list),
              })
            }
          >
            <Trash2 size={15} strokeWidth={2} />
            {t("settings.manage.freeUp")}
          </Button>
        )}
      </div>
      <div className="mb-3 flex items-center gap-3">
        <div className="w-[220px] max-w-[60%]">
          <Segmented
            id="storage-sort"
            label={t("settings.manage.sort")}
            options={[
              { value: "largest", label: t("settings.manage.largest") },
              { value: "newest", label: t("settings.manage.newest") },
            ]}
            value={sort}
            onChange={setSort}
          />
        </div>
        <span className="flex-1" />
        <Button variant="ghost" size="sm" onClick={() => setPicked(allPicked ? new Set() : new Set(list.map((it) => it.key)))}>
          {allPicked ? t("settings.manage.selectNone") : t("settings.manage.selectAll")}
        </Button>
      </div>
      {layout === "list" ? (
        <>
          <ul data-biggest-files className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]" aria-label={t("settings.manage.biggest")}>
            {rows.map((it) => (
              <li key={it.key}>
                <ListRow item={it} on={picked.has(it.key)} where={placeOf(it)} onToggle={() => toggle(it.key)} />
              </li>
            ))}
          </ul>
          {list.length > rows.length && (
            <div className="mt-3 flex justify-center">
              <Button variant="glass" size="sm" onClick={() => setLimit((n) => n + LIST_PAGE)}>
                {t("settings.manage.showMore", { count: Math.min(LIST_PAGE, list.length - rows.length) })}
              </Button>
            </div>
          )}
        </>
      ) : (
        <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-5" aria-label={t("settings.manage.onDevice")}>
          {list.map((it) => (
            <li key={it.key}>
              <Tile item={it} on={picked.has(it.key)} onToggle={() => toggle(it.key)} />
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence>
        {chosen.length > 0 && (
          <motion.div
            key="bar"
            className="sticky bottom-[calc(env(safe-area-inset-bottom)+12px)] z-10 mt-4"
            initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 16}px)` }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: `translateY(${reduce ? 0 : 12}px)`, transition: fadeFast }}
            transition={spring}
          >
            <div className="glass-strong flex items-center gap-3 rounded-full py-2 ps-5 pe-2">
              <span className="min-w-0 flex-1 truncate text-[14px] font-semibold tabular-nums" aria-live="polite">
                {t("settings.manage.selected", { count: chosen.length, size: f.bytes(chosenBytes) })}
              </span>
              {/* Plain red words, as Apple's delete: no filled button. */}
              <Button
                variant="danger"
                size="sm"
                onClick={() =>
                  setConfirm({
                    title: t("settings.manage.deleteTitle", { count: chosen.length }),
                    body: t("settings.manage.deleteBody"),
                    label: t("settings.manage.delete"),
                    danger: true,
                    run: () => void remove(chosen),
                  })
                }
              >
                <Trash2 size={15} strokeWidth={2} />
                {t("common.delete")}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}

// What a thing is called on its tile or row: its kind, or a document's own name.
function useKindName() {
  const { t } = useI18n();
  return (item: Item) => ({ photo: t("thread.preview.photo"), video: t("thread.preview.video"), voice: t("thread.preview.voice"), document: item.name ?? t("thread.preview.document"), other: t("settings.manage.file") })[item.kind];
}

// The picture for a thing, only from what is kept here, so this page never downloads anything.
function pictureOf(item: Item): string | undefined {
  if (item.kind === "photo" && item.src && idOf(item.src) && isOnDevice(idOf(item.src)!)) return item.src;
  if (item.kind === "video" && item.poster && isOnDevice(idOf(item.poster) ?? "")) return item.poster;
  return undefined;
}

// The face of a thing: its picture, its blurred tiny picture, or the tile for its kind (a document's type, a voice
// message's length).
function Face({ item, compact = false }: { item: Item; compact?: boolean }) {
  const { format: f } = useI18n();
  const picture = pictureOf(item);
  const ext = (/\.([a-z0-9]{1,5})$/i.exec(item.name ?? "")?.[1] ?? "").toUpperCase();
  const Icon = item.kind === "voice" ? Mic : item.kind === "video" ? Video : FileText;
  if (picture) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={revealWhenLoaded} src={picture} alt="" loading="lazy" draggable={false} className={cn("absolute inset-0 size-full object-cover", item.round && "rounded-full")} />;
  }
  if (item.thumb) return <BlurThumb src={item.thumb} />;
  if (compact) {
    return (
      <span className="metal absolute inset-0 grid place-items-center">
        <Icon size={18} strokeWidth={1.8} />
      </span>
    );
  }
  return (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-2 pt-2 pb-8 text-center">
      <span className="metal grid size-10 place-items-center rounded-[12px]">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      {item.kind === "document" && (
        <span dir="auto" className="line-clamp-2 w-full text-[11px] leading-tight font-medium [overflow-wrap:anywhere]">{ext ? `${ext} · ` : ""}{item.name}</span>
      )}
      {item.kind === "voice" && item.duration ? <span className="text-[11px] font-medium tabular-nums text-muted-foreground" dir="ltr">{f.callDuration(item.duration)}</span> : null}
    </span>
  );
}

// A tile to pick: a box to tick (deleting from a grid), or one of a few to keep (a duplicate), where the ones that would
// go are dimmed.
function Tile({ item, on, onToggle, choice = "checkbox", label }: { item: Item; on: boolean; onToggle: () => void; choice?: "checkbox" | "radio"; label?: string }) {
  const { t, format: f } = useI18n();
  const kindName = useKindName()(item);
  const dark = !!pictureOf(item) || !!item.thumb;
  const radio = choice === "radio";
  return (
    <button
      type="button"
      role={choice}
      aria-checked={on}
      aria-label={label ?? `${kindName}, ${f.bytes(item.bytes)}`}
      title={radio ? undefined : t("settings.manage.pick", { name: kindName })}
      onClick={onToggle}
      data-storage-item={item.key}
      className={cn(
        "group/tile focus-inset relative block aspect-square w-full overflow-hidden rounded-[14px] text-start transition-[transform,box-shadow,opacity,filter] duration-150 active:scale-[0.96]",
        dark ? "bg-black" : "bg-foreground/[0.06]",
        on && "ring-[2.5px] ring-foreground ring-offset-2 ring-offset-(--background)",
        radio && !on && "opacity-60 saturate-[0.6]",
      )}
    >
      <Face item={item} />
      {item.kind === "video" && (
        <span aria-hidden className="absolute start-1.5 top-1.5 grid size-6 place-items-center rounded-full glass-clear text-white">
          <Video size={13} strokeWidth={2} />
        </span>
      )}
      <span className={cn("absolute end-1.5 bottom-1.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums", dark ? "bg-black/50 text-white backdrop-blur-sm" : "bg-foreground/[0.08] text-foreground")}>
        {radio && on ? t("settings.manage.keep") : f.bytes(item.bytes)}
      </span>
      <span aria-hidden className={cn("absolute inset-0 transition-colors", on && !radio ? "bg-white/25" : "group-hover/tile:bg-black/[0.04]")} />
      <PickMark on={on} photo={dark} className={cn("absolute! end-1.5 top-1.5", !dark && "pick-light")} />
    </button>
  );
}

// One row of Biggest files: its picture, what it is, its chat and date, its size, and the box to pick it. The whole row
// is the box, 64 px tall, so it is easy to hit on a phone.
function ListRow({ item, on, where, onToggle }: { item: Item; on: boolean; where: { place: string; date: string }; onToggle: () => void }) {
  const { t, format: f } = useI18n();
  const name = useKindName()(item);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={t("settings.manage.rowLabel", { name, place: where.place, date: where.date, size: f.bytes(item.bytes) })}
      onClick={onToggle}
      data-storage-item={item.key}
      data-size-bytes={item.bytes}
      className={cn("focus-inset flex min-h-[64px] w-full items-center gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]", on && "bg-foreground/[0.05]")}
    >
      <span className={cn("relative size-11 shrink-0 overflow-hidden bg-foreground/[0.06]", item.round ? "rounded-full" : "rounded-[11px]")}>
        <Face item={item} compact />
      </span>
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-[15px] leading-snug font-medium">{name}</span>
        <span suppressHydrationWarning className="block truncate text-[12.5px] text-muted-foreground">
          <bdi>{where.place}</bdi> · {where.date}
        </span>
      </span>
      <span className="shrink-0 text-[13.5px] font-semibold tabular-nums">{f.bytes(item.bytes)}</span>
      <PickMark on={on} />
    </button>
  );
}

// Duplicates: each file kept here more than once, as a group of its copies with where each came from. One copy is picked
// to keep (a starred or saved one first, otherwise the newest); tapping another keeps that instead. "Keep one, delete the
// rest" takes the other copies off this device, and their messages stay. A group that is done folds away.
function Duplicates({ dupes }: { dupes: Dupes }) {
  const { toast } = useApp();
  const { t, format: f } = useI18n();
  const reduce = useReduceMotion();
  const placeOf = usePlaceOf();
  const kindName = useKindName();
  // The copy picked in each group, by the group's first key; a group without a pick keeps the suggested one.
  const [keepOf, setKeepOf] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const { groups, progress } = dupes;
  if (!groups) {
    const pct = progress && progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
    return (
      <div className="px-4 md:px-8">
        <div className="glass flex flex-col gap-3 rounded-[22px] p-5" role="status" aria-live="polite">
          <span className="flex items-center gap-2.5 text-[14.5px] font-medium">
            <Spinner size={16} className="text-muted-foreground" />
            {progress && progress.total ? t("settings.manage.dupesCheckingCount", { count: progress.total }) : t("settings.manage.dupesChecking")}
          </span>
          <span className="h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
            <span className="metal block h-full transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </span>
        </div>
      </div>
    );
  }
  if (groups.length === 0) {
    return (
      <div className="px-4 md:px-8">
        <Empty icon={CopyCheck} art="duplicates" title={t("settings.manage.dupesEmptyTitle")} />
      </div>
    );
  }
  const idOfGroup = (g: Item[]) => g.map((it) => it.key).sort()[0];
  const keepIn = (g: Item[]) => g.find((it) => it.key === keepOf[idOfGroup(g)]) ?? suggestedKeep(g);
  const allExtra = groups.reduce((n, g) => n + extraBytes(g, keepIn(g)), 0);
  const allCopies = groups.reduce((n, g) => n + g.length - 1, 0);
  const keepOne = async (list: Item[][]) => {
    const gone = list.flatMap((g) => {
      const keep = keepIn(g);
      return g.filter((it) => it !== keep);
    });
    const freed = await removeFromDevice(gone);
    toast(t("settings.manage.freed", { size: f.bytes(freed) }));
  };
  return (
    <div className="px-4 pb-10 md:px-8">
      <div className="glass mb-4 flex flex-wrap items-center gap-3 rounded-[22px] p-4">
        <span className="min-w-0 flex-1">
          <span className="block text-[22px] leading-tight font-bold tracking-[-0.01em] tabular-nums" data-dupes-bytes={allExtra}>{t("settings.manage.dupesFree", { size: f.bytes(allExtra) })}</span>
          <span className="block text-[13px] text-muted-foreground">{t("settings.manage.dupesSub", { count: allCopies })}</span>
        </span>
        {groups.length > 1 && (
          <Button
            variant="danger"
            size="sm"
            onClick={() =>
              setConfirm({
                title: t("settings.manage.freeUpTitle", { size: f.bytes(allExtra) }),
                body: t("settings.manage.dupesAllBody"),
                label: t("settings.manage.dupesAll"),
                danger: true,
                run: () => void keepOne(groups),
              })
            }
          >
            <Trash2 size={15} strokeWidth={2} />
            {t("settings.manage.dupesAll")}
          </Button>
        )}
      </div>
      <ul className="flex flex-col gap-3" data-dupe-groups={groups.length}>
        <AnimatePresence initial={false}>
          {groups.map((g) => {
            const gid = idOfGroup(g);
            const keep = keepIn(g);
            const each = keep.bytes;
            return (
              <motion.li
                key={gid}
                layout={!reduce}
                data-dupe-group={g.length}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: fadeFast }}
                transition={spring}
                className="glass rounded-[22px] p-3.5"
              >
                <div className="mb-3 flex items-baseline justify-between gap-3 px-0.5">
                  <span className="min-w-0 truncate text-[14.5px] font-semibold">{t("settings.manage.copies", { count: g.length, size: f.bytes(each) })}</span>
                  <span className="shrink-0 text-[13px] font-medium tabular-nums text-muted-foreground">{t("settings.manage.frees", { size: f.bytes(extraBytes(g, keep)) })}</span>
                </div>
                <div role="radiogroup" aria-label={t("settings.manage.keepWhich")} className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
                  {g.map((it) => {
                    const where = placeOf(it);
                    return (
                      <div key={it.key} className="min-w-0">
                        <Tile
                          item={it}
                          choice="radio"
                          on={it === keep}
                          label={t("settings.manage.keepThis", { name: kindName(it), place: where.place, date: where.date })}
                          onToggle={() => setKeepOf((k) => ({ ...k, [gid]: it.key }))}
                        />
                        <span className="mt-1.5 block truncate px-0.5 text-[12.5px] leading-tight font-medium"><bdi>{where.place}</bdi></span>
                        <span suppressHydrationWarning className="block truncate px-0.5 text-[11.5px] text-muted-foreground">{where.date}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 flex justify-end">
                  <Button variant="danger" size="sm" className="w-full sm:w-auto" onClick={() => void keepOne([g])}>
                    <Trash2 size={15} strokeWidth={2} />
                    {t("settings.manage.keepOne")}
                  </Button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
