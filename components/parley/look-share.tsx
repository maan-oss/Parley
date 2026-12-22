"use client";

// A chat theme shared with the people in the chat, as WhatsApp's shared themes: sent from the theme sheet, sealed like any
// message, and drawn as a small chat in its colours. Whoever gets it takes it with one tap; until then their own look stays.
import { useState } from "react";
import { Check, CheckCheck } from "lucide-react";
import { answered } from "@/lib/i18n/errors";
import { bubbleColourStyle, chatBubble, isBubbleChoice } from "@/lib/bubbles";
import { findWallpaper, isPhotoWallpaper, onPage, photoWallpaperId, photoWallpapers, wallpaperPhoto } from "@/lib/look";
import type { Chat, Message } from "@/lib/types";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { lazyPart } from "./lazy";
import { mediaIdFor, uploadBlob } from "./upload";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { usePlusPlace } from "./plus";
import { Spinner } from "./ui";

const PlusSheet = lazyPart(() => import("./plus").then((m) => m.PlusSheet));

// A share made elsewhere is only believed as far as this app knows its looks.
const wallOf = (m: Message) => (typeof m.meta.look?.wall === "string" && !isPhotoWallpaper(m.meta.look.wall) ? findWallpaper(m.meta.look.wall) : undefined);
const bubbleOf = (m: Message) => (isBubbleChoice(m.meta.look?.bubble) ? m.meta.look.bubble : undefined);

// Sends the chat's look into the chat. A photo goes as a photo, sealed for the people in it, with the look on it.
export function useShareLook() {
  const { send, sendWithUpload, toast } = useApp();
  const { t } = useI18n();
  return async (chat: Chat, wall: string, bubble: string) => {
    const src = isPhotoWallpaper(wall) ? wallpaperPhoto(wall) : null;
    if (!src) {
      send(chat.id, { kind: "text", body: t("thread.lookShare.body"), meta: { look: { wall, bubble } } });
      return true;
    }
    try {
      const blob = await (await fetch(src)).blob();
      const bmp = await createImageBitmap(blob);
      const size = { w: bmp.width, h: bmp.height };
      bmp.close();
      const url = URL.createObjectURL(blob);
      const id = mediaIdFor(blob);
      // Its words sit under the photo, with the time beside them.
      const caption = t("thread.lookShare.body");
      sendWithUpload(
        chat.id,
        { kind: "image", body: "", meta: { src: url, ...size, caption, look: { bubble } } },
        async (report, signal) => {
          const res = await uploadBlob(id, blob, { encrypt: true, forMessage: true, signal, onProgress: report });
          return res.ok ? { ok: true, meta: { src: `/media/${id}`, ...size, caption, look: { bubble } } } : res;
        },
        () => URL.revokeObjectURL(url),
      );
      return true;
    } catch {
      toast(t("errors.media.photoUnreadableTry"));
      return false;
    }
  };
}

// Take it, or say it is already in use.
export function UseLook({ m, mine }: { m: Message; mine: boolean }) {
  const { state, act, toast } = useApp();
  const { t, errorText } = useI18n();
  const chat = state.chats.find((c) => c.id === m.chatId);
  const photo = m.kind === "image";
  const wall = wallOf(m);
  const bubble = bubbleOf(m) ?? "default";
  const [busy, setBusy] = useState(false);
  const [took, setTook] = useState<string | null>(null);
  const [plusOpen, setPlusOpen] = useState(false);
  const plus = usePlusPlace(!!wall?.id.startsWith("plus-"));
  if (mine || !chat || (!photo && !wall)) return null;
  const used = photo ? took !== null && chat.wallpaper === took : chat.wallpaper === wall?.id && (chat.bubble ?? "default") === bubble;
  const use = async () => {
    if (used || busy) return;
    if (wall?.id.startsWith("plus-") && plus.offered && plus.status !== null && !plus.status.plus) return setPlusOpen(true);
    haptic("success");
    if (!photo) return act({ type: "chat", chatId: chat.id, patch: { wallpaper: wall!.id, bubble } });
    setBusy(true);
    try {
      const blob = await (await fetch(m.meta.src!)).blob();
      const media = mediaIdFor(blob);
      const res = await uploadBlob(media, blob);
      if (!res.ok) return toast(errorText(res));
      const id = photoWallpaperId(media);
      act({ type: "settings", patch: { wallpaperPhotos: [...photoWallpapers(state.settings.wallpaperPhotos, []), id] } });
      act({ type: "chat", chatId: chat.id, patch: { wallpaper: id, bubble } });
      setTook(id);
    } catch {
      toast(t("errors.media.photoUnreadableTry"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" onClick={() => void use()} aria-disabled={used || undefined} data-look-use={used ? "used" : ""} className={cn("flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-[14px] font-semibold transition-[scale] active:scale-[0.97]", used ? "glass-tile" : "metal")}>
        {busy ? <Spinner size={17} /> : used ? <Check size={16} strokeWidth={2.4} aria-hidden /> : null}
        {!busy && (used ? t("settings.accounts.inUse") : t("thread.lookShare.use"))}
      </button>
      {plusOpen && <PlusSheet open onClose={() => setPlusOpen(false)} />}
    </>
  );
}

export function LookCard({ m, mine, stamp }: { m: Message; mine: boolean; stamp: React.ReactNode }) {
  const { state } = useApp();
  const { t } = useI18n();
  const wall = wallOf(m);
  const who = (state.users[m.senderId]?.name ?? "").split(" ")[0];
  return (
    <div className="flex w-[min(248px,66vw)] flex-col gap-2 pt-0.5" data-look-share={m.id}>
      <div aria-hidden className="relative flex h-[132px] flex-col justify-center gap-1.5 overflow-hidden rounded-[15px] px-3 shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.12)]" style={{ background: wall && wall.css !== "none" ? onPage(wall.css) : "var(--background)" }}>
        <span className="h-[22px] w-[52%] self-start rounded-[11px] bg-(--bubble-in)" />
        <span className="h-[34px] w-[68%] self-start rounded-[13px] bg-(--bubble-in)" />
        <span className="flex h-[30px] w-[60%] items-end justify-end self-end rounded-[13px] bg-(--bubble-out) px-2 pb-1 text-(--bubble-out-text)" style={bubbleColourStyle(chatBubble(bubbleOf(m), undefined))}>
          <CheckCheck size={13} strokeWidth={2.2} className="opacity-70" />
        </span>
      </div>
      <p className="px-0.5 text-[15px] leading-snug font-semibold" dir="auto">{mine ? t("thread.lookShare.yours") : t("thread.lookShare.by", { name: who })}</p>
      <UseLook m={m} mine={mine} />
      <div className="-mt-1 flex justify-end">{stamp}</div>
    </div>
  );
}
