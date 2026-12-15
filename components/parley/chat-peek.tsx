"use client";

import type { ReactNode } from "react";
import { BarChart3, CalendarDays, FileText, MapPin, Mic, Play, ShoppingBag } from "lucide-react";
import { messagePreview } from "@/lib/preview";
import type { Chat, Message, State } from "@/lib/types";
import { cn } from "@/lib/cn";
import { isStickerPack } from "@/lib/gifs";
import { stickerLook, stickerSrc } from "@/lib/stickers";
import { useI18n } from "./i18n";
import { useMediaGate } from "./media-gate";
import { usePhotoAccent } from "./photo-accent";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { bubbleAccentStyle, findWallpaper } from "@/lib/look";
import { Avatar } from "./ui";
import { chatWallpaperId } from "@/lib/folders";

// What a held chat shows over the blurred list, above its menu (ActionMenu's `preview`): who it is and the last few
// messages, as small bubbles, each showing what it is (the photo, the sticker, the file's name, the contact), not a word
// for its kind. Looking here opens nothing, so nothing is marked read and no receipt is sent. Media that would wait for a
// tap in the chat shows here only as its tiny blurred picture. A locked chat shows no messages. Short on room (a long menu
// on a small phone), the oldest lines give way first.
const SHOWN = 4;

type Peek = Pick<State, "me" | "users" | "messages" | "settings"> & Partial<Pick<State, "folders">>;

export function ChatPeek({ chat, state }: { chat: Chat; state: Peek }) {
  const { format } = useI18n();
  const partnerId = chat.kind === "direct" ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
  const partner = partnerId ? state.users[partnerId] : undefined;
  const all: Message[] = chat.locked ? [] : (state.messages[chat.id] ?? []);
  const last = all.filter((m) => m.kind !== "system" && m.kind !== "pin" && !m.deleted).slice(-SHOWN);
  const group = chat.kind !== "direct";
  // The chat's own bubbles, in its own colour and shape, as the chat shows them.
  const wall = usePhotoAccent(findWallpaper(chatWallpaperId(chat, state.settings.wallpaperDefault, state.folders)));
  const choice = chatBubble(chat.bubble, state.settings.bubbleDefault);
  const look = choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice);
  return (
    // A clean card with a crisp edge, as a phone's chat preview is: no wide soft shadow, which the lifted layer's own edges
    // cut off into a grey square around it.
    <div className="flex min-h-0 w-[min(340px,88vw)] flex-col overflow-hidden rounded-[22px] bg-background shadow-[0_22px_44px_-14px_rgb(15_12_30/0.45)] ring-1 ring-foreground/[0.09] dark:ring-foreground/[0.14]">
      <div className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-3">
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo || partner?.photo} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] leading-tight font-semibold tracking-[-0.01em]">{chat.name}</p>
          {chat.lastAt > 0 && (
            <p suppressHydrationWarning className="mt-0.5 truncate text-[12.5px] text-muted-foreground tabular-nums">
              {format.listTime(chat.lastAt)}
            </p>
          )}
        </div>
      </div>
      {last.length > 0 && (
        <div data-chat-bubble={bubbleShape(choice)} style={look} className="flex min-h-0 flex-col justify-end gap-1 overflow-hidden border-t border-foreground/[0.08] px-3 pt-3 pb-3.5">
          {last.map((m) => {
            const mine = m.senderId === state.me.id;
            const who = group && !mine ? state.users[m.senderId]?.name.split(" ")[0] : undefined;
            return (
              <div key={m.id} className={cn("flex shrink-0", mine ? "justify-end" : "justify-start")}>
                <PeekMessage m={m} mine={mine} who={who} state={state} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const bubble = (mine: boolean) =>
  cn(
    "max-w-[82%] rounded-[16px] px-3 py-1.5 text-[14px] leading-snug [overflow-wrap:anywhere]",
    mine ? "rounded-ee-[6px] bg-(--bubble-out) text-(--bubble-out-text)" : "rounded-es-[6px] bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05)]",
  );

function PeekMessage({ m, mine, who, state }: { m: Message; mine: boolean; who?: string; state: Peek }) {
  const { lang, format, t } = useI18n();
  const name = who && <span className="block text-[11.5px] font-semibold opacity-70">{who}</span>;
  const caption = (m.meta.caption || (m.kind === "image" ? m.body : "")).trim();
  if (m.meta.undecryptable || m.meta.viewOnce) return <p className={cn(bubble(mine), "line-clamp-2")}>{name}{messagePreview(m, lang)}</p>;
  switch (m.kind) {
    case "text":
      return <p className={cn(bubble(mine), "line-clamp-3")}>{name}{messagePreview(m, lang)}</p>;
    case "image":
    case "video":
    case "album":
    case "sticker":
      return <PeekMedia m={m} mine={mine} name={name} caption={caption} />;
    case "document": {
      const ext = (m.meta.name ?? "").split(".").pop()?.toUpperCase();
      return (
        <div className={cn(bubble(mine), "flex min-w-[170px] items-center gap-2.5 py-2")}>
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-foreground/[0.08]">
            <FileText size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            {name}
            <span className="block truncate font-medium">{m.meta.name || messagePreview(m, lang)}</span>
            <span className="block truncate text-[12px] opacity-65">{[ext && ext.length <= 5 ? ext : "", m.meta.size ? format.bytes(m.meta.size) : ""].filter(Boolean).join(" · ")}</span>
          </span>
        </div>
      );
    }
    case "contact": {
      const u = m.meta.contactId ? state.users[m.meta.contactId] : undefined;
      const label = u?.name || m.body || messagePreview(m, lang);
      return (
        <div className={cn(bubble(mine), "flex min-w-[160px] items-center gap-2.5 py-2")}>
          <Avatar name={label} hue={u?.hue ?? 0} photo={u?.photo} size={34} />
          <span className="min-w-0 flex-1">
            {name}
            <span className="block truncate font-medium">{label}</span>
            <span className="block truncate text-[12px] opacity-65">{t("thread.preview.contact")}</span>
          </span>
        </div>
      );
    }
    case "voice": {
      const bars = m.meta.wave?.length ? m.meta.wave.filter((_, i) => i % Math.max(1, Math.ceil(m.meta.wave!.length / 22)) === 0).slice(0, 22) : Array.from({ length: 22 }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i * 1.7)));
      const max = Math.max(...bars, 0.01);
      return (
        <div className={cn(bubble(mine), "flex items-center gap-2 py-2")}>
          {name}
          <Mic size={16} strokeWidth={2} className="shrink-0 opacity-75" />
          <span className="flex h-5 items-center gap-[2px]" aria-hidden>
            {bars.map((b, i) => (
              <span key={i} className="w-[2.5px] rounded-full bg-current opacity-60" style={{ height: `${Math.max(18, (b / max) * 100)}%` }} />
            ))}
          </span>
          {m.meta.duration ? <span className="text-[12px] tabular-nums opacity-65">{clockOf(m.meta.duration)}</span> : null}
        </div>
      );
    }
    case "location":
    case "poll":
    case "event":
    case "product": {
      const Icon = m.kind === "location" ? MapPin : m.kind === "poll" ? BarChart3 : m.kind === "event" ? CalendarDays : ShoppingBag;
      const line = m.kind === "location" ? m.meta.place : m.kind === "poll" ? m.meta.question : m.kind === "event" ? m.meta.title : m.meta.product?.name;
      return (
        <div className={cn(bubble(mine), "flex items-center gap-2 py-2")}>
          <Icon size={16} strokeWidth={1.9} className="shrink-0 opacity-75" />
          <span className="min-w-0">
            {name}
            <span className="line-clamp-2">{line || messagePreview(m, lang)}</span>
          </span>
        </div>
      );
    }
    default:
      return <p className={cn(bubble(mine), "line-clamp-3")}>{name}{messagePreview(m, lang)}</p>;
  }
}

function clockOf(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// A photo, a clip's still, an album's first photos or a sticker, small. Media that would wait for a tap in the chat shows
// only its tiny blurred picture, so a held chat never downloads anything.
function PeekMedia({ m, mine, name, caption }: { m: Message; mine: boolean; name: ReactNode; caption: string }) {
  const { lang } = useI18n();
  const gate = useMediaGate(m, mine, m.kind === "video" ? "videos" : "photos");
  if (m.kind === "sticker") {
    const look = isStickerPack(m) ? null : stickerLook(m.meta);
    const src = isStickerPack(m) ? (gate.show ? m.meta.items?.[0]?.src : undefined) : look?.kind === "pack" || look?.kind === "plus" ? stickerSrc(look.sticker.id, true) : look?.kind === "custom" && gate.show ? look.src : undefined;
    if (look?.kind === "glyph") return <span className="text-[44px] leading-none">{look.glyph}</span>;
    if (!src) return <p className={bubble(mine)}>{name}{messagePreview(m, lang)}</p>;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" draggable={false} className="size-[76px] object-contain" />;
  }
  const tiles: { src?: string; thumb?: string }[] =
    m.kind === "album"
      ? (m.meta.items ?? []).slice(0, 4).map((it, i) => ({ src: it.src, thumb: m.meta.thumbs?.[i] }))
      : [{ src: m.kind === "video" ? m.meta.poster : m.meta.src, thumb: m.meta.thumb }];
  const ratio = m.kind !== "album" && m.meta.w && m.meta.h ? Math.min(1.6, Math.max(0.6, m.meta.w / m.meta.h)) : 1;
  return (
    <div className={cn("flex max-w-[70%] flex-col overflow-hidden rounded-[16px]", mine ? "rounded-ee-[6px] bg-(--bubble-out) text-(--bubble-out-text)" : "rounded-es-[6px] bg-(--bubble-in) text-foreground")}>
      {name && <span className="px-3 pt-1.5">{name}</span>}
      <div className={cn("relative grid gap-[2px] p-[3px]", tiles.length > 1 && "grid-cols-2")}>
        {tiles.map((tile, i) => {
          const real = gate.show && tile.src;
          const src = real ? tile.src : tile.thumb;
          return (
            <div key={i} className="relative overflow-hidden rounded-[13px] bg-foreground/[0.08]" style={tiles.length > 1 ? { width: 70, height: 70 } : { width: Math.round(132 * Math.min(1, ratio)), height: Math.round(132 / Math.max(1, ratio)) }}>
              {src && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" draggable={false} className={cn("size-full object-cover", !real && "scale-110 blur-md")} />
              )}
            </div>
          );
        })}
        {m.kind === "video" && (
          <span className="absolute inset-0 grid place-items-center" aria-hidden>
            <span className="grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm">
              <Play size={16} fill="currentColor" strokeWidth={0} className="translate-x-px" />
            </span>
          </span>
        )}
      </div>
      {caption && <p className="line-clamp-2 px-3 pt-0.5 pb-1.5 text-[14px] leading-snug">{caption}</p>}
    </div>
  );
}
