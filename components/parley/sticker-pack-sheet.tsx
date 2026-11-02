"use client";

// Send as pack, from Your stickers (sticker-panel.tsx): every sticker made on this device, all picked to start with, a
// name for the pack, and Send. They go to the chat as one sticker message carrying them all (composer.tsx,
// sendStickerPack); the other side sees the pack's card and adds them all with one tap (sticker-pack.tsx). Up to
// MAX_PACK_STICKERS at once, as in WhatsApp. Loaded only when it opens.

import { useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { MAX_PACK_STICKERS } from "@/lib/gifs";
import { pictureBlob, serverShelf, shelfSnapshot, subscribeShelf } from "@/lib/sticker-store";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { PickerSheet } from "./pickers";
import { Button } from "./ui";
import { OwnSticker } from "./sticker-art";

const NAME_MAX = 60;

export function StickerPackSheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (stickers: Blob[], name: string) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.stickerPack.title")}>
      {open && <PackBody onSend={onSend} />}
    </PickerSheet>
  );
}

function PackBody({ onSend }: { onSend: (stickers: Blob[], name: string) => void }) {
  const { t } = useI18n();
  const { state } = useApp();
  const shelf = useSyncExternalStore(subscribeShelf, shelfSnapshot, serverShelf);
  const own = shelf.own.filter((id) => shelf.urls[id]);
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(() => new Set(own.slice(MAX_PACK_STICKERS)));
  const first = state.me.name.split(" ")[0] || state.me.name;
  const [name, setName] = useState(() => t("thread.stickerPack.defaultName", { name: first }));
  const picked = own.filter((id) => !skipped.has(id));
  const full = picked.length >= MAX_PACK_STICKERS;

  const toggle = (id: string) =>
    setSkipped((s) => {
      const next = new Set(s);
      if (next.has(id)) {
        if (full) return s;
        next.delete(id);
      } else next.add(id);
      return next;
    });

  const send = () => {
    const blobs = picked.map((id) => pictureBlob(id)).filter((b): b is Blob => !!b);
    if (blobs.length) onSend(blobs, name.trim().slice(0, NAME_MAX) || t("thread.stickerPack.defaultName", { name: first }));
  };

  return (
    <div className="flex flex-col gap-4" data-sticker-pack-sheet>
      <p className="text-[13px] leading-snug text-muted-foreground">{t("thread.stickerPack.intro")}</p>
      <label className="flex flex-col gap-1.5">
        <span className="px-1 text-[12px] font-semibold text-muted-foreground">{t("thread.stickerPack.name")}</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
          maxLength={NAME_MAX}
          dir="auto"
          aria-label={t("thread.stickerPack.name")}
          className="glass h-11 rounded-2xl px-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-foreground/25"
        />
      </label>
      <div className="grid grid-cols-4 gap-2 md:grid-cols-5" role="group" aria-label={t("thread.stickerPack.pick")}>
        {own.map((id) => {
          const on = !skipped.has(id);
          return (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-label={t("thread.sticker.yours")}
              disabled={!on && full}
              onClick={() => toggle(id)}
              data-pack-pick={id}
              className={cn(
                "relative aspect-square rounded-[18px] p-[8%] transition-[background-color,transform,opacity] duration-150 active:scale-[0.94] disabled:opacity-40",
                on ? "bg-foreground/[0.07]" : "bg-transparent opacity-55",
              )}
            >
              <OwnSticker src={shelf.urls[id]} clip={!!shelf.clips[id]} alt="" />
              <span
                aria-hidden
                className={cn(
                  "absolute end-1.5 top-1.5 grid size-[22px] place-items-center rounded-full border-2 transition-colors",
                  on ? "metal border-transparent" : "border-foreground/30 bg-surface",
                )}
              >
                {on && <Check size={13} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
      <Button className="w-full" disabled={!picked.length} onClick={send} data-pack-send>
        <Send size={16} className="rtl:-scale-x-100" /> {t("thread.stickerPack.sendCount", { count: picked.length })}
      </Button>
    </div>
  );
}
