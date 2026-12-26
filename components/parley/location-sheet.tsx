"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus, ShieldCheck, ExternalLink, Flag, MapPin, MapPinOff, MapPinPlus, Radio, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { findDestination, placeAtSpot } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { ARRIVE_WITHIN_M, LIVE_DURATIONS, UNTIL_ARRIVAL_MS, metersBetween } from "@/lib/message-meta";
import { roundCoord } from "@/lib/meet";
import { mapsApi, mapsEnabled, placeCoords, suggestPlaces, type LatLng, type PlaceOption } from "@/lib/google-maps";
import { hasNativePlugin } from "@/lib/native/plugin";
import type { LiveDest } from "@/lib/types";
import { Button, IconButton, Switch, Reveal, SlideThumb, Spinner, useReduceMotion, useThumbSlide } from "./ui";
import { MapArt, PinMark, mapSeed } from "./map-art";
import { GoogleMap, MapsAnchor, usePlaceName } from "./google-map";
import { DestFlag, DrawnTrail } from "./live-map";
import { lazyPart } from "./lazy";

// The real map, loaded when the sheet first shows a spot.
const PeopleMap = lazyPart(() => import("./people-map").then((m) => m.PeopleMap));
import { useApp } from "./provider";
import { PickerSheet, SearchField } from "./pickers";
import { useI18n } from "./i18n";
import type { Key } from "@/lib/i18n";
import { LocateFixed } from "lucide-react";

// The mode highlight glides across in a fraction of a second, so switching never feels slow; the mode's own part of the
// sheet slides in from the side it was picked on, and the sheet takes its new height on the same curve.
const paneSlide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24 }),
};
const paneMove = { x: { type: "spring", visualDuration: 0.24, bounce: 0 }, opacity: { duration: 0.14 } } as const;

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

// The last position this page found. The sheet opens on it at once the next time, as a phone's maps app does, and sharpens
// it from there. Only kept in memory, for a few minutes.
let lastFix: { lat: number; lng: number; accuracy: number; at: number } | null = null;
const FRESH_MS = 5 * 60_000;
const freshFix = () => (lastFix && Date.now() - lastFix.at < FRESH_MS ? lastFix : null);
function remember(p: GeolocationPosition) {
  lastFix = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy || 0, at: Date.now() };
}

// As the attach menu opens: when location is already allowed, a quick rough position from the device, and Google's map
// script when there is a key, so the sheet has a map and a spot to show the moment it opens. Asks nobody anything.
export function warmLocation() {
  if (typeof navigator === "undefined" || !navigator.geolocation) return;
  if (mapsEnabled) void mapsApi().catch(() => {});
  if (freshFix() || !navigator.permissions) return;
  navigator.permissions.query({ name: "geolocation" as PermissionName }).then(
    (p) => {
      if (p.state === "granted") navigator.geolocation.getCurrentPosition(remember, () => {}, { enableHighAccuracy: false, maximumAge: FRESH_MS, timeout: 8000 });
    },
    () => {},
  );
}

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
// 8 hours, or until you arrive somewhere. Only the real position is used. If the browser won't give it, the sheet says why.
export function LocationSheet({
  open,
  onClose,
  onSendPin,
  onShareLive,
  preset,
  way = false,
}: {
  open: boolean;
  onClose: () => void;
  onSendPin: (pos: { lat: number; lng: number; place?: string }) => void;
  onShareLive: (pos: { lat: number; lng: number }, ms: number, dest?: LiveDest, checkIn?: number) => void;
  // Opened to share the way to somewhere already known (a plan's place, plan-way.tsx): live, until arriving there.
  preset?: LiveDest | null;
  // The same, with the place still to be picked.
  way?: boolean;
}) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.location.share")} layer={preset ? "z-[60]" : undefined}>
      <LocationBody key={preset ? `${preset.lat},${preset.lng}` : way ? "way" : "free"} onSendPin={onSendPin} onShareLive={onShareLive} preset={preset ?? null} way={way} />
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
// The room kept round everyone on the sheet's small map: its keys above, its words below.
const SHEET_ROOM = { top: 40, bottom: 58, left: 40, right: 56 };

// Check in's first time: long enough to get there at a walk's pace or better (12 minutes a kilometre), plus a quarter of an
// hour, never under half an hour, on the next five minutes.
function suggestedBy(meters: number | null): number {
  const minutes = Math.max(30, Math.round(((meters ?? 3_000) / 1000) * 12) + 15);
  const at = Date.now() + minutes * 60_000;
  return Math.ceil(at / 300_000) * 300_000;
}

// "Until I arrive" in the Live mode: a destination found by search or dropped as a pin on the map.
type LiveChoice = number | "arrive";
interface DestOption {
  id: string;
  name: string;
  detail: string;
  // Known at once from Parley's own place lookup; looked up when picked from Google's.
  at?: LatLng;
}
// The lookup Parley's server makes for a destination without a Maps key (PARLEY_GEOCODER_URL). The browser's position is
// rounded to 0.1 degrees first, so only the area goes, for nearby places to come first.
const rough = (n: number) => Math.round(n * 10) / 10;
function lookUpDestinations(q: string, near: LatLng | null): Promise<DestOption[]> {
  return answered(() => findDestination(q, near ? { lat: rough(near.lat), lng: rough(near.lng) } : null)).then((res) => {
    if (!res.ok) throw new Error(res.code);
    return res.places.map((p) => ({ id: `${p.lat},${p.lng}|${p.label}`, name: p.label, detail: p.detail, at: { lat: p.lat, lng: p.lng } }));
  });
}

// On Android a long share keeps going with Parley closed only with location allowed all the time, which is asked once,
// with the reason, and again a week after a "Not now".
const BACKGROUND_ASKED = "parley.liveBackgroundAsked";
const ASK_AGAIN_MS = 7 * 86_400_000;
function askedLately(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(BACKGROUND_ASKED) ?? 0) < ASK_AGAIN_MS;
  } catch {
    return false;
  }
}
function noteAsked() {
  try {
    localStorage.setItem(BACKGROUND_ASKED, String(Date.now()));
  } catch {
    // Asked again next time.
  }
}

function LocationBody({ onSendPin, onShareLive, preset, way }: { preset: LiveDest | null; way: boolean; onSendPin: (pos: { lat: number; lng: number; place?: string }) => void; onShareLive: (pos: { lat: number; lng: number }, ms: number, dest?: LiveDest, checkIn?: number) => void }) {
  const { t, locale, lang, format } = useI18n();
  const { state } = useApp();
  const still = useReduceMotion();
  // Opens on the last spot found, when it's from the last few minutes; the watch below sharpens it.
  const [fix, setFix] = useState<Fix>(() => {
    const known = freshFix();
    return known ? { status: "ok", lat: known.lat, lng: known.lng, accuracy: known.accuracy } : { status: "locating" };
  });
  const [attempt, setAttempt] = useState(0);
  const [length, setLength] = useState<LiveChoice>(preset || way ? "arrive" : LIVE_DURATIONS[0].ms);
  // "Until I arrive": the destination, the search for one, and a pin being dropped for one on the map (Google only).
  const [dest, setDest] = useState<LiveDest | null>(preset ?? null);
  // Check in: when they're told if you haven't arrived (ms), or off.
  const [checkIn, setCheckIn] = useState<number | null>(null);
  const [destQuery, setDestQuery] = useState("");
  const [destFound, setDestFound] = useState<DestOption[] | null>(null);
  const [destFailed, setDestFailed] = useState(false);
  const [destOpening, setDestOpening] = useState<string | null>(null);
  const [destPin, setDestPin] = useState(false);
  const [destSpot, setDestSpot] = useState<LatLng | null>(null);
  // The Android app asks for location all the time before a long share (step "background").
  const [step, setStep] = useState<"pick" | "background">("pick");
  const [checking, setChecking] = useState(false);
  const native = hasNativePlugin("ParleyLocation", "android");
  const [mode, setMode] = useState<LocationMode>(preset || way ? "live" : "current");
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
    // The first open starts from the spot already shown (the last one found); "Find me again" starts afresh.
    let best: number = attempt === 0 ? (freshFix()?.accuracy ?? Infinity) : Infinity;
    const stop = () => {
      if (watch !== null) navigator.geolocation.clearWatch(watch);
      watch = null;
    };
    const take = (p: GeolocationPosition) => {
      if (!alive) return;
      const accuracy = p.coords.accuracy || 0;
      // A fresh answer replaces the shown one when it is at least as sharp, or much newer and still useful.
      if (accuracy <= best * 1.2) {
        best = Math.min(best, accuracy);
        remember(p);
        setFix({ status: "ok", lat: p.coords.latitude, lng: p.coords.longitude, accuracy });
      }
      if (accuracy <= 20) stop();
    };
    const locate = () => {
      // Two asks at once: a quick rough answer (the device's last known spot, or Wi-Fi), which shows in a moment, and the
      // watch for a sharp one from GPS, which replaces it as it settles.
      navigator.geolocation.getCurrentPosition(take, () => {}, { enableHighAccuracy: false, maximumAge: FRESH_MS, timeout: 30_000 });
      watch = navigator.geolocation.watchPosition(
        take,
        (err) => {
          if (!alive) return;
          if (err.code === err.PERMISSION_DENIED) {
            stop();
            setFix({ status: "denied" });
          }
          // Too slow, or no signal yet: the watch goes on asking, and only the end of the wait says it can't be found.
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 },
      );
    };
    const giveUp = window.setTimeout(() => {
      stop();
      if (alive && best === Infinity) setFix({ status: "unavailable" });
    }, 45_000);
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
  const arriving = mode === "live" && length === "arrive";
  const destAt = destSpot ?? dest ?? pos;
  const destSpotName = usePlaceName(arriving && destPin ? destAt : null);
  // How far the destination is from here, and whether you are there already (a share that would stop as it starts).
  const destAway = dest && pos ? metersBetween(pos, dest) : null;
  const alreadyThere = destAway !== null && destAway <= ARRIVE_WITHIN_M;
  const serverName = key && place?.key === key ? place.label : null;
  const here = mapsEnabled ? (hereGoogle ?? null) : serverName;
  const naming = !!pos && (mapsEnabled ? hereGoogle === undefined : place?.key !== key);
  const shown: LatLng | null = mode === "search" ? (chosen?.at ?? pos) : mode === "pin" ? pinAt : pos;
  const modes: readonly LocationMode[] = mapsEnabled ? LOCATION_MODES : LOCATION_MODES.filter((m) => m === "current" || m === "live");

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

  // A destination search as someone types: Google's places with a Maps key, Parley's own lookup without one. Two letters or
  // more, a short pause, then the newest answer only.
  useEffect(() => {
    if (!arriving || dest || destPin) return;
    const q = destQuery.trim();
    let alive = true;
    const timer = window.setTimeout(() => {
      if (q.length < 2) {
        setDestFound(null);
        setDestFailed(false);
        return;
      }
      const ask: Promise<DestOption[]> = mapsEnabled ? suggestPlaces(q, lang, nearRef.current) : lookUpDestinations(q, nearRef.current);
      ask.then(
        (list) => {
          if (!alive) return;
          setDestFound(list);
          setDestFailed(false);
        },
        () => {
          if (!alive) return;
          setDestFound([]);
          setDestFailed(true);
        },
      );
    }, q.length < 2 ? 0 : 300);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [destQuery, lang, arriving, dest, destPin]);

  const pickDest = (option: DestOption) => {
    if (option.at) {
      setDest({ lat: option.at.lat, lng: option.at.lng, name: option.name });
      return;
    }
    setDestOpening(option.id);
    placeCoords(option.id).then(
      (at) => {
        setDestOpening(null);
        if (at) setDest({ lat: at.lat, lng: at.lng, name: option.name });
      },
      () => setDestOpening(null),
    );
  };
  const moveDestTo = (at: LatLng) => setDestSpot((prev) => (prev && Math.abs(prev.lat - at.lat) < SAME_SPOT && Math.abs(prev.lng - at.lng) < SAME_SPOT ? prev : at));
  const takeDestSpot = () => {
    if (!destAt) return;
    setDest({ lat: destAt.lat, lng: destAt.lng, ...(destSpotName ? { name: destSpotName } : {}) });
    setDestPin(false);
  };

  // Shares now, or first asks the Android app for location all the time when this share is a long one that needs it.
  const share = (asked = false) => {
    if (!pos) return;
    const ms = length === "arrive" ? UNTIL_ARRIVAL_MS : length;
    const go = () => onShareLive(pos, ms, length === "arrive" && dest ? dest : undefined, length === "arrive" && dest && checkIn !== null ? checkIn : undefined);
    const long = length === "arrive" || ms >= UNTIL_ARRIVAL_MS;
    if (!native || !long || asked || askedLately()) return go();
    setChecking(true);
    void import("@/lib/native/location-service").then(async (mod) => {
      const now = await mod.locationPermissions();
      setChecking(false);
      // Asked only when Android can still ask: not once it is allowed, nor after "Don't ask again", nor before location
      // while in use is allowed (which Android needs first).
      const askable = now?.background === "prompt" || now?.background === "prompt-with-rationale";
      if (!now || !askable || now.location !== "granted") return go();
      setDir(1);
      setStep("background");
    });
  };
  const allowBackground = () => {
    noteAsked();
    void import("@/lib/native/location-service").then(async (mod) => {
      await mod.askBackgroundLocation();
      share(true);
    });
  };
  const notNow = () => {
    noteAsked();
    share(true);
  };

  const relocate = () => {
    lastFix = null;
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

  // Switching modes: the part under the modes slides across from the side picked, and the sheet glides to its new height
  // (Sheet does that for whatever is in it, so nothing here animates a height of its own).
  const [dir, setDir] = useState(1);
  const paneKey = step === "background" ? "background" : mode;
  const { ref: modeRow, handlers: modeHandlers, thumbStyle: modeThumb, held: modeHeld, lit: modeLit } = useThumbSlide({ count: modes.length, at: Math.max(0, modes.indexOf(mode)), onPick: (i) => switchTo(modes[i]) });
  const switchTo = (m: LocationMode) => {
    if (m === mode && step === "pick") return;
    setDir(modes.indexOf(m) >= modes.indexOf(mode) ? 1 : -1);
    setMode(m);
    setStep("pick");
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

  const showDest = arriving && !!dest && !destPin;
  const title = !shown
    ? t("thread.location.finding")
    : arriving && destPin
      ? destSpotName === undefined ? t("media.location.naming") : (destSpotName ?? t("thread.location.pinned"))
      : showDest && dest
        ? destAway !== null
          ? dest.name
            ? t("thread.location.toGoPlace", { distance: format.distance(destAway), place: dest.name })
            : t("thread.location.toGo", { distance: format.distance(destAway) })
          : (dest.name ?? t("thread.location.destPinned"))
        : mode === "search"
          ? (chosen?.name ?? t("thread.location.searchTitle"))
          : mode === "pin"
            ? pinGoogle === undefined ? t("media.location.naming") : (pinGoogle ?? t("thread.location.pinned"))
            : naming ? t("media.location.naming") : (here ?? t("thread.location.current"));
  // Your own pin carries your photo; a place found by search, or a spot on the map, is a plain pin.
  const me = state.me;
  const mine = mode === "current" || mode === "live" || (mode === "search" && !chosen);
  const who = mine ? { name: me.name, hue: me.hue, photo: me.photo } : null;
  const sendHere = () => pos && onSendPin({ ...pos, ...(here ? { place: here } : {}) });
  const sendChosen = () => chosen && onSendPin({ lat: chosen.at.lat, lng: chosen.at.lng, place: chosen.name });
  const sendSpot = () => pinAt && onSendPin({ ...pinAt, ...(pinGoogle ? { place: pinGoogle } : {}) });

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[216px]">
        {/* The drawn map is underneath: while the spot is found, without a Maps key, and while Google's map fades in over it. */}
        {!mapsEnabled && showDest && dest ? (
          <DrawnTrail id="share-dest" from={pos} to={dest} user={me} className="h-full" />
        ) : (
          <MapArt id="share-location" seed={shown ? mapSeed(shown.lat, shown.lng) : undefined} className="h-full">
            {!shown && !still && (
              <motion.span
                aria-hidden
                className="absolute top-1/2 left-1/2 -mt-6 -ml-6 size-12 rounded-full bg-foreground/20"
                animate={{ transform: ["scale(0.6)", "scale(1.8)"], opacity: [0.6, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            {(!mapsEnabled || !shown || (who && !showDest && mode !== "pin")) && <PinMark waiting={!shown} who={mode === "pin" ? null : (who ?? null)} />}
          </MapArt>
        )}
        {/* Without a Maps key, the real map (people-map.tsx) over the drawn one once the spot is known: you, and where you're going. */}
        {!mapsEnabled && shown && mode !== "pin" && (
          <PeopleMap
            people={[{ key: "me", user: me, point: shown }]}
            here={null}
            dest={showDest ? dest : null}
            focus={null}
            quiet
            padding={SHEET_ROOM}
            className="absolute inset-0 h-full w-full rounded-[22px]"
          />
        )}
        {mapsEnabled && shown && arriving && destPin && destAt ? (
          <GoogleMap key="dest-pin" center={destAt} interactive movable onMoved={moveDestTo} className="absolute inset-0 h-full w-full bg-transparent dark:bg-transparent" />
        ) : mapsEnabled && shown ? (
          <GoogleMap
            key={mode === "pin" ? "pin" : "view"}
            center={shown}
            to={showDest ? dest : null}
            who={mode === "pin" ? null : who}
            interactive
            movable={mode === "pin"}
            onMoved={moveTo}
            className="absolute inset-0 h-full w-full bg-transparent dark:bg-transparent"
          />
        ) : null}
        <button
          type="button"
          onClick={relocate}
          disabled={!pos}
          aria-label={t("media.location.relocate")}
          title={t("media.location.relocate")}
          className="bar-button hit-area absolute end-2 top-2 grid size-11 place-items-center rounded-full text-foreground transition-[transform,opacity] active:scale-[0.92] disabled:opacity-0"
        >
          <LocateFixed size={21} strokeWidth={2} />
        </button>
        {mapsEnabled && shown && (
          <MapsAnchor
            at={shown}
            className="glass-strong absolute start-2 top-2 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-[transform] active:scale-[0.96]"
          >
            {t("thread.location.openGoogle")} <ExternalLink size={12} className="rtl:-scale-x-100" />
          </MapsAnchor>
        )}
        <span className="glass-strong absolute start-2 end-2 bottom-2 flex h-8 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium" aria-live="polite">
          {(!shown || (arriving && destPin ? destSpotName === undefined : mode === "pin" ? pinGoogle === undefined : mode !== "search" && !showDest && naming)) && <Spinner size={13} className="shrink-0 opacity-70" />}
          <span dir="auto" className="min-w-0 truncate">{title}</span>
        </span>
      </div>

      {modes.length > 1 && (
        // The same thumb as every row of choices (useThumbSlide): held, it lifts and slides to the other mode.
        <div ref={modeRow} role="radiogroup" aria-label={t("thread.location.modes")} className="relative isolate grid touch-pan-y rounded-full bg-foreground/[0.05] p-1 select-none" style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }} {...modeHandlers}>
          <SlideThumb style={modeThumb} held={modeHeld} />
          {modes.map((m, i) => {
            const on = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => switchTo(m)}
                className={cn("relative h-9 rounded-full text-[13.5px] font-medium transition-colors duration-base", modeLit(i) ? "text-foreground" : "text-foreground/60 hover:text-foreground", on && "touch-none")}
              >
                {t(MODE_LABEL[m])}
              </button>
            );
          })}
        </div>
      )}

      <div className="relative">
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div key={paneKey} custom={dir} variants={paneSlide} initial={still ? false : "enter"} animate="center" exit={still ? undefined : "exit"} transition={paneMove}>
          {step === "background" && (
            // Why Parley asks for location all the time, before Android's own prompt or settings page. Either answer shares.
            <section className="glass rounded-[20px] p-4" aria-labelledby="live-background-heading" data-live-background>
              <div className="flex items-start gap-3.5">
                <span className="metal grid size-10 shrink-0 place-items-center rounded-full"><LocateFixed size={21} strokeWidth={2} /></span>
                <span className="min-w-0">
                  <span id="live-background-heading" className="block text-[15px] font-medium">{t("thread.location.background.title")}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{t("thread.location.background.body")}</span>
                </span>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Button variant="glass" onClick={notNow}>{t("thread.location.background.notNow")}</Button>
                <Button onClick={allowBackground}>{t("thread.location.background.allow")}</Button>
              </div>
            </section>
          )}

          {step === "pick" && mode === "current" && (
            <button
              type="button"
              disabled={!pos}
              onClick={sendHere}
              className="glass flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3 text-start transition-colors hover:bg-foreground/[0.065] disabled:opacity-50"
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

          {step === "pick" && mode === "live" && (
            <section className="glass rounded-[20px] p-4" aria-labelledby="live-heading">
              <div className="flex items-center gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--badge) text-(--badge-text) shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"><Radio size={18} strokeWidth={1.8} /></span>
                <span id="live-heading" className="min-w-0 text-[15px] font-medium">{t("thread.location.shareLive")}</span>
              </div>
              <div role="radiogroup" aria-label={t("thread.location.liveFor")} className="mt-3.5 grid grid-cols-3 gap-2">
                {LIVE_DURATIONS.map((d) => (
                  <button
                    key={d.ms}
                    type="button"
                    role="radio"
                    aria-checked={length === d.ms}
                    onClick={() => setLength(d.ms)}
                    className={cn("h-10 rounded-full text-[13.5px] font-medium transition-[background-color]", length === d.ms ? "metal" : "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]")}
                  >
                    {liveLength(d.ms, locale)}
                  </button>
                ))}
                <button
                  type="button"
                  role="radio"
                  aria-checked={length === "arrive"}
                  onClick={() => setLength("arrive")}
                  className={cn("col-span-3 inline-flex h-10 items-center justify-center gap-2 rounded-full text-[13.5px] font-medium transition-[background-color]", length === "arrive" ? "metal" : "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]")}
                >
                  <Flag size={14} strokeWidth={2} aria-hidden />
                  {t("thread.location.untilArrive")}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {length === "arrive" && (
                  <Reveal key="dest">
                    <div className="flex flex-col gap-2 pt-3">
                      {dest ? (
                        <div className="flex items-center gap-3 rounded-[16px] glass-tile py-2 ps-2.5 pe-1.5" data-live-dest-chosen>
                          <DestFlag size={34} />
                          <span className="min-w-0 flex-1">
                            <span dir="auto" className="block truncate text-[14.5px] font-medium">{dest.name ?? t("thread.location.destPinned")}</span>
                            <span className="block text-[12.5px] text-muted-foreground" role={alreadyThere ? "status" : undefined}>
                              {alreadyThere ? t("thread.location.destHere", { distance: format.distance(ARRIVE_WITHIN_M) }) : destAway !== null ? t("thread.location.destAway", { distance: format.distance(destAway) }) : t("thread.location.destStops")}
                            </span>
                          </span>
                          <IconButton label={t("thread.location.destChange")} icon={X} tone="ghost" size="sm" iconSize={16} onClick={() => setDest(null)} />
                        </div>
                      ) : destPin ? (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            <Button variant="glass" onClick={() => setDestPin(false)}>{t("common.cancel")}</Button>
                            <Button disabled={!destAt} onClick={takeDestSpot}>{t("thread.location.destUseSpot")}</Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <div className="min-w-0 flex-1">
                              <SearchField value={destQuery} onChange={setDestQuery} placeholder={t("thread.location.destSearch")} />
                            </div>
                            {mapsEnabled && <IconButton label={t("thread.location.destDropPin")} icon={MapPinPlus} size="lg" iconSize={19} className="size-11" onClick={() => setDestPin(true)} />}
                          </div>
                          <div className="no-scrollbar flex max-h-[172px] flex-col gap-1 overflow-y-auto overscroll-contain">
                            {destQuery.trim().length >= 2 && destFailed && <p className="px-1 py-1.5 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchFailed")}</p>}
                            {destQuery.trim().length >= 2 && !destFailed && destFound?.length === 0 && (
                              <p className="px-1 py-1.5 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchEmpty", { query: destQuery.trim() })}</p>
                            )}
                            {destFound?.map((option) => (
                              <button
                                key={option.id}
                                type="button"
                                data-dest-option
                                onClick={() => pickDest(option)}
                                className="flex w-full items-center gap-3 rounded-[16px] px-2.5 py-2 text-start transition-colors hover:bg-foreground/[0.065]"
                              >
                                <span className="grid size-9 shrink-0 place-items-center rounded-full glass-tile"><MapPin size={16} strokeWidth={1.8} /></span>
                                <span className="min-w-0 flex-1">
                                  <span dir="auto" className="block truncate text-[14.5px] font-medium">{option.name}</span>
                                  {option.detail && <span dir="auto" className="block truncate text-[12.5px] text-muted-foreground">{option.detail}</span>}
                                </span>
                                {destOpening === option.id && <Spinner size={14} className="shrink-0 opacity-70" />}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </Reveal>
                )}
              </AnimatePresence>

              {/* Check in (as iPhone's Messages has it): if you haven't arrived by a time, they're told. The message is sealed
                  now and held by the server, which can't read it; arriving takes it back before it goes, so if the phone
                  dies or loses signal on the way, it still goes. */}
              {length === "arrive" && dest && !alreadyThere && (
                <div className="mt-3 rounded-[18px] glass-tile px-3.5 py-3" data-check-in>
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.08]">
                      <ShieldCheck size={16} strokeWidth={2} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-medium">{t("thread.checkIn.title")}</span>
                      <span className="block text-[12.5px] leading-snug text-muted-foreground">{t("thread.checkIn.sub")}</span>
                    </span>
                    <Switch checked={checkIn !== null} onChange={(on) => setCheckIn(on ? suggestedBy(destAway) : null)} label={t("thread.checkIn.title")} />
                  </div>
                  {checkIn !== null && (
                    <div className="mt-3 flex items-center gap-2 ps-11">
                      <span suppressHydrationWarning className="min-w-0 flex-1 text-[14px] font-medium">{t("thread.checkIn.by", { time: format.clock(checkIn) })}</span>
                      <IconButton label={t("thread.checkIn.earlier")} icon={Minus} tone="ghost" size="sm" iconSize={16} disabled={checkIn - 15 * 60_000 < Date.now() + 10 * 60_000} onClick={() => setCheckIn(checkIn - 15 * 60_000)} />
                      <IconButton label={t("thread.checkIn.later")} icon={Plus} tone="ghost" size="sm" iconSize={16} disabled={checkIn + 15 * 60_000 > Date.now() + 12 * 3_600_000} onClick={() => setCheckIn(checkIn + 15 * 60_000)} />
                    </div>
                  )}
                </div>
              )}
              <Button className="mt-3 w-full" disabled={!pos || checking || (length === "arrive" && (!dest || alreadyThere))} onClick={() => share()}>
                {checking && <Spinner size={15} />}
                {length === "arrive" ? t("thread.location.shareUntilArrive") : t("thread.location.shareLive")}
              </Button>
              {length === "arrive" && dest && !alreadyThere && <p className="mt-2 px-1 text-center text-[12px] leading-snug text-muted-foreground">{t("thread.location.destStops")}</p>}
            </section>
          )}

          {step === "pick" && mode === "search" && (
            <div className="flex flex-col gap-2.5">
              <SearchField value={query} onChange={setQuery} placeholder={t("thread.location.searchPlaceholder")} />
              <div className="no-scrollbar flex max-h-[204px] flex-col gap-1 overflow-y-auto overscroll-contain">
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
                      className={cn("flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-start transition-colors", on ? "bg-foreground/[0.08]" : "hover:bg-foreground/[0.065]")}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full glass-tile"><MapPin size={16} strokeWidth={1.8} /></span>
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

          {step === "pick" && mode === "pin" && (
            <div className="flex flex-col gap-3">
              <Button className="w-full" disabled={!pinAt} onClick={sendSpot}>{t("thread.location.sendSpot")}</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      </div>
    </div>
  );
}
