"use client";

// A plan's small map: where it is, drawn once by its maker's app (map-still.tsx, or, where that can't be, from picture
// tiles Parley's server hands over: app/actions.ts placeMap), then sealed with the plan like its other photos (plan-api.ts placeShots). A guest's phone
// opens that picture with the plan's key and asks no map service anything; the server keeps a picture it can't see.
import { placeMap } from "@/app/actions";

// The map as drawn: twice as wide as tall, the place at its middle, at twice the size it shows on a phone so it is sharp.
export const MAP_W = 960;
export const MAP_H = 480;

const tileImage = (png: string): Promise<HTMLImageElement | null> =>
  new Promise((done) => {
    if (!png) return done(null);
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = `data:image/png;base64,${png}`;
  });

// The map around a point (`wide` for a town or a city, where streets would say nothing), as a JPEG; null when it couldn't be had.
export async function drawPlaceMap(lat: number, lon: number, wide: boolean): Promise<Uint8Array<ArrayBuffer> | null> {
  const { mapPicture } = await import("./map-still");
  const own = await mapPicture({ lat, lng: lon, zoom: wide ? 10.5 : 15.2, w: MAP_W / 2, h: MAP_H / 2, scale: 2, theme: "light" });
  if (own) return new Uint8Array(await own.arrayBuffer());
  const res = await placeMap(lat, lon, wide).catch(() => null);
  if (!res || !res.ok) return null;
  const { px, py, tiles, cols } = res.map;
  const images = await Promise.all(tiles.map(tileImage));
  const canvas = document.createElement("canvas");
  canvas.width = MAP_W;
  canvas.height = MAP_H;
  const g = canvas.getContext("2d");
  if (!g) return null;
  // A tile that didn't come leaves the map's own ground colour.
  g.fillStyle = "#f2efe9";
  g.fillRect(0, 0, MAP_W, MAP_H);
  const left = px - MAP_W / 2;
  const top = py - MAP_H / 2;
  images.forEach((img, i) => {
    if (img) g.drawImage(img, (i % cols) * 256 - left, Math.floor(i / cols) * 256 - top);
  });
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.84));
  return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
}
