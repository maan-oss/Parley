"use client";

import { useCallback, useRef, useState } from "react";
import { Camera, ImagePlus } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SignupLook } from "@/lib/signup-look";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import type { Picked } from "./profile-photo";

const PhotoCropper = lazyPart(() => import("./profile-photo").then((m) => m.PhotoCropper));

// A new account's picture and banner, on the same screen as its name: the banner across the back, the photo over its foot.
// Both can be left out. They are cropped here and kept (lib/signup-look.ts) until the account is made.
export function SignupPictures({ value, onChange }: { value: SignupLook; onChange: (next: SignupLook) => void }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState<(Picked & { what: "photo" | "banner" }) | null>(null);
  const [asked, setAsked] = useState(false);
  const [bad, setBad] = useState(false);
  const photo = useRef<HTMLInputElement>(null);
  const banner = useRef<HTMLInputElement>(null);
  const pick = async (what: "photo" | "banner", file: File | undefined) => {
    if (!file) return;
    setAsked(true);
    setBad(false);
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      setPicked({ bmp, url: URL.createObjectURL(file), what });
    } catch {
      setBad(true);
    }
  };
  const close = useCallback(() => {
    setPicked((p) => {
      if (p) {
        p.bmp.close();
        URL.revokeObjectURL(p.url);
      }
      return null;
    });
  }, []);
  const input = (what: "photo" | "banner") => (
    <input
      ref={what === "photo" ? photo : banner}
      type="file"
      accept="image/*"
      className="hidden"
      data-signup-input={what}
      onChange={(e) => {
        void pick(what, e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );
  return (
    <div className="relative mb-5 pb-10" data-signup-pictures>
      <button
        type="button"
        onClick={() => banner.current?.click()}
        aria-label={t(value.banner ? "media.banner.change" : "media.banner.add")}
        className="focus-inset group relative block aspect-[3/1] w-full overflow-hidden rounded-[24px] bg-foreground/[0.07] transition-transform active:scale-[0.985]"
      >
        {value.banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.banner} alt="" className="size-full object-cover [animation:fade-in_260ms_ease-out_both]" />
        )}
        <span aria-hidden className={cn("absolute end-3 top-3 grid size-9 place-items-center rounded-full", value.banner ? "bg-black/45 text-white backdrop-blur-md" : "text-foreground/60")}>
          <ImagePlus size={19} strokeWidth={1.9} />
        </span>
      </button>
      <button
        type="button"
        onClick={() => photo.current?.click()}
        aria-label={t(value.photo ? "media.photo.changeProfile" : "media.photo.addProfile")}
        className="absolute start-4 bottom-0 grid size-[92px] place-items-center overflow-hidden rounded-full bg-card text-foreground/60 ring-4 ring-background transition-transform active:scale-95"
      >
        {value.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.photo} alt="" className="size-full object-cover [animation:fade-in_260ms_ease-out_both]" />
        ) : (
          <span className="grid size-full place-items-center bg-foreground/[0.09]">
            <Camera size={27} strokeWidth={1.8} aria-hidden />
          </span>
        )}
      </button>
      {input("photo")}
      {input("banner")}
      {bad && <p role="alert" className="absolute start-[124px] end-0 bottom-0 text-[13px] leading-snug text-destructive">{t("errors.media.photoUnreadableTry")}</p>}
      {asked && (
        <PhotoCropper
          picked={picked}
          title={t(picked?.what === "banner" ? "media.banner.title" : "media.photo.profile")}
          aspect={picked?.what === "banner" ? 3 : 1}
          onCancel={close}
          onDone={close}
          onSave={async (src: string) => {
            if (picked) onChange({ ...value, [picked.what]: src });
            return true;
          }}
        />
      )}
    </div>
  );
}
