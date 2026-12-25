"use client";

// "How far away are you?" (native/android ui/thread/EtaShare.kt): Share ETA comes up under the message. Tapped, it opens into the card
// they would get, seen only here, with one key to share it until you arrive. The words are read on this device only, and nothing goes
// to anyone before that key.
import "./x-motion.css";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowUp, Lock, Navigation, X } from "lucide-react";
import { findDestination } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { haptic } from "@/lib/haptics";
import { ARRIVE_WITHIN_M, metersBetween } from "@/lib/message-meta";
import { asksHowFar } from "@/lib/how-far";
import { meetingPlace } from "@/lib/on-my-way";
import type { LiveDest, Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { LOCATION_GO, LOCATION_WAY } from "./location-ask";
import { Spinner, useReduceMotion } from "./ui";
import { EtaChip, WayCard } from "./way-card";

const FRESH = 45 * 60_000;

// The message being answered: the newest one in the chat, someone else's, asking how far you are.
export function askedJustNow(messages: readonly Message[], me: string, now: number): Message | null {
  const last = messages.at(-1);
  if (!last || last.senderId === me || last.kind !== "text" || last.deleted || last.meta.undecryptable || last.meta.locAsk || last.meta.viewOnce || now - last.createdAt > FRESH) return null;
  return asksHowFar(last.body) ? last : null;
}

function spot(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((done) => {
    if (!navigator.geolocation) return done(null);
    navigator.geolocation.getCurrentPosition(
      (p) => done({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => done(null),
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  });
}

export function EtaShare({ ask, messages, indent }: { ask: Message; messages: readonly Message[]; indent: boolean }) {
  const { state, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const still = useReduceMotion();
  const [gone, setGone] = useState(false);
  const [step, setStep] = useState<"offer" | "finding" | { here: { lat: number; lng: number }; dest: LiveDest }>("offer");
  const box = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  // The chat stays at its foot as this opens.
  useLayoutEffect(() => {
    const el = box.current;
    const list = el?.closest<HTMLElement>("[data-thread-scroll]");
    if (!el || !list || list.scrollHeight - list.scrollTop - list.clientHeight > 320) return;
    const keep = () => (list.scrollTop = list.scrollHeight);
    keep();
    const eye = new ResizeObserver(keep);
    eye.observe(el);
    const end = window.setTimeout(() => eye.disconnect(), 900);
    return () => {
      eye.disconnect();
      window.clearTimeout(end);
    };
  }, [step]);

  const elsewhere = () => {
    setStep("offer");
    window.dispatchEvent(new CustomEvent(LOCATION_GO, { detail: { chatId: ask.chatId, dest: null } }));
  };
  const begin = async () => {
    haptic("light");
    const to = meetingPlace(messages, Date.now());
    // Nowhere named in the chat: the location sheet asks where.
    if (!to) return elsewhere();
    setStep("finding");
    const here = await spot();
    if (!alive.current) return;
    if (!here) return elsewhere();
    let dest = "dest" in to ? to.dest : null;
    if ("name" in to) {
      const rough = (n: number) => Math.round(n * 10) / 10;
      const res = await answered(() => findDestination(to.name, { lat: rough(here.lat), lng: rough(here.lng) }));
      if (!alive.current) return;
      if (!res.ok) toast(errorText(res));
      const p = res.ok ? res.places[0] : undefined;
      if (p) dest = { lat: p.lat, lng: p.lng, name: p.label };
    }
    if (!dest || metersBetween(here, dest) <= ARRIVE_WITHIN_M) return elsewhere();
    setStep({ here, dest });
  };
  const share = () => {
    if (typeof step !== "object") return;
    haptic("success");
    setGone(true);
    window.dispatchEvent(new CustomEvent(LOCATION_WAY, { detail: { chatId: ask.chatId, from: step.here, dest: step.dest } }));
  };
  const spring = { type: "spring", visualDuration: still ? 0 : 0.42, bounce: still ? 0 : 0.16 } as const;
  const shown = typeof step === "object" ? step : null;
  const left = shown ? metersBetween(shown.here, shown.dest) : 0;
  return (
    <div ref={box} className={indent ? "ps-9" : undefined} data-eta-share>
      <AnimatePresence mode="popLayout" initial={!still}>
        {gone ? null : shown ? (
          <motion.div
            key="card"
            className="w-[276px] max-w-full pt-1.5 pb-1"
            style={{ transformOrigin: "0% 0%" }}
            initial={{ opacity: 0, scale: 0.42, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.92, x: 56, filter: "blur(6px)", transition: { duration: 0.22 } }}
            transition={spring}
          >
            <p className="mb-1.5 flex items-center justify-center gap-1 text-[11.5px] font-medium text-muted-foreground">
              <Lock size={11} strokeWidth={2.4} aria-hidden /> {t("thread.eta.onlyYou")}
            </p>
            <WayCard id={`eta-${ask.id}`} from={shown.here} to={shown.dest} user={state.me} fresh chip={<EtaChip id={`eta-${ask.id}`} left={left} />} name={state.me.name.split(" ")[0]} line={shown.dest.name ? t("thread.location.toGoPlace", { distance: format.distance(left), place: shown.dest.name }) : t("thread.location.toGo", { distance: format.distance(left) })} className="rounded-[22px]" />
            <motion.div className="mt-2 flex gap-2" initial={{ opacity: 0, y: still ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: still ? 0 : 0.12 }}>
              <button type="button" aria-label={t("common.cancel")} onClick={() => setStep("offer")} className="glass grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-90" data-eta-cancel>
                <X size={18} strokeWidth={2.2} aria-hidden />
              </button>
              <button type="button" onClick={share} className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#1583f0] px-4 text-[15px] font-semibold text-white transition-transform active:scale-[0.97]" data-eta-go>
                <ArrowUp size={18} strokeWidth={2.6} aria-hidden className="shrink-0" />
                <span className="truncate">{t("thread.location.shareUntilArrive")}</span>
              </button>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="chip" className="flex pt-1.5" style={{ transformOrigin: "0% 0%" }} initial={{ opacity: 0, scale: 0.6, y: still ? 0 : -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.14 } }} transition={spring}>
            <button type="button" onClick={() => step === "offer" && void begin()} className="glass flex h-10 items-center gap-2 rounded-full ps-3.5 pe-4 text-[14.5px] font-semibold text-[#0a78e6] transition-transform active:scale-[0.96] dark:text-[#5eb1ff]" data-eta-offer>
              {step === "finding" ? <Spinner size={16} /> : <Navigation size={16} strokeWidth={2} aria-hidden className="fill-current rtl:-scale-x-100" />}
              {t("thread.place.shareEta")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
