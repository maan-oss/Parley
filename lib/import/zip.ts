// Reads a .zip in the browser without loading it whole. WhatsApp and Telegram exports with media can be gigabytes, so only
// the list of files is read at first, and each file's bytes are read from the picked file when it is needed. Stored and
// deflated entries are read; the browser inflates deflate with DecompressionStream. ZIP64 (files over 4 GB) is not read.

export type ZipEntry = {
  name: string;
  method: number;
  compressedSize: number;
  size: number;
  localOffset: number;
};

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;

async function bytes(file: Blob, start: number, end: number): Promise<DataView> {
  return new DataView(await file.slice(start, end).arrayBuffer());
}

// The entries of an archive: its central directory, found from the end of the file.
export async function readZipIndex(file: Blob): Promise<ZipEntry[]> {
  const tailStart = Math.max(0, file.size - 65557);
  const tail = await bytes(file, tailStart, file.size);
  let eocd = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("not a zip file");
  const count = tail.getUint16(eocd + 10, true);
  const size = tail.getUint32(eocd + 12, true);
  const offset = tail.getUint32(eocd + 16, true);
  if (count === 0xffff || size === 0xffffffff || offset === 0xffffffff) throw new Error("zip64 is not supported");
  const dir = await bytes(file, offset, offset + size);
  const decoder = new TextDecoder("utf-8");
  const entries: ZipEntry[] = [];
  let at = 0;
  for (let n = 0; n < count; n++) {
    if (dir.getUint32(at, true) !== CENTRAL) throw new Error("the zip's directory is damaged");
    const method = dir.getUint16(at + 10, true);
    const compressedSize = dir.getUint32(at + 20, true);
    const uncompressedSize = dir.getUint32(at + 24, true);
    const nameLength = dir.getUint16(at + 28, true);
    const extraLength = dir.getUint16(at + 30, true);
    const commentLength = dir.getUint16(at + 32, true);
    const localOffset = dir.getUint32(at + 42, true);
    const name = decoder.decode(new Uint8Array(dir.buffer, dir.byteOffset + at + 46, nameLength));
    entries.push({ name, method, compressedSize, size: uncompressedSize, localOffset });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

// The bytes of one entry, inflated when the archive deflated it.
export async function readZipEntry(file: Blob, entry: ZipEntry, type = ""): Promise<Blob> {
  const local = await bytes(file, entry.localOffset, entry.localOffset + 30);
  if (local.getUint32(0, true) !== LOCAL) throw new Error("the zip's entry is damaged");
  const start = entry.localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
  const data = file.slice(start, start + entry.compressedSize);
  if (entry.method === 0) return new Blob([await data.arrayBuffer()], { type });
  if (entry.method === 8) {
    const inflated = data.stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(inflated).blob().then((b) => new Blob([b], { type }));
  }
  throw new Error(`unsupported compression ${entry.method}`);
}

// The MIME type a file of this name is shown and played as.
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  mp4: "video/mp4",
  mov: "video/quicktime",
  "3gp": "video/3gpp",
  webm: "video/webm",
  opus: "audio/ogg",
  ogg: "audio/ogg",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  aac: "audio/aac",
  pdf: "application/pdf",
  txt: "text/plain",
  vcf: "text/vcard",
};

export function mimeOf(name: string): string {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  return TYPES[ext] ?? "application/octet-stream";
}

// The entry a media name refers to: the same file name, at the top of the export or in one of its folders.
export function findEntry(entries: ZipEntry[], name: string): ZipEntry | undefined {
  const exact = entries.find((e) => e.name === name);
  if (exact) return exact;
  return entries.find((e) => e.name.endsWith(`/${name}`));
}
