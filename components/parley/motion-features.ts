// What makes Parley's motion components move: animation, presence, gestures, drag and layout. It loads in its own
// file once the page is up (root-motion.tsx), so the first screen can be drawn and used without it; until then
// components show their resting state. `animate` comes with it for the springs after a drag (motion-lazy.ts).
import { VisualElement } from "motion/react";
export { domMax as default, animate } from "motion/react";

// A screen kept on the page while another is open (a tab left for another, a list under the screen pushed over it) and shown
// again is the same screen, as it was: nothing on it plays its entrance a second time. React takes such a screen off the page
// and puts it back (Activity), and motion would put each thing on it back where its entrance started and play it again, so
// coming back to Chats had its shortcuts fold down again and Communities had its cards rise in again. Once something has been
// on the page, it is left where it is when it comes back.
type Mountable = { hasBeenMounted?: boolean; initialValues: Record<string, unknown>; mount: (instance: unknown) => void };
const proto = VisualElement.prototype as unknown as Mountable;
const mount = proto.mount;
proto.mount = function (this: Mountable, instance: unknown) {
  if (this.hasBeenMounted) this.initialValues = {};
  return mount.call(this, instance);
};
