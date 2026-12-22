// Parley's own icons, drawn as lucide icons so they take the same size and stroke as every other icon in the app.
import { createLucideIcon } from "lucide-react";

// Send: straight up, sharp at the tip and square at every end, rather than a paper plane.
export const Send = createLucideIcon("parley-send", [
  ["path", { d: "M4.6 11.6 12 4.2l7.4 7.4", key: "head", strokeLinecap: "butt", strokeLinejoin: "miter", strokeMiterlimit: "8" }],
  ["path", { d: "M12 5.2V20.6", key: "shaft", strokeLinecap: "butt" }],
]);

// Directions: the road sign's arrow, up and then off to the side, as sharp as Send's.
export const Turn = createLucideIcon("parley-turn", [
  ["path", { d: "M5 20.5V9.5h13.4", key: "road", strokeLinecap: "butt", strokeLinejoin: "miter" }],
  ["path", { d: "M13.6 3.7l5.8 5.8-5.8 5.8", key: "head", strokeLinecap: "butt", strokeLinejoin: "miter", strokeMiterlimit: "8" }],
]);

// Strict mode: a shield with a keyhole in it, closed to anyone without the key.
export const StrictShield = createLucideIcon("parley-strict", [
  ["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", key: "shield" }],
  ["circle", { cx: "12", cy: "10.5", r: "2.25", key: "hole" }],
  ["path", { d: "M12 12.75V16", key: "slot" }],
]);

// A plan: a calendar page with a spark breaking out of its corner, something on rather than a date picked.
export const PlanGlyph = createLucideIcon("parley-plan", [
  ["path", { d: "M8 2.75v3.5", key: "ring-a" }],
  ["path", { d: "M16 2.75v3.5", key: "ring-b" }],
  ["path", { d: "M20 11.25V7.5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h4.5", key: "page" }],
  ["path", { d: "M4 9.5h16", key: "bar" }],
  ["path", { d: "M17.75 12.75c.35 2 1.6 3.25 3.6 3.6-2 .35-3.25 1.6-3.6 3.6-.35-2-1.6-3.25-3.6-3.6 2-.35 3.25-1.6 3.6-3.6z", key: "spark" }],
]);
