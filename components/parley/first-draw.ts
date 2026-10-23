// Set while the app draws its first screen from this device's copy (provider.tsx, DeviceBoot), and cleared once that screen
// is in the page. That screen stands in for the one the server would have drawn: its lists show at once rather than rise in
// (useFirstShow in ui.tsx), and a long chat list draws the rows a screen can show first (chat-list.tsx).
let fromDevice = false;

export function setDrawingFromDevice(on: boolean): void {
  fromDevice = on;
}

export function drawingFromDevice(): boolean {
  return fromDevice;
}
