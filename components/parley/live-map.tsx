"use client";

// The maps of live location beyond a single pin: a share on its way to a destination ("Until I arrive"), in the bubble and
// the share sheet, and the chat's Live now map of everyone sharing (live-now.tsx). With a Maps key they are Google maps;
// without one they are the drawn map (map-art.tsx), whose streets are only a picture: the pins on it keep their true
// directions and distances from one another (layOut in live-points.ts), so it still shows who is where relative to whom.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import * as motion from "motion/react-m";
import { Flag } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAP_ID, boundsOf, mapsApi, mapsEnabled, type GMap, type GMarker, type LatLng, type MapsApi } from "@/lib/google-maps";
import type { User } from "@/lib/types";
import { MapArt } from "./map-art";
import { lookAround, offsetOn } from "@/lib/map-look";
import { layOut } from "./live-points";
import { StillMap } from "./map-still-lazy";
import { lazyPart } from "./lazy";

// The real map, loaded only when one is opened.
const PeopleMap = lazyPart(() => import("./people-map").then((m) => m.PeopleMap));
import { Avatar, useReduceMotion } from "./ui";

// A Google marker is changed in place (its position, or taken off its map), outside React's state.
function detach(m: GMarker) {
  m.map = null;
}
function moveMarker(m: GMarker, at: LatLng) {
  m.position = at;
}

// The pins glide to a new position on the same spring as the rest of the app's small moves.
const glide = { type: "spring", stiffness: 260, damping: 30 } as const;

// The size of an element as it is laid out, kept up to date.
function useBox<T extends HTMLElement>(): [RefObject<T | null>, { w: number; h: number }] {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    const watch = new ResizeObserver(read);
    watch.observe(el);
    read();
    return () => watch.disconnect();
  }, []);
  return [ref, box];
}

// A destination's flag: a small metal disc, its middle on the spot.
export function DestFlag({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("metal grid place-items-center rounded-full ring-2 ring-white/85 dark:ring-black/40", className)} style={{ width: size, height: size }}>
      <Flag size={Math.round(size * 0.5)} strokeWidth={2} className="fill-current" />
    </span>
  );
}

// A person on a live map: their photo in a ring, ink while they share and pale once they've stopped, with ripples while it
// runs (still under reduced motion). The same pin as the live bubble's.
export function AvatarPin({ user, running = true, size = 34, ripple = true, label }: { user: User | undefined; running?: boolean; size?: number; ripple?: boolean; label?: ReactNode }) {
  const still = useReduceMotion();
  return (
    <span className="relative block">
      {running && ripple && !still && (
        <>
          <motion.span aria-hidden className="absolute inset-0 rounded-full bg-(--fresh)/35" animate={{ transform: ["scale(1)", "scale(2.3)"], opacity: [0.7, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} />
          <motion.span aria-hidden className="absolute inset-0 rounded-full bg-(--fresh)/30" animate={{ transform: ["scale(1)", "scale(2.3)"], opacity: [0.6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 1.1 }} />
        </>
      )}
      <span className={cn("relative block rounded-full p-[3px] shadow-[0_8px_18px_-8px_rgb(0_0_0/0.6)]", running ? "bg-(--fresh)" : "bg-white/80")}>
        <Avatar name={user?.name ?? "?"} hue={user?.hue ?? 0} photo={user?.photo} size={size} />
      </span>
      {label && (
        <span className="glass-strong absolute top-full left-1/2 mt-1.5 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap shadow-[0_6px_14px_-8px_rgb(0_0_0/0.5)]">
          {label}
        </span>
      )}
    </span>
  );
}

// Where you are when you aren't sharing: a small ink dot with a soft halo, as a maps app shows it.
function HereDot() {
  return (
    <span aria-hidden className="relative block size-4">
      <span className="absolute -inset-2 rounded-full bg-foreground/12" />
      <span className="absolute inset-0 rounded-full bg-foreground ring-[2.5px] ring-background shadow-[0_2px_6px_rgb(0_0_0/0.35)]" />
    </span>
  );
}

// A share on its way somewhere, on the drawn map: the person (or, with no one, a dot for where you are), the flag of the
// destination, and a dashed line between them. Both stay in view, and the map closes in as they get nearer.
export function DrawnTrail({ id, from, to, user, running = true, className }: { id: string; from: LatLng | null; to: LatLng; user?: User | undefined | null; running?: boolean; className?: string }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const w = box.w || 262;
  const h = box.h || 132;
  const look = lookAround(from ? [from, to] : [to], w - 96, h - 72, 15.6);
  const a = from ? offsetOn(look, from) : undefined;
  const b = offsetOn(look, to);
  const cx = w / 2;
  const cy = h / 2;
  return (
    <MapArt id={id} dim={!running} className={className}>
      <div ref={ref} className="absolute inset-0">
        {box.w > 0 && <StillMap look={look} dim={!running} />}
        {a && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <motion.line
              initial={false}
              animate={{ x1: cx + a.x, y1: cy + a.y, x2: cx + b.x, y2: cy + b.y }}
              transition={glide}
              strokeWidth={2.5}
              strokeDasharray="2 6"
              strokeLinecap="round"
              className="stroke-foreground/55"
            />
          </svg>
        )}
        <motion.span className="absolute top-1/2 left-1/2" initial={false} animate={{ transform: `translateX(${b.x}px) translateY(${b.y}px)` }} transition={glide}>
          <span className="absolute -translate-x-1/2 -translate-y-1/2">
            <DestFlag size={26} />
          </span>
        </motion.span>
        {a && (
          <motion.span className="absolute top-1/2 left-1/2" initial={false} animate={{ transform: `translateX(${a.x}px) translateY(${a.y}px)` }} transition={glide}>
            <span className="absolute -translate-x-1/2 -translate-y-1/2">{user === null ? <HereDot /> : <AvatarPin user={user} running={running} size={30} />}</span>
          </motion.span>
        )}
      </div>
    </MapArt>
  );
}

export interface LivePerson {
  key: string;
  user: User | undefined;
  point: LatLng | null;
  // Where this share is going, if anywhere.
  dest?: LatLng | null;
  label?: ReactNode;
}

// Everyone sharing in a chat on one map. `focus` names the person the map is centred on (a tap on their row); with no
// focus it frames them all, and `here` (your own position, when known and you aren't sharing) with them. `id` (the chat)
// keeps the drawn map the same drawing while people come and go.
export function LiveMap({ id, people, here, focus, className, onPick }: { id: string; people: LivePerson[]; here: LatLng | null; focus: string | null; className?: string; onPick?: (key: string) => void }) {
  if (mapsEnabled) return <GoogleLiveMap people={people} here={here} focus={focus} className={className} />;
  // The real map (people-map.tsx), with the destination everyone shares, or the chosen person's; the drawn map stands in
  // where a browser can't draw it.
  const chosen = focus ? people.find((p) => p.key === focus) : undefined;
  const dests = people.flatMap((p) => (p.dest ? [p.dest] : []));
  const dest = chosen?.dest ?? (dests.length && dests.every((d) => d.lat === dests[0].lat && d.lng === dests[0].lng) ? dests[0] : null);
  return (
    <PeopleMap
      people={people.map((p) => ({ key: p.key, user: p.user, point: p.point, label: p.label }))}
      here={here}
      dest={dest}
      focus={focus}
      onPick={onPick}
      className={cn("h-full rounded-[18px]", className)}
      fallback={<DrawnLiveMap id={id} people={people} here={here} focus={focus} className={className} />}
    />
  );
}

function DrawnLiveMap({ id, people, here, focus, className }: { id: string; people: LivePerson[]; here: LatLng | null; focus: string | null; className?: string }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const points: Record<string, LatLng> = {};
  for (const p of people) {
    if (p.point) points[p.key] = p.point;
    if (p.dest) points[`dest:${p.key}`] = p.dest;
  }
  if (here) points.here = here;
  const w = box.w || 360;
  const h = box.h || 220;
  const { at } = layOut(points, w, h, 44, 500);
  // Centred on one person: everything moves by the same amount so they are in the middle.
  const shift = focus && at[focus] ? at[focus] : { x: 0, y: 0 };
  const pos = (key: string) => ({ x: (at[key]?.x ?? 0) - shift.x, y: (at[key]?.y ?? 0) - shift.y });
  return (
    <MapArt id={`live-now-${id}`} className={cn("h-full rounded-[18px]", className)}>
      <div ref={ref} className="absolute inset-0">
        {people.map((p) =>
          p.dest && p.point ? (
            <svg key={`line:${p.key}`} aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
              <motion.line
                initial={false}
                animate={{ x1: w / 2 + pos(p.key).x, y1: h / 2 + pos(p.key).y, x2: w / 2 + pos(`dest:${p.key}`).x, y2: h / 2 + pos(`dest:${p.key}`).y }}
                transition={glide}
                strokeWidth={2}
                strokeDasharray="2 6"
                strokeLinecap="round"
                className="stroke-foreground/45"
              />
            </svg>
          ) : null,
        )}
        {people.map((p) =>
          p.dest ? (
            <motion.span key={`dest:${p.key}`} className="absolute top-1/2 left-1/2" initial={false} animate={pos(`dest:${p.key}`)} transition={glide}>
              <span className="absolute -translate-x-1/2 -translate-y-1/2">
                <DestFlag size={24} />
              </span>
            </motion.span>
          ) : null,
        )}
        {here && (
          <motion.span className="absolute top-1/2 left-1/2" initial={false} animate={pos("here")} transition={glide}>
            <span className="absolute -translate-x-1/2 -translate-y-1/2">
              <HereDot />
            </span>
          </motion.span>
        )}
        {people.map((p) =>
          p.point ? (
            <motion.span
              key={p.key}
              data-live-pin={p.key}
              data-live-focus={focus === p.key ? "true" : undefined}
              className={cn("absolute top-1/2 left-1/2", focus === p.key && "z-10")}
              initial={false}
              animate={{ ...pos(p.key), scale: focus === p.key ? 1.15 : 1 }}
              transition={glide}
            >
              <span className="absolute -translate-x-1/2 -translate-y-1/2">
                <AvatarPin user={p.user} size={30} ripple={focus === p.key || !focus} label={focus === p.key ? p.label : undefined} />
              </span>
            </motion.span>
          ) : null,
        )}
      </div>
    </MapArt>
  );
}

// The same on a Google map. Each person's pin is a marker whose content is an element React draws into (a portal), so the
// pins are the same AvatarPin as on the drawn map.
function GoogleLiveMap({ people, here, focus, className }: { people: LivePerson[]; here: LatLng | null; focus: string | null; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<{ api: MapsApi; map: GMap } | null>(null);
  // An element for each pin's marker, by key, made once a key first shows.
  const [nodes, setNodes] = useState<Record<string, HTMLDivElement>>({});
  const markers = useRef(new Map<string, GMarker>());
  const keys = [...people.filter((p) => p.point).map((p) => p.key), ...people.filter((p) => p.dest).map((p) => `dest:${p.key}`), ...(here ? ["here"] : [])];
  const keySig = keys.join(",");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    void mapsApi().then((api) => {
      if (!alive) return;
      const map = new api.Map(el, { center: { lat: 0, lng: 0 }, zoom: 14, mapId: MAP_ID, disableDefaultUI: true, zoomControl: true, gestureHandling: "greedy", keyboardShortcuts: false, clickableIcons: false });
      setView({ api, map });
    });
    const kept = markers.current;
    return () => {
      alive = false;
      for (const m of kept.values()) detach(m);
      kept.clear();
    };
  }, []);

  useEffect(() => {
    const wanted = keySig ? keySig.split(",") : [];
    const timer = window.setTimeout(() => {
      setNodes((prev) => {
        if (wanted.every((k) => prev[k])) return prev;
        const next = { ...prev };
        for (const k of wanted) next[k] ??= document.createElement("div");
        return next;
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [keySig]);

  // Markers follow the points; a key that has gone takes its marker with it.
  const pointSig = JSON.stringify(people.map((p) => [p.key, p.point, p.dest ?? null])) + JSON.stringify(here);
  useEffect(() => {
    if (!view) return;
    const spots = new Map<string, LatLng>();
    for (const p of people) {
      if (p.point) spots.set(p.key, p.point);
      if (p.dest) spots.set(`dest:${p.key}`, p.dest);
    }
    if (here) spots.set("here", here);
    for (const [k, m] of markers.current) {
      if (!spots.has(k)) {
        detach(m);
        markers.current.delete(k);
      }
    }
    for (const [k, at] of spots) {
      const node = nodes[k];
      if (!node) continue;
      const m = markers.current.get(k);
      if (m) moveMarker(m, at);
      else markers.current.set(k, new view.api.AdvancedMarkerElement({ map: view.map, position: at, content: node, zIndex: k.startsWith("dest:") ? 1 : 2 }));
    }
    // `pointSig` stands for people and here.
  }, [view, nodes, pointSig]); // eslint-disable-line react-hooks/exhaustive-deps

  // Centred on the person tapped, or framing everyone.
  const focusPoint = focus ? (people.find((p) => p.key === focus)?.point ?? null) : null;
  const frameSig = focusPoint ? `f:${focus}:${focusPoint.lat},${focusPoint.lng}` : `all:${keySig}`;
  useEffect(() => {
    if (!view) return;
    if (focusPoint) {
      view.map.panTo(focusPoint);
      if ((view.map.getZoom() ?? 0) < 15) view.map.setZoom(15);
      return;
    }
    const all = [...people.flatMap((p) => [p.point, p.dest ?? null]), here].filter((p): p is LatLng => !!p);
    if (all.length === 1) {
      view.map.setCenter(all[0]);
      view.map.setZoom(15);
    } else if (all.length > 1) {
      view.map.fitBounds(boundsOf(all), 56);
    }
    // Framed again when the focus or the set of pins changes, not on every new position.
  }, [view, frameSig]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div aria-hidden className={cn("relative isolate h-full overflow-hidden rounded-[18px] bg-[#f1eee8] dark:bg-[#24221e]", className)}>
      <div ref={host} className="absolute inset-0" />
      {people.map((p) => {
        const node = nodes[p.key];
        return node ? createPortal(<span data-live-pin={p.key} data-live-focus={focus === p.key ? "true" : undefined} className="block translate-y-1/2"><AvatarPin user={p.user} size={30} label={focus === p.key ? p.label : undefined} /></span>, node, p.key) : null;
      })}
      {people.map((p) => {
        const node = p.dest ? nodes[`dest:${p.key}`] : undefined;
        return node ? createPortal(<span className="block translate-y-1/2"><DestFlag size={26} /></span>, node, `dest:${p.key}`) : null;
      })}
      {here && nodes.here ? createPortal(<span className="block translate-y-1/2"><HereDot /></span>, nodes.here, "here") : null}
    </div>
  );
}
