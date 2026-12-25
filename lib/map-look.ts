// Where a map looks and where a place then is on it, worked out the way MapLibre does (and the Android app's MapCamera): a tile is 512
// across at its own zoom. For small maps that are pictures, whose pins are drawn over them.
import type { LatLng } from "./google-maps";

export interface MapLook {
  lat: number;
  lng: number;
  zoom: number;
}
const xOf = (lng: number) => (lng + 180) / 360;
const yOf = (lat: number) => {
  const r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
};
const latOf = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

// The closest look, no closer than `most`, with every place inside `w` by `h`; `lift`: how far over the map's middle they stand, in px.
export function lookAround(points: LatLng[], w: number, h: number, most: number, lift = 0): MapLook {
  const xs = points.map((p) => xOf(p.lng));
  const ys = points.map((p) => yOf(p.lat));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const zoom = Math.max(1, Math.min(most, Math.log2(w / Math.max(1e-9, x1 - x0) / 512), Math.log2(h / Math.max(1e-9, y1 - y0) / 512)));
  return { lat: latOf((y0 + y1) / 2 + lift / (512 * 2 ** zoom)), lng: ((x0 + x1) / 2) * 360 - 180, zoom };
}

// How far from the middle of the map a place is, in px.
export function offsetOn(look: MapLook, p: LatLng): { x: number; y: number } {
  const side = 512 * 2 ** look.zoom;
  return { x: (xOf(p.lng) - xOf(look.lng)) * side, y: (yOf(p.lat) - yOf(look.lat)) * side };
}
