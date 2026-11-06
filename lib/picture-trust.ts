// Which pictures a sealed message or status may show. Kept free of imports, so the unit checks (e2e/picture-trust.mjs) run it
// as it is.

// A sealed message or update can name any address for its pictures, and a contact sends them. So a thumbnail must be a picture
// this app makes (a small JPEG, PNG or WebP as data), and a poster may also be one of this app's own media files. Anything else
// is dropped, so no browser fetches an address a contact chose, which would tell that address who opened the message.
const INLINE_PICTURE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
const OWN_MEDIA = /^\/media\/[A-Za-z0-9_-]{8,64}$/;
export function trustedPictures<T extends { thumb?: unknown; thumbs?: unknown; poster?: unknown }>(meta: T): T {
  const inline = (v: unknown): string | undefined => (typeof v === "string" && INLINE_PICTURE.test(v) ? v : undefined);
  const poster = typeof meta.poster === "string" && (INLINE_PICTURE.test(meta.poster) || OWN_MEDIA.test(meta.poster)) ? meta.poster : undefined;
  const thumbs = Array.isArray(meta.thumbs) ? meta.thumbs.map(inline).filter((s): s is string => !!s) : undefined;
  return { ...meta, thumb: inline(meta.thumb), thumbs, poster };
}
