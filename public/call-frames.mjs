// The worker behind group call media encryption (the frame format is in call-frames-core.mjs). The page attaches a
// transform to each sender (RTCRtpScriptTransform, "encrypt") and to each receiver ("decrypt"), and Chrome runs every
// encoded frame through it. The page gives this worker the keys: this person's own key, to encrypt with, and each other
// sender's keys, to decrypt with. A frame whose key isn't here yet waits a little for it, then is dropped. It is never
// passed on in the clear, and the decoder never sees bytes it can't read.
import { clearBytesFor, decryptFrame, encryptFrame, importFrameKey, keyIdOf } from "./call-frames-core.mjs";

// How long a frame waits for its key, and how long after a miss before waiting again. The second keeps a key that never
// comes from stalling every frame behind it.
const KEY_WAIT_MS = 1500;
const SKIP_MS = 2000;

const state = {
  sendKey: null,
  sendId: 0,
  keys: new Map(),
  waiting: new Map(),
  skipUntil: new Map(),
};

const slot = (senderId, keyId) => `${senderId}|${keyId}`;

function keyArrived(k, key) {
  state.keys.set(k, key);
  state.skipUntil.delete(k);
  const list = state.waiting.get(k) ?? [];
  state.waiting.delete(k);
  for (const wake of list) wake(key);
}

// The key for a sender's frame, once it's here. Null when it doesn't come in time, and the page is asked for it.
function keyFor(senderId, keyId) {
  const k = slot(senderId, keyId);
  const have = state.keys.get(k);
  if (have) return Promise.resolve(have);
  if (Date.now() < (state.skipUntil.get(k) ?? 0)) return Promise.resolve(null);
  postMessage({ type: "need", senderId, keyId });
  return new Promise((resolve) => {
    let timer = null;
    const wake = (key) => {
      clearTimeout(timer);
      resolve(key);
    };
    timer = setTimeout(() => {
      state.waiting.set(k, (state.waiting.get(k) ?? []).filter((w) => w !== wake));
      state.skipUntil.set(k, Date.now() + SKIP_MS);
      resolve(null);
    }, KEY_WAIT_MS);
    state.waiting.set(k, [...(state.waiting.get(k) ?? []), wake]);
  });
}

// Key messages are handled one at a time, so a rotation's key can't be overtaken by the one before it.
let queue = Promise.resolve();
self.onmessage = (event) => {
  queue = queue.then(() => handle(event.data)).catch(() => {});
};

async function handle(msg) {
  if (msg?.type === "send") {
    state.sendKey = await importFrameKey(msg.raw);
    state.sendId = msg.keyId >>> 0;
  } else if (msg?.type === "recv") {
    const key = await importFrameKey(msg.raw);
    keyArrived(slot(msg.senderId, msg.keyId >>> 0), key);
  }
}

self.onrtctransform = (event) => {
  const transformer = event.transformer;
  const options = transformer.options;
  // Frames go through in the order they came: each waits for the one before it.
  let chain = Promise.resolve();
  const stream = new TransformStream({
    transform(frame, controller) {
      chain = chain
        .then(() => (options.mode === "encrypt" ? encryptOne(frame, options, controller) : decryptOne(frame, options, controller)))
        .catch(() => {});
    },
  });
  transformer.readable.pipeThrough(stream).pipeTo(transformer.writable).catch(() => {});
};

async function encryptOne(frame, options, controller) {
  const key = state.sendKey;
  // No key yet: the frame is dropped. It is never sent in the clear.
  if (!key) return;
  const out = await encryptFrame(new Uint8Array(frame.data), key, state.sendId, clearBytesFor(options.kind, frame.type));
  frame.data = out.buffer;
  controller.enqueue(frame);
}

async function decryptOne(frame, options, controller) {
  const data = new Uint8Array(frame.data);
  const keyId = keyIdOf(data);
  // Not a frame this call encrypted: dropped.
  if (keyId === null) return;
  const key = await keyFor(options.senderId, keyId);
  if (!key) return;
  let plain;
  try {
    plain = await decryptFrame(data, key);
  } catch {
    // A frame that doesn't check out is dropped. It is not shown.
    return;
  }
  frame.data = plain.buffer;
  controller.enqueue(frame);
}
