"use client";

// Files: the photos, videos, voice messages and documents kept in Message yourself. They are ordinary messages in that
// chat, sealed to this person's own devices like anything else (lib/e2e/flow.ts), so the list reads the chat's messages
// and nothing new is stored. A file's size is its file key's plaintext size, which this browser keeps with the key
// (lib/e2e/media.ts); a document also carries its size in its message.

import { pendingSends } from "@/lib/outbox";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Download, Ellipsis, FileText, FolderOpen, Mic, Plus, Trash2 } from "lucide-react";
import { VideoGlyph as Video } from "./call-glyphs";
import { openDirect } from "@/app/actions";
import { mediaKey } from "@/lib/e2e/media";
import { answered } from "@/lib/i18n/errors";
import type { Chat, Id, Message } from "@/lib/types";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { isVideoNote } from "@/lib/message-meta";
import { useApp, type SendInput, useOutbox } from "./provider";
import { useFileInput } from "./pickers";
import { DOC_KINDS } from "./messages";
import { PhotoViewer, type ViewerItem } from "./viewer";
import { useI18n } from "./i18n";
import { ActionMenu, Button, Empty, IconButton, Sheet, type MenuItem, revealWhenLoaded } from "./ui";
import { MAX_UPLOAD_BYTES, mediaIdFor, uploadBlob } from "./upload";

// The kinds a file can be: a photo, an album, a video, a voice message or a document.
const FILE_KINDS: readonly Message["kind"][] = ["image", "album", "video", "voice", "document"];
// What "Add file" takes: photos, clips, audio and the documents the composer takes.
const ADD_ACCEPT = "image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip";
const LONG_PRESS_MS = 500;
const MEDIA_PATH = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

export function isFileMessage(m: Message): boolean {
  return FILE_KINDS.includes(m.kind);
}

function isSelfChat(chat: Chat, me: Id): boolean {
  return chat.kind === "direct" && chat.memberIds.every((id) => id === me);
}

// The message's own file (or, for an album, each of its photos), named by its /media/ path.
function mediaIdsOf(m: Message): string[] {
  const srcs = m.kind === "album" ? [...(m.meta.items ?? []), ...(m.meta.clips ?? [])].map((i) => i.src) : [m.meta.src];
  return srcs.map((s) => MEDIA_PATH.exec(s ?? "")?.[1]).filter((id): id is string => !!id);
}

// Bytes this file takes up: a document's own size, or the plaintext size of each of its files. Null when this browser
// doesn't have a file's key (then its size isn't known here).
async function sizeOf(m: Message): Promise<number | null> {
  if (m.kind === "document" && m.meta.size) return m.meta.size;
  const ids = mediaIdsOf(m);
  if (ids.length === 0) return null;
  let total = 0;
  for (const id of ids) {
    let size: number | undefined;
    try {
      size = (await mediaKey(id))?.size;
    } catch {
      size = undefined;
    }
    // A small file sealed whole (not in parts) doesn't carry its size: it is read from the file itself, which this device
    // usually holds already (the service worker opens it, so the bytes counted are the photo's own).
    if (!size) size = await fetchedSize(id);
    if (!size) return null;
    total += size;
  }
  return total;
}

// Sizes already worked out, by message, so the list doesn't open every file again each time the chat changes (a message
// coming in, a tick turning blue). Only a size that is known is kept: one not known yet is tried again next time.
const knownSizes = new Map<Id, number>();
async function sizeOfKept(m: Message): Promise<number | null> {
  const kept = knownSizes.get(m.id);
  if (kept !== undefined) return kept;
  const size = await sizeOf(m);
  if (size !== null) knownSizes.set(m.id, size);
  return size;
}

async function fetchedSize(id: string): Promise<number | undefined> {
  try {
    const res = await fetch(`/media/${id}`, { credentials: "same-origin" });
    if (!res.ok) return undefined;
    const bytes = (await res.blob()).size;
    return bytes > 0 ? bytes : undefined;
  } catch {
    return undefined;
  }
}

function hrefOf(m: Message): string {
  return (m.kind === "album" ? m.meta.items?.[0]?.src : m.meta.src) ?? "";
}

async function dimsOf(file: Blob): Promise<{ w: number; h: number } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const dims = { w: bitmap.width, h: bitmap.height };
    bitmap.close();
    return dims;
  } catch {
    return null;
  }
}

// The thumbnail: a photo's own picture, a video's still frame, or the tile for the kind.
function Thumb({ m }: { m: Message }) {
  const src = m.kind === "video" ? m.meta.poster : m.kind === "image" || m.kind === "album" ? hrefOf(m) : undefined;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={revealWhenLoaded} src={src} alt="" className={cn("size-11 shrink-0 object-cover", isVideoNote(m) ? "rounded-full" : "rounded-[11px]")} loading="lazy" draggable={false} />;
  }
  if (m.kind === "document") {
    // A document's tile takes its type's colour and extension, as its bubble in the chat does (DOC_KINDS in messages.tsx).
    const ext = (/\.([a-z0-9]{1,5})$/i.exec(m.meta.name ?? "")?.[1] ?? "").toUpperCase();
    const kind = DOC_KINDS[ext];
    return (
      <span className={cn("relative grid size-11 shrink-0 place-items-center rounded-[11px]", !kind && "metal")} style={kind ? { background: kind.color, color: "#fff" } : undefined}>
        <FileText size={16} strokeWidth={1.8} aria-hidden className={ext ? "-mt-2.5" : undefined} />
        {ext && <span className="absolute inset-x-0 bottom-[5px] text-center text-[8px] leading-none font-bold tracking-[0.04em]">{ext}</span>}
      </span>
    );
  }
  const Icon = m.kind === "voice" ? Mic : m.kind === "video" ? Video : FileText;
  return (
    <span className="metal grid size-11 shrink-0 place-items-center rounded-[11px]">
      <Icon size={18} strokeWidth={1.8} aria-hidden />
    </span>
  );
}

// Saves a message to Message yourself, the way Forward does: a copy made of its content, sealed for this person's own
// devices. Message yourself is created first when it doesn't exist yet, and the save waits until this screen has it.
export function useSaveToFiles(): (input: SendInput) => Promise<void> {
  const { state, send, sync, chat, toast } = useApp();
  const { t, errorText } = useI18n();
  return useCallback(
    async (input: SendInput) => {
      let selfId: Id | null = state.chats.find((c) => isSelfChat(c, state.me.id))?.id ?? null;
      if (!selfId) {
        const res = await answered(() => openDirect(state.me.id));
        if (!res.ok) return toast(errorText(res));
        await sync();
        for (let i = 0; i < 60 && !chat(res.chatId); i++) await new Promise((r) => setTimeout(r, 50));
        selfId = chat(res.chatId) ? res.chatId : null;
      }
      if (!selfId || !send(selfId, input)) return;
      // Said only once this browser keeps it, so leaving the page straight after doesn't lose it (lib/outbox.ts).
      await pendingSends().catch(() => undefined);
      toast(t("media.files.saved"));
    },
    [state.chats, state.me.id, send, sync, chat, toast, t, errorText],
  );
}

// One saved file: the link opens it (a document downloads), and a long press, a right click or the ⋯ button opens its menu.
function FileRow({ m, title, size, onMenu }: { m: Message; title: string; size: number | null; onMenu: (m: Message, x: number, y: number) => void }) {
  const { t, format } = useI18n();
  const press = useRef<number | null>(null);
  // Set when a long press has opened the menu, so the click that ends the press doesn't also open the file.
  const fired = useRef(false);
  const stop = () => {
    if (press.current !== null) window.clearTimeout(press.current);
    press.current = null;
  };
  const down = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    stop();
    fired.current = false;
    const { clientX: x, clientY: y } = e;
    press.current = window.setTimeout(() => {
      press.current = null;
      fired.current = true;
      haptic("light");
      onMenu(m, x, y);
    }, LONG_PRESS_MS);
  };
  const href = hrefOf(m);
  const isDoc = m.kind === "document";
  const sub = [format.listTime(m.createdAt), size !== null ? format.bytes(size) : null].filter(Boolean).join(" · ");
  return (
    <li
      data-saved-file={m.id}
      data-size-bytes={size ?? 0}
      className="flex items-center ps-1 pe-1.5"
      onPointerDown={down}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => {
        e.preventDefault();
        stop();
        onMenu(m, e.clientX, e.clientY);
      }}
    >
      <a
        href={href}
        target={isDoc ? undefined : "_blank"}
        rel="noreferrer"
        download={isDoc ? (m.meta.name ?? "") : undefined}
        aria-label={t("thread.doc.open", { name: title })}
        onClick={(e) => {
          if (!fired.current) return;
          e.preventDefault();
          fired.current = false;
        }}
        className="flex min-h-[64px] min-w-0 flex-1 items-center gap-3.5 rounded-[18px] px-2.5 py-2.5 transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]"
      >
        <Thumb m={m} />
        <span className="min-w-0 flex-1">
          <span dir="auto" className="line-clamp-2 block text-start text-[15px] leading-snug font-medium [overflow-wrap:anywhere]">
            {title}
          </span>
          <span suppressHydrationWarning className="block truncate text-[12.5px] text-muted-foreground">
            {sub}
          </span>
        </span>
      </a>
      <IconButton
        label={t("thread.moreOptions")}
        icon={Ellipsis}
        tone="ghost"
        size="sm"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          onMenu(m, r.right - 240, r.bottom + 6);
        }}
      />
    </li>
  );
}

function FilesBody({ chatId, onDelete }: { chatId: Id; onDelete: (m: Message) => void }) {
  const { state, sendWithUpload, toast } = useApp();
  const outbox = useOutbox();
  const { t, format } = useI18n();
  const messages = state.messages[chatId];
  // Newest first. A view once file or a live location is never saved, so it is never listed. A file this browser hasn't
  // opened yet (just after a reload) waits until it has, so it never shows without its name.
  const saved = useMemo(
    () => (messages ?? []).filter((m) => !m.cipher && !m.deleted && isFileMessage(m) && !m.meta.viewOnce && !m.meta.live && !m.meta.undecryptable).sort((a, b) => b.createdAt - a.createdAt),
    [messages],
  );
  // Uploads still going from "Add file" here: shown with their progress until they are in the list.
  const pending = Object.values(outbox).filter((o) => o.message.chatId === chatId && isFileMessage(o.message) && !o.error);
  const [sizes, setSizes] = useState<Record<Id, number | null>>(() => Object.fromEntries(saved.flatMap((m) => (knownSizes.has(m.id) ? [[m.id, knownSizes.get(m.id)!]] : []))));
  const [menu, setMenu] = useState<{ m: Message; x: number; y: number } | null>(null);

  useEffect(() => {
    let live = true;
    // Each size is shown as soon as it is known, rather than all of them waiting for the slowest.
    for (const m of saved) {
      void sizeOfKept(m).then((size) => {
        if (live) setSizes((all) => (all[m.id] === size ? all : { ...all, [m.id]: size }));
      });
    }
    return () => {
      live = false;
    };
  }, [saved]);

  const total = saved.reduce((n, m) => n + (sizes[m.id] ?? 0), 0);

  const titleOf = (m: Message): string => {
    if (m.kind === "document") return m.meta.name ?? t("thread.preview.document");
    if (m.meta.caption) return m.meta.caption;
    if (m.kind === "album") return t("info.media.photos", { count: m.meta.items?.length ?? 0 });
    if (m.kind === "video") return isVideoNote(m) ? t("thread.preview.videoNote") : t("thread.preview.video");
    if (m.kind === "voice") return t("thread.preview.voice");
    return t("thread.preview.photo");
  };

  const addFile = (f: File) => {
    if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.fileTooBig", { size: t("common.size.gigabytes", { n: format.number(MAX_UPLOAD_BYTES / 1024 ** 3) }) }));
    void (async () => {
      const id = mediaIdFor(f);
      // A photo is kept as it is, with its size; a clip without a still frame; anything else as a document.
      const dims = f.type.startsWith("image/") ? await dimsOf(f) : null;
      const kind = dims ? "image" : f.type.startsWith("video/") ? "video" : "document";
      const base = kind === "document" ? { name: f.name, size: f.size } : (dims ?? { w: 16, h: 9 });
      const preview = kind === "document" ? null : URL.createObjectURL(f);
      sendWithUpload(
        chatId,
        { kind, body: "", meta: preview ? { ...base, src: preview } : base },
        async (report, signal) => {
          const res = await uploadBlob(id, f, { encrypt: true, signal, onProgress: report });
          return res.ok ? { ok: true, meta: { ...base, src: `/media/${id}` } } : res;
        },
        () => {
          if (preview) URL.revokeObjectURL(preview);
        },
      );
    })();
  };
  const files = useFileInput(ADD_ACCEPT, false, (list) => {
    const f = list[0];
    if (f) addFile(f);
  });

  const download = (m: Message) => {
    const a = document.createElement("a");
    a.href = hrefOf(m);
    a.download = m.meta.name ?? "";
    a.click();
  };
  // A photo opens in the app's own viewer, the way it does in the chat; other files open on their own.
  const [viewer, setViewer] = useState<ViewerItem | null>(null);
  const menuItems = (m: Message): MenuItem[] => [
    {
      key: "open",
      label: t("thread.doc.open", { name: titleOf(m) }),
      onSelect: () => {
        if (m.kind === "image" && m.meta.src) {
          setViewer({ key: `${m.id}-0`, src: hrefOf(m), w: m.meta.w ?? 4, h: m.meta.h ?? 3, caption: m.meta.caption || m.body || undefined });
          return;
        }
        window.open(hrefOf(m), "_blank", "noopener,noreferrer");
      },
    },
    ...(m.kind === "document" ? [{ key: "download", label: t("thread.doc.download"), icon: Download, onSelect: () => download(m) }] : []),
    { key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: () => onDelete(m) },
  ];

  const empty = saved.length === 0 && pending.length === 0;
  return (
    <div className="flex flex-col px-3 pb-6">
      {viewer && <PhotoViewer key={viewer.key} items={[viewer]} start={0} onClose={() => setViewer(null)} />}
      {files.input}
      <div className="flex items-center justify-between gap-3 px-2 pt-0.5 pb-3">
        <p className="min-w-0 truncate text-[13.5px] text-muted-foreground tabular-nums">
          {saved.length > 0 && t("media.files.total", { count: saved.length, size: format.bytes(total) })}
        </p>
        <Button variant="metal" size="sm" className="shrink-0" onClick={files.open}>
          <Plus size={15} strokeWidth={2} aria-hidden />
          {t("media.files.add")}
        </Button>
      </div>
      {empty ? (
        <Empty icon={FolderOpen} art="docs" title={t("media.files.empty")} />
      ) : (
        <ul role="list" data-saved-files data-total-bytes={total} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
          {pending.map((o) => {
            const pct = Math.round((o.progress ?? 0) * 100);
            return (
              <li key={o.message.id} data-saved-pending className="relative flex min-h-[64px] items-center gap-3.5 px-4 py-2.5">
                <Thumb m={o.message} />
                <span className="min-w-0 flex-1">
                  <span dir="auto" className="block truncate text-[15px] font-medium">{titleOf(o.message)}</span>
                  <span className="block truncate text-[12.5px] text-muted-foreground">{t("media.files.uploading")}</span>
                </span>
                <span role="progressbar" aria-label={t("media.files.uploading")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-foreground/[0.08]">
                  <span className="block h-full bg-foreground/50 transition-[width] duration-200" style={{ width: `${pct}%` }} />
                </span>
              </li>
            );
          })}
          {saved.map((m) => (
            <FileRow key={m.id} m={m} title={titleOf(m)} size={sizes[m.id] ?? null} onMenu={(message, x, y) => setMenu({ m: message, x, y })} />
          ))}
        </ul>
      )}
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? menuItems(menu.m) : []} anchor={menu ? { x: menu.x, y: menu.y } : null} />
    </div>
  );
}

// The Files view of Message yourself: a sheet from the chat's header, listing every file saved there, newest first.
// Tapping one opens it; its menu deletes it, through the chat's own delete (onDelete opens the same confirmation).
export function SavedFilesSheet({ open, onClose, chatId, onDelete }: { open: boolean; onClose: () => void; chatId: Id; onDelete: (m: Message) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("media.files.title")} className="md:h-[min(720px,82vh)] md:max-w-[600px]" bodyClassName="flex flex-col">
      <FilesBody chatId={chatId} onDelete={onDelete} />
    </Sheet>
  );
}
