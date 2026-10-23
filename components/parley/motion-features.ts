// What makes Parley's motion components move: animation, presence, gestures, drag and layout. It loads in its own
// file once the page is up (root-motion.tsx), so the first screen can be drawn and used without it; until then
// components show their resting state. `animate` comes with it for the springs after a drag (motion-lazy.ts).
export { domMax as default, animate } from "motion/react";
