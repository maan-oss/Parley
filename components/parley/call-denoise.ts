// Noise cancellation for a call's microphone: RNNoise (xiph/rnnoise, BSD), a small neural network that takes out the room
// (traffic, fans, keyboards, a crowd) and keeps the voice, run on this device in an audio worklet. It comes after the
// browser's own echo cancellation and its lighter noise suppression, which on their own let a lot of noise through.
//
// Served by Parley itself, copied unchanged from node_modules/@sapphi-red/web-noise-suppressor/dist/ (MIT) at the exact
// version pinned in package.json:
//   public/call-audio/rnnoise-worklet.js   (from rnnoise/workletProcessor.js)
//   public/call-audio/rnnoise.wasm, public/call-audio/rnnoise_simd.wasm
// After updating the package, copy all three again.
//
// Anything that can't run it (no AudioWorklet, the audio engine kept asleep by the browser, a file that won't load) sends
// the microphone as it is: never silence.

const BASE = "/call-audio";
let binary: Promise<ArrayBuffer> | null = null;

function wasm(load: (o: { url: string; simdUrl: string }) => Promise<ArrayBuffer>): Promise<ArrayBuffer> {
  binary ??= load({ url: `${BASE}/rnnoise.wasm`, simdUrl: `${BASE}/rnnoise_simd.wasm` }).catch((err: unknown) => {
    binary = null;
    throw err;
  });
  return binary;
}

// Fetches what it needs ahead of time (a call about to start), so the microphone isn't held up by it.
export function warmDenoise(): void {
  if (typeof window === "undefined" || typeof AudioWorkletNode === "undefined") return;
  void import("@sapphi-red/web-noise-suppressor")
    .then((m) => wasm(m.loadRnnoise))
    .catch(() => {});
}

// The microphone track with the room taken out. The returned track is the one to send and to mute; stopping it stops the
// microphone and frees the audio engine. Resolves to the microphone itself when it can't be done.
export async function denoised(raw: MediaStreamTrack): Promise<MediaStreamTrack> {
  if (typeof window === "undefined" || typeof AudioWorkletNode === "undefined" || raw.kind !== "audio") return raw;
  let ctx: AudioContext | null = null;
  try {
    const { RnnoiseWorkletNode, loadRnnoise } = await import("@sapphi-red/web-noise-suppressor");
    const wasmBinary = await wasm(loadRnnoise);
    // RNNoise works on 48 kHz sound.
    ctx = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
    await ctx.audioWorklet.addModule(`${BASE}/rnnoise-worklet.js`);
    if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise((done) => setTimeout(done, 400))]);
    // A context the browser keeps asleep would send silence: the plain microphone goes instead.
    if (ctx.state !== "running" || raw.readyState !== "live") throw new Error("audio engine asleep");
    const source = ctx.createMediaStreamSource(new MediaStream([raw]));
    const node = new RnnoiseWorkletNode(ctx, { maxChannels: 1, wasmBinary });
    const out = ctx.createMediaStreamDestination();
    out.channelCount = 1;
    source.connect(node).connect(out);
    const track = out.stream.getAudioTracks()[0];
    if (!track) throw new Error("no output");
    try {
      track.contentHint = "speech";
    } catch {
      // Not settable here; it sounds the same.
    }
    const engine = ctx;
    let stopped = false;
    const stopTrack = track.stop.bind(track);
    const free = () => {
      if (stopped) return;
      stopped = true;
      stopTrack();
      raw.stop();
      try {
        node.destroy();
        source.disconnect();
      } catch {
        // Already disconnected.
      }
      void engine.close().catch(() => {});
    };
    track.stop = free;
    raw.addEventListener("ended", free, { once: true });
    return track;
  } catch {
    void ctx?.close().catch(() => {});
    return raw;
  }
}
