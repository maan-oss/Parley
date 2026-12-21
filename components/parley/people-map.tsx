"use client";

// The real map under everyone sharing where they are (live-now.tsx) and the people on their way to a plan (plan-way.tsx):
// streets and names from OpenStreetMap, drawn on the device by MapLibre from vector tiles that come through Parley's own
// server (lib/server/map-tiles.ts), so no map company sees who is looking where. Each person is their own face on it, in a
// ring while they share; a destination is a flag, with a dashed line from each person on their way to it; where you are, when
// you aren't sharing, is a small dot. The map frames everyone, glides to a person when one is chosen, and each face slides
// to its new place as a position comes in. Loaded only when a map is opened: MapLibre is large.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { GeoJSONSource, Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LatLng } from "@/lib/google-maps";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";
import { AvatarPin, DestFlag } from "./live-map";

export interface MapPerson {
  key: string;
  user: User | undefined;
  point: LatLng | null;
  label?: ReactNode;
  running?: boolean;
}

type Ml = typeof import("maplibre-gl");
let lib: Promise<Ml> | null = null;
function maplibre(): Promise<Ml> {
  return (lib ??= import("maplibre-gl").then((ml) => {
    // The worker is the copy kept beside the site (public/maplibre), from this same origin, as the page's rules allow.
    ml.setWorkerUrl(`/maplibre/maplibre-gl-worker-${ml.getVersion()}.js`);
    return ml;
  }));
}

const styles = new Map<string, Promise<unknown>>();
function styleFor(theme: "light" | "dark"): Promise<unknown> {
  let got = styles.get(theme);
  if (!got) {
    got = fetch(`/api/map/style/${theme}`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("style"))))
      .then((text) => JSON.parse(text.replaceAll("{origin}", window.location.origin)));
    got.catch(() => styles.delete(theme));
    styles.set(theme, got);
  }
  return got;
}

const hasWebGl = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

// A face moves to its new place over this long, on an ease-out, rather than jumping.
const SLIDE_MS = 900;
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);

interface Placed {
  marker: MlMarker;
  el: HTMLDivElement;
  at: LatLng;
  anim: number;
}

export function PeopleMap({
  people,
  here,
  dest,
  focus,
  className,
  fallback,
  padding = { top: 64, bottom: 76, left: 52, right: 52 },
  onPick,
  quiet = false,
}: {
  // No loading shade: what's underneath (a drawn map) shows until the map is ready, and the map fades in over it.
  quiet?: boolean;
  people: MapPerson[];
  here: LatLng | null;
  dest?: (LatLng & { name?: string }) | null;
  focus: string | null;
  className?: string;
  // What shows if this browser can't draw the map (no WebGL), or the map can't be reached.
  fallback?: ReactNode;
  padding?: number | { top: number; bottom: number; left: number; right: number };
  onPick?: (key: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const ml = useRef<Ml | null>(null);
  const placed = useRef(new Map<string, Placed>());
  const [els, setEls] = useState<{ key: string; el: HTMLDivElement }[]>([]);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [hereEl, setHereEl] = useState<HTMLDivElement | null>(null);
  const [destEl, setDestEl] = useState<HTMLDivElement | null>(null);
  const hereMarker = useRef<MlMarker | null>(null);
  const destMarker = useRef<MlMarker | null>(null);
  const framed = useRef("");
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onPick;
  });

  // The map itself, made once.
  useEffect(() => {
    let alive = true;
    const el = box.current;
    const pins = placed.current;
    if (!el) return;
    if (!hasWebGl()) {
      queueMicrotask(() => setBroken(true));
      return;
    }
    const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    void Promise.all([maplibre(), styleFor(theme)])
      .then(([lib, style]) => {
        if (!alive) return;
        ml.current = lib;
        const m = new lib.Map({
          container: el,
          style: style as never,
          center: [0, 20],
          zoom: 1.5,
          maxZoom: 18,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          fadeDuration: 150,
        });
        m.touchZoomRotate.disableRotation();
        m.on("error", () => {});
        m.on("load", () => {
          if (!alive) return;
          // The credit starts folded to its (i), so it never sits over the people near the foot of the map.
          el.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          m.addSource("trail", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          m.addLayer({
            id: "trail",
            type: "line",
            source: "trail",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": theme === "dark" ? "#f5f1e8" : "#1f1d1a", "line-opacity": 0.55, "line-width": 2.5, "line-dasharray": [0.2, 2.2] },
          });
          setReady(true);
        });
        map.current = m;
      })
      .catch(() => alive && setBroken(true));
    return () => {
      alive = false;
      for (const p of pins.values()) cancelAnimationFrame(p.anim);
      pins.clear();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // The faces: one marker each, made when a person first has a place, slid along as their place changes.
  useEffect(() => {
    const m = map.current;
    const lib = ml.current;
    if (!ready || !m || !lib) return;
    const want = new Set<string>();
    let changed = false;
    for (const p of people) {
      if (!p.point) continue;
      want.add(p.key);
      const have = placed.current.get(p.key);
      if (!have) {
        const el = document.createElement("div");
        el.className = "people-map-pin";
        el.addEventListener("click", () => pick.current?.(p.key));
        const marker = new lib.Marker({ element: el, anchor: "center" }).setLngLat([p.point.lng, p.point.lat]).addTo(m);
        placed.current.set(p.key, { marker, el, at: p.point, anim: 0 });
        changed = true;
      } else if (have.at.lat !== p.point.lat || have.at.lng !== p.point.lng) {
        cancelAnimationFrame(have.anim);
        const from = have.at;
        const to = p.point;
        const start = performance.now();
        const step = (now: number) => {
          const k = easeOut(Math.min(1, (now - start) / SLIDE_MS));
          have.marker.setLngLat([from.lng + (to.lng - from.lng) * k, from.lat + (to.lat - from.lat) * k]);
          if (k < 1) have.anim = requestAnimationFrame(step);
        };
        have.anim = requestAnimationFrame(step);
        have.at = to;
      }
    }
    for (const [key, have] of placed.current) {
      if (want.has(key)) continue;
      cancelAnimationFrame(have.anim);
      have.marker.remove();
      placed.current.delete(key);
      changed = true;
    }
    if (changed) setEls([...placed.current].map(([key, p]) => ({ key, el: p.el })));
  }, [people, ready]);

  // Where you are, and where everyone is going.
  useEffect(() => {
    const m = map.current;
    const lib = ml.current;
    if (!ready || !m || !lib) return;
    if (here) {
      if (!hereMarker.current) {
        const el = document.createElement("div");
        hereMarker.current = new lib.Marker({ element: el, anchor: "center" }).setLngLat([here.lng, here.lat]).addTo(m);
        setHereEl(el);
      } else hereMarker.current.setLngLat([here.lng, here.lat]);
    } else if (hereMarker.current) {
      hereMarker.current.remove();
      hereMarker.current = null;
      setHereEl(null);
    }
    if (dest) {
      if (!destMarker.current) {
        const el = document.createElement("div");
        destMarker.current = new lib.Marker({ element: el, anchor: "center" }).setLngLat([dest.lng, dest.lat]).addTo(m);
        setDestEl(el);
      } else destMarker.current.setLngLat([dest.lng, dest.lat]);
    } else if (destMarker.current) {
      destMarker.current.remove();
      destMarker.current = null;
      setDestEl(null);
    }
    const trail = m.getSource("trail") as GeoJSONSource | undefined;
    void trail?.setData({
      type: "FeatureCollection",
      features: dest
        ? people
            .filter((p) => p.point && p.running !== false)
            .map((p) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: [[p.point!.lng, p.point!.lat], [dest.lng, dest.lat]] } }))
        : [],
    });
  }, [here, dest, people, ready]);

  // Framing: everyone (and the destination, and you) in view whenever who is on the map changes; a chosen person in the
  // middle, closer in.
  useEffect(() => {
    const m = map.current;
    const lib = ml.current;
    if (!ready || !m || !lib) return;
    const pts: LatLng[] = people.flatMap((p) => (p.point ? [p.point] : []));
    if (dest) pts.push(dest);
    if (here) pts.push(here);
    const chosen = focus ? people.find((p) => p.key === focus)?.point : null;
    const key = `${focus ?? ""}|${people.filter((p) => p.point).map((p) => p.key).join(",")}|${dest ? `${dest.lat},${dest.lng}` : ""}|${here ? "h" : ""}`;
    if (key === framed.current) return;
    const first = framed.current === "";
    framed.current = key;
    if (chosen) {
      m.flyTo({ center: [chosen.lng, chosen.lat], zoom: Math.max(m.getZoom(), 15), speed: 1.4 });
      return;
    }
    if (!pts.length) return;
    if (pts.length === 1) {
      m.jumpTo({ center: [pts[0].lng, pts[0].lat], zoom: 14.5 });
      return;
    }
    const bounds = new lib.LngLatBounds([pts[0].lng, pts[0].lat], [pts[0].lng, pts[0].lat]);
    for (const p of pts) bounds.extend([p.lng, p.lat]);
    m.fitBounds(bounds, { padding, maxZoom: 15.5, duration: first ? 0 : 700 });
  }, [people, dest, here, focus, ready, padding]);

  if (broken && fallback) return <>{fallback}</>;
  return (
    <div className={cn("people-map relative overflow-hidden transition-opacity duration-300", quiet && !ready && "opacity-0", className)} data-people-map={ready ? "ready" : "loading"}>
      {/* Placed by its own style: MapLibre gives its container position: relative, which would undo a class. */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      {!ready && !quiet && <div aria-hidden className="skeleton-bar absolute inset-0 bg-foreground/[0.05]" />}
      {els.map(({ key, el }) => {
        const p = people.find((x) => x.key === key);
        return p
          ? createPortal(
              <span data-live-pin={key} data-live-focus={focus === key ? "true" : undefined} className="block">
                <AvatarPin user={p.user} size={34} running={p.running !== false} ripple={focus === key} label={p.label} />
              </span>,
              el,
              key,
            )
          : null;
      })}
      {hereEl &&
        createPortal(
          <span aria-hidden className="relative block size-4">
            <span className="absolute -inset-2.5 rounded-full bg-[#2f7cf6]/20" />
            <span className="absolute inset-0 rounded-full bg-[#2f7cf6] ring-[2.5px] ring-white shadow-[0_2px_6px_rgb(0_0_0/0.35)]" />
          </span>,
          hereEl,
        )}
      {destEl && createPortal(<DestFlag size={32} />, destEl)}
    </div>
  );
}
