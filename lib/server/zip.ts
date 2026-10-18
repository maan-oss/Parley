// A ZIP archive written as a stream, with no dependencies. Every entry is stored as it is (method 0, no compression)
// with its CRC-32, so photos and videos, which are already compressed, cost nothing extra.
// Past the classic limits (4 GB, 65,535 entries) the archive uses ZIP64 records, and only where they are needed: a
// central-directory entry whose offset is past 4 GB carries it in a ZIP64 extra field, and the end records are ZIP64
// when there are too many entries or the directory itself is past 4 GB. `zip64: true` writes those records for any
// archive, so they can be checked on small archives (e2e/zip-format.mjs).

const CLASSIC_32 = 0xffff_ffff;
const CLASSIC_COUNT = 0xffff;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb8_8320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffff_ffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffff_ffff) >>> 0;
}

// MS-DOS date and time, the only timestamp the basic format carries (two-second steps, local time).
function dosStamp(d: Date): { time: number; date: number } {
  const year = Math.max(1980, d.getFullYear());
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
  };
}

export interface ZipEntry {
  // Path inside the archive, with forward slashes.
  name: string;
  // The bytes, read only when the entry is written, so large files aren't all held at once.
  data: () => Uint8Array | Promise<Uint8Array>;
  modified?: Date;
}

interface Written {
  name: Uint8Array;
  crc: number;
  size: number;
  offset: number;
  time: number;
  date: number;
}

const UTF8_NAMES = 0x0800;
const VERSION = 20;
const ZIP64_VERSION = 45;

function localHeader(w: Written): Uint8Array {
  const out = new Uint8Array(30 + w.name.length);
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x0403_4b50, true);
  v.setUint16(4, VERSION, true);
  v.setUint16(6, UTF8_NAMES, true);
  v.setUint16(8, 0, true); // stored
  v.setUint16(10, w.time, true);
  v.setUint16(12, w.date, true);
  v.setUint32(14, w.crc, true);
  v.setUint32(18, w.size, true);
  v.setUint32(22, w.size, true);
  v.setUint16(26, w.name.length, true);
  v.setUint16(28, 0, true);
  out.set(w.name, 30);
  return out;
}

// An entry whose offset is past 4 GB (or every entry, when forced) keeps the offset in a ZIP64 extra field: the 32-bit
// field holds the maximum, which is how readers know to look there.
function centralHeader(w: Written, zip64: boolean): Uint8Array {
  const wide = zip64 || w.offset >= CLASSIC_32;
  const extra = wide ? 12 : 0;
  const version = wide ? ZIP64_VERSION : VERSION;
  const out = new Uint8Array(46 + w.name.length + extra);
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x0201_4b50, true);
  v.setUint16(4, (3 << 8) | version, true); // made on Unix, so the permissions below are read
  v.setUint16(6, version, true);
  v.setUint16(8, UTF8_NAMES, true);
  v.setUint16(10, 0, true);
  v.setUint16(12, w.time, true);
  v.setUint16(14, w.date, true);
  v.setUint32(16, w.crc, true);
  v.setUint32(20, w.size, true);
  v.setUint32(24, w.size, true);
  v.setUint16(28, w.name.length, true);
  v.setUint16(30, extra, true);
  v.setUint16(32, 0, true); // comment
  v.setUint16(34, 0, true); // disk
  v.setUint16(36, 0, true); // internal attributes
  v.setUint32(38, (0o100644 << 16) >>> 0, true); // a plain file, rw-r--r--
  v.setUint32(42, wide ? CLASSIC_32 : w.offset, true);
  out.set(w.name, 46);
  if (wide) {
    const at = 46 + w.name.length;
    v.setUint16(at, 0x0001, true); // ZIP64 extra field, holding the offset
    v.setUint16(at + 2, 8, true);
    v.setBigUint64(at + 4, BigInt(w.offset), true);
  }
  return out;
}

// The end of the archive. When a count or a position is past the classic limits (or when forced), it is a ZIP64 end
// record with its locator in front of the classic record, and the classic fields hold the maximum values, which is how
// readers know to look at the ZIP64 record.
function endRecords(count: number, size: number, start: number, zip64: boolean): Uint8Array {
  const wide = zip64 || count >= CLASSIC_COUNT || size >= CLASSIC_32 || start >= CLASSIC_32;
  const base = wide ? 76 : 0;
  const out = new Uint8Array(base + 22);
  const v = new DataView(out.buffer);
  if (wide) {
    v.setUint32(0, 0x0606_4b50, true); // ZIP64 end of central directory record
    v.setBigUint64(4, BigInt(44), true);
    v.setUint16(12, ZIP64_VERSION, true);
    v.setUint16(14, ZIP64_VERSION, true);
    v.setUint32(16, 0, true);
    v.setUint32(20, 0, true);
    v.setBigUint64(24, BigInt(count), true);
    v.setBigUint64(32, BigInt(count), true);
    v.setBigUint64(40, BigInt(size), true);
    v.setBigUint64(48, BigInt(start), true);
    v.setUint32(56, 0x0706_4b50, true); // its locator
    v.setUint32(60, 0, true);
    v.setBigUint64(64, BigInt(start + size), true);
    v.setUint32(72, 1, true);
  }
  v.setUint32(base, 0x0605_4b50, true);
  v.setUint16(base + 4, 0, true);
  v.setUint16(base + 6, 0, true);
  v.setUint16(base + 8, wide ? CLASSIC_COUNT : count, true);
  v.setUint16(base + 10, wide ? CLASSIC_COUNT : count, true);
  v.setUint32(base + 12, wide ? CLASSIC_32 : size, true);
  v.setUint32(base + 16, wide ? CLASSIC_32 : start, true);
  v.setUint16(base + 20, 0, true);
  return out;
}

// Writes one entry per pull, then the central directory and the end records.
export function zipStream(entries: ZipEntry[], options: { zip64?: boolean } = {}): ReadableStream<Uint8Array> {
  const zip64 = options.zip64 === true;
  const encoder = new TextEncoder();
  const written: Written[] = [];
  let offset = 0;
  let index = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index < entries.length) {
        const entry = entries[index++];
        const data = await entry.data();
        // An entry's own sizes are kept in the classic fields, which hold up to 4 GB. Media is capped far below that.
        if (data.byteLength >= CLASSIC_32) {
          controller.error(new Error("A file this large can't go in an archive."));
          return;
        }
        const stamp = dosStamp(entry.modified ?? new Date());
        const w: Written = { name: encoder.encode(entry.name), crc: crc32(data), size: data.byteLength, offset, ...stamp };
        const header = localHeader(w);
        written.push(w);
        offset += header.length + data.byteLength;
        controller.enqueue(header);
        if (data.byteLength) controller.enqueue(data);
        return;
      }
      const start = offset;
      let size = 0;
      for (const w of written) {
        const h = centralHeader(w, zip64);
        size += h.length;
        controller.enqueue(h);
      }
      controller.enqueue(endRecords(written.length, size, start, zip64));
      controller.close();
    },
  });
}
