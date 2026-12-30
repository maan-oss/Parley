// When a photo was taken: what its camera wrote in it (Exif, in a JPEG or a HEIC), or, with nothing there, the file's own time.
// Undefined when neither says anything likely.

const ascii = (d: DataView, at: number, n: number) => {
  let s = "";
  for (let i = 0; i < n && at + i < d.byteLength; i++) s += String.fromCharCode(d.getUint8(at + i));
  return s.replace(/\0+$/, "");
};

export function exifTime(bytes: Uint8Array): number | undefined {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  try {
    // "Exif", two empty bytes, and which way round its numbers are.
    for (let i = 0; i + 16 < bytes.length; i++) {
      if (bytes[i] !== 0x45 || bytes[i + 1] !== 0x78 || bytes[i + 2] !== 0x69 || bytes[i + 3] !== 0x66 || bytes[i + 4] || bytes[i + 5]) continue;
      const t = i + 6;
      const way = ascii(d, t, 2);
      if (way !== "II" && way !== "MM") continue;
      const le = way === "II";
      const tag = (ifd: number, want: number): number | undefined => {
        const n = d.getUint16(t + ifd, le);
        for (let k = 0; k < Math.min(n, 200); k++) if (d.getUint16(t + ifd + 2 + k * 12, le) === want) return t + ifd + 2 + k * 12;
      };
      const main = d.getUint32(t + 4, le);
      const at = tag(main, 0x8769);
      if (at === undefined) return undefined;
      const own = d.getUint32(at + 8, le);
      const words = (want: number) => {
        const e = tag(own, want);
        if (e === undefined) return "";
        const n = d.getUint32(e + 4, le);
        return ascii(d, n <= 4 ? e + 8 : t + d.getUint32(e + 8, le), Math.min(n, 32));
      };
      const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(words(0x9003) || words(0x9004));
      if (!m) return undefined;
      const [y, mo, da, h, mi, s] = m.slice(1).map(Number);
      // Newer cameras say how far from UTC they were; the rest are read as here.
      const off = /^([+-])(\d\d):(\d\d)/.exec(words(0x9011) || words(0x9010));
      const ms = off ? Date.UTC(y, mo - 1, da, h, mi, s) - (off[1] === "-" ? -1 : 1) * (Number(off[2]) * 60 + Number(off[3])) * 60_000 : new Date(y, mo - 1, da, h, mi, s).getTime();
      return Number.isFinite(ms) && y > 1990 ? ms : undefined;
    }
  } catch {
    // Cut short or not as it should be.
  }
  return undefined;
}

export async function takenAt(file: File): Promise<number | undefined> {
  const head = new Uint8Array(await file.slice(0, 512 * 1024).arrayBuffer().catch(() => new ArrayBuffer(0)));
  return exifTime(head) ?? (file.lastModified > 631_152_000_000 ? file.lastModified : undefined);
}
