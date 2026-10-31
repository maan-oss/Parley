"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, MapPin, MapPinOff, Radio } from "lucide-react";
import { cn } from "@/lib/cn";
import { placeAtSpot } from "@/app/actions";
import { LIVE_DURATIONS } from "@/lib/message-meta";
import { roundCoord } from "@/lib/meet";
import { mapsEnabled, mapsLink, placeCoords, suggestPlaces, type LatLng, type PlaceOption } from "@/lib/google-maps";
import { Button, Spinner, useReduceMotion } from "./ui";
import { MapArt, PinMark, mapSeed } from "./map-art";
import { GoogleMap, usePlaceName } from "./google-map";
import { PickerSheet, SearchField } from "./pickers";
import { useI18n } from "./i18n";
import type { Key } from "@/lib/i18n";
import { LocateFixed } from "lucide-react";

// The tab and mode highlights glide in a fraction of a second, so switching never feels slow.
const quick = { type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] } as const;

// The sheet that shares a place from the composer: a pin, a live location, a search, or a spot picked on the map. Kept apart
// from the other pickers, so the map (google-map.tsx, map-art.tsx) loads with the composer, not with every sheet.

// ----- Location -----

// "15 minutes", "1 hour", "8 hours", for the lengths a live location can be shared for.
function liveLength(ms: number, locale: string): string {
  const minutes = Math.round(ms / 60_000);
  const [n, unit] = minutes % 60 === 0 ? [minutes / 60, "hour"] : [minutes, "minute"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(n);
}

type Fix = { status: "locating" } | { status: "ok"; lat: number; lng: number; accuracy: number } | { status: "denied" } | { status: "unavailable" };

// How close a position is, in plain words: to the nearest 5 m when close, 10 or 50 m further out, then kilometres.
function roughDistance(meters: number, locale: string): string {
  if (meters >= 1000) {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", unitDisplay: "short", maximumFractionDigits: meters >= 10_000 ? 0 : 1 }).format(meters / 1000);
  }
  const step = meters < 50 ? 5 : meters < 200 ? 10 : 50;
  return new Intl.NumberFormat(locale, { style: "unit", unit: "meter", unitDisplay: "short" }).format(Math.max(step, Math.round(meters / step) * step));
}

// The place name is looked up once for each square of about a kilometre (the server rounds to that anyway).
const placeKey = (lat: number, lng: number) => `${lat.toFixed(2)},${lng.toFixed(2)}`;

// Share where you are: a pin of your current position, or your live location for 15 minutes, 1 hour or
// 8 hours. Only the real position is used. If the browser won't give it, the sheet says why.
export function LocationSheet({
  open,
  onClose,
  onSendPin,
  onShareLive,
}: {
  open: boolean;
  onClose: () => void;
  onSendPin: (pos: { lat: number; lng: number; place?: string }) => void;
  onShareLive: (pos: { lat: number; lng: number }, ms: number) => void;
}) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.location.share")}>
      <LocationBody onSendPin={onSendPin} onShareLive={onShareLive} />
    </PickerSheet>
  );
}

// The position comes from watching it for a little while: a phone's first answer is often rough (a few hundred
// metres from Wi-Fi), and it sharpens as GPS settles. The best answer so far is shown; the watch stops once it is
// within 20 m or after 20 seconds. What's shared is one of: where you are now, a live share, a place found by search,
// or a spot the map is dragged to. The map and the names come from Google when there is a key; without one, the drawn
// map and the server's place name are used, and only the first two options show.
const LOCATION_MODES = ["current", "live", "search", "pin"] as const;
type LocationMode = (typeof LOCATION_MODES)[number];
const MODE_LABEL = {
  current: "thread.location.mode.current",
  live: "thread.location.mode.live",
  search: "thread.location.mode.search",
  pin: "thread.location.mode.pin",
} as const satisfies Record<LocationMode, Key>;
const SAME_SPOT = 1e-7;

function LocationBody({ onSendPin, onShareLive }: { onSendPin: (pos: { lat: number; lng: number; place?: string }) => void; onShareLive: (pos: { lat: number; lng: number }, ms: number) => void }) {
  const { t, locale, lang } = useI18n();
  const still = useReduceMotion();
  const [fix, setFix] = useState<Fix>({ status: "locating" });
  const [attempt, setAttempt] = useState(0);
  const [length, setLength] = useState<number>(LIVE_DURATIONS[0].ms);
  const [mode, setMode] = useState<LocationMode>("current");
  // The name found by the server for a square, by its key (no Maps key). A key that doesn't match the current spot's means it's being looked up.
  const [place, setPlace] = useState<{ key: string; label: string | null } | null>(null);
  // Where the pin is in pinned-spot mode: wherever the map was last left. Until the map is moved, it is where you are.
  const [pinSpot, setPinSpot] = useState<LatLng | null>(null);
  const [query, setQuery] = useState("");
  // Places found for the typed text: null before a search, [] when nothing matched.
  const [found, setFound] = useState<PlaceOption[] | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [chosen, setChosen] = useState<{ id: string; name: string; at: LatLng } | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const nearRef = useRef<LatLng | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      const timer = window.setTimeout(() => setFix({ status: "unavailable" }), 0);
      return () => window.clearTimeout(timer);
    }
    let alive = true;
    let watch: number | null = null;
    let best: number = Infinity;
    const stop = () => {
      if (watch !== null) navigator.geolocation.clearWatch(watch);
      watch = null;
    };
    const locate = () => {
      watch = navigator.geolocation.watchPosition(
        (p) => {
          if (!alive) return;
          const accuracy = p.coords.accuracy || 0;
          // A fresh answer replaces the shown one when it is at least as sharp, or much newer and still useful.
          if (accuracy <= best * 1.2) {
            best = Math.min(best, accuracy);
            setFix({ status: "ok", lat: p.coords.latitude, lng: p.coords.longitude, accuracy });
          }
          if (accuracy <= 20) stop();
        },
        (err) => {
          if (!alive) return;
          if (err.code === err.PERMISSION_DENIED) {
            stop();
            setFix({ status: "denied" });
          } else if (best === Infinity) {
            stop();
            setFix({ status: "unavailable" });
          }
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 },
      );
    };
    const giveUp = window.setTimeout(stop, 20_000);
    // A browser that has already been told no says so at once, without asking again.
    if (navigator.permissions) {
      navigator.permissions.query({ name: "geolocation" as PermissionName }).then(
        (p) => alive && (p.state === "denied" ? setFix({ status: "denied" }) : locate()),
        () => alive && locate(),
      );
    } else {
      locate();
    }
    return () => {
      alive = false;
      window.clearTimeout(giveUp);
      stop();
    };
  }, [attempt]);

  const pos = fix.status === "ok" ? { lat: fix.lat, lng: fix.lng } : null;
  const key = pos ? placeKey(pos.lat, pos.lng) : null;
  useEffect(() => {
    nearRef.current = pos;
  });

  // Without a Maps key: the place's name, from the server (app/actions.ts placeAtSpot, which is rate limited). The spot is
  // rounded to 0.01 degrees here, before it leaves the browser, so the server never receives the exact position for a name.
  useEffect(() => {
    if (!key || !pos || mapsEnabled) return;
    let alive = true;
    placeAtSpot(roundCoord(pos.lat), roundCoord(pos.lng)).then(
      (res) => alive && setPlace({ key, label: res.ok ? (res.place?.label ?? null) : null }),
      () => alive && setPlace({ key, label: null }),
    );
    return () => {
      alive = false;
    };
    // Looked up again only when the spot moves to another square.
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // With a Maps key: the names come from Google's geocoder, in the reader's language (google-map.tsx).
  const pinAt = pinSpot ?? pos;
  const hereGoogle = usePlaceName(pos);
  const pinGoogle = usePlaceName(mode === "pin" ? pinAt : null);
  const serverName = key && place?.key === key ? place.label : null;
  const here = mapsEnabled ? (hereGoogle ?? null) : serverName;
  const naming = !!pos && (mapsEnabled ? hereGoogle === undefined : place?.key !== key);
  const shown: LatLng | null = mode === "search" ? (chosen?.at ?? pos) : mode === "pin" ? pinAt : pos;
  const modes = mapsEnabled ? LOCATION_MODES : LOCATION_MODES.filter((m) => m === "current" || m === "live");

  // Places search as someone types: two letters or more, a short pause, then the newest answer only.
  useEffect(() => {
    if (!mapsEnabled) return;
    const q = query.trim();
    let alive = true;
    const timer = window.setTimeout(() => {
      if (q.length < 2) {
        setFound(null);
        setSearchFailed(false);
        return;
      }
      suggestPlaces(q, lang, nearRef.current).then(
        (list) => {
          if (!alive) return;
          setFound(list);
          setSearchFailed(false);
        },
        () => {
          if (!alive) return;
          setFound([]);
          setSearchFailed(true);
        },
      );
    }, q.length < 2 ? 0 : 250);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query, lang]);

  const relocate = () => {
    setFix({ status: "locating" });
    setAttempt((a) => a + 1);
  };

  const pick = (option: PlaceOption) => {
    setPicking(option.id);
    placeCoords(option.id).then(
      (at) => {
        setPicking(null);
        setChosen(at ? { id: option.id, name: option.name, at } : null);
      },
      () => setPicking(null),
    );
  };

  const moveTo = (at: LatLng) => setPinSpot((prev) => (prev && Math.abs(prev.lat - at.lat) < SAME_SPOT && Math.abs(prev.lng - at.lng) < SAME_SPOT ? prev : at));

  if (fix.status === "denied" || fix.status === "unavailable") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-2 pt-4 pb-2 text-center">
        <span className="glass grid size-14 place-items-center rounded-[20px] text-muted-foreground">
          <MapPinOff size={24} strokeWidth={1.6} />
        </span>
        <p className="text-[16px] font-semibold">{fix.status === "denied" ? t("thread.location.blockedTitle") : t("thread.location.unavailableTitle")}</p>
        <p className="max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">
          {fix.status === "denied" ? t("thread.location.blockedBody") : t("thread.location.unavailableBody")}
        </p>
        <Button variant="glass" onClick={relocate}>{t("common.tryAgain")}</Button>
      </div>
    );
  }

  const title = !shown
    ? t("thread.location.finding")
    : mode === "search"
      ? (chosen?.name ?? t("thread.location.searchTitle"))
      : mode === "pin"
        ? pinGoogle === undefined ? t("media.location.naming") : (pinGoogle ?? t("thread.location.pinned"))
        : naming ? t("media.location.naming") : (here ?? t("thread.location.current"));
  const sendHere = () => pos && onSendPin({ ...pos, ...(here ? { place: here } : {}) });
  const sendChosen = () => chosen && onSendPin({ lat: chosen.at.lat, lng: chosen.at.lng, place: chosen.name });
  const sendSpot = () => pinAt && onSendPin({ ...pinAt, ...(pinGoogle ? { place: pinGoogle } : {}) });

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[176px]">
        {mapsEnabled && shown ? (
          <GoogleMap key={mode === "pin" ? "pin" : "view"} center={shown} interactive movable={mode === "pin"} onMoved={moveTo} className="h-full w-full" />
        ) : (
          <MapArt id="share-location" seed={shown ? mapSeed(shown.lat, shown.lng) : undefined} className="h-full">
            {!shown && !still && (
              <motion.span
                aria-hidden
                className="absolute top-1/2 left-1/2 -mt-6 -ml-6 size-12 rounded-full bg-foreground/20"
                animate={{ scale: [0.6, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <PinMark waiting={!shown} />
          </MapArt>
        )}
        <button
          type="button"
          onClick={relocate}
          disabled={!pos}
          aria-label={t("media.location.relocate")}
          title={t("media.location.relocate")}
          className="glass-strong hit-area absolute end-2 top-2 grid size-9 place-items-center rounded-full text-foreground transition-[transform,opacity] active:scale-[0.92] disabled:opacity-0"
        >
          <LocateFixed size={18} strokeWidth={1.8} />
        </button>
        {mapsEnabled && shown && (
          <a
            href={mapsLink(shown)}
            target="_blank"
            rel="noreferrer"
            className="glass-strong absolute start-2 top-2 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-[transform] active:scale-[0.96]"
          >
            {t("thread.location.openGoogle")} <ExternalLink size={12} className="rtl:-scale-x-100" />
          </a>
        )}
        <span className="glass-strong absolute start-2 end-2 bottom-2 flex h-8 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium" aria-live="polite">
          {(!shown || (mode === "pin" ? pinGoogle === undefined : mode !== "search" && naming)) && <Spinner size={13} className="shrink-0 opacity-70" />}
          <span dir="auto" className="min-w-0 truncate">{title}</span>
        </span>
      </div>

      {modes.length > 1 && (
        <div role="radiogroup" aria-label={t("thread.location.modes")} className="grid gap-1 rounded-full bg-foreground/[0.065] p-[3px]" style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}>
          {modes.map((m) => {
            const on = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMode(m)}
                className={cn("relative h-9 rounded-full text-[13.5px] font-medium transition-colors", on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {on && <motion.span layoutId="location-mode" className="absolute inset-0 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.05),0_2px_6px_-1px_rgb(31_29_26/0.16)]" transition={quick} />}
                <span className="relative">{t(MODE_LABEL[m])}</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={quick}>
          {mode === "current" && (
            <button
              type="button"
              disabled={!pos}
              onClick={sendHere}
              className="glass flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3 text-start transition-colors hover:bg-foreground/[0.05] disabled:opacity-50"
            >
              <span className="metal grid size-10 shrink-0 place-items-center rounded-full"><MapPin size={18} strokeWidth={1.8} /></span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium">{t("thread.location.sendCurrent")}</span>
                <span className="block text-[12.5px] text-muted-foreground">
                  {fix.status === "ok" ? t("media.location.accuracy", { distance: roughDistance(Math.max(1, fix.accuracy), locale) }) : t("thread.location.waiting")}
                </span>
              </span>
            </button>
          )}

          {mode === "live" && (
            <section className="glass rounded-[20px] p-4" aria-labelledby="live-heading">
              <div className="flex items-center gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--fresh) text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"><Radio size={18} strokeWidth={1.8} /></span>
                <span className="min-w-0">
                  <span id="live-heading" className="block text-[15px] font-medium">{t("thread.location.shareLive")}</span>
                  <span className="block text-[12.5px] leading-snug text-muted-foreground">{t("thread.location.liveHint")}</span>
                </span>
              </div>
              <div role="radiogroup" aria-label={t("thread.location.liveFor")} className="mt-3.5 grid grid-cols-3 gap-2">
                {LIVE_DURATIONS.map((d) => (
                  <button
                    key={d.ms}
                    type="button"
                    role="radio"
                    aria-checked={length === d.ms}
                    onClick={() => setLength(d.ms)}
                    className={cn("h-10 rounded-full text-[13.5px] font-medium transition-colors", length === d.ms ? "metal" : "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]")}
                  >
                    {liveLength(d.ms, locale)}
                  </button>
                ))}
              </div>
              <Button className="mt-3 w-full" disabled={!pos} onClick={() => pos && onShareLive(pos, length)}>
                {t("thread.location.shareLive")}
              </Button>
            </section>
          )}

          {mode === "search" && (
            <div className="flex flex-col gap-2.5">
              <SearchField value={query} onChange={setQuery} placeholder={t("thread.location.searchPlaceholder")} />
              <div className="flex max-h-[204px] flex-col gap-1 overflow-y-auto overscroll-contain">
                {query.trim().length < 2 && <p className="px-1 py-2 text-[13px] text-muted-foreground">{t("thread.location.searchHint")}</p>}
                {query.trim().length >= 2 && searchFailed && <p className="px-1 py-2 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchFailed")}</p>}
                {query.trim().length >= 2 && !searchFailed && found?.length === 0 && (
                  <p className="px-1 py-2 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchEmpty", { query: query.trim() })}</p>
                )}
                {found?.map((option) => {
                  const on = chosen?.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => pick(option)}
                      className={cn("flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-start transition-colors", on ? "bg-foreground/[0.08]" : "hover:bg-foreground/[0.05]")}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06]"><MapPin size={16} strokeWidth={1.8} /></span>
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[14.5px] font-medium">{option.name}</span>
                        {option.detail && <span dir="auto" className="block truncate text-[12.5px] text-muted-foreground">{option.detail}</span>}
                      </span>
                      {picking === option.id ? <Spinner size={14} className="shrink-0 opacity-70" /> : on && <Check size={16} strokeWidth={2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <Button className="w-full" disabled={!chosen} onClick={sendChosen}>{t("thread.location.sendPlace")}</Button>
            </div>
          )}

          {mode === "pin" && (
            <div className="flex flex-col gap-3">
              <p className="px-1 text-[13px] leading-snug text-muted-foreground">{t("thread.location.pinHint")}</p>
              <Button className="w-full" disabled={!pinAt} onClick={sendSpot}>{t("thread.location.sendSpot")}</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
