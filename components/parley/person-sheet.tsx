"use client";

// Someone's profile in a sheet, for a name met outside a chat (a mention on an update): their banner, photo, name, username and
// about line, as much as their privacy choices let this account see, and a way to message them. Someone who keeps their photo
// or about line to their contacts shows as a private profile rather than an empty one. Nothing is opened or made by looking.
import { useEffect, useState } from "react";
import { Bell, BellOff, Lock, MessageCircle } from "lucide-react";
import type { Id, User } from "@/lib/types";
import { photoOpened, profileOf } from "@/app/actions";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { EditablePhoto, ViewableBanner } from "./profile-photo";
import { Button, Sheet } from "./ui";

export function PersonSheet({ person, onClose, onMessage, layer }: { person: { id: Id; name: string } | null; onClose: () => void; onMessage: (id: Id) => void; layer?: string }) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const [found, setFound] = useState<{ id: Id; user: User; private: boolean } | null>(null);
  const id = person?.id;
  useEffect(() => {
    if (!id) return;
    let alive = true;
    void profileOf(id).then((res) => {
      if (alive && res.ok) setFound({ id, user: res.user, private: res.private });
    });
    return () => {
      alive = false;
    };
  }, [id]);
  // Drawn at once from what this device already knows of them, then from the server's answer.
  const known = id ? state.users[id] : undefined;
  const user = found && found.id === id ? found.user : known;
  const name = user?.name ?? person?.name ?? "";
  const first = name.split(" ")[0] || name;
  const hidden = found && found.id === id ? found.private : false;
  const quiet = !!id && !!state.settings.quietPeople?.includes(id);
  return (
    <Sheet open={!!person} onClose={onClose} title={name} bare layer={layer}>
      <div data-person-sheet className="flex flex-col px-4 pb-5">
        {/* The banner and the photo each open whole when tapped, as on the person's own page. */}
        <ViewableBanner name={name} banner={user?.banner} hue={user?.hue ?? 210} className="rounded-[22px]" />
        <div className="-mt-[46px] flex flex-col items-center gap-1 px-2 text-center">
          <div data-photo-above className="rounded-full ring-[5px] ring-(--sheet-bg,var(--background))">
            <EditablePhoto still over name={name} hue={user?.hue ?? 210} photo={user?.photo ?? ""} size={92} canEdit={false} subject="profile" onSeen={user ? () => void photoOpened(user.id).catch(() => {}) : undefined} onSave={() => {}} />
          </div>
          <h2 dir="auto" className="mt-2 max-w-full truncate text-[23px] leading-tight font-bold tracking-[-0.02em]">
            {name}
          </h2>
          {user?.handle && (
            <p dir="ltr" className="text-[14px] text-muted-foreground">
              @{user.handle}
            </p>
          )}
          {user?.about && !hidden && (
            <p dir="auto" className="mt-2 max-w-[34ch] text-[15px] leading-snug text-pretty">
              {user.about}
            </p>
          )}
        </div>
        {hidden && (
          <div className="mt-5 flex items-center gap-3 rounded-[18px] bg-foreground/[0.05] px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.07]">
              <Lock size={17} strokeWidth={2} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold">{t("info.profile.private")}</span>
              <span className="block text-[13.5px] leading-snug text-muted-foreground">{t("info.profile.privateText", { name: first })}</span>
            </span>
          </div>
        )}
        {id && id !== state.me.id && (
          <Button className="mt-5 w-full" onClick={() => onMessage(id)}>
            <MessageCircle size={17} strokeWidth={2} aria-hidden /> {t("status.story.message", { name: first })}
          </Button>
        )}
        {/* Muted from here: their messages, in any chat, come without a sound or an alert, unless they name you. Only on this
            account; they aren't told. */}
        {id && id !== state.me.id && (
          <button
            type="button"
            aria-pressed={quiet}
            onClick={() => {
              const now = state.settings.quietPeople ?? [];
              act({ type: "settings", patch: { quietPeople: quiet ? now.filter((x) => x !== id) : [...now, id] } });
              toast(quiet ? t("info.profile.unmuted", { name: first }) : t("info.profile.muted", { name: first }));
            }}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-foreground/85 transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.09]"
            data-person-quiet={quiet ? "on" : "off"}
          >
            {quiet ? <Bell size={17} strokeWidth={2} aria-hidden /> : <BellOff size={17} strokeWidth={2} aria-hidden />}
            {quiet ? t("info.profile.unmute", { name: first }) : t("info.profile.mute", { name: first })}
          </button>
        )}
      </div>
    </Sheet>
  );
}
