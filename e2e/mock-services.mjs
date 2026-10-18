// Stand-ins for the two outside services Meet people and translation use, so the end-to-end tests don't need the
// internet. Start it before the server and point the server at it:
//
//   node e2e/mock-services.mjs &
//   PARLEY_GEOCODER_URL=http://localhost:3199 PARLEY_TRANSLATE_URL=http://localhost:3199 npm start
//
// Places: /search (a typed name) and /reverse (a point) answer from a short list, in Nominatim's shape.
// Translation: /translate says "[target] text", so a test can read what was asked for. Text in Devanagari is
// Hindi; anything else is English. Text with the word "boom" makes the service fail, to test the error path.
import http from "node:http";

const PORT = Number(process.env.MOCK_PORT ?? 3199);

const PLACES = [
  { match: "koramangala", lat: "12.9352", lon: "77.6245", display: "Koramangala, Bengaluru, Karnataka, India", address: { suburb: "Koramangala", city: "Bengaluru", state: "Karnataka", country: "India" } },
  { match: "indiranagar", lat: "12.9719", lon: "77.6412", display: "Indiranagar, Bengaluru, Karnataka, India", address: { suburb: "Indiranagar", city: "Bengaluru", state: "Karnataka", country: "India" } },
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

  if (req.method === "GET" && url.pathname === "/search") {
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const rows = PLACES.filter((p) => q.includes(p.match) || p.match.includes(q)).map((p) => ({
      lat: p.lat,
      lon: p.lon,
      display_name: p.display,
      address: p.address,
    }));
    return json(res, 200, rows);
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
