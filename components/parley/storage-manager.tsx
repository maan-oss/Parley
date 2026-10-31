"use client";

// Settings → Your data → Manage storage, as WhatsApp's: what Parley keeps on this device and how big it is, by chat and
// largest first, with the files over 5 MB to review, and a way to delete any of them from this device, or to free up a
// whole chat's space while its messages stay. What it manages is the media this device keeps (lib/media-cache.ts): each
// file's sealed parts, kept the first time it was opened or sent here. Nothing here touches the server or anyone else's
// copy: a file taken off downloads again when it is next opened, and the page says so.

import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CircleDashed, FileText, Files, HardDrive, Mic, Trash2, type LucideIcon } from "lucide-react";
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { Chat, Message, Status } from "@/lib/types";
import { isVideoNote } from "@/lib/message-meta";
import {
  deviceVersion,
  dropFromDevice,
  isOnDevice,
  markFreed,
  mediaOwners,
  readDevice,
  storageEstimate,
  subscribeDevice,
  type MediaOwner,
  type OnDevice,
} from "@/lib/media-cache";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Empty, Group, Row, Segmented, Tick, fadeFast, spring, useReduceMotion } from "./ui";
import { ScrollPage } from "./shell";
import { SubHeader } from "./settings";
import { ConfirmSheet } from "./ui";
import { BlurThumb } from "./media-preview";
import { mediaIdsOf } from "./media-gate";

const LARGE = 5 * 1024 * 1024;
const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
const idOf = (src: string | undefined) => MEDIA_PATH.exec(src ?? "")?.[1];

type Kind = "photo" | "video" | "voice" | "document" | "other";
type Place = { kind: "chat"; chatId: string } | { kind: "status" } | { kind: "other" };

// One thing kept here: a photo (each photo of an album on its own), a video with its still frame, a voice message, a
// document. Its size is what this device keeps for it.
interface Item {
  key: string;
  ids: string[];
  bytes: number;
  at: number;
  place: Place;
  kind: Kind;
  messageId?: string;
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

// Every file kept here, matched to its message: from the messages this screen has (an album's photos one by one, a
// video's still frame with its video), then statuses, then the note each file got when it was shown in a chat, and
// whatever is left as "other".
function itemsOf(files: Map<string, OnDevice>, messages: Record<string, Message[]>, statuses: Status[], owners: Record<string, MediaOwner>): Item[] {
  const byId = new Map<string, { m: Message; index: number | null }>();
  for (const list of Object.values(messages)) {
    for (const m of list) {
      if (m.deleted) continue;
      if (m.kind === "album") (m.meta.items ?? []).forEach((it, index) => { const id = idOf(it.src); if (id) byId.set(id, { m, index }); });
      for (const id of mediaIdsOf(m)) if (!byId.has(id)) byId.set(id, { m, index: null });
    }
  }
  const byStatus = new Map<string, Status>();
  for (const s of statuses) for (const id of [idOf(s.body), idOf(s.meta?.src), idOf(s.meta?.poster)]) if (id) byStatus.set(id, s);

  const items = new Map<string, Item>();
  const add = (key: string, id: string, f: OnDevice, base: () => Omit<Item, "key" | "ids" | "bytes" | "at">) => {
    const it = items.get(key) ?? { key, ids: [], bytes: 0, at: 0, ...base() };
    it.ids.push(id);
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
      add(`status:${s.id}`, id, f, () => ({ place: { kind: "status" }, kind: kindOf(s.kind), src: s.meta?.src ?? s.body, poster: s.meta?.poster, thumb: s.meta?.thumb }));
      continue;
    }
    const owner = owners[id];
    if (owner) {
      add(owner.k === "album" ? `${owner.m}:${id}` : owner.m, id, f, () => ({ place: { kind: "chat", chatId: owner.c }, kind: kindOf(owner.k), messageId: owner.m, src: owner.k === "video" ? undefined : `/media/${id}` }));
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
  const items = useMemo(() => (files ? itemsOf(files, state.messages, state.statuses, owners) : null), [files, state.messages, state.statuses, owners]);
  return { items, estimate };
}

export function ManageStorage() {
  const params = useSearchParams();
  const chatId = params.get("chat");
  const view = params.get("view");
  const { items, estimate } = useStorage();
  const { state } = useApp();
  const { t } = useI18n();
  const chat = chatId ? state.chats.find((c) => c.id === chatId) : undefined;
  if (chatId || view) {
    const title = chatId ? chatName(chat, state.me.id, state.me.name, t("settings.manage.other")) : view === "large" ? t("settings.manage.large") : view === "status" ? t("settings.manage.statuses") : t("settings.manage.other");
    const shown = (items ?? []).filter((it) =>
      chatId ? it.place.kind === "chat" && it.place.chatId === chatId : view === "large" ? it.bytes > LARGE : view === "status" ? it.place.kind === "status" : it.place.kind === "other",
    );
    return (
      <>
        <SubHeader title={title} back="/settings/manage-storage" backLabel={t("settings.manage.back")} />
        {/* No padding of the page's own at the foot, so the bar of picked files sticks to the bottom of the screen. */}
        <ScrollPage className="pb-0 md:pb-0">
          <FileGrid items={items ? shown : null} freeUp={!!chatId} />
        </ScrollPage>
      </>
    );
  }
  return (
    <>
      <SubHeader title={t("settings.section.manageStorage")} back="/settings/storage" />
      <ScrollPage>
        <Overview items={items} estimate={estimate} />
      </ScrollPage>
    </>
  );
}

function chatName(chat: Chat | undefined, me: string, myName: string, fallback: string): string {
  if (!chat) return fallback;
  return chat.kind === "direct" && chat.memberIds.every((id) => id === me) ? myName : chat.name;
}

function Overview({ items, estimate }: { items: Item[] | null; estimate: { usage: number; quota: number } | null }) {
  const { state } = useApp();
  const { t, format: f } = useI18n();
  if (!items) return <div className="px-4 md:px-8"><div className="glass h-[188px] animate-pulse rounded-[24px]" /></div>;
  const media = items.reduce((n, it) => n + it.bytes, 0);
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
  const total = estimate ? Math.max(estimate.quota, usage) : usage || 1;
  // Shares of what this browser gives Parley. A share that isn't nothing always shows as a sliver.
  const share = (n: number) => (n <= 0 ? 0 : Math.max(1.5, (n / total) * 100));
  return (
    <div className="px-4 pb-10 md:px-8">
      <section className="glass scroll-rise mb-3 overflow-hidden rounded-[24px] p-5" aria-labelledby="storage-media">
        <p id="storage-media" className="text-[13px] font-medium text-muted-foreground">{t("settings.manage.onDevice")}</p>
        <p className="mt-0.5 text-[32px] leading-tight font-bold tracking-[-0.02em] tabular-nums" data-device-bytes={media}>{f.bytes(media)}</p>
        <div
          role="img"
          aria-label={t("settings.manage.barLabel", { media: f.bytes(media), other: f.bytes(otherData), free: f.bytes(free) })}
          className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-foreground/[0.07]"
        >
          {/* Each part at least a few pixels, so a small one still reads; a thin line of the card between them. */}
          <span className="metal h-full shrink-0 transition-[width] duration-500" style={{ width: `max(8px, ${share(media)}%)` }} />
          {estimate && <span className="h-full shrink-0 border-s-2 border-(--background) bg-foreground/25 transition-[width] duration-500" style={{ width: `max(8px, ${share(otherData)}%)` }} />}
        </div>
        <dl className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px]">
          <Legend swatch="metal" label={t("settings.manage.legendMedia")} value={f.bytes(media)} />
          {estimate && <Legend swatch="bg-foreground/25" label={t("settings.manage.legendOther")} value={f.bytes(otherData)} />}
          {estimate && <Legend swatch="bg-foreground/[0.07] ring-1 ring-foreground/10" label={t("settings.manage.legendFree")} value={f.bytes(free)} />}
        </dl>
      </section>
      <p className="mb-6 px-4 text-[13px] leading-relaxed text-muted-foreground">{t("settings.manage.honest")}</p>

      {items.length === 0 ? (
        <Empty icon={HardDrive} title={t("settings.manage.emptyTitle")} text={t("settings.manage.emptyText")} />
      ) : (
        <>
          <Group title={t("settings.manage.review")}>
            <Row
              icon={Files}
              title={t("settings.manage.large")}
              subtitle={large.length ? t("settings.manage.count", { count: large.length, size: f.bytes(largeBytes) }) : t("settings.storage.none")}
              href={large.length ? "/settings/manage-storage?view=large" : undefined}
              chevron={large.length > 0}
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
                      <Avatar name={chat?.kind === "direct" && chat.memberIds.every((m) => m === state.me.id) ? state.me.name : (chat?.name ?? name)} hue={chat?.hue ?? 0} photo={chat?.photo} size={40} />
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
            {other && <PlaceRow icon={FileText} title={t("settings.manage.other")} sub={t("settings.manage.otherSub")} bytes={other.bytes} href="/settings/manage-storage?view=other" />}
          </Group>
        </>
      )}
    </div>
  );
}

function PlaceRow({ icon: Icon, title, sub, bytes, href }: { icon: LucideIcon; title: string; sub: string; bytes: number; href: string }) {
  const { format: f } = useI18n();
  return (
    <Row
      title={
        <span className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground/[0.07]"><Icon size={18} strokeWidth={1.8} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate">{title}</span>
            <span className="block text-[13px] font-normal text-muted-foreground">{sub}</span>
          </span>
        </span>
      }
      value={f.bytes(bytes)}
      href={href}
    />
  );
}

function Legend({ swatch, label, value }: { swatch: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span aria-hidden className={cn("size-2.5 rounded-full", swatch)} />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

// A place's files as a grid, largest or newest first, each with a box to pick it; the picked ones are deleted from this
// device from the bar at the foot. A chat's page also frees the whole chat's space at once.
function FileGrid({ items, freeUp }: { items: Item[] | null; freeUp: boolean }) {
  const { toast } = useApp();
  const { t, format: f } = useI18n();
  const router = useRouter();
  const reduce = useReduceMotion();
  const [sort, setSort] = useState<"largest" | "newest">("largest");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const list = useMemo(() => [...(items ?? [])].sort((a, b) => (sort === "largest" ? b.bytes - a.bytes : b.at - a.at)), [items, sort]);
  if (!items) return <div className="grid grid-cols-3 gap-1.5 px-4 sm:grid-cols-4 md:px-8">{Array.from({ length: 6 }, (_, i) => <span key={i} className="glass aspect-square animate-pulse rounded-[14px]" />)}</div>;
  const total = list.reduce((n, it) => n + it.bytes, 0);
  const chosen = list.filter((it) => picked.has(it.key));
  const chosenBytes = chosen.reduce((n, it) => n + it.bytes, 0);
  const remove = async (gone: Item[]) => {
    const freed = await dropFromDevice(gone.flatMap((it) => it.ids));
    markFreed(gone.map((it) => it.messageId).filter((x): x is string => !!x));
    setPicked(new Set());
    toast(t("settings.manage.freed", { size: f.bytes(freed) }));
  };
  if (list.length === 0) {
    return (
      <div className="px-4 md:px-8">
        <Empty icon={HardDrive} title={t("settings.manage.chatEmpty")} action={<Button variant="glass" onClick={() => router.push("/settings/manage-storage")}>{t("settings.manage.back")}</Button>} />
      </div>
    );
  }
  const allPicked = chosen.length === list.length;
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
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-5" aria-label={t("settings.manage.onDevice")}>
        {list.map((it) => (
          <li key={it.key}>
            <Tile
              item={it}
              on={picked.has(it.key)}
              onToggle={() =>
                setPicked((p) => {
                  const next = new Set(p);
                  if (next.has(it.key)) next.delete(it.key);
                  else next.add(it.key);
                  return next;
                })
              }
            />
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {chosen.length > 0 && (
          <motion.div
            key="bar"
            className="sticky bottom-[calc(env(safe-area-inset-bottom)+12px)] z-10 mt-4"
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 12, transition: fadeFast }}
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

function Tile({ item, on, onToggle }: { item: Item; on: boolean; onToggle: () => void }) {
  const { t, format: f } = useI18n();
  const kindName = { photo: t("thread.preview.photo"), video: t("thread.preview.video"), voice: t("thread.preview.voice"), document: item.name ?? t("thread.preview.document"), other: t("settings.manage.file") }[item.kind];
  // Only what is kept here is drawn, so this page never downloads anything.
  const picture = item.kind === "photo" && item.src && idOf(item.src) && isOnDevice(idOf(item.src)!) ? item.src : item.kind === "video" && item.poster && isOnDevice(idOf(item.poster) ?? "") ? item.poster : undefined;
  const ext = (/\.([a-z0-9]{1,5})$/i.exec(item.name ?? "")?.[1] ?? "").toUpperCase();
  const Icon = item.kind === "voice" ? Mic : item.kind === "video" ? Video : FileText;
  const dark = !!picture || !!item.thumb;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={`${kindName}, ${f.bytes(item.bytes)}`}
      title={t("settings.manage.pick", { name: kindName })}
      onClick={onToggle}
      data-storage-item={item.key}
      className={cn(
        "group/tile focus-inset relative block aspect-square w-full overflow-hidden rounded-[14px] text-start transition-[transform,box-shadow] duration-150 active:scale-[0.97]",
        dark ? "bg-black" : "bg-foreground/[0.06]",
        on && "ring-[2.5px] ring-foreground ring-offset-2 ring-offset-(--background)",
      )}
    >
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" loading="lazy" draggable={false} className={cn("absolute inset-0 size-full object-cover", item.round && "rounded-full")} />
      ) : item.thumb ? (
        <BlurThumb src={item.thumb} />
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-2 pt-2 pb-8 text-center">
          <span className="metal grid size-10 place-items-center rounded-[12px]">
            <Icon size={18} strokeWidth={1.8} />
          </span>
          {item.kind === "document" && (
            <span dir="auto" className="line-clamp-2 w-full text-[11px] leading-tight font-medium [overflow-wrap:anywhere]">{ext ? `${ext} · ` : ""}{item.name}</span>
          )}
          {item.kind === "voice" && item.duration ? <span className="text-[11px] font-medium tabular-nums text-muted-foreground" dir="ltr">{f.callDuration(item.duration)}</span> : null}
        </span>
      )}
      {item.kind === "video" && (
        <span aria-hidden className="absolute start-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
          <Video size={13} strokeWidth={2} />
        </span>
      )}
      <span className={cn("absolute end-1.5 bottom-1.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums", dark ? "bg-black/50 text-white backdrop-blur-sm" : "bg-foreground/[0.08] text-foreground")}>
        {f.bytes(item.bytes)}
      </span>
      <span aria-hidden className={cn("absolute inset-0 transition-colors", on ? "bg-white/25" : "group-hover/tile:bg-black/[0.04]")} />
      <span
        aria-hidden
        className={cn(
          "absolute end-1.5 top-1.5 grid size-[22px] place-items-center rounded-full border-[1.5px] transition-colors",
          on ? "metal border-transparent" : dark ? "border-white/85 bg-black/20" : "border-foreground/35 bg-white/60",
        )}
      >
        <Tick on={on} size={12} strokeWidth={2.8} />
      </span>
    </button>
  );
}
