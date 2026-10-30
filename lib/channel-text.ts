// A post's words, as pieces: plain text, and web addresses as links. Only http and https addresses become links. The
// screens draw every piece as text (React escapes it), so nothing in a post can run as markup. A full stop, comma or
// bracket after an address is left out of the link.

export type TextPiece = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

const ADDRESS = /https?:\/\/[^\s<>"']+/g;
const TRAILING = /[.,;:!?)\]}]+$/;

export function linkPieces(body: string): TextPiece[] {
  const out: TextPiece[] = [];
  let last = 0;
  for (const match of body.matchAll(ADDRESS)) {
    const start = match.index ?? 0;
    const raw = match[0];
    const trailing = TRAILING.exec(raw)?.[0] ?? "";
    const url = raw.slice(0, raw.length - trailing.length);
    // Nothing but the scheme is not an address.
    if (url.length <= "https://".length) continue;
    if (start > last) out.push({ kind: "text", text: body.slice(last, start) });
    out.push({ kind: "link", text: url, href: url });
    last = start + url.length;
  }
  if (last < body.length) out.push({ kind: "text", text: body.slice(last) });
  return out;
}
