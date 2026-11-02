// An animated WebP put together in the browser, from frames the browser's own encoder has already written as WebP
// (canvas.toBlob(..., "image/webp")), so no encoder has to be downloaded. Each frame's file is a RIFF "WEBP" holding its
// picture (a VP8 or VP8L chunk) and, for a lossy picture with see-through parts, an ALPH chunk before it. The animation is
// one RIFF with a VP8X header (animation and alpha marked), an ANIM chunk (loop for ever) and one ANMF chunk per frame
// that wraps those chunks, as Google's container spec lays out (developers.google.com/speed/webp/docs/riff_container).
// Every frame covers the whole canvas and replaces the one before (no blending), so see-through corners stay clear.
//
// Browsers that can't write WebP from a canvas (Safari) give a PNG instead; webpFrame says so with null, and the sticker
// maker makes a looping clip there (components/parley/sticker-maker.tsx).

const ascii = (bytes: Uint8Array, at: number) => String.fromCharCode(bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]);

function u32(bytes: Uint8Array, at: number): number {
  return (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
}

// The picture chunks of one encoded frame (ALPH, then VP8 or VP8L), whole with their headers. Null when it isn't WebP.
export async function webpFrame(blob: Blob): Promise<Uint8Array | null> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.length < 20 || ascii(bytes, 0) !== "RIFF" || ascii(bytes, 8) !== "WEBP") return null;
  const parts: Uint8Array[] = [];
  let at = 12;
  while (at + 8 <= bytes.length) {
    const tag = ascii(bytes, at);
    const size = u32(bytes, at + 4);
    const whole = 8 + size + (size & 1);
    if (at + 8 + size > bytes.length) return null;
    if (tag === "ALPH" || tag === "VP8 " || tag === "VP8L") parts.push(bytes.subarray(at, Math.min(bytes.length, at + whole)));
    at += whole;
  }
  if (!parts.some((p) => ascii(p, 0) === "VP8 " || ascii(p, 0) === "VP8L")) return null;
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length + (p.length & 1), 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length + (p.length & 1);
  }
  return out;
}

class Writer {
  private chunks: Uint8Array[] = [];
  length = 0;
  bytes(b: Uint8Array) {
    this.chunks.push(b);
    this.length += b.length;
  }
  u8(...values: number[]) {
    this.bytes(Uint8Array.from(values));
  }
  u24(v: number) {
    this.u8(v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff);
  }
  u32(v: number) {
    this.u8(v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >>> 24) & 0xff);
  }
  tag(t: string) {
    this.u8(t.charCodeAt(0), t.charCodeAt(1), t.charCodeAt(2), t.charCodeAt(3));
  }
  parts(): Uint8Array[] {
    return this.chunks;
  }
}

// The frames (from webpFrame), all `width` by `height`, each shown for its duration in milliseconds, looping for ever.
export function animatedWebp(frames: Uint8Array[], width: number, height: number, durationsMs: number[]): Blob {
  const body = new Writer();
  // VP8X: animation (0x02) and alpha (0x10), then the canvas size less one.
  body.tag("VP8X");
  body.u32(10);
  body.u8(0x12, 0, 0, 0);
  body.u24(width - 1);
  body.u24(height - 1);
  // ANIM: a clear background, and a loop count of 0 (for ever).
  body.tag("ANIM");
  body.u32(6);
  body.u8(0, 0, 0, 0, 0, 0);
  frames.forEach((frame, i) => {
    const size = 16 + frame.length;
    body.tag("ANMF");
    body.u32(size);
    body.u24(0);
    body.u24(0);
    body.u24(width - 1);
    body.u24(height - 1);
    body.u24(Math.max(10, Math.round(durationsMs[i] ?? 100)));
    // No blending (0x02): each frame replaces the one before, see-through parts included. No disposal.
    body.u8(0x02);
    body.bytes(frame);
    if (size & 1) body.u8(0);
  });
  const head = new Writer();
  head.tag("RIFF");
  head.u32(4 + body.length);
  head.tag("WEBP");
  return new Blob([...head.parts(), ...body.parts()] as BlobPart[], { type: "image/webp" });
}
