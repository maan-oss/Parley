// The server's clock, as this device learned it when its stream connected. A message the device writes itself takes
// its time from here, so a device whose own clock is off doesn't put a wrong time on what it sends. The server's own
// copy of each message carries the server's time (lib/server/engine.ts), and the device takes that when it comes back.
let offset = 0;

// Called with the server's time from the stream's hello. The few tenths of a second the message takes are not corrected.
export function learnServerTime(serverAt: number): void {
  if (Number.isFinite(serverAt)) offset = serverAt - Date.now();
}

export function serverNow(): number {
  return Date.now() + offset;
}

// How far this device's clock is behind (positive) or ahead (negative) of the server, in milliseconds.
export function clockOffset(): number {
  return offset;
}
