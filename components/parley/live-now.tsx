"use client";

// Live now: everyone sharing their live location in a chat, on one map. A band under the chat's header says who is sharing
// (thread.tsx), and so does a row in chat info (info.tsx); either opens the sheet, with the map and a row for each person:
// their name, when their position last came, and how far they are from you. Tapping a row centres the map on them. Each
// position is opened here with its share's key, as the bubbles open them, so nothing about it passes the server in the clear.
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useState } from "react";
import { LocateFixed, Navigation, Radio } from "lucide-react";
import { cn } from "@/lib/cn";
import { metersBetween } from "@/lib/message-meta";
import { mapsLink, phoneMapsLink, type LatLng } from "@/lib/google-maps";
import type { Id, Message, State, User } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import type { Formatters } from "@/lib/i18n/format";
import { Band } from "./banner";
import { nameList } from "./activity";
import { LiveMap, AvatarPin, type LivePerson } from "./live-map";
import { useLivePoints, useRunningShares } from "./live-points";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Sheet, Spinner, fadeFast, stagger, useNow, useReduceMotion } from "./ui";

// The shares running in a chat now, refreshed every 15 seconds so one that runs out leaves on time.
export function useLiveSharesIn(chatId: Id): Message[] {
  const { state } = useApp();
  const now = useNow(15_000);
  return useRunningShares(state.messages[chatId], now);
}

function personOf(state: State, id: Id): User | undefined {
  return id === state.me.id ? state.me : state.users[id];
}

// "Ada is sharing live location", "You're sharing live location", "You, Ada and Ben are sharing live location".
export function liveNowLine(shares: Message[], state: State, t: Translate, locale: string): string {
  const names = shares.map((m) => (m.senderId === state.me.id ? t("common.you") : (personOf(state, m.senderId)?.name ?? "")));
  if (shares.length === 1) return shares[0].senderId === state.me.id ? t("thread.liveNow.bandYou") : t("thread.liveNow.bandOne", { name: names[0] });
  return t("thread.liveNow.bandMany", { names: nameList(names, locale) });
}

// The band under the chat's header while anyone shares here: their photos, a live dot, who it is, and View.
export function LiveNowBand({ shares, onOpen }: { shares: Message[]; onOpen: () => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const still = useReduceMotion();
  const line = liveNowLine(shares, state, t, locale);
  return (
    <Band onClick={onOpen} label={line}>
      <span className="relative flex shrink-0 items-center" data-live-now-band={shares.length}>
        {shares.slice(0, 3).map((m, i) => (
          <span key={m.id} className={cn("relative rounded-full ring-2 ring-background", i > 0 && "-ms-2.5")} style={{ zIndex: 3 - i }}>
            <AvatarPin user={personOf(state, m.senderId)} size={26} ripple={false} />
          </span>
        ))}
        <span aria-hidden className="absolute -end-0.5 -bottom-0.5 z-10 grid size-3 place-items-center">
          {!still && <motion.span className="absolute inset-0 rounded-full bg-(--fresh)/40" animate={{ transform: ["scale(1)", "scale(2)"], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }} />}
          <span className="relative size-2.5 rounded-full bg-(--fresh) ring-2 ring-background" />
        </span>
      </span>
      <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{line}</span>
      <span className="shrink-0 text-[12.5px] font-medium text-muted-foreground">{t("thread.liveNow.view")}</span>
    </Band>
  );
}

// "Updated just now", "Updated 4 minutes ago", and the clock time after an hour.
function updatedLine(at: number, now: number, t: Translate, format: Formatters): string {
  const ago = Math.max(0, now - at);
  if (ago < 60_000) return t("thread.liveNow.updatedJustNow");
  if (ago < 3_600_000) return t("thread.liveNow.updatedAgo", { ago: format.relative(-Math.round(ago / 60_000), "minute") });
  return t("thread.location.updated", { time: format.clock(at) });
}

export function LiveNowSheet({ open, onClose, chatId }: { open: boolean; onClose: () => void; chatId: Id }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.liveNow.title")}>
      <LiveNowBody chatId={chatId} />
    </Sheet>
  );
}

// Where you are, for the distances: your own share's position when you share here, else the browser's answer, asked for at
// once only when location is already allowed for Parley, and otherwise only after a tap.
type Here = { status: "idle" } | { status: "asking" } | { status: "ok"; at: LatLng } | { status: "off" };

function LiveNowBody({ chatId }: { chatId: Id }) {
  const { state } = useApp();
  const { t, format } = useI18n();
  const shares = useLiveSharesIn(chatId);
  const points = useLivePoints(shares);
  const now = useNow(15_000);
  const [focus, setFocus] = useState<string | null>(null);
  const [here, setHere] = useState<Here>({ status: "idle" });
  const mine = shares.find((m) => m.senderId === state.me.id);
  const minePoint = mine ? (points[mine.id] ?? null) : null;
  const you = minePoint ?? (here.status === "ok" ? here.at : null);
  const canAsk = typeof navigator !== "undefined" && !!navigator.geolocation;

  const locate = () => {
    if (!canAsk) return;
    setHere({ status: "asking" });
    navigator.geolocation.getCurrentPosition(
      (p) => setHere({ status: "ok", at: { lat: p.coords.latitude, lng: p.coords.longitude } }),
      () => setHere({ status: "off" }),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 15_000 },
    );
  };
  useEffect(() => {
    if (mine || !canAsk || !navigator.permissions) return;
    let alive = true;
    navigator.permissions.query({ name: "geolocation" as PermissionName }).then(
      (p) => {
        if (alive && p.state === "granted") locate();
      },
      () => {},
    );
    return () => {
      alive = false;
    };
    // Asked once, when the sheet opens.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // A person whose share has ended leaves the map; if they were the one centred on, the map frames everyone again.
  const shown = focus && shares.some((m) => m.id === focus) ? focus : null;
  const people: LivePerson[] = shares.map((m) => {
    const who = personOf(state, m.senderId);
    return { key: m.id, user: who, point: points[m.id] ?? null, dest: m.meta.dest ?? null, label: m.senderId === state.me.id ? t("common.you") : who?.name };
  });

  if (!shares.length) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 pt-2 pb-8 text-center" role="status">
        <span className="glass grid size-14 place-items-center rounded-[20px] text-muted-foreground">
          <Radio size={24} strokeWidth={1.6} />
        </span>
        <p className="max-w-[32ch] text-[14px] leading-relaxed text-muted-foreground">{t("thread.liveNow.none")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 px-5 pb-5" data-live-now={chatId}>
      <div className="relative h-[min(44dvh,360px)] md:h-[320px]">
        <LiveMap id={chatId} people={people} here={mine ? null : you} focus={shown} onPick={(key) => setFocus(key === shown ? null : key)} />
        {shown && (
          <button
            type="button"
            onClick={() => setFocus(null)}
            className="glass-strong absolute end-2 top-2 inline-flex h-9 items-center rounded-full px-3 text-[12.5px] font-medium transition-[transform] active:scale-[0.96]"
          >
            {t("thread.liveNow.showAll")}
          </button>
        )}
      </div>

      <ul className="glass overflow-hidden rounded-[22px]" aria-label={t("thread.liveNow.title")}>
        <AnimatePresence initial={false}>
          {shares.map((m, i) => {
            const who = personOf(state, m.senderId);
            const me = m.senderId === state.me.id;
            const at = points[m.id];
            const away = !me && you && at ? metersBetween(you, at) : null;
            const dest = m.meta.dest;
            const left = dest && at ? metersBetween(at, dest) : null;
            const on = shown === m.id;
            return (
              <motion.li key={m.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { ...fadeFast, delay: stagger(i) } }} exit={{ opacity: 0 }} className="flex items-center border-b border-foreground/[0.06] last:border-b-0">
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!at}
                  data-live-now-row={m.id}
                  onClick={() => setFocus(on ? null : m.id)}
                  className={cn("flex min-h-[64px] min-w-0 flex-1 items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1] disabled:opacity-60", on && "bg-foreground/[0.06]")}
                >
                  <AvatarPin user={who} size={38} ripple={on} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] leading-snug font-medium">{me ? t("common.you") : (who?.name ?? "")}</span>
                    <span suppressHydrationWarning className="mt-0.5 block truncate text-[13px] leading-snug text-muted-foreground">
                      {!at
                        ? t("thread.liveNow.waiting")
                        : away !== null
                          ? t("thread.liveNow.updatedAway", { updated: now === null ? "" : updatedLine(m.meta.live?.at ?? 0, now, t, format), distance: format.distance(away) })
                          : now === null
                            ? ""
                            : updatedLine(m.meta.live?.at ?? 0, now, t, format)}
                    </span>
                    {dest && left !== null && (
                      <span dir="auto" className="mt-0.5 block truncate text-[13px] leading-snug text-muted-foreground">
                        {dest.name ? t("thread.location.toGoPlace", { distance: format.distance(left), place: dest.name }) : t("thread.location.toGo", { distance: format.distance(left) })}
                      </span>
                    )}
                  </span>
                  <span suppressHydrationWarning className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
                    {t("thread.liveNow.until", { time: format.clock(m.meta.live?.until ?? 0) })}
                  </span>
                </button>
                {/* Directions to them, in the phone's maps app. */}
                {!me && at && (
                  <a
                    href={phoneMapsLink(at, who?.name) ?? mapsLink(at)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("thread.liveNow.directions", { name: who?.name ?? "" })}
                    className="me-3 grid size-10 shrink-0 place-items-center rounded-full bg-foreground/[0.07] transition-[background-color,scale] hover:bg-foreground/[0.1] active:scale-[0.94]"
                    data-live-now-directions={m.id}
                  >
                    <Navigation size={17} strokeWidth={2} aria-hidden />
                  </a>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {!mine && canAsk && here.status !== "ok" && (
        <button
          type="button"
          onClick={locate}
          disabled={here.status === "asking"}
          className="glass inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-[transform,background-color] hover:bg-foreground/[0.065] active:scale-[0.98] disabled:opacity-60"
        >
          {here.status === "asking" ? <Spinner size={15} /> : <LocateFixed size={16} strokeWidth={1.8} />}
          {here.status === "off" ? t("thread.liveNow.distanceOff") : t("thread.liveNow.showDistance")}
        </button>
      )}
    </div>
  );
}
