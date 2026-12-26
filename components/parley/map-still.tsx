"use client";

// A small map that keeps still, as a picture: the streets round a place in a chat, on the share sheet's card, on a plan. One map out of
// sight draws them all, one after another, and each picture is kept, so a chat full of places costs one map and not one each.
import { useEffect, useRef, useState } from "react";
import type { Map as MlMap } from "maplibre-gl";
import { cn } from "@/lib/cn";
import type { MapLook } from "@/lib/map-look";
import { hasWebGl, maplibre, styleFor, type MapTheme } from "./map-lib";

type Theme = MapTheme;
interface Job extends MapLook {
  w: number;
  h: number;
  scale: number;
  theme: Theme;
}
let stage: { map: MlMap; box: HTMLElement; theme: Theme; scale: number } | null = null;
let rest = 0;
let line: Promise<unknown> = Promise.resolve();
const WAIT_MS = 20_000;
const REST_MS = 20_000;

function strike() {
  stage?.map.remove();
  stage?.box.remove();
  stage = null;
}

async function draw(job: Job): Promise<Blob | null> {
  if (!hasWebGl()) return null;
  window.clearTimeout(rest);
  const [ml, style] = await Promise.all([maplibre(), styleFor(job.theme)]);
  if (stage && (stage.theme !== job.theme || stage.scale !== job.scale)) strike();
  if (!stage) {
    const box = document.createElement("div");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = `position:fixed;left:-5000px;top:0;width:${job.w}px;height:${job.h}px;pointer-events:none;visibility:hidden`;
    document.body.append(box);
    const map = new ml.Map({ container: box, style: style as never, center: [job.lng, job.lat], zoom: job.zoom, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio: job.scale, canvasContextAttributes: { preserveDrawingBuffer: true } });
    map.on("error", () => {});
    stage = { map, box, theme: job.theme, scale: job.scale };
  }
  const { map, box } = stage;
  box.style.width = `${job.w}px`;
  box.style.height = `${job.h}px`;
  map.resize();
  map.jumpTo({ center: [job.lng, job.lat], zoom: job.zoom });
  const drawn = await new Promise<boolean>((done) => {
    const late = window.setTimeout(() => done(false), WAIT_MS);
    void map.once("idle").then(() => {
      window.clearTimeout(late);
      done(true);
    });
    map.triggerRepaint();
  });
  const blob = drawn && map.areTilesLoaded() ? await new Promise<Blob | null>((r) => map.getCanvas().toBlob(r, "image/jpeg", 0.9)) : null;
  // A tile that didn't come on a slow line isn't asked for again by the same map: the next try starts with a new one.
  if (!blob) strike();
  else rest = window.setTimeout(strike, REST_MS);
  return blob;
}

// One at a time, in the order asked.
export function mapPicture(job: Job): Promise<Blob | null> {
  const mine = line.then(() => draw(job)).catch(() => null);
  line = mine;
  return mine;
}

const kept = new Map<string, Promise<string | null>>();
function picture(job: Job): Promise<string | null> {
  const key = [job.lat.toFixed(4), job.lng.toFixed(4), job.zoom.toFixed(2), job.w, job.h, job.theme].join("|");
  let got = kept.get(key);
  if (!got) {
    got = mapPicture(job).then((b) => (b ? URL.createObjectURL(b) : null));
    void got.then((url) => url || kept.delete(key));
    kept.set(key, got);
    if (kept.size > 60) {
      const [old, was] = kept.entries().next().value!;
      kept.delete(old);
      // Whatever still shows it has it already.
      void was.then((url) => url && window.setTimeout(() => URL.revokeObjectURL(url), 5_000));
    }
  }
  return got;
}

// `night`: drawn as at night, with no names, whatever the page is (the card of someone on the way).
export function StillMap({ look, dim = false, night: dark = false, className }: { look: MapLook; dim?: boolean; night?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const { lat, lng, zoom } = look;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    // On a slow or broken line it is tried again, further apart each time, until the streets are there.
    let again = 0;
    let tries = 0;
    const retry = () => {
      if (!alive || tries > 6) return;
      again = window.setTimeout(ask, Math.min(60_000, 2_000 * 2 ** tries++));
    };
    const ask = () => {
      window.clearTimeout(again);
      const theme = dark ? "night" : document.documentElement.classList.contains("dark") ? "dark" : "light";
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w && h) void picture({ lat, lng, zoom, w, h, theme, scale: 2 }).then((got) => (got ? alive && setUrl(got) : retry()));
    };
    // Drawn as it comes into sight, and again when day turns to night.
    let seen = false;
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || seen) return;
      seen = true;
      ask();
    }, { rootMargin: "200px" });
    eye.observe(el);
    const night = new MutationObserver(() => seen && ask());
    night.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      alive = false;
      window.clearTimeout(again);
      eye.disconnect();
      night.disconnect();
    };
  }, [lat, lng, zoom, dark]);
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-300", url ? "opacity-100" : "opacity-0", className)} data-still-map={url ? "ready" : "waiting"}>
      {url && (
        <>
          {/* A picture drawn here, which next/image has nothing to do for. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" draggable={false} className={cn("size-full object-cover", dim && "opacity-55")} />
          <span data-map-credit className="absolute end-1.5 bottom-1 text-[9px] leading-none font-medium text-foreground/55">© OpenStreetMap</span>
        </>
      )}
    </div>
  );
}
