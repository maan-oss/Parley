import { createHmac } from "node:crypto";

// The STUN and TURN servers a call uses to find its way between two browsers. With PARLEY_TURN_SECRET (the TURN server's
// shared secret), each person gets a credential that expires within twelve hours, so one that leaks is short-lived. Otherwise
// the static PARLEY_TURN_USERNAME and PARLEY_TURN_CREDENTIAL are sent, which every signed-in person can read.
export function iceServersFor(userId: string): RTCIceServer[] {
  const servers: RTCIceServer[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
  const urls = process.env.PARLEY_TURN_URLS?.split(",").map((u) => u.trim()).filter(Boolean);
  if (!urls?.length) return servers;
  const secret = process.env.PARLEY_TURN_SECRET;
  if (secret) {
    // Twelve hours: the relay checks the time each time the call's route is renewed, so a call has to fit inside it. A page
    // asks again for each call once its credentials are four hours old (call-controller.ts, ICE_FRESH_MS).
    const username = `${Math.floor(Date.now() / 1000) + 12 * 3600}:${userId}`;
    servers.push({ urls, username, credential: createHmac("sha1", secret).update(username).digest("base64") });
  } else if (process.env.PARLEY_TURN_USERNAME && process.env.PARLEY_TURN_CREDENTIAL) {
    servers.push({ urls, username: process.env.PARLEY_TURN_USERNAME, credential: process.env.PARLEY_TURN_CREDENTIAL });
  }
  return servers;
}
