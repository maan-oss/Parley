// The network under a call, watched so the call can ask for a fresh route the moment it changes: a phone walking out of Wi-Fi
// onto mobile data, or a connection coming back. The browser only notices its old route is gone after several seconds of
// silence (and gives up on it after half a minute); asked at once, a call over the new network is back in a second or two.
// Used by both call controllers (call-controller.ts, group-call-controller.ts).

type Connection = EventTarget & { type?: string };

// Calls `onChange` when the device moves to another kind of network (Wi-Fi, mobile data, ethernet: Chrome and the Android
// app say which) or comes back online. A change of speed on the same network (the "4g" to "3g" estimates, which move all the
// time on a phone) is not a new route and is left alone. Returns the way to stop watching.
export function watchNetwork(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  let kind = connection?.type;
  const changed = () => {
    const now = connection?.type;
    if (now === kind) return;
    kind = now;
    // Gone altogether: nothing to route over yet. "online" follows when it's back.
    if (now !== "none") onChange();
  };
  const online = () => onChange();
  connection?.addEventListener?.("change", changed);
  window.addEventListener("online", online);
  return () => {
    connection?.removeEventListener?.("change", changed);
    window.removeEventListener("online", online);
  };
}
