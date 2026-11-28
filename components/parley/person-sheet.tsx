"use client";

// Someone's profile in a sheet, for a name met outside a chat (a mention on an update): their banner, photo, name, username and
// about line, as much as their privacy choices let this account see, and a way to message them. Someone who keeps their photo
// or about line to their contacts shows as a private profile rather than an empty one. Nothing is opened or made by looking.
import { useEffect, useState } from "react";
import { Lock, MessageCircle } from "lucide-react";
import type { Id, User } from "@/lib/types";
import { profileOf } from "@/app/actions";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { bannerTone } from "./profile-photo";
import { Avatar, Button, Sheet, revealWhenLoaded } from "./ui";

export function PersonSheet({ person, onClose, onMessage, layer }: { person: { id: Id; name: string } | null; onClose: () => void; onMessage: (id: Id) => void; layer?: string }) {
  const { state } = useApp();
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
  return (
    <Sheet open={!!person} onClose={onClose} title={name} bare layer={layer}>
      <div data-person-sheet className="flex flex-col px-4 pb-5">
        <div className="relative aspect-[3/1] w-full overflow-hidden rounded-[22px]" style={{ background: user?.banner ? undefined : bannerTone(user?.hue ?? 210) }}>
          {user?.banner && (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={revealWhenLoaded} src={user.banner} alt="" className="size-full object-cover" />
          )}
        </div>
        <div className="-mt-[46px] flex flex-col items-center gap-1 px-2 text-center">
          <div className="rounded-full ring-[5px] ring-(--sheet-bg,var(--background))">
            <Avatar name={name} hue={user?.hue ?? 210} photo={user?.photo} size={92} />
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
      </div>
    </Sheet>
  );
}
