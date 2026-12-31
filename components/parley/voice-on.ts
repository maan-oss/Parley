import { useSyncExternalStore } from "react";

// Whether a voice message has been played on this visit: all that the app's first load needs to know of the player
// (voice-play.ts), which comes with the chat.
let on = false;
const listeners = new Set<() => void>();
export function voiceStarted() {
  if (on) return;
  on = true;
  listeners.forEach((l) => l());
}
const listen = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useVoiceStarted = () => useSyncExternalStore(listen, () => on, () => false);
