"use client";

import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";
import { bannerTone } from "./profile-photo";

// The colours a group's or a community's banner can take, as hues: the colour behind it when it has no picture. Seven, spread
// round the wheel; the eighth place is for a picture of its own.
const BANNER_HUES = [18, 44, 96, 168, 205, 240, 330];

// The banner colour: a swatch each, the one in use marked, a tile to put up a picture instead (the photo picker, then the crop
// screen), and the automatic colour (the group's own) to go back to. The line under the title sits close under it. `tone`
// draws each swatch as the surface it is for draws its colour (a group's band, a community's cover).
export function BannerToneSheet({
  open,
  onClose,
  current,
  onPick,
  onUpload,
  tone = bannerTone,
}: {
  open: boolean;
  onClose: () => void;
  current: number | null;
  onPick: (hue: number | null) => void;
  onUpload: () => void;
  tone?: (hue: number) => string;
}) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("info.banner.colour")}>
      <div className="px-5 pt-1 pb-5">
        <div className="grid grid-cols-4 gap-2.5">
          {BANNER_HUES.map((hue) => (
            <button
              key={hue}
              type="button"
              aria-label={t("info.banner.colour")}
              aria-pressed={current === hue}
              onClick={() => onPick(hue)}
              className={cn("aspect-[3/2] w-full rounded-[16px] transition-transform duration-150 active:scale-[0.96]", current === hue && "ring-2 ring-foreground ring-offset-2 ring-offset-background")}
              style={{ background: tone(hue) }}
            />
          ))}
          <button
            type="button"
            onClick={onUpload}
            data-banner-upload
            className="flex aspect-[3/2] w-full flex-col items-center justify-center gap-0.5 rounded-[16px] border-[1.5px] border-dashed border-foreground/20 bg-foreground/[0.03] px-1 text-foreground/80 transition-[transform,background-color,border-color] duration-150 hover:border-foreground/35 hover:bg-foreground/[0.06] active:scale-[0.96]"
          >
            <ImagePlus size={18} strokeWidth={1.8} aria-hidden />
            <span className="line-clamp-2 text-center text-[11.5px] leading-[1.15] font-medium md:text-[12px]">{t("media.photo.upload")}</span>
          </button>
        </div>
        <Button variant="glass" className="mt-3 w-full" aria-pressed={current === null} onClick={() => onPick(null)}>
          {t("info.banner.colourAuto")}
        </Button>
      </div>
    </Sheet>
  );
}
