// The frame format of group call media encryption (public/call-frames-core.mjs), on its own: no server, no browser.
// A frame round-trips with its key; the codec's clear bytes stay in the clear; a frame with the wrong key, or any byte
// changed, doesn't decrypt; the payload doesn't show through; and the same frame never encrypts to the same bytes twice.
import { FRAME_VERSION, HEADER_BYTES, clearBytesFor, decryptFrame, encryptFrame, importFrameKey, keyIdOf } from "../public/call-frames-core.mjs";

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const randomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const keyA = await importFrameKey(randomBytes(32));
const keyB = await importFrameKey(randomBytes(32));

// A frame shaped like a VP8 keyframe: 10 bytes of header, then payload.
const keyframe = new Uint8Array(400);
keyframe.set([0x10, 0x02, 0x00, 0x9d, 0x01, 0x2a, 0x80, 0x02, 0xe0, 0x01]);
keyframe.set(randomBytes(390), 10);
// A delta frame: 3 bytes of header, then payload.
const delta = new Uint8Array(250);
delta.set([0x31, 0x00, 0x00]);
delta.set(randomBytes(247), 3);
// An audio frame: no clear header at all.
const audio = randomBytes(120);

const KEY_ID = 0xdeadbeef;
{
  const cases = [
    ["a video keyframe", keyframe, clearBytesFor("video", "key")],
    ["a video delta frame", delta, clearBytesFor("video", "delta")],
    ["an audio frame", audio, clearBytesFor("audio", undefined)],
    ["an empty frame", new Uint8Array(0), 0],
  ];
  for (const [label, plain, clear] of cases) {
    const sealed = await encryptFrame(plain, keyA, KEY_ID, clear);
    const back = await decryptFrame(sealed, keyA);
    log(same(back, plain), `${label} round-trips with its key`);
  }
}

{
  const sealed = await encryptFrame(keyframe, keyA, KEY_ID, clearBytesFor("video", "key"));
  log(sealed[0] === FRAME_VERSION, "the frame starts with the version byte");
  log(sealed[1] === 10, "a keyframe leaves its 10-byte codec header in the clear");
  log(same(sealed.subarray(HEADER_BYTES, HEADER_BYTES + 10), keyframe.subarray(0, 10)), "the codec header bytes are the same on the wire");
  log(keyIdOf(sealed) === KEY_ID, "the key id can be read from the frame", `${keyIdOf(sealed)}`);
  // The payload is not in the clear: none of its 8-byte windows appear in the sealed frame.
  const payload = keyframe.subarray(10);
  let shows = false;
  for (let i = 0; i + 8 <= payload.length && !shows; i += 8) {
    const window = payload.subarray(i, i + 8);
    for (let j = 0; j + 8 <= sealed.length; j++) {
      if (same(sealed.subarray(j, j + 8), window)) {
        shows = true;
        break;
      }
    }
  }
  log(!shows, "the payload doesn't show through in the sealed frame");
  const again = await encryptFrame(keyframe, keyA, KEY_ID, clearBytesFor("video", "key"));
  log(!same(sealed, again), "the same frame never seals to the same bytes (fresh IV)");
}

{
  const sealed = await encryptFrame(audio, keyA, KEY_ID, 0);
  let refused = false;
  try {
    await decryptFrame(sealed, keyB);
  } catch {
    refused = true;
  }
  log(refused, "a frame doesn't decrypt with someone else's key");
}

{
  const sealed = await encryptFrame(keyframe, keyA, KEY_ID, 10);
  const tampered = [];
  // A byte of the ciphertext, a byte of the clear header, the key id, and the IV: each one must fail.
  const flip = (i) => {
    const copy = sealed.slice();
    copy[i] ^= 0x01;
    return copy;
  };
  tampered.push(["the ciphertext", flip(sealed.length - 5)]);
  tampered.push(["the clear header", flip(HEADER_BYTES + 2)]);
  tampered.push(["the key id", flip(4)]);
  tampered.push(["the IV", flip(9)]);
  for (const [label, bytes] of tampered) {
    let refused = false;
    try {
      await decryptFrame(bytes, keyA);
    } catch {
      refused = true;
    }
    log(refused, `a frame with ${label} changed doesn't decrypt`);
  }
}

{
  const noise = new Uint8Array(40);
  noise[0] = 0x7f;
  log(keyIdOf(noise) === null, "bytes that aren't a frame have no key id");
  log(keyIdOf(new Uint8Array(5)) === null, "a short array has no key id");
  log(keyIdOf(new Uint8Array(40)) === null, "a frame with the wrong version has no key id");
}

{
  log(clearBytesFor("video", "key") === 10 && clearBytesFor("video", "delta") === 3 && clearBytesFor("audio", "key") === 0, "clear bytes: 10 for a keyframe, 3 for a delta frame, none for audio");
}

console.log(failed === 0 ? "ALL PASS" : `${failed} failed`);
if (failed > 0) process.exitCode = 1;
