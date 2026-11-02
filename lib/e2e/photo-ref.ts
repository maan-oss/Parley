// A sealed photo reference: where an encrypted photo is stored and the key of its file, sealed under a key the people who may
// see it hold (a group's key, lib/e2e/group.ts; a person's profile key, lib/e2e/profile.ts). The photo's bytes are encrypted
// before they are uploaded (components/parley/profile-photo.tsx), so the server keeps a file it can't open and a reference it
// can't read. The reference names what it belongs to (`of`), so the server can't show one group's or person's photo as another's.
import { mediaKey, mediaRecordOf, payloadMediaOf, rememberMediaKey } from "./media";
import { openWith, sealWith } from "./secret";

const MEDIA = /^\/media\/([A-Za-z0-9_-]{8,64})$/;

interface PhotoRef {
  v: 1;
  of: string;
  src: string;
  k: string;
  t: string;
}

// The references opened this visit, so the same one isn't opened (and its key written) again on every load and sync.
const opened = new Map<string, string>();

// Seals the reference to an encrypted photo this browser has just uploaded: its key is kept here since the upload. Null when it
// isn't one (a plain upload, or a file this browser has no key for).
export async function sealPhotoRef(key: string, of: string, src: string): Promise<string | null> {
  const id = MEDIA.exec(src)?.[1];
  if (!id) return null;
  const record = await mediaKey(id);
  if (!record) return null;
  const media = payloadMediaOf(record, false);
  const cipher = await sealWith(key, { v: 1, of, src, k: media.k, t: media.t } satisfies PhotoRef);
  opened.set(`${of}|${cipher}`, src);
  return cipher;
}

// Opens a sealed reference: the file's key goes where the service worker reads it (lib/e2e/media.ts), and the photo's path
// comes back. Null when it doesn't open, or names something else.
export async function openPhotoRef(key: string, of: string, cipher: string): Promise<string | null> {
  const known = opened.get(`${of}|${cipher}`);
  if (known) return known;
  const ref = await openWith<PhotoRef>(key, cipher);
  if (!ref || ref.v !== 1 || ref.of !== of || typeof ref.src !== "string" || typeof ref.k !== "string" || typeof ref.t !== "string") return null;
  const id = MEDIA.exec(ref.src)?.[1];
  if (!id || !ref.t.startsWith("image/")) return null;
  try {
    const record = mediaRecordOf({ k: ref.k, t: ref.t });
    if (!record) return null;
    if (!(await mediaKey(id))) await rememberMediaKey(id, record);
  } catch {
    return null;
  }
  opened.set(`${of}|${cipher}`, ref.src);
  return ref.src;
}

// Whether a /media/ path is a file this browser encrypted (it holds the file's key).
export async function isSealedUpload(src: string): Promise<boolean> {
  const id = MEDIA.exec(src)?.[1];
  return !!id && !!(await mediaKey(id));
}
