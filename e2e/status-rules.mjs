// Unit checks for status updates' collage layouts (lib/collage.ts) and poll sticker sealing (lib/e2e/status-poll.ts). No server
// needed:
//   node --experimental-strip-types e2e/status-rules.mjs
import { COLLAGE_GAP, COLLAGE_H, COLLAGE_LAYOUTS, COLLAGE_W, CROP_START, cellRect, layoutById, layoutsFor, panCrop, placeInCell, zoomCrop } from "../lib/collage.ts";
import { newPollKeys, openOwnVote, openPollVote, sealOwnVote, sealPollVote } from "../lib/e2e/status-poll.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const close = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// ----- Collage layouts -----
for (let n = 2; n <= 6; n++) {
  const list = layoutsFor(n);
  check(list.length >= 2 && list.every((l) => l.cells.length === n), `${n} photos have at least two layouts of ${n} cells each`, list.map((l) => l.id).join(", "));
  for (const l of list) {
    // The cells tile the card: their areas add up to the whole, and none is outside it or overlaps another.
    const area = l.cells.reduce((s, c) => s + c.w * c.h, 0);
    const inside = l.cells.every((c) => c.x >= -1e-9 && c.y >= -1e-9 && c.x + c.w <= 1 + 1e-9 && c.y + c.h <= 1 + 1e-9);
    const overlap = l.cells.some((a, i) => l.cells.some((b, j) => j > i && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1e-6 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1e-6));
    check(close(area, 1) && inside && !overlap, `layout ${l.id} covers the card exactly once`, `area ${area.toFixed(4)}`);
  }
}
check(layoutsFor(1).length === 0 && layoutsFor(7)[0]?.cells.length === 6, "one photo makes no collage; more than six use six's layouts");
check(layoutById(4, "4-top")?.id === "4-top" && layoutById(4, "nope")?.id === COLLAGE_LAYOUTS[4][0].id, "a layout is found by its id, else the first for that count");

// Gaps: the same space between photos and around them.
const grid = layoutById(4, "4-grid");
const a = cellRect(grid.cells[0], COLLAGE_W, COLLAGE_H, COLLAGE_GAP);
const b = cellRect(grid.cells[1], COLLAGE_W, COLLAGE_H, COLLAGE_GAP);
check(close(a.x, COLLAGE_GAP) && close(a.y, COLLAGE_GAP) && close(b.x - (a.x + a.w), COLLAGE_GAP) && close(COLLAGE_W - (b.x + b.w), COLLAGE_GAP), "a grid's cells have one gap between them and at the edges");

// A photo covers its cell whatever its shape, centred to start with, and its crop moves with the finger.
for (const [iw, ih] of [[600, 800], [1600, 900], [500, 500]]) {
  const p = placeInCell(iw, ih, 300, 400, CROP_START);
  check(p.w >= 300 - 1e-6 && p.h >= 400 - 1e-6 && close(p.x, -(p.w - 300) / 2) && close(p.y, -(p.h - 400) / 2), `a ${iw} × ${ih} photo covers a 300 × 400 cell, centred`);
}
const wide = placeInCell(1600, 900, 300, 400, panCrop(CROP_START, 50, 0, 1600, 900, 300, 400));
check(close(wide.x, -(wide.w - 300) / 2 + 50, 1e-3), "dragging 50 px to the right moves the photo 50 px to the right");
const edge = placeInCell(1600, 900, 300, 400, panCrop(CROP_START, 10_000, 0, 1600, 900, 300, 400));
check(close(edge.x, 0), "it stops at the photo's edge");
const zoomed = placeInCell(600, 800, 300, 400, zoomCrop(CROP_START, 2));
check(close(zoomed.w, 600) && close(zoomed.h, 800), "zoom 2 draws it twice as big");
check(zoomCrop(CROP_START, 0.3).zoom === 1 && zoomCrop(CROP_START, 40).zoom === 4, "zoom stays between 1 and 4");

// ----- Poll stickers -----
const keys = await newPollKeys();
const other = await newPollKeys();
const vote = await sealPollVote(keys.pub, "status-1", "ben", 2);
check(/^[A-Za-z0-9_-]{80,120}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{20,400}$/.test(vote), "a vote is sealed in the shape the server accepts", vote.slice(0, 40));
check((await openPollVote(keys.priv, "status-1", "ben", vote, 3)) === 2, "the poll's private key opens it");
check((await openPollVote(other.priv, "status-1", "ben", vote, 3)) === null, "another poll's key doesn't");
check((await openPollVote(keys.priv, "status-1", "cy", vote, 3)) === null, "it can't be passed off as another voter's");
check((await openPollVote(keys.priv, "status-2", "ben", vote, 3)) === null, "or as a vote on another update");
check((await openPollVote(keys.priv, "status-1", "ben", vote, 2)) === null, "a choice that isn't one of the options is left out");
check((await sealPollVote(keys.pub, "status-1", "ben", 2)) !== vote, "the same pick seals differently each time");
const key = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64");
const own = await sealOwnVote(key, 1);
check(/^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{20,400}$/.test(own) && (await openOwnVote(key, own, 3)) === 1, "the voter's own copy opens with the update's key");
check((await openOwnVote(Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64"), own, 3)) === null, "and not with another key");

console.log(failed ? `${failed} check(s) failed` : "all passed");
process.exitCode = failed ? 1 : 0;
