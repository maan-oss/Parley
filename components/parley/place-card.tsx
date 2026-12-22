"use client";

// A place named in a message ("Meet at Elmwood Roasters in 20?"), as a quiet underline: a tap (or a hold) opens a glass card
// over the chat with whether it is open, when it closes or opens, how far it is on foot and by car, and Directions and Share
// ETA, without leaving the chat. The place is looked up only when tapped (app/actions.ts, lookUpPlace), near where this phone
// roughly is if it lets us know.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { CarFront, Footprints } from "lucide-react";
import { cn } from "@/lib/cn";
import { Send, Turn } from "./glyphs";
import { lookUpPlace } from "@/app/actions";
import type { PlaceCard as Found } from "@/lib/server/geo";
import { openNow } from "@/lib/opening-hours";
import { PLACE_KINDS, type PlaceKind } from "@/lib/plans";
import { PLACE_ICONS } from "./plan-place";
import { answered } from "@/lib/i18n/errors";
import { haptic } from "@/lib/haptics";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useLayer, useReduceMotion } from "./ui";

// Where this phone is, roughly, asked once a session and only when a place is tapped.
let here: Promise<{ lat: number; lng: number } | null> | null = null;
function whereAmI(): Promise<{ lat: number; lng: number } | null> {
  here ??= new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 10 * 60_000 },
    );
  });
  return here;
}
function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6_371_000 * 2 * Math.asin(Math.sqrt(h));
}

export function PlaceName({ name, chatId }: { name: string; chatId: string }) {
  const [at, setAt] = useState<DOMRect | null>(null);
  const hold = useRef(0);
  // The card opens under the whole message (or over it, near the bottom), not over the rest of its words.
  const open = (el: HTMLElement) => {
    haptic("light");
    const word = el.getBoundingClientRect();
    const face = el.closest("[data-bubble-face]")?.getBoundingClientRect();
    setAt(face ? new DOMRect(word.left, face.top, word.width, face.height) : word);
  };
  return (
    <>
      <button
        type="button"
        data-place-name={name}
        onClick={(e) => {
          e.stopPropagation();
          open(e.currentTarget);
        }}
        onPointerDown={(e) => {
          const el = e.currentTarget;
          window.clearTimeout(hold.current);
          hold.current = window.setTimeout(() => open(el), 380);
        }}
        onPointerUp={() => window.clearTimeout(hold.current)}
        onPointerLeave={() => window.clearTimeout(hold.current)}
        className="inline rounded-[6px] underline decoration-current/45 decoration-[1.5px] underline-offset-[3px] transition-colors active:bg-current/15"
      >
        {name}
      </button>
      <PlacePop name={name} chatId={chatId} at={at} onClose={() => setAt(null)} />
    </>
  );
}

function PlacePop({ name, chatId, at, onClose }: { name: string; chatId: string; at: DOMRect | null; onClose: () => void }) {
  const { send, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const reduce = useReduceMotion();
  const open = !!at;
  useLayer(open, onClose);
  const [state, setState] = useState<{ place: Found | null; dist: number | null } | "loading" | "failed">("loading");
  useEffect(() => {
    if (!open) return;
    let live = true;
    setState("loading");
    void (async () => {
      const me = await whereAmI();
      const res = await answered(() => lookUpPlace(name, me));
      if (!live) return;
      if (!res.ok) {
        toast(errorText(res));
        return setState("failed");
      }
      setState({ place: res.place, dist: res.place && me ? metres(me, res.place) : null });
    })();
    return () => {
      live = false;
    };
  }, [open, name, toast, errorText]);
  if (typeof document === "undefined") return null;
  const vw = window.innerWidth;
  const w = Math.min(360, vw - 24);
  const left = at ? Math.max(12, Math.min(vw - w - 12, at.left + at.width / 2 - w / 2)) : 0;
  const below = at ? at.bottom + 12 + 230 < window.innerHeight : true;
  const top = at ? (below ? at.bottom + 10 : Math.max(12, at.top - 10 - 230)) : 0;
  const found = typeof state === "object" ? state.place : null;
  const dist = typeof state === "object" ? state.dist : null;
  const walk = dist !== null ? Math.max(1, Math.round(dist / 80)) : null;
  const drive = dist !== null ? Math.max(1, Math.round(dist / 500 + 2)) : null;
  const KindIcon = PLACE_ICONS[(PLACE_KINDS as readonly string[]).includes(found?.kind ?? "") ? (found?.kind as PlaceKind) : "pin"];
  const now = found?.hours ? openNow(found.hours) : null;
  const directions = () => {
    if (!found) return;
    const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
    window.open(apple ? `https://maps.apple.com/?daddr=${found.lat},${found.lng}` : `https://www.google.com/maps/dir/?api=1&destination=${found.lat},${found.lng}`, "_blank", "noopener");
  };
  const shareEta = () => {
    if (!found || walk === null) return;
    send(chatId, { kind: "text", body: t("thread.place.eta", { place: found.name, min: format.number(walk) }), meta: {}, replyToId: null });
    toast(t("thread.place.etaSent"));
    onClose();
  };
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-[55]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            key="card"
            role="dialog"
            aria-label={name}
            data-place-card
            className="menu-glass fixed z-[56] overflow-hidden rounded-[30px] p-4"
            style={{ left, top, width: w, transformOrigin: `${at ? at.left + at.width / 2 - left : w / 2}px ${below ? "0%" : "100%"}` }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8, filter: "blur(6px)", transition: { duration: 0.18 } }}
            transition={{ type: "spring", visualDuration: 0.38, bounce: 0.22 }}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-[46px] shrink-0 place-items-center rounded-[15px] bg-foreground/[0.07]">
                <KindIcon size={22} strokeWidth={1.8} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p dir="auto" className="truncate text-[19px] leading-tight font-semibold tracking-[-0.01em]">{found?.name ?? name}</p>
                <p className="mt-1 truncate text-[14px] leading-tight text-muted-foreground">
                  {state === "loading" ? (
                    t("thread.place.looking")
                  ) : !found ? (
                    t("thread.place.notFound")
                  ) : now ? (
                    <>
                      <span className={cn("font-semibold", now.open ? "text-[#1f9d4d] dark:text-[#4cd07d]" : "text-(--danger)")}>{now.open ? t("thread.place.open") : t("thread.place.closed")}</span>
                      <span className="ms-1.5">
                        {now.open ? (now.closesAt ? t("thread.place.closes", { time: format.clock(now.closesAt.getTime()) }) : t("thread.place.allDay")) : now.opensAt ? t("thread.place.opens", { time: format.clock(now.opensAt.getTime()) }) : ""}
                      </span>
                    </>
                  ) : (
                    t("thread.place.noHours")
                  )}
                </p>
              </div>
            </div>
            {state === "loading" ? (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <span className="h-[62px] animate-pulse rounded-[18px] bg-foreground/[0.07]" />
                <span className="h-[62px] animate-pulse rounded-[18px] bg-foreground/[0.07]" />
              </div>
            ) : found && walk !== null ? (
              // How long it takes, on foot and by car, side by side.
              <div className="mt-4 grid grid-cols-2 gap-2">
                {(
                  [
                    [Footprints, walk, t("thread.place.onFoot")],
                    [CarFront, drive ?? 0, t("thread.place.byCar")],
                  ] as const
                ).map(([Icon, min, how]) => (
                  <div key={how} className="flex items-center gap-2.5 rounded-[18px] bg-foreground/[0.05] px-3.5 py-3">
                    <Icon size={21} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                    <span className="min-w-0">
                      <span className="block truncate text-[19px] leading-none font-semibold tracking-[-0.01em] tabular-nums">{t("thread.place.min", { min: format.number(min) })}</span>
                      <span className="mt-1 block truncate text-[12.5px] leading-none text-muted-foreground">{how}</span>
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
            {found && (
              <>
                {(found.detail || dist !== null) && (
                  <p dir="auto" className="mt-3 truncate px-0.5 text-[13.5px] text-muted-foreground">
                    {[dist !== null ? format.distance(dist) : null, found.detail].filter(Boolean).join(", ")}
                  </p>
                )}
                <div className="mt-3.5 flex gap-2">
                  <button type="button" onClick={directions} className="metal flex h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[15.5px] font-semibold transition-transform active:scale-[0.97]">
                    <Turn size={19} strokeWidth={2.4} aria-hidden className="shrink-0 rtl:-scale-x-100" />
                    <span className="truncate">{t("thread.place.directions")}</span>
                  </button>
                  {walk !== null && (
                    <button type="button" onClick={shareEta} className="flex h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-foreground/[0.08] px-4 text-[15.5px] font-semibold transition-transform active:scale-[0.97]">
                      <Send size={18} strokeWidth={2.4} aria-hidden className="shrink-0" />
                      <span className="truncate">{t("thread.place.shareEta")}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

