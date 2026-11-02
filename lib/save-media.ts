// Saving a file from a chat. A sealed file is opened by the service worker (public/sw-core.js) when the page asks for
// /media/<id>, but a browser saves an <a download> link without asking the worker, so the file saved would be the sealed
// bytes. Every such link is caught once its own click handlers have run: the page reads the file itself (through the
// worker, so opened) and saves what it read.

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/ogg": "ogg",
  "audio/webm": "weba",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "application/pdf": "pdf",
};

// A name to save under: the one given, else the file's id with the extension its type has.
function nameFor(given: string, href: string, type: string): string {
  if (given.trim()) return given;
  const id = new URL(href, location.href).pathname.split("/").pop() || "file";
  const ext = EXTENSIONS[type.split(";")[0].trim().toLowerCase()];
  return ext ? `${id}.${ext}` : id;
}

// Reads a file of this site through the page and saves it under `name`. `progress` hears how much has come down, as a
// fraction, or null while the size isn't known. False when it couldn't be read.
export async function saveOpened(href: string, name = "", progress?: (fraction: number | null) => void): Promise<boolean> {
  try {
    const res = await fetch(href, { credentials: "same-origin" });
    if (!res.ok) return false;
    const type = res.headers.get("Content-Type") ?? "";
    const total = Number(res.headers.get("Content-Length")) || 0;
    let blob: Blob;
    if (progress && res.body && total > 0) {
      const reader = res.body.getReader();
      const parts: BlobPart[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        progress(Math.min(1, got / total));
      }
      blob = new Blob(parts, { type });
    } else {
      progress?.(null);
      blob = await res.blob();
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nameFor(name, href, blob.type || type);
    a.rel = "noopener";
    document.body.append(a);
    a.click();
    a.remove();
    // The browser has started the save by now; the address is let go a while after, once it has surely read it.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return true;
  } catch {
    return false;
  }
}

// Catches every click on a download link to /media/ (in the page or made in code) that nothing else has taken, and saves
// the opened file instead. Listens on the window, last, so a link whose own handler took the click (a document that isn't
// all on this device yet, brought down first) is left to it.
export function catchMediaDownloads(): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[download]") : null;
    if (!a?.href) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/media/")) return;
    e.preventDefault();
    void saveOpened(url.href, a.getAttribute("download") ?? "");
  };
  window.addEventListener("click", onClick);
  return () => window.removeEventListener("click", onClick);
}
