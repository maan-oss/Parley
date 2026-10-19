// Vibrates the device when the browser allows it. A browser blocks a vibration that no tap has come before, and logs
// the block as an error, so a call that rings before the person has touched anything stays quiet rather than logging.
export function buzz(pattern: number | number[]) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  navigator.vibrate(pattern);
}
