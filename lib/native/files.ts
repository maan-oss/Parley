// Files the phone hands to Parley: a WhatsApp or Telegram export, or a contacts file, shared from another app or opened
// with Parley. The native side keeps each one on the device until this app discards it. Here it is read a piece at a
// time, so a large export never has to sit in memory whole. In a browser nothing is handed over and every call does
// nothing. The Capacitor modules are loaded only when they are needed, so the browser's bundle doesn't change.
import type { PluginListenerHandle } from "@capacitor/core";

export type SharedFileInfo = { id: string; name: string; size: number };

type FilesPlugin = {
  listPending(): Promise<{ files: SharedFileInfo[] }>;
  readChunk(options: { id: string; offset: number; length: number }): Promise<{ data: string; eof: boolean }>;
  discard(options: { id: string }): Promise<void>;
  importUrl(options: { url: string }): Promise<SharedFileInfo>;
  addListener(event: "incomingFile", listener: (file: SharedFileInfo) => void): Promise<PluginListenerHandle>;
};

const CHUNK = 1024 * 1024;
const MIME: Record<string, string> = { zip: "application/zip", txt: "text/plain", json: "application/json", vcf: "text/vcard" };

let filesPlugin: Promise<FilesPlugin> | null = null;
// The ParleyFiles plugin: Android's ParleyFilesPlugin.java, iPhone's ParleyFilesPlugin.swift.
function files(): Promise<FilesPlugin> {
  filesPlugin ??= import("@capacitor/core").then(({ registerPlugin }) => registerPlugin<FilesPlugin>("ParleyFiles"));
  return filesPlugin;
}

// Whether this is one of the Capacitor apps (not a browser).
export async function isNativeShell(): Promise<boolean> {
  const { Capacitor } = await import("@capacitor/core");
  return Capacitor.isNativePlatform();
}

function mimeOf(name: string): string {
  return MIME[name.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
}

function base64ToBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// A file on the device. It behaves as a Blob for the parts of it the importer uses (size, slice, arrayBuffer, text and
// stream); each read asks the native side for just that piece. A slice is a piece of the same file, not a copy.
export class SharedFile extends Blob {
  readonly name: string;
  private readonly info: SharedFileInfo;
  private readonly start: number;
  private readonly length: number;

  constructor(info: SharedFileInfo, start = 0, length = info.size) {
    super([]);
    this.info = info;
    this.name = info.name;
    this.start = start;
    this.length = length;
    // Blob's size and type are read-only properties of the instance: these are this piece's own.
    Object.defineProperty(this, "size", { value: length });
    Object.defineProperty(this, "type", { value: mimeOf(info.name) });
  }

  override slice(start = 0, end = this.length): Blob {
    const from = Math.max(0, Math.min(start, this.length));
    const to = Math.max(from, Math.min(end, this.length));
    return new SharedFile(this.info, this.start + from, to - from);
  }

  // Reads [offset, offset + count) of this piece from the device.
  private async readAt(offset: number, count: number): Promise<Uint8Array<ArrayBuffer>> {
    const plugin = await files();
    const out = new Uint8Array(new ArrayBuffer(count));
    let done = 0;
    while (done < count) {
      const want = Math.min(CHUNK, count - done);
      const piece = await plugin.readChunk({ id: this.info.id, offset: this.start + offset + done, length: want });
      const bytes = base64ToBytes(piece.data);
      if (bytes.length === 0) break;
      out.set(bytes.subarray(0, Math.min(bytes.length, count - done)), done);
      done += bytes.length;
      if (piece.eof) break;
    }
    return done === count ? out : out.slice(0, done);
  }

  override async arrayBuffer(): Promise<ArrayBuffer> {
    return (await this.readAt(0, this.length)).buffer;
  }

  override async text(): Promise<string> {
    return new TextDecoder().decode(await this.arrayBuffer());
  }

  override stream(): ReadableStream<Uint8Array<ArrayBuffer>> {
    let offset = 0;
    return new ReadableStream<Uint8Array<ArrayBuffer>>({
      pull: async (controller) => {
        if (offset >= this.length) {
          controller.close();
          return;
        }
        const bytes = await this.readAt(offset, Math.min(CHUNK, this.length - offset));
        if (bytes.length === 0) {
          controller.error(new Error("The file ended early."));
          return;
        }
        offset += bytes.length;
        controller.enqueue(bytes);
      },
    });
  }
}

// Files waiting on the device, oldest first. Empty in a browser.
export async function pendingSharedFiles(): Promise<SharedFileInfo[]> {
  if (!(await isNativeShell())) return [];
  try {
    return (await (await files()).listPending()).files;
  } catch {
    return [];
  }
}

export function sharedFileOf(info: SharedFileInfo): SharedFile {
  return new SharedFile(info);
}

// Calls `onFile` for each file that arrives while the app runs: a share or an "Open with" from another app. Returns a
// function that stops the listening. Android sends the file through the plugin. iPhone opens it through the app's URL
// event (kept by the system until a listener is there), and the native side copies it in first.
export async function onSharedFile(onFile: (file: SharedFileInfo) => void): Promise<() => void> {
  if (!(await isNativeShell())) return () => {};
  const { Capacitor } = await import("@capacitor/core");
  const platform = Capacitor.getPlatform();
  if (platform === "android") {
    const handle = await (await files()).addListener("incomingFile", onFile);
    return () => void handle.remove();
  }
  if (platform === "ios") {
    const { App } = await import("@capacitor/app");
    const handle = await App.addListener("appUrlOpen", ({ url }) => {
      if (!url.startsWith("file:")) return;
      void files()
        .then((plugin) => plugin.importUrl({ url }))
        .then(onFile)
        .catch(() => {});
    });
    return () => void handle.remove();
  }
  return () => {};
}

export async function discardSharedFile(id: string): Promise<void> {
  if (!(await isNativeShell())) return;
  await (await files()).discard({ id }).catch(() => {});
}
