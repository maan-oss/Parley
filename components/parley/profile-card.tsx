"use client";

// A profile as a card: the banner across the top, the photo over its lower edge, then the name, the handle and one
// line about the person. Your own card is editable in place: tap the banner to change it, the photo to change it,
// and the name or the line to type a new one. Anyone else's card (a bump) is read-only.
import { useEffect, useRef, useState } from "react";
import { Lock, Pencil } from "lucide-react";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { EditableBanner, EditablePhoto, bannerTone } from "./profile-photo";
import { Avatar } from "./ui";

// What a card shows of a person: yours, or someone else's as their privacy choices allow (lib/server/accounts.ts).
export type CardPerson = Pick<User, "name" | "handle" | "hue" | "photo" | "banner" | "about">;

export function ProfileCard({ person, editable = false, compact = false }: { person: CardPerson; editable?: boolean; compact?: boolean }) {
  const { act, toast, state } = useApp();
  const { t } = useI18n();
  const avatar = compact ? 76 : 100;
  // Your own sealed profile (lib/e2e/profile.ts): new photos go up encrypted, and the card says who can read them.
  const sealed = editable && !!state.me.sealed;

  const saveText = (name: string, about: string) => {
    act({ type: "profile", name, about });
    toast(t("settings.account.profileSaved"));
  };

  return (
    <section aria-label={person.name} data-profile-card className="flex flex-col">
      {editable ? (
        <EditableBanner
          name={person.name}
          hue={person.hue}
          banner={person.banner}
          seal={sealed}
          onSave={(src) => {
            act({ type: "banner", src });
            toast(src ? t("settings.profile.bannerUpdated") : t("settings.profile.bannerRemoved"));
          }}
        />
      ) : (
        <div className="relative aspect-[3/1] w-full overflow-hidden rounded-[22px]" style={{ background: person.banner ? undefined : bannerTone(person.hue) }}>
          {person.banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={person.banner} alt="" className="size-full object-cover" />
          )}
        </div>
      )}

      <div className={cn("-mt-[42px] flex flex-col items-center px-4 text-center", compact ? "gap-1" : "gap-1.5")}>
        <div className="rounded-full ring-[5px] ring-background">
          {editable ? (
            <EditablePhoto
              name={person.name}
              hue={person.hue}
              photo={person.photo}
              size={avatar}
              canEdit
              subject="profile"
              seal={sealed}
              onSave={(src) => {
                act({ type: "photo", src });
                toast(src ? t("settings.account.photoUpdated") : t("settings.account.photoRemoved"));
              }}
            />
          ) : (
            <Avatar name={person.name} hue={person.hue} photo={person.photo} size={avatar} />
          )}
        </div>

        <div className={cn("flex max-w-full flex-col items-center", compact ? "mt-1" : "mt-2")}>
          {editable ? (
            <>
              <EditableLine
                value={person.name}
                label={t("settings.profile.editName")}
                className={cn("font-bold tracking-[-0.02em]", compact ? "text-[19px]" : "text-[26px] leading-tight")}
                allowEmpty={false}
                emptyMessage={t("setup.profile.nameMissing")}
                maxLength={40}
                onCommit={(name) => saveText(name, person.about)}
              />
              <bdi dir="ltr" className={cn("text-muted-foreground", compact ? "text-[13px]" : "text-[14px]")}>
                @{person.handle}
              </bdi>
              <EditableLine
                value={person.about}
                label={t("settings.profile.editAbout")}
                placeholder={t("settings.profile.addAbout")}
                className={cn("text-muted-foreground", compact ? "text-[13.5px]" : "text-[15px] leading-relaxed")}
                allowEmpty
                maxLength={139}
                onCommit={(about) => saveText(person.name, about)}
              />
              {sealed && (
                <p data-profile-sealed className={cn("flex max-w-[34ch] items-start justify-center gap-1.5 text-muted-foreground", compact ? "mt-1.5 text-[12px]" : "mt-2.5 text-[12.5px] leading-snug")}>
                  <Lock size={12} strokeWidth={2.1} aria-hidden className="mt-[3px] shrink-0" />
                  <span>{t("settings.profile.sealedNote")}</span>
                </p>
              )}
            </>
          ) : (
            <>
              <p dir="auto" className={cn("max-w-full font-bold tracking-[-0.02em] break-words", compact ? "text-[19px]" : "text-[26px] leading-tight")}>
                {person.name}
              </p>
              <bdi dir="ltr" className={cn("text-muted-foreground", compact ? "text-[13px]" : "text-[14px]")}>
                @{person.handle}
              </bdi>
              {person.about && <p dir="auto" className={cn("max-w-[32ch] break-words text-muted-foreground", compact ? "text-[13.5px]" : "text-[15px] leading-relaxed")}>{person.about}</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

// Text that is shown as a plain line until it's tapped, then becomes a field. Enter or leaving the field saves it;
// Escape puts the old text back.
function EditableLine({
  value,
  label,
  placeholder,
  className,
  allowEmpty,
  emptyMessage,
  maxLength,
  onCommit,
}: {
  value: string;
  label: string;
  placeholder?: string;
  className?: string;
  allowEmpty: boolean;
  emptyMessage?: string;
  maxLength: number;
  onCommit: (next: string) => void;
}) {
  const { toast } = useApp();
  const [editing, setEditing] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // Set when Enter or Escape ends the edit, so focus goes back to the text rather than nowhere.
  const back = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) field.current?.focus();
  }, [editing]);

  const finish = (raw: string) => {
    setEditing(false);
    if (back.current) requestAnimationFrame(() => button.current?.focus());
    back.current = false;
    const next = raw.trim();
    if (next === value) return;
    if (!next && !allowEmpty) return toast(emptyMessage ?? value);
    onCommit(next);
  };

  if (!editing) {
    return (
      <button
        ref={button}
        type="button"
        aria-label={label}
        onClick={() => setEditing(true)}
        className={cn("focus-inset group flex max-w-full items-center gap-2 rounded-xl px-2 py-0.5 text-center transition-colors hover:bg-foreground/[0.05]", className)}
      >
        <span dir="auto" className={cn("min-w-0 break-words", !value && "border-b border-dashed border-foreground/30")}>
          {value || placeholder}
        </span>
        <Pencil size={14} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
      </button>
    );
  }

  return (
    <input
      ref={field}
      defaultValue={value}
      maxLength={maxLength}
      dir="auto"
      aria-label={label}
      placeholder={placeholder}
      onBlur={(e) => finish(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          back.current = true;
          e.currentTarget.blur();
        } else if (e.key === "Escape") {
          back.current = true;
          e.currentTarget.value = value;
          e.currentTarget.blur();
        }
      }}
      className={cn("w-full max-w-[32ch] bg-transparent text-center outline-none", className)}
    />
  );
}
