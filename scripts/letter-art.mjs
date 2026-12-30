// The app's copy of what a gift's envelope is made of: native/android/app/src/main/assets/letters, from lib/letter-art.ts, lib/letter-drawing.ts
// and public/letters. Run it after any of them changes: node --experimental-strip-types scripts/letter-art.mjs
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import * as art from "../lib/letter-art.ts";
import { INKS } from "../lib/letter-drawing.ts";

const to = new URL("../native/android/app/src/main/assets/letters/", import.meta.url);
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });
cpSync(new URL("../public/letters/", import.meta.url), to, { recursive: true });
const { PAPERS, LINERS, STAMPS, SEALS, WAXES, LETTER_INKS, LETTERINGS, LETTER_SETS } = art;
writeFileSync(new URL("art.json", to), `${JSON.stringify({ papers: PAPERS, liners: LINERS, stamps: STAMPS, seals: Object.entries(SEALS).map(([id, d]) => ({ id, d })), waxes: WAXES, inks: LETTER_INKS, letterings: LETTERINGS, sets: LETTER_SETS, dust: Object.fromEntries(STAMPS.map((s) => [s, art.dustOf({ ...LETTER_SETS[0], stamp: s })])), pencils: INKS })}\n`);
console.log("letters: written");
