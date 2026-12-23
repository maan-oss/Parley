// Parley's own map: warm paper by day, slate by night, in the colours the Android app draws the same map in (ui/map/MapView.kt).
// A MapLibre style over OpenStreetMap's data in the OpenMapTiles layout; the tiles and the labels' letters come through Parley's
// server (map-tiles.ts). `{origin}` is put in by the page.

const INK = {
  light: {
    land: "#f1ece1", residential: "#ede7da", special: "#f0e5d6", sand: "#f4e8c8", grass: "#d5ebc3", wood: "#c4e1b2", water: "#a5d5f0", runway: "#e6e2da", building: "#e4dccb", buildingEdge: "#d6ccb7",
    road: "#ffffff", roadEdge: "#e0d8c7", second: "#ffefbf", secondEdge: "#e3cd91", major: "#ffdc8a", majorEdge: "#e6ba5c", path: "#cdbfa4", rail: "#c4bcae",
    place: "#2a2723", name: "#6a6254", waterName: "#3f83ac", parkName: "#4f8740", poi: "#7b6f5d", halo: "rgba(251,248,241,0.95)",
  },
  dark: {
    land: "#1c1e22", residential: "#1f2125", special: "#25262b", sand: "#2c2a24", grass: "#1f3227", wood: "#1b2d23", water: "#14324a", runway: "#2a2c31", building: "#282a30", buildingEdge: "#33363d",
    road: "#3b3e46", roadEdge: "#17191c", second: "#474a52", secondEdge: "#17191c", major: "#6b5a36", majorEdge: "#1a1812", path: "#4a4c52", rail: "#44474e",
    place: "#f2eee5", name: "#b5b0a5", waterName: "#6fafd6", parkName: "#7fb287", poi: "#a39d92", halo: "rgba(28,30,34,0.9)",
  },
} as const;

type Json = Record<string, unknown> | unknown[];
// A line's width by how close the map is: at zoom 9, 11.25, 13.5, 15.75 and 18, as MapPen.width has them.
const wide = (at: number[], more = 0): Json => ["interpolate", ["linear"], ["zoom"], ...at.flatMap((w, i) => [9 + i * 2.25, w + (w > 0.35 ? more : 0)])];
const WAYS = [
  { id: "service", classes: ["service", "track", "raceway", "busway"], at: [0, 0, 0.6, 2.8, 7], ink: "road" },
  { id: "minor", classes: ["minor"], at: [0, 0.4, 1.8, 5.6, 14], ink: "road" },
  { id: "tertiary", classes: ["tertiary"], at: [0, 1, 2.8, 7.2, 16], ink: "road" },
  { id: "secondary", classes: ["secondary"], at: [0.3, 1.5, 3.6, 8.4, 18], ink: "second" },
  { id: "primary", classes: ["primary"], at: [0.7, 2, 4.4, 10, 20], ink: "second" },
  { id: "motorway", classes: ["motorway", "trunk"], at: [1.2, 2.8, 5.6, 12, 24], ink: "major" },
] as const;
const BOLD = ["Noto Sans Bold"];
const PLAIN = ["Noto Sans Regular"];

export function parleyMap(theme: "light" | "dark", attribution: string) {
  const c = INK[theme];
  const src = { source: "openmaptiles" };
  const is = (...classes: string[]) => ["match", ["get", "class"], classes, true, false];
  const fill = (id: string, layer: string, color: string, filter?: Json, more: object = {}) => ({ id, type: "fill", ...src, "source-layer": layer, ...(filter ? { filter } : {}), paint: { "fill-color": color, "fill-antialias": true }, ...more });
  const round = { "line-cap": "round", "line-join": "round" };
  const name = ["coalesce", ["get", "name:latin"], ["get", "name"]];
  const words = (id: string, layer: string, size: number, color: string, font: string[], filter: Json | undefined, more: { minzoom?: number; maxzoom?: number; layout?: object } = {}) => ({
    id, type: "symbol", ...src, "source-layer": layer, ...(filter ? { filter } : {}),
    ...(more.minzoom !== undefined ? { minzoom: more.minzoom } : {}), ...(more.maxzoom !== undefined ? { maxzoom: more.maxzoom } : {}),
    layout: { "text-field": name, "text-font": font, "text-size": size, "text-max-width": 8, "text-padding": 6, ...more.layout },
    paint: { "text-color": color, "text-halo-color": c.halo, "text-halo-width": 1.5 },
  });
  const road = { "symbol-placement": "line", "text-rotation-alignment": "map", "text-max-angle": 28, "symbol-spacing": 320, "text-letter-spacing": 0.01 };
  return {
    version: 8,
    name: "Parley",
    glyphs: "{origin}/api/map/fonts/{fontstack}/{range}",
    sources: { openmaptiles: { type: "vector", tiles: ["{origin}/api/map/t/{z}/{x}/{y}"], minzoom: 0, maxzoom: 14, attribution } },
    layers: [
      { id: "land", type: "background", paint: { "background-color": c.land } },
      fill("residential", "landuse", c.residential, is("residential", "suburb", "neighbourhood")),
      fill("special", "landuse", c.special, is("school", "university", "college", "kindergarten", "hospital", "library", "commercial", "retail")),
      fill("sand", "landcover", c.sand, is("sand")),
      fill("grass", "landcover", c.grass, is("grass", "farmland", "wetland")),
      fill("green", "landuse", c.grass, is("cemetery", "pitch", "playground", "stadium", "track", "zoo", "theme_park")),
      fill("park", "park", c.grass, ["==", ["geometry-type"], "Polygon"]),
      fill("wood", "landcover", c.wood, is("wood")),
      fill("water", "water", c.water, ["!=", ["get", "brunnel"], "tunnel"]),
      { id: "stream", type: "line", ...src, "source-layer": "waterway", filter: ["!=", ["get", "brunnel"], "tunnel"], layout: round, paint: { "line-color": c.water, "line-width": wide([0.3, 0.7, 1.2, 2.4, 5]) } },
      fill("runway", "aeroway", c.runway, ["==", ["geometry-type"], "Polygon"]),
      { ...fill("building", "building", c.building), minzoom: 14, paint: { "fill-color": c.building, "fill-outline-color": c.buildingEdge, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14.4, 0, 15.2, 1] } },
      { id: "path", type: "line", ...src, "source-layer": "transportation", minzoom: 13, filter: ["all", ["==", ["geometry-type"], "LineString"], is("path")], layout: { "line-join": "round" }, paint: { "line-color": c.path, "line-width": wide([0, 0, 0.5, 1.1, 2]), "line-dasharray": [2.6, 2] } },
      { id: "rail", type: "line", ...src, "source-layer": "transportation", filter: is("rail", "transit"), layout: round, paint: { "line-color": c.rail, "line-width": wide([0.2, 0.6, 0.9, 1.4, 2]) } },
      // Edges first and then the roads over them, so roads that meet run into each other.
      ...WAYS.map((w) => ({ id: `${w.id}-edge`, type: "line", ...src, "source-layer": "transportation", minzoom: 12.5, filter: ["all", ["==", ["geometry-type"], "LineString"], is(...w.classes)], layout: round, paint: { "line-color": w.ink === "road" ? c.roadEdge : w.ink === "second" ? c.secondEdge : c.majorEdge, "line-width": wide([...w.at], 1.6) } })),
      ...WAYS.map((w) => ({ id: w.id, type: "line", ...src, "source-layer": "transportation", filter: ["all", ["==", ["geometry-type"], "LineString"], is(...w.classes)], layout: round, paint: { "line-color": c[w.ink], "line-width": wide([...w.at]) } })),
      // Names: what's there, then roads, then water and parks, then places, each over the ones before.
      { ...words("poi", "poi", 10.5, c.poi, PLAIN, ["<=", ["coalesce", ["get", "rank"], 99], 20], { minzoom: 15.4, layout: { "text-anchor": "top", "text-offset": [0, 0.2] } }) },
      words("road-minor", "transportation_name", 10.5, c.name, PLAIN, is("minor", "service"), { minzoom: 15.2, layout: road }),
      words("road-tertiary", "transportation_name", 10.5, c.name, PLAIN, is("tertiary"), { minzoom: 14.2, layout: road }),
      words("road-major", "transportation_name", 11.5, c.name, PLAIN, is("secondary", "primary", "trunk", "motorway"), { minzoom: 12.8, layout: road }),
      words("park-name", "park", 11, c.parkName, PLAIN, ["==", ["geometry-type"], "Point"], { minzoom: 13 }),
      words("water-name", "water_name", 11.5, c.waterName, PLAIN, ["==", ["geometry-type"], "Point"]),
      words("quarter", "place", 11.5, c.name, BOLD, is("quarter", "neighbourhood", "hamlet"), { minzoom: 13, maxzoom: 16.4 }),
      words("suburb", "place", 12.5, c.place, BOLD, is("suburb"), { minzoom: 10.5, maxzoom: 15.6 }),
      words("town", "place", 13.5, c.place, BOLD, is("town", "village"), { minzoom: 8.5, maxzoom: 15 }),
      words("city", "place", 16, c.place, BOLD, is("city"), { maxzoom: 13.5 }),
      words("country", "place", 14, c.name, BOLD, is("country"), { maxzoom: 6 }),
    ],
  };
}
