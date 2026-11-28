// While the phone's own lock is being asked (Face ID, a fingerprint, the passkey sheet), the phone puts its own screen over
// Parley, and the page is hidden and shown again around it. That is not Parley being left: the app lock mustn't take it for
// being away and lock again the moment it opens, which asked for the face a second time.
let asking = 0;
let doneAt = -Infinity;

// Runs `ask` as a question to the device's lock.
export async function askingDevice<T>(ask: () => Promise<T>): Promise<T> {
  asking++;
  try {
    return await ask();
  } finally {
    asking--;
    doneAt = performance.now();
  }
}

// Whether the device's lock is being asked, or was a moment ago (the page comes back a beat after the answer).
export function deviceAsked(): boolean {
  return asking > 0 || performance.now() - doneAt < 2500;
}
