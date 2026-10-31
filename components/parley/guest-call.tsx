"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useState } from "react";
import { CircleCheck, Phone } from "lucide-react";
import { leaveAsGuest } from "@/app/actions";
import type { CallLinkRoomInfo } from "@/lib/server/calls";
import { CallLinkRoom } from "./call-link-room";
import { GUEST_LINK_KEY } from "./call-link-lobby";
import { useI18n } from "./i18n";
import { useApp, useCalmMotion } from "./provider";
import { Logo, Toasts } from "./ui";

// Where the page goes once a guest has left, and what it shows them.
const LEFT_KEY = "parley:guest-left";

// A guest's call (someone without an account, in through a call link: lib/server/guests.ts): the call link's call screen
// on its own, with nothing of the rest of Parley. Leaving ends the guest's account and goes to the page that says so.
export function GuestCall({ info }: { info: CallLinkRoomInfo }) {
  const { groupController } = useApp();
  const reducedMotion = useCalmMotion() ? "always" : "user";
  const leave = async () => {
    try {
      window.sessionStorage.setItem(LEFT_KEY, info.ok ? info.creator.name : "");
    } catch {
      // Only the words on the next page depend on it.
    }
    groupController.reset();
    await leaveAsGuest().catch(() => undefined);
    // A full load, so nothing of the guest's sign-in is left in this tab.
    window.location.replace("/guest/left");
  };
  return (
    <MotionConfig reducedMotion={reducedMotion}>
      <div className="app-canvas flex h-dvh w-full flex-col overflow-hidden">
        <CallLinkRoom info={info} guest onLeave={() => void leave()} />
        <Toasts />
      </div>
    </MotionConfig>
  );
}

// After a guest leaves: that they left, Rejoin (back to the link they came in through, to ask again), and Parley itself.
export function GuestLeft() {
  const { t } = useI18n();
  const [back, setBack] = useState<{ link: string | null; host: string }>({ link: null, host: "" });
  useEffect(() => {
    try {
      // Read once the page is in the browser: the server has no session storage.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBack({ link: window.sessionStorage.getItem(GUEST_LINK_KEY), host: window.sessionStorage.getItem(LEFT_KEY) ?? "" });
    } catch {
      // Without it, there's no Rejoin.
    }
  }, []);
  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
      <main className="glass-strong flex w-full max-w-[400px] flex-col items-center rounded-[30px] px-7 pt-9 pb-7 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-(--fresh)/15 text-(--fresh-ink)">
          <CircleCheck size={30} strokeWidth={1.9} aria-hidden />
        </span>
        <h1 className="mt-4 text-[22px] leading-tight font-bold tracking-[-0.02em]">{t("calls.guest.leftTitle")}</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{back.host ? t("calls.guest.leftThanks", { name: back.host }) : t("calls.guest.leftThanksAnon")}</p>
        {back.link && (
          <a href={back.link} className="metal mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold">
            <Phone size={17} aria-hidden /> {t("calls.guest.rejoin")}
          </a>
        )}
        <a href="/welcome" className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold hover:bg-foreground/[0.05]">
          <Logo size={20} /> {t("calls.guest.getParley")}
        </a>
      </main>
    </div>
  );
}
