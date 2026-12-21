// Stand-ins for the outside services Meet people, translation, GIF search and Parley Plus's Stripe use, so the end-to-end tests
// don't need the internet. Start it before the server and point the server at it:
//
//   node e2e/mock-services.mjs &
//   PARLEY_GEOCODER_URL=http://localhost:3199 PARLEY_TRANSLATE_URL=http://localhost:3199 \
//   PARLEY_GIPHY_URL=http://localhost:3199 PARLEY_GIPHY_KEY=stand-in npm start
//
// Places: /search (a typed name) and /reverse (a point) answer from a short list, in Nominatim's shape.
// Translation: /translate says "[target] text", so a test can read what was asked for. Text in Devanagari is
// Hindi; anything else is English. Text with the word "boom" makes the service fail, to test the error path.
// GIPHY: /v1/gifs/trending, /v1/gifs/search and /v1/gifs/categories in GIPHY's shape, with file addresses like GIPHY's
// own (/media/v1.<token>/<id>/<file>), and /media/<id>/<file> serving three small files from e2e/fixtures/giphy for any
// GIF. A search finds 30 GIFs for any words but "nothingmatches" (none) and "boom" (the service fails). Every GIPHY
// request is noted, as what reached it (address, query, cookie, referrer, user agent, forwarded-for), at /__giphy/log,
// so a test can check that only Parley's server asked and that nothing of the person came along; POST
// /__giphy/reset forgets them.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { stripeStand } from "./mock-stripe.mjs";

const PORT = Number(process.env.MOCK_PORT ?? 3199);

const PLACES = [
  { match: "koramangala", lat: "12.9352", lon: "77.6245", display: "Koramangala, Bengaluru, Karnataka, India", address: { suburb: "Koramangala", city: "Bengaluru", state: "Karnataka", country: "India" } },
  { match: "indiranagar", lat: "12.9719", lon: "77.6412", display: "Indiranagar, Bengaluru, Karnataka, India", address: { suburb: "Indiranagar", city: "Bengaluru", state: "Karnataka", country: "India" } },
];

const FIXTURES = path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "giphy");
const GIPHY_FILES = {
  "giphy.mp4": { type: "video/mp4", body: fs.readFileSync(path.join(FIXTURES, "giphy.mp4")) },
  "200w.webp": { type: "image/webp", body: fs.readFileSync(path.join(FIXTURES, "200w.webp")) },
  "200w_s.gif": { type: "image/gif", body: fs.readFileSync(path.join(FIXTURES, "200w_s.gif")) },
};
const giphyLog = [];

// A GIF in GIPHY's shape. Its addresses carry GIPHY's token and tracking query, as the real ones do.
function giphyGif(id, title) {
  const at = (file) => `http://localhost:${PORT}/media/v1.Y2lkPXN0YW5kaW4/${id}/${file}?cid=standin&rid=${file}&ct=g`;
  return {
    type: "gif",
    id,
    title,
    images: {
      original: { url: at("giphy.gif"), width: "320", height: "240", size: "900000", mp4: at("giphy.mp4"), mp4_size: String(GIPHY_FILES["giphy.mp4"].body.length), webp: at("giphy.webp"), webp_size: "600000" },
      fixed_width: { url: at("200w.gif"), width: "200", height: "150", webp: at("200w.webp"), mp4: at("200w.mp4") },
      fixed_width_still: { url: at("200w_s.gif"), width: "200", height: "150" },
    },
  };
}
const giphyList = (prefix, total, offset, limit) => {
  const count = Math.max(0, Math.min(limit, total - offset));
  return {
    data: Array.from({ length: count }, (_, i) => giphyGif(`${prefix}${String(offset + i).padStart(4, "0")}`, `${prefix} ${offset + i}`)),
    pagination: { total_count: total, count, offset },
    meta: { status: 200, msg: "OK" },
  };
};

const VENUES = [
  { match: ["stadium", "suncorp"], name: "Suncorp Stadium", rest: "40 Castlemaine Street, Milton, Brisbane", category: "leisure", type: "stadium", addresstype: "leisure", lat: "-27.46480", lon: "153.00950" },
  { match: ["rooftop", "bar", "wharf"], name: "The Rooftop Bar", rest: "Level 4, Wharf Street, Brisbane City", category: "amenity", type: "bar", addresstype: "amenity", lat: "-27.46610", lon: "153.03010" },
  { match: ["timezone", "arcade"], name: "Timezone Surfers Paradise", rest: "Cavill Avenue, Surfers Paradise, Gold Coast", category: "leisure", type: "amusement_arcade", addresstype: "leisure", lat: "-28.00270", lon: "153.42980" },
  { match: ["botanic", "garden", "rose"], name: "City Botanic Gardens", rest: "Alice Street, Brisbane City", category: "leisure", type: "park", addresstype: "leisure", lat: "-27.47550", lon: "153.03010" },
  { match: ["james", "terrace"], name: "14 James Street", rest: "Fortitude Valley, Brisbane", category: "building", type: "house", addresstype: "building", lat: "-27.45820", lon: "153.03920" },
];

const json = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);

  // Stripe's stand-in for Parley Plus (e2e/mock-stripe.mjs): its API, its checkout and portal pages, and its test controls.
  if (url.pathname.startsWith("/__stripe")) return stripeStand(req, res, url, await readBody(req));

  if (url.pathname.startsWith("/v1/gifs/") || url.pathname.startsWith("/media/")) {
    giphyLog.push({
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      cookie: req.headers.cookie ?? null,
      referer: req.headers.referer ?? null,
      userAgent: req.headers["user-agent"] ?? null,
      forwardedFor: req.headers["x-forwarded-for"] ?? null,
    });
    if (giphyLog.length > 2000) giphyLog.splice(0, 1000);
  }
  if (req.method === "GET" && url.pathname === "/__giphy/log") return json(res, 200, giphyLog);
  if (req.method === "POST" && url.pathname === "/__giphy/reset") {
    giphyLog.length = 0;
    return json(res, 200, { ok: true });
  }
  if (req.method === "GET" && url.pathname.startsWith("/v1/gifs/")) {
    if (!url.searchParams.get("api_key")) return json(res, 401, { message: "No API key found in request" });
    const limit = Math.min(50, Number(url.searchParams.get("limit")) || 25);
    const offset = Number(url.searchParams.get("offset")) || 0;
    if (url.pathname === "/v1/gifs/trending") return json(res, 200, giphyList("trend", 30, offset, limit));
    if (url.pathname === "/v1/gifs/search") {
      const q = (url.searchParams.get("q") ?? "").toLowerCase();
      if (q.includes("boom")) return json(res, 500, { message: "boom" });
      if (q.includes("nothingmatches")) return json(res, 200, giphyList("none", 0, 0, limit));
      return json(res, 200, giphyList(q.replace(/[^a-z]/g, "").slice(0, 8) || "found", 30, offset, limit));
    }
    if (url.pathname === "/v1/gifs/categories") {
      return json(res, 200, { data: ["cats", "reactions", "dance", "thank you"].map((name) => ({ name, name_encoded: encodeURIComponent(name), gif: giphyGif(`cover${name.replace(/[^a-z]/g, "")}`, name) })) });
    }
    return json(res, 404, { message: "not found" });
  }
  if (req.method === "GET" && url.pathname.startsWith("/media/")) {
    const file = GIPHY_FILES[url.pathname.split("/").at(-1) ?? ""];
    if (!file) return json(res, 404, { message: "not found" });
    res.writeHead(200, { "Content-Type": file.type, "Content-Length": file.body.length });
    return res.end(file.body);
  }

  if (req.method === "GET" && url.pathname === "/search") {
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const rows = PLACES.filter((p) => q.includes(p.match) || p.match.includes(q)).map((p) => ({
      lat: p.lat,
      lon: p.lon,
      display_name: p.display,
      address: p.address,
    }));
    // Venues for a plan's place (lib/server/geo.ts searchVenues), each with OpenStreetMap's own tag for what it is.
    const venues = VENUES.filter((v) => v.name.toLowerCase().includes(q) || v.match.some((m) => q.includes(m))).map((v) => ({ lat: v.lat, lon: v.lon, name: v.name, display_name: `${v.name}, ${v.rest}`, category: v.category, type: v.type, addresstype: v.addresstype }));
    return json(res, 200, [...venues, ...rows]);
  }

  if (req.method === "GET" && url.pathname === "/reverse") {
    // Any point is taken to be Koramangala: the tests only ever stand at one spot.
    const p = PLACES[0];
    return json(res, 200, { display_name: p.display, address: p.address });
  }

  if (req.method === "POST" && url.pathname === "/translate") {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch {
      return json(res, 400, { error: "bad json" });
    }
    const text = String(body.q ?? "");
    if (text.includes("boom")) return json(res, 500, { error: "boom" });
    const detected = /[ऀ-ॿ]/.test(text) ? "hi" : "en";
    const translated = detected === body.target ? text : `[${body.target}] ${text}`;
    return json(res, 200, { translatedText: translated, detectedLanguage: { language: detected, confidence: 90 } });
  }

  json(res, 404, { error: "not found" });
});

server.listen(PORT, () => {
  console.log(`mock services on http://localhost:${PORT}`);
});
