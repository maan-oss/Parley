"use client";

// Feeling a bump. Two phones touched together each feel the same sharp knock at the same moment; each says so to the server
// at once, and the server pairs the two that knocked together (lib/server/bump.ts). Nothing is played or heard, so the bump is
// silent, as an iPhone's NameDrop is. (NameDrop itself uses the phones' radios, which a web page can't reach; the knock is the
// closest a page can come.) A phone with no motion sensor falls back to the quiet tones (bump-sound.ts).

// A knock: the phone's acceleration (gravity left out) jumps past this, in m/s², and by this much from one reading to the
// next. Walking, lifting the phone or turning it stay under both; a tap of one phone on another goes over. The first values
// (11 and 7) were never felt on real phones and a gentle bump read well under them, so "Bump to share" did nothing; the
// sensor is read about 60 times a second and a knock's peak falls between readings. A stray jolt pairs nobody: the server
// needs a second phone, with the sheet open too, knocking at the same moment.
const KNOCK = 6.5;
const JOLT = 4;
// One knock bounces for a moment after; anything in this time is the same knock.
const SETTLE_MS = 900;

type Asks = { requestPermission?: () => Promise<"granted" | "denied" | "default"> };

export function motionSupported(): boolean {
  return typeof window !== "undefined" && "DeviceMotionEvent" in window;
}

// iOS asks before a page may read the motion sensors, and only from a tap: call this first thing in the tap that starts the
// bump. Elsewhere it is allowed already.
export function askMotion(): Promise<boolean> {
  const ask = (window.DeviceMotionEvent as unknown as Asks | undefined)?.requestPermission;
  if (typeof ask !== "function") return Promise.resolve(true);
  return ask.call(window.DeviceMotionEvent).then(
    (answer) => answer === "granted",
    () => false,
  );
}

// Calls `onKnock` for each knock the phone feels, until the returned function is called.
export function feelKnocks(onKnock: () => void): () => void {
  let last = 0;
  let quietUntil = 0;
  const feel = (e: DeviceMotionEvent) => {
    let size: number;
    const a = e.acceleration;
    if (a && a.x !== null && a.y !== null && a.z !== null) size = Math.hypot(a.x, a.y, a.z);
    else {
      const g = e.accelerationIncludingGravity;
      if (!g || g.x === null || g.y === null || g.z === null) return;
      size = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81);
    }
    const jolt = Math.abs(size - last);
    last = size;
    const now = e.timeStamp;
    if (now < quietUntil || size < KNOCK || jolt < JOLT) return;
    quietUntil = now + SETTLE_MS;
    onKnock();
  };
  window.addEventListener("devicemotion", feel);
  return () => window.removeEventListener("devicemotion", feel);
}
