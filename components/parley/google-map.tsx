"use client";

// A Google map with one standard red pin, for location bubbles and the location sheet. Only rendered when a Maps key is
// set (mapsEnabled); callers draw the drawn map (MapArt) otherwise. Also the place-name hooks: a spot's name from
// Google's geocoder, in the reader's language, for the bubbles, the sheet and the chat list.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import { MAP_ID, addressFor, boundsOf, mapsApi, mapsEnabled, mapsLink, phoneMapsLink, type GMap, type GMarker, type LatLng, type MapsApi } from "@/lib/google-maps";
import { useI18n } from "./i18n";
import { useReduceMotion } from "./ui";
import { PhotoPin, type PinPerson } from "./map-art";

// Within this (about a centimetre) a map already sits where it should, so it is not moved again.
const SAME = 1e-7;

// The flag of a live share's destination ("Until I arrive"), as a marker's own content: the same flag the drawn map shows
// (DestFlag in live-map.tsx), drawn as plain elements because a Google marker takes an element, not a React tree.
function flagElement(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.className = "metal grid size-8 place-items-center rounded-full ring-2 ring-white/90";
  el.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/></svg>';
  return el;
}

// Interactive in the location sheet (drag, zoom, pinch); a still thumbnail in a bubble, whose click opens Google Maps.
// `interactive` and `movable` are read once, when it mounts: give it a new key to change them.
// `movable`: the pin is fixed at the middle and the map moves under it (the pinned-spot mode); `onMoved` gets the middle
// once the map stops. Otherwise the pin is a Google marker on `center`, which the map follows.
// `to`: a live share's destination. Its flag is a second marker, and the map frames both instead of following `center`.
// `who`: whose pin it is; their photo shows in it (PhotoPin) instead of Google's red pin.
// The map fades in once its first tiles are drawn, over whatever is under it, so it never shows as a grey box filling in.
export function GoogleMap({
  center,
  to = null,
  className,
  interactive = false,
  movable = false,
  dim = false,
  who = null,
  onMoved,
}: {
  center: LatLng;
  to?: LatLng | null;
  className?: string;
  interactive?: boolean;
  movable?: boolean;
  dim?: boolean;
  who?: PinPerson | null;
  onMoved?: (at: LatLng) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<{ api: MapsApi; map: GMap; marker: GMarker | null; flag: GMarker | null } | null>(null);
  const latest = useRef(center);
  const moved = useRef(onMoved);
  const [moving, setMoving] = useState(false);
  // Bumped once the map exists, so the destination's marker is placed then.
  const [ready, setReady] = useState(0);
  const [painted, setPainted] = useState(false);
  // The element a photo pin is drawn into, as the marker's content.
  const [pinNode, setPinNode] = useState<HTMLElement | null>(null);
  const still = useReduceMotion();
  const { lat, lng } = center;
  const toLat = to?.lat ?? null;
  const toLng = to?.lng ?? null;

  useEffect(() => {
    latest.current = { lat, lng };
    moved.current = onMoved;
  });

  // Created once, with the mode it mounts in: a caller changes the mode by giving it a new key (remounting it).
  // The first position is the latest one by the time the API has loaded.
  const [mode] = useState({ interactive, movable, photo: !!who });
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
      const node = mode.photo ? document.createElement("div") : null;
      const marker = mode.movable ? null : new api.AdvancedMarkerElement({ map, position: latest.current, ...(node ? { content: node } : {}) });
      view.current = { api, map, marker, flag: null };
      setReady((n) => n + 1);
      if (node && !mode.movable) setPinNode(node);
      map.addListener("tilesloaded", () => alive && setPainted(true));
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
      if (view.current?.flag) view.current.flag.map = null;
      view.current = null;
    };
    // Only the mode it mounts in is used; `mode` is fixed by the first render.
  }, [mode]);

  // Follows the position it is given: the middle of the map, and the marker where there is one. With a destination, the
  // map frames the two of them instead, and closes in as the distance between them shrinks.
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    if (v.marker) v.marker.position = { lat, lng };
    if (toLat !== null && toLng !== null && !mode.movable) {
      if (!v.flag) v.flag = new v.api.AdvancedMarkerElement({ map: v.map, position: { lat: toLat, lng: toLng }, content: flagElement() });
      else v.flag.position = { lat: toLat, lng: toLng };
      v.map.fitBounds(boundsOf([{ lat, lng }, { lat: toLat, lng: toLng }]), mode.interactive ? 48 : 22);
      return;
    }
    if (v.flag) {
      v.flag.map = null;
      v.flag = null;
    }
    const c = v.map.getCenter();
    if (!c || Math.abs(c.lat() - lat) > SAME || Math.abs(c.lng() - lng) > SAME) v.map.setCenter({ lat, lng });
  }, [lat, lng, toLat, toLng, ready, mode]);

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
      <div ref={host} className={cn("absolute inset-0 transition-opacity duration-300", painted ? "opacity-100" : "opacity-0")} />
      {pinNode && createPortal(who ? <PhotoPin who={who} size={interactive ? 40 : 36} /> : <RedPin />, pinNode)}
      {movable && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
          <motion.div animate={still ? undefined : { transform: `translateY(${moving ? -12 : 0}px)` }} transition={{ type: "spring", stiffness: 520, damping: 34 }}>
            <RedPin />
          </motion.div>
          <motion.span
            className="absolute top-full left-1/2 h-[6px] w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/30 blur-[1.5px]"
            animate={{ transform: `scale(${moving ? 0.6 : 1})`, opacity: moving ? 0.5 : 1 }}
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

// "Open in Google Maps": the spot by its street address when Google has one (addressFor), else its coordinates. The address is
// looked up as the pointer or a finger comes to the link; one still on its way when it is clicked opens a tab at once, which
// goes to the address as soon as it is known (or to the coordinates, after a moment).
export function MapsAnchor({ at, className, children, label, place }: { at: LatLng; className?: string; children: ReactNode; label?: string; place?: string | null }) {
  const { lang } = useI18n();
  const key = `${lang}|${at.lat.toFixed(5)},${at.lng.toFixed(5)}`;
  const [address, setAddress] = useState<{ key: string; text: string | null } | null>(null);
  const known = address?.key === key ? address.text : undefined;
  const look = () => {
    if (!mapsEnabled || known !== undefined) return;
    void addressFor(at, lang).then((text) => setAddress({ key, text }));
  };
  const open = (e: MouseEvent<HTMLAnchorElement>) => {
    // An Android phone: its maps app, with the spot named.
    const phone = phoneMapsLink(at, known ?? place);
    if (phone) {
      e.preventDefault();
      window.location.href = phone;
      return;
    }
    if (!mapsEnabled || known !== undefined) return;
    const tab = window.open("", "_blank");
    // A browser that won't open a tab from here follows the link as it is, to the coordinates.
    if (!tab) return;
    e.preventDefault();
    tab.opener = null;
    let gone = false;
    const go = (text: string | null) => {
      if (gone) return;
      gone = true;
      tab.location.href = mapsLink(at, text);
    };
    const late = window.setTimeout(() => go(null), 2500);
    addressFor(at, lang).then(
      (text) => {
        window.clearTimeout(late);
        setAddress({ key, text });
        go(text);
      },
      () => go(null),
    );
  };
  return (
    <a href={mapsLink(at, known)} target="_blank" rel="noreferrer" aria-label={label} onPointerEnter={look} onTouchStart={look} onFocus={look} onClick={open} className={className}>
      {children}
    </a>
  );
}

// Naming a spot lives in place-name.ts, so the chat list can use it without loading the map.
export { isDefaultPlace, locationPin, shownPlace, usePlaceName } from "./place-name";
