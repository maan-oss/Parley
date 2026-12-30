// The app's copy of what a gift's envelope is made of: native/android/app/src/main/assets/letters, from lib/letter-art.ts, lib/letter-drawing.ts,
// components/parley/letter-fx.ts and public/letters. Run it after any of them changes: node --experimental-strip-types scripts/letter-art.mjs
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import * as art from "../lib/letter-art.ts";
import { INKS } from "../lib/letter-drawing.ts";
import { BURST_COLOURS } from "../components/parley/letter-fx.ts";

const to = new URL("../native/android/app/src/main/assets/letters/", import.meta.url);
mkdirSync(to, { recursive: true });
cpSync(new URL("../public/letters/", import.meta.url), to, { recursive: true });
const { PAPERS, PATTERNS, STAMPS, SEALS, WAXES, BURSTS, LETTERINGS, READY_LETTERS } = art;
writeFileSync(new URL("art.json", to), `${JSON.stringify({ papers: PAPERS, patterns: Object.entries(PATTERNS).map(([id, t]) => ({ id, ...t })), stamps: STAMPS, seals: Object.entries(SEALS).map(([id, d]) => ({ id, d })), waxes: WAXES, bursts: BURSTS.map((id) => ({ id, tones: BURST_COLOURS[id] })), letterings: LETTERINGS, ready: READY_LETTERS, inks: INKS })}\n`);
console.log("letters: written");
