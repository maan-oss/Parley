// Settings changes merge kind by kind for the media choices. A change to one kind (photos, videos or audio) leaves the
// other two as they are, and a copy taken before a change can't put an old choice back over a newer one.
// Run with: node --experimental-strip-types e2e/settings-merge.mjs
import { mergeSettings, readMediaAutoDownload } from "../lib/settings-merge.ts";

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const start = { tone: "warm", mediaAutoDownload: { photos: "wifi", videos: "wifi", audio: "cellular" } };

// One kind named alone: the other two keep their choices.
const one = mergeSettings(start, { mediaAutoDownload: { videos: "never" } });
log(
  JSON.stringify(one.mediaAutoDownload) === JSON.stringify({ photos: "wifi", videos: "never", audio: "cellular" }),
  "a change to one kind leaves the other kinds as they were",
  JSON.stringify(one.mediaAutoDownload),
);

// Two changes to different kinds, applied in order, both survive. This is the case that used to lose one of them.
const two = mergeSettings(mergeSettings(start, { mediaAutoDownload: { photos: "never" } }), { mediaAutoDownload: { audio: "never" } });
log(
  two.mediaAutoDownload.photos === "never" && two.mediaAutoDownload.audio === "never" && two.mediaAutoDownload.videos === "wifi",
  "two changes to different kinds both survive",
  JSON.stringify(two.mediaAutoDownload),
);

// A copy taken before a change (stale), rebased with the unsettled change, keeps the newer choice.
const stale = { ...start, mediaAutoDownload: { photos: "wifi", videos: "wifi", audio: "cellular" } };
const rebased = [{ mediaAutoDownload: { audio: "never" } }].reduce((acc, p) => mergeSettings(acc, p), stale);
log(rebased.mediaAutoDownload.audio === "never" && rebased.mediaAutoDownload.photos === "wifi", "a stale copy is rebased without losing the newer kind");

// Settings that are not media choices still replace as before, and the media choices are kept when they are not sent.
const tone = mergeSettings(start, { tone: "playful" });
log(tone.tone === "playful" && tone.mediaAutoDownload === start.mediaAutoDownload, "other settings change without touching the media choices");

// A patch with no media key leaves the object alone.
const none = mergeSettings(start, {});
log(none.mediaAutoDownload === start.mediaAutoDownload && none.tone === "warm", "an empty patch changes nothing");

// Settings saved before each kind had its own choice: one choice for photos and videos, and voice messages still wait for a tap.
const base = { photos: "cellular", videos: "wifi", audio: "cellular" };
const legacyWifi = readMediaAutoDownload("wifi", base);
log(
  JSON.stringify(legacyWifi) === JSON.stringify({ photos: "wifi", videos: "wifi", audio: "never" }),
  "a saved single choice applies to photos and videos, and voice messages keep waiting for a tap",
  JSON.stringify(legacyWifi),
);
const legacyNever = readMediaAutoDownload("never", base);
log(legacyNever.photos === "never" && legacyNever.videos === "never" && legacyNever.audio === "never", "a saved Never keeps photos, videos and voice messages waiting for a tap");
const current = readMediaAutoDownload({ videos: "never" }, base);
log(
  JSON.stringify(current) === JSON.stringify({ photos: "cellular", videos: "never", audio: "cellular" }),
  "the per-kind shape is read as saved, with the rest filled in from the defaults",
  JSON.stringify(current),
);
log(JSON.stringify(readMediaAutoDownload(undefined, base)) === JSON.stringify(base), "nothing saved gives the defaults");

// Documents had no choice before the per-network lists: a saved copy without one gets the default.
const four = { photos: "cellular", videos: "wifi", audio: "cellular", documents: "wifi" };
log(readMediaAutoDownload({ photos: "never" }, four).documents === "wifi", "documents, missing from an older copy, start at Wi-Fi only");
log(readMediaAutoDownload("cellular", four).documents === "wifi", "a saved single choice leaves documents at the default");

// The two lists (mobile data, Wi-Fi) are each kind's one saved choice, both ways.
const { choiceFor, downloadsOn, kindsOn } = await import("../lib/auto-download.ts");
const pairs = [[true, true, "cellular"], [false, true, "wifi"], [true, false, "mobileOnly"], [false, false, "never"]];
log(pairs.every(([m, w, c]) => choiceFor(m, w) === c && downloadsOn(c, "mobile") === m && downloadsOn(c, "wifi") === w), "each pair of answers is one choice, and reads back the same");
log(JSON.stringify(kindsOn(four, "mobile")) === JSON.stringify(["photos", "audio"]) && kindsOn(four, "wifi").length === 4, "the default lists: photos and audio on mobile data, everything on Wi-Fi");

if (failed > 0) process.exitCode = 1;
