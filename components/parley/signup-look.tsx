"use client";

import { useCallback, useRef, useState } from "react";
import { Camera } from "lucide-react";
import type { SignupLook } from "@/lib/signup-look";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import type { Picked } from "./profile-photo";

const PhotoCropper = lazyPart(() => import("./profile-photo").then((m) => m.PhotoCropper));

// A new account's photo, on the same screen as its name. It can be left out. It is cropped here and kept (lib/signup-look.ts)
// until the account is made.
export function SignupPhoto({ value, onChange }: { value: SignupLook; onChange: (next: SignupLook) => void }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [asked, setAsked] = useState(false);
  const [bad, setBad] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setAsked(true);
    setBad(false);
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      setPicked({ bmp, url: URL.createObjectURL(file) });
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
  return (
    <div className="mb-4 flex flex-col items-center" data-signup-pictures>
      <button type="button" onClick={() => input.current?.click()} className="group flex flex-col items-center gap-2.5 rounded-[24px] px-3 transition-transform active:scale-[0.97]">
        <span className="relative grid size-[116px] [@media(max-height:700px)]:size-[92px] shrink-0 place-items-center overflow-hidden rounded-full bg-foreground/[0.07] text-foreground/60 transition-colors group-hover:bg-foreground/[0.1]">
          {value.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.photo} alt="" className="size-full object-cover [animation:fade-in_260ms_ease-out_both]" />
          ) : (
            <Camera size={34} strokeWidth={1.6} aria-hidden />
          )}
        </span>
        <span className="text-[15px] font-semibold">{t(value.photo ? "media.photo.changeProfile" : "media.photo.addProfile")}</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        data-signup-input="photo"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {bad && <p role="alert" className="mt-2 text-[13px] leading-snug text-destructive">{t("errors.media.photoUnreadableTry")}</p>}
      {asked && (
        <PhotoCropper
          picked={picked}
          title={t("media.photo.profile")}
          aspect={1}
          onCancel={close}
          onDone={close}
          onSave={async (src: string) => {
            onChange({ photo: src });
            return true;
          }}
        />
      )}
    </div>
  );
}
