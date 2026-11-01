// A photo sent in full quality goes as the camera made it, pixel for pixel, but without what a camera writes beside the picture:
// where it was taken (GPS), the phone's make and serial, the date, editing history and comments. Those live in the file's own
// side-blocks, so they are cut out of the bytes without decoding the picture again, and nothing of its quality is lost. The one
// thing kept is which way up it goes (EXIF orientation), so it shows the right way round for everyone.
//
// JPEG: the Exif and XMP blocks (APP1), Photoshop's IPTC block (APP13) and comments (COM) go; the colour profile (APP2) stays.
// PNG: text, compressed text, international text, time and eXIf chunks go. WebP: the EXIF and XMP chunks go, and the flags that
// announced them are cleared. Any other kind of file comes back as it was (the caller decides what to do with it).

export type Stripped = { bytes: Uint8Array; changed: boolean } | null;

const ascii = (b: Uint8Array, at: number, s: string) => s.split("").every((c, i) => b[at + i] === c.charCodeAt(0));

export async function stripPhotoMetadata(file: Blob): Promise<{ blob: Blob; stripped: boolean } | null> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const out = stripBytes(bytes);
  if (!out) return null;
  return { blob: out.changed ? new Blob([out.bytes as BlobPart], { type: file.type }) : file, stripped: out.changed };
}

export function stripBytes(bytes: Uint8Array): Stripped {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return stripJpeg(bytes);
  if (bytes.length > 8 && bytes[0] === 0x89 && ascii(bytes, 1, "PNG")) return stripPng(bytes);
  if (bytes.length > 12 && ascii(bytes, 0, "RIFF") && ascii(bytes, 8, "WEBP")) return stripWebp(bytes);
  return null;
}

// ----- JPEG -----

// The orientation in an Exif block (its payload after the APP1 length), 1 when there is none or it can't be read.
function exifOrientation(seg: Uint8Array): number {
  if (!ascii(seg, 0, "Exif\0\0")) return 1;
  const t = 6;
  const little = seg[t] === 0x49 && seg[t + 1] === 0x49;
  const u16 = (at: number) => (little ? seg[at] | (seg[at + 1] << 8) : (seg[at] << 8) | seg[at + 1]);
  const u32 = (at: number) => (little ? (seg[at] | (seg[at + 1] << 8) | (seg[at + 2] << 16) | (seg[at + 3] << 24)) >>> 0 : ((seg[at] << 24) | (seg[at + 1] << 16) | (seg[at + 2] << 8) | seg[at + 3]) >>> 0);
  if (seg.length < t + 8) return 1;
  const ifd = t + u32(t + 4);
  if (ifd + 2 > seg.length) return 1;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > seg.length) break;
    if (u16(e) === 0x0112) {
      const v = u16(e + 8);
      return v >= 1 && v <= 8 ? v : 1;
    }
  }
  return 1;
}

// The smallest Exif block that says only which way up the picture goes.
function orientationBlock(orientation: number): Uint8Array {
  const payload = [
    ...[0x45, 0x78, 0x69, 0x66, 0, 0], // "Exif\0\0"
    ...[0x4d, 0x4d, 0x00, 0x2a, 0, 0, 0, 0x08], // big-endian TIFF, first IFD at 8
    ...[0x00, 0x01], // one entry
    ...[0x01, 0x12, 0x00, 0x03, 0, 0, 0, 0x01, 0x00, orientation, 0, 0], // Orientation, SHORT, 1 value
    ...[0, 0, 0, 0], // no next IFD
  ];
  const len = payload.length + 2;
  return new Uint8Array([0xff, 0xe1, len >> 8, len & 0xff, ...payload]);
}

function stripJpeg(b: Uint8Array): Stripped {
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  let at = 2;
  let changed = false;
  let orientation = 1;
  let insertAt = 1;
  while (at + 4 <= b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1];
    // Fill bytes between segments.
    if (marker === 0xff) {
      at++;
      continue;
    }
    // Start of scan: the picture itself, then the end. Everything from here on is kept as it is.
    if (marker === 0xda) {
      parts.push(b.subarray(at));
      break;
    }
    // Markers with no length.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      parts.push(b.subarray(at, at + 2));
      at += 2;
      continue;
    }
    const len = (b[at + 2] << 8) | b[at + 3];
    if (len < 2 || at + 2 + len > b.length) return null;
    const seg = b.subarray(at, at + 2 + len);
    const payload = b.subarray(at + 4, at + 2 + len);
    const exif = marker === 0xe1 && ascii(payload, 0, "Exif\0\0");
    const xmp = marker === 0xe1 && (ascii(payload, 0, "http://ns.adobe.com/xap/1.0/") || ascii(payload, 0, "http://ns.adobe.com/xmp/extension/"));
    const drop = exif || xmp || marker === 0xed || marker === 0xfe;
    if (exif) orientation = exifOrientation(payload);
    if (drop) {
      changed = true;
    } else {
      parts.push(seg);
      // The orientation block goes after the JFIF header (APP0), where readers expect Exif.
      if (marker === 0xe0) insertAt = parts.length;
    }
    at += 2 + len;
  }
  if (!changed) return { bytes: b, changed: false };
  if (orientation !== 1) parts.splice(insertAt, 0, orientationBlock(orientation));
  return { bytes: concat(parts), changed: true };
}

// ----- PNG -----

const PNG_DROP = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);

function stripPng(b: Uint8Array): Stripped {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  let at = 8;
  let changed = false;
  while (at + 12 <= b.length) {
    const len = ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    const end = at + 12 + len;
    if (end > b.length) return null;
    if (PNG_DROP.has(type)) changed = true;
    else parts.push(b.subarray(at, end));
    at = end;
    if (type === "IEND") break;
  }
  return changed ? { bytes: concat(parts), changed } : { bytes: b, changed: false };
}

// ----- WebP -----

function stripWebp(b: Uint8Array): Stripped {
  const parts: Uint8Array[] = [];
  let at = 12;
  let changed = false;
  let vp8x: Uint8Array | null = null;
  while (at + 8 <= b.length) {
    const type = String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);
    const size = (b[at + 4] | (b[at + 5] << 8) | (b[at + 6] << 16) | (b[at + 7] << 24)) >>> 0;
    const end = at + 8 + size + (size & 1);
    if (end > b.length + 1) return null;
    const chunk = b.slice(at, Math.min(end, b.length));
    if (type === "EXIF" || type === "XMP ") {
      changed = true;
    } else {
      if (type === "VP8X") vp8x = chunk;
      parts.push(chunk);
    }
    at = end;
  }
  if (!changed) return { bytes: b, changed: false };
  // The extended header's flags say which chunks follow: EXIF is bit 3, XMP bit 2.
  if (vp8x) vp8x[8] &= ~0x0c;
  const body = concat(parts);
  const head = new Uint8Array(12);
  head.set([0x52, 0x49, 0x46, 0x46]);
  const riff = body.length + 4;
  head.set([riff & 0xff, (riff >> 8) & 0xff, (riff >> 16) & 0xff, (riff >> 24) & 0xff], 4);
  head.set([0x57, 0x45, 0x42, 0x50], 8);
  return { bytes: concat([head, body]), changed: true };
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
