// The shape of each call picture as it plays (width over height), noted by the video elements that show it (StreamView in
// call-screen.tsx, the floating window in call-pip.tsx). Picture in picture sizes its window to the picture: the Android
// app's (call-native.ts) and a computer's (call-pip.tsx). A browser doesn't say a remote picture's size anywhere else.

const shapes = new WeakMap<MediaStream, number>();
const listeners = new Set<() => void>();

// A video element showing `stream` has a picture of this size now (its "resize" event).
export function noteAspect(stream: MediaStream | null, width: number, height: number) {
  if (!stream || width <= 0 || height <= 0) return;
  const shape = width / height;
  const before = shapes.get(stream);
  if (before !== undefined && Math.abs(before - shape) < 0.01) return;
  shapes.set(stream, shape);
  for (const fn of listeners) fn();
}

// The stream's shape as last noted, or undefined while no element has shown a picture of it.
export function aspectOf(stream: MediaStream | null | undefined): number | undefined {
  return stream ? shapes.get(stream) : undefined;
}

// Calls `fn` whenever a picture's shape changes. Returns the function that stops listening.
export function onAspect(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
