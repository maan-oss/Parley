"use client";

import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { EmojiPanel } from "./emoji-panel";

// The stickers a photo can carry (photo-editor.tsx): every emoji, as an update's sticker tray has them, put on the photo as a
// sticker to move, size and turn. Over the editor, so a layer above its own.
export function PhotoStickerSheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (emoji: string) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.emoji.stickers")} layer="z-[80]">
      <div className="-mx-5 -mt-2 px-2" data-photo-stickers>
        <EmojiPanel surface={false} onPick={onPick} />
      </div>
    </PickerSheet>
  );
}
