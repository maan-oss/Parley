"use client";

// A Google map with one standard red pin, for location bubbles and the location sheet. Only rendered when a Maps key is
// set (mapsEnabled); callers draw the drawn map (MapArt) otherwise. Also the place-name hooks: a spot's name from
// Google's geocoder, in the reader's language, for the bubbles, the sheet and the chat list.
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import { MAP_ID, mapsApi, mapsEnabled, placeNameFor, type GMap, type GMarker, type LatLng } from "@/lib/google-maps";
import type { Message } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import { placeLabel } from "./activity";
import { useI18n } from "./i18n";
import { useReduceMotion } from "./ui";

// Within this (about a centimetre) a map already sits where it should, so it is not moved again.
const SAME = 1e-7;

// Interactive in the location sheet (drag, zoom, pinch); a still thumbnail in a bubble, whose click opens Google Maps.
// `interactive` and `movable` are read once, when it mounts: give it a new key to change them.
// `movable`: the pin is fixed at the middle and the map moves under it (the pinned-spot mode); `onMoved` gets the middle
// once the map stops. Otherwise the pin is a Google marker on `center`, which the map follows.
export function GoogleMap({
  center,
  className,
  interactive = false,
  movable = false,
  dim = false,
  onMoved,
}: {
  center: LatLng;
  className?: string;
  interactive?: boolean;
  movable?: boolean;
  dim?: boolean;
  onMoved?: (at: LatLng) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<{ map: GMap; marker: GMarker | null } | null>(null);
  const latest = useRef(center);
  const moved = useRef(onMoved);
  const [moving, setMoving] = useState(false);
  const still = useReduceMotion();
  const { lat, lng } = center;

  useEffect(() => {
    latest.current = { lat, lng };
    moved.current = onMoved;
  });

  // Created once, with the mode it mounts in: a caller changes the mode by giving it a new key (remounting it).
  // The first position is the latest one by the time the API has loaded.
  const [mode] = useState({ interactive, movable });
  useEffect(() => {
    const el = host.current;
    if (!el || !mapsEnabled) return;
    let alive = true;
    void mapsApi().then((api) => {
      if (!alive) return;
      const map = new api.Map(el, {
        center: latest.current,
        zoom: 15,
        mapId: MAP_ID,
        disableDefaultUI: !mode.interactive,
        zoomControl: mode.interactive,
        gestureHandling: mode.interactive ? "greedy" : "none",
        keyboardShortcuts: false,
        clickableIcons: false,
        ...(mode.interactive ? {} : { draggable: false, disableDoubleClickZoom: true }),
      });
      const marker = mode.movable ? null : new api.AdvancedMarkerElement({ map, position: latest.current });
      view.current = { map, marker };
      if (mode.movable) {
        map.addListener("dragstart", () => setMoving(true));
        map.addListener("idle", () => {
          setMoving(false);
          const at = map.getCenter();
          if (at) moved.current?.({ lat: at.lat(), lng: at.lng() });
        });
      }
    });
    return () => {
      alive = false;
      if (view.current?.marker) view.current.marker.map = null;
      view.current = null;
    };
    // Only the mode it mounts in is used; `mode` is fixed by the first render.
  }, [mode]);

  // Follows the position it is given: the middle of the map, and the marker where there is one.
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const c = v.map.getCenter();
    if (!c || Math.abs(c.lat() - lat) > SAME || Math.abs(c.lng() - lng) > SAME) v.map.setCenter({ lat, lng });
    if (v.marker) v.marker.position = { lat, lng };
  }, [lat, lng]);

  if (!mapsEnabled) return null;

  return (
    <div
      aria-hidden
      className={cn(
        "relative isolate h-[132px] overflow-hidden rounded-[14px] bg-[#f1eee8] transition-[filter] dark:bg-[#24221e] duration-500",
        !interactive && "pointer-events-none",
        dim && "grayscale-[0.85]",
        className,
      )}
    >
      <div ref={host} className="absolute inset-0" />
      {movable && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
          <motion.div animate={still ? undefined : { y: moving ? -12 : 0 }} transition={{ type: "spring", stiffness: 520, damping: 34 }}>
            <RedPin />
          </motion.div>
          <motion.span
            className="absolute top-full left-1/2 h-[6px] w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/30 blur-[1.5px]"
            animate={{ scale: moving ? 0.6 : 1, opacity: moving ? 0.5 : 1 }}
            transition={{ duration: 0.2 }}
          />
        </div>
      )}
    </div>
  );
}

// Google's standard red pin, drawn here for the pinned-spot mode (the map's own pins are the same).
function RedPin() {
  return (
    <svg width="27" height="43" viewBox="0 0 27 43" className="block drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]">
      <path d="M13.5 0C6.04 0 0 6.04 0 13.5C0 23.4 13.5 43 13.5 43S27 23.4 27 13.5C27 6.04 20.96 0 13.5 0Z" fill="#EA4335" />
      <path d="M13.5 1.2C7.7 1.2 1.2 7.7 1.2 13.5C1.2 22.2 13.5 40.6 13.5 40.6S25.8 22.2 25.8 13.5C25.8 7.7 19.3 1.2 13.5 1.2Z" fill="#D93025" />
      <circle cx="13.5" cy="13.5" r="5" fill="#fff" />
    </svg>
  );
}

// The name of a spot from Google's geocoder, in the reader's language. Undefined with no key or while it is looked up;
// null once looked up when Google has no name for the spot.
export function usePlaceName(at: LatLng | null): string | null | undefined {
  const { lang } = useI18n();
  const lat = at?.lat ?? null;
  const lng = at?.lng ?? null;
  const [found, setFound] = useState<{ key: string; name: string | null } | null>(null);
  const key = mapsEnabled && lat !== null && lng !== null ? `${lang}|${lat.toFixed(5)},${(lng ?? 0).toFixed(5)}` : null;
  useEffect(() => {
    if (!key || lat === null || lng === null) return;
    let alive = true;
    placeNameFor({ lat, lng }, lang).then(
      (name) => alive && setFound({ key, name }),
      () => alive && setFound({ key, name: null }),
    );
    return () => {
      alive = false;
    };
  }, [key, lat, lng, lang]);
  return key && found?.key === key ? found.name : undefined;
}

// A location message's point, when it is a pin or a finished share (a live share moves; it has no name here).
export function locationPin(m: Message | undefined): LatLng | null {
  if (!m || m.deleted || m.kind !== "location" || m.meta.live) return null;
  const { lat, lng } = m.meta;
  return typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
}

// Whether a pin's name is Parley's own default (sent without a name), which a reader may replace with the spot's name.
export function isDefaultPlace(place: string | undefined): boolean {
  return !place || place === "My current location";
}

// The name a location shows: the spot's name from Google when the message has no name of its own, else the words placeLabel gives.
export function shownPlace(place: string | undefined, named: string | null | undefined, t: Translate): string {
  return named && isDefaultPlace(place) ? named : placeLabel(place, t);
}
