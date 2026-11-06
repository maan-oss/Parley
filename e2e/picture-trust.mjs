// Unit checks for which pictures a sealed message or update may show (lib/picture-trust.ts) and which pin changes count
// (lib/pin-change.ts). A contact sends these, so anything that would make a browser fetch an address they chose is
// dropped. No server needed:
//   node --experimental-strip-types e2e/picture-trust.mjs
import { trustedPictures } from "../lib/picture-trust.ts";
import { cleanPinChange } from "../lib/pin-change.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
const WEBP = "data:image/webp;base64,UklGRhYAAABXRUJQVlA4TAoAAAAvAAAAAAfQ//73v/+BiOh/AAA=";
const PNG = "data:image/png;base64,iVBORw0KGgo=";
const OWN = "/media/Zq3x9Lm2_Tp8";

// Thumbnails: only pictures held inline pass.
check(trustedPictures({ thumb: JPEG }).thumb === JPEG, "a JPEG thumbnail is kept");
check(trustedPictures({ thumb: WEBP }).thumb === WEBP, "a WebP thumbnail is kept");
check(trustedPictures({ thumb: PNG }).thumb === PNG, "a PNG thumbnail is kept");
for (const bad of ["https://tracker.example/pixel.gif", "data:text/html;base64,PGgxPg==", "javascript:alert(1)", OWN, "", 42, null]) {
  check(trustedPictures({ thumb: bad }).thumb === undefined, `a thumbnail of ${JSON.stringify(bad)} is dropped`);
}
check(JSON.stringify(trustedPictures({ thumbs: [JPEG, "https://x.example/a.jpg", WEBP] }).thumbs) === JSON.stringify([JPEG, WEBP]), "album thumbs keep only the inline pictures");
check(trustedPictures({ thumbs: "https://x.example/a.jpg" }).thumbs === undefined, "a thumbs value that isn't a list is dropped");

// Posters: an inline picture, or one of the app's own media files.
check(trustedPictures({ poster: OWN }).poster === OWN, "a poster that is one of the app's media files is kept");
check(trustedPictures({ poster: JPEG }).poster === JPEG, "an inline poster is kept");
check(trustedPictures({ poster: "https://tracker.example/p.jpg" }).poster === undefined, "an external poster is dropped");
check(trustedPictures({ poster: "/media/short" }).poster === undefined, "a media path too short to be one of ours is dropped");
check(trustedPictures({ poster: "/media/abc/../../secret" }).poster === undefined, "a path that escapes /media is dropped");

// The other fields are left as they were.
const kept = trustedPictures({ w: 4, h: 3, caption: "hi", thumb: "https://x.example/a.jpg" });
check(kept.w === 4 && kept.h === 3 && kept.caption === "hi", "the other fields are left as they were");

// Pin changes: a well-formed change is kept as it is, and anything else is dropped.
check(JSON.stringify(cleanPinChange({ target: "m1", value: true, span: "day" })) === JSON.stringify({ target: "m1", value: true, span: "day" }), "a day pin is kept");
check(JSON.stringify(cleanPinChange({ target: "m1", value: true })) === JSON.stringify({ target: "m1", value: true, span: "always" }), "a pin with no span is kept as always");
check(JSON.stringify(cleanPinChange({ target: "m1", value: false, span: "day" })) === JSON.stringify({ target: "m1", value: false }), "an unpin is kept, without a span");
check(cleanPinChange({ target: "m1", value: true, span: "forever" }) === null, "a pin with an unknown span is dropped");
check(cleanPinChange({ target: 7, value: true, span: "always" }) === null, "a pin whose target isn't text is dropped");
check(cleanPinChange({ target: "m1", value: "yes" }) === null, "a pin whose value isn't a yes or no is dropped");
check(cleanPinChange({ target: "x".repeat(65), value: false }) === null, "a target longer than 64 characters is dropped");
check(cleanPinChange(null) === null && cleanPinChange(undefined) === null && cleanPinChange("m1") === null, "anything that isn't an object is dropped");

console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
