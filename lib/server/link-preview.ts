import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import zlib from "node:zlib";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { one, run } from "./pg";
import { readDoc } from "./docs";
import { blobKey, createBlob } from "./blobs";
import { markOf } from "./at-rest";
import type { LinkPreview } from "../types";

// Link previews. When someone sends a text message with a web link, and their "Link previews" setting is
// on, the server fetches the page once, reads its title, description, site name and picture, copies the
// picture onto Parley's own storage, and adds the card to the message for everyone in the chat.
//
// The fetch is guarded against server-side request forgery: only http and https on ports 80 and 443,
// every address a host name resolves to must be public (no private, loopback, link-local, multicast or
// reserved ranges, IPv4 or IPv6), the check runs on the address actually connected to, and every redirect
// hop is checked again. Pages are read only as HTML, for at most 5 seconds and 512 KB. Results are kept for
// a day per address, so a popular link is fetched once.

const TIMEOUT_MS = 5000;
const PREVIEW_UA = "Mozilla/5.0 (compatible; ParleyLinkPreview/1.0; like facebookexternalhit/1.1 and Twitterbot/1.0)";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const PAGE_MAX_BYTES = 512 * 1024;
const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 4;
const CACHE_MS = 24 * 3_600_000;
const IMAGE_OWNER = "link-preview";

// ----- Test-only override -----

// PARLEY_PREVIEW_ALLOW_PRIVATE=1 lets the end-to-end tests fetch a page served on this machine. It is read
// once, when the server starts (instrumentation.ts), and is off by default. Even then it only lets
// through links whose host is written exactly "localhost", on any port: an address like 127.0.0.1, ::1 or
// 192.168.0.1 is still refused, and so is a redirect to one.
type Globals = typeof globalThis & { __parleyPreviewLocalhost?: boolean };
const g = globalThis as Globals;

export function readPreviewConfig() {
  g.__parleyPreviewLocalhost = process.env.PARLEY_PREVIEW_ALLOW_PRIVATE === "1";
  if (g.__parleyPreviewLocalhost) console.warn("PARLEY_PREVIEW_ALLOW_PRIVATE=1: link previews may fetch from http://localhost. For tests only.");
}

const localhostAllowed = () => g.__parleyPreviewLocalhost === true;

// ----- Which addresses may be fetched -----

const BLOCKED_V4: [string, number][] = [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (cloud metadata lives here)
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // 6to4 relay
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved, and broadcast
];

const BLOCKED_V6: [string, number][] = [
  ["::", 96], // unspecified, loopback and the old IPv4-compatible range
  ["64:ff9b:1::", 48], // local-use NAT64
  ["100::", 64], // discard
  ["2001::", 23], // IETF protocol assignments, Teredo among them
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4
  ["fc00::", 7], // unique local
  ["fe80::", 10], // link-local
  ["fec0::", 10], // old site-local
  ["ff00::", 8], // multicast
];

const blockV4 = new net.BlockList();
for (const [a, p] of BLOCKED_V4) blockV4.addSubnet(a, p, "ipv4");
const blockV6 = new net.BlockList();
for (const [a, p] of BLOCKED_V6) blockV6.addSubnet(a, p, "ipv6");

// An IPv6 address as eight 16-bit groups, or null if it isn't one.
function v6Groups(address: string): number[] | null {
  let a = address.toLowerCase();
  const zone = a.indexOf("%");
  if (zone >= 0) a = a.slice(0, zone);
  const dotted = /(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a);
  if (dotted) {
    const p = dotted.slice(1).map(Number);
    if (p.some((n) => n > 255)) return null;
    a = `${a.slice(0, dotted.index)}${((p[0] << 8) | p[1]).toString(16)}:${((p[2] << 8) | p[3]).toString(16)}`;
  }
  const halves = a.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null;
  const groups = [...head, ...Array(fill).fill("0"), ...tail].map((h) => (/^[0-9a-f]{1,4}$/.test(h) ? parseInt(h, 16) : NaN));
  return groups.length === 8 && groups.every((n) => Number.isInteger(n)) ? groups : null;
}

// The IPv4 address inside an IPv4-mapped (::ffff:a.b.c.d) or NAT64 (64:ff9b::a.b.c.d) address.
function embeddedV4(groups: number[]): string | null {
  const mapped = groups.slice(0, 5).every((n) => n === 0) && groups[5] === 0xffff;
  const nat64 = groups[0] === 0x64 && groups[1] === 0xff9b && groups.slice(2, 6).every((n) => n === 0);
  if (!mapped && !nat64) return null;
  return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join(".");
}

// Whether a numeric address is public enough to fetch from. Loopback passes only for the test override.
function addressAllowed(address: string, allowLoopback = false): boolean {
  const family = net.isIP(address);
  if (family === 4) {
    if (allowLoopback && address.startsWith("127.")) return true;
    return !blockV4.check(address, "ipv4");
  }
  if (family === 6) {
    const groups = v6Groups(address);
    if (!groups) return false;
    const v4 = embeddedV4(groups);
    if (v4) return addressAllowed(v4, allowLoopback);
    const loopback = groups.slice(0, 7).every((n) => n === 0) && groups[7] === 1;
    if (allowLoopback && loopback) return true;
    return !blockV6.check(groups.map((n) => n.toString(16)).join(":"), "ipv6");
  }
  return false;
}

// Checks a link before any connection: scheme, credentials, port and, for a numeric host, the address.
// Returns whether loopback may be connected to (the test override), or null to refuse.
export function vetUrl(url: URL): { allowLoopback: boolean } | null {
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) return null;
  if (host === "localhost" && localhostAllowed()) return { allowLoopback: true };
  if (url.port !== "" && url.port !== "80" && url.port !== "443") return null;
  if (net.isIP(host)) return addressAllowed(host) ? { allowLoopback: false } : null;
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !host.includes(".")) return null;
  return { allowLoopback: false };
}

// Resolves a host name and refuses it unless every address it has is allowed. Node calls this while
// connecting, so the address checked is the address used: a name can't pass the check and then point
// somewhere private (DNS rebinding).
function guardedLookup(allowLoopback: boolean): net.LookupFunction {
  return (hostname, options, callback) => {
    dns.lookup(hostname, { all: true, verbatim: true, family: options.family }, (err, addresses) => {
      if (err) return callback(err, "", 0);
      if (!addresses.length || !addresses.every((a) => addressAllowed(a.address, allowLoopback))) {
        const refused = Object.assign(new Error(`Refused to connect to ${hostname}: not a public address`), { code: "EADDRREFUSED" });
        return callback(refused, "", 0);
      }
      if (options.all) return callback(null, addresses);
      callback(null, addresses[0].address, addresses[0].family);
    });
  };
}

// ----- Fetching -----

interface Fetched {
  url: URL;
  type: string;
  charset: string | null;
  body: Buffer;
  truncated: boolean;
}

export function requestOnce(url: URL, allowLoopback: boolean, accept: string, signal: AbortSignal, extra: Record<string, string> = {}): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        agent: false,
        lookup: guardedLookup(allowLoopback),
        signal,
        timeout: TIMEOUT_MS,
        headers: {
          // Named like the link-preview fetchers sites already know, so they send the page with its card (title, words,
          // picture) rather than a check for bots.
          "User-Agent": PREVIEW_UA,
          Accept: accept,
          "Accept-Encoding": "gzip, deflate, br",
          "Accept-Language": "en",
          ...extra,
        },
      },
      resolve,
    );
    req.on("timeout", () => req.destroy(new Error("timed out")));
    req.on("error", reject);
    req.end();
  });
}

// Reads a response body up to `max` bytes (after decompression), then stops.
export function readCapped(res: http.IncomingMessage, max: number, signal: AbortSignal): Promise<{ body: Buffer; truncated: boolean }> {
  const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase().trim();
  let stream: Readable = res;
  if (encoding === "gzip" || encoding === "x-gzip") stream = res.pipe(zlib.createGunzip());
  else if (encoding === "deflate") stream = res.pipe(zlib.createInflate());
  else if (encoding === "br") stream = res.pipe(zlib.createBrotliDecompress());
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let done = false;
    const finish = (truncated: boolean) => {
      if (done) return;
      done = true;
      res.destroy();
      if (stream !== res) stream.destroy();
      resolve({ body: Buffer.concat(chunks).subarray(0, max), truncated });
    };
    stream.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
      size += chunk.length;
      if (size >= max) finish(true);
    });
    stream.on("end", () => finish(false));
    // A connection cut short, or the time running out, ends the read with what has arrived.
    stream.on("close", () => finish(true));
    signal.addEventListener("abort", () => finish(true), { once: true });
    stream.on("error", (err) => {
      if (!done) {
        done = true;
        res.destroy();
        reject(err);
      }
    });
  });
}

// GETs a link, following redirects (each hop checked again), and reads the body if its type is accepted.
export async function guardedGet(start: string, accept: string, acceptType: (type: string) => boolean, max: number, signal: AbortSignal, extra: Record<string, string> = {}): Promise<Fetched | null> {
  let url: URL;
  try {
    url = new URL(start);
  } catch {
    return null;
  }
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const vetted = vetUrl(url);
    if (!vetted) return null;
    url.hash = "";
    const res = await requestOnce(url, vetted.allowLoopback, accept, signal, extra);
    const status = res.statusCode ?? 0;
    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy();
      try {
        url = new URL(res.headers.location, url);
      } catch {
        return null;
      }
      continue;
    }
    const contentType = String(res.headers["content-type"] ?? "");
    const type = contentType.split(";")[0].trim().toLowerCase();
    if (status !== 200 || !acceptType(type)) {
      res.destroy();
      return null;
    }
    const length = Number(res.headers["content-length"]);
    if (Number.isFinite(length) && length > max && !type.startsWith("text/") && !type.includes("html")) {
      res.destroy();
      return null;
    }
    const charset = /charset=["']?([\w.:-]+)/i.exec(contentType)?.[1] ?? null;
    const { body, truncated } = await readCapped(res, max, signal);
    return { url, type, charset, body, truncated };
  }
  return null;
}

// ----- Reading the page -----

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", middot: "·", bull: "•", copy: "©", reg: "®", trade: "™" };

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isInteger(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

function clean(raw: string | undefined, max: number): string {
  if (!raw) return "";
  const text = decodeEntities(raw).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

// Bounded on purpose: a page is untrusted, and unbounded patterns over 512 KB of markup can take far too long.
function attributes(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([^\s=/<>"']{1,64})\s{0,20}=\s{0,20}(?:"([^"]{0,4000})"|'([^']{0,4000})'|([^\s>]{1,4000}))/g)) {
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return out;
}

export function decodeHtml(body: Buffer, charset: string | null): string {
  // The charset from the header, or one declared near the top of the page.
  const sniff = body.subarray(0, 2048).toString("latin1");
  const declared = charset ?? /<meta[^>]+charset=["']?([\w.:-]+)/i.exec(sniff)?.[1] ?? "utf-8";
  try {
    return new TextDecoder(declared.toLowerCase()).decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

interface PageInfo {
  title: string;
  description: string;
  site: string;
  image: string | null;
}

function readPage(html: string, pageUrl: URL): PageInfo | null {
  const metas = new Map<string, string>();
  for (const tag of html.matchAll(/<meta\b[^>]{0,4000}>/gi)) {
    const a = attributes(tag[0].slice(5));
    const key = (a.property ?? a.name ?? a.itemprop ?? "").toLowerCase().trim();
    if (key && a.content !== undefined && !metas.has(key)) metas.set(key, a.content);
  }
  const titleTag = /<title\b[^>]{0,500}>([\s\S]{0,4000}?)<\/title>/i.exec(html)?.[1];
  const host = pageUrl.hostname.replace(/^www\./, "");
  const title = clean(metas.get("og:title") || metas.get("twitter:title") || titleTag, 140);
  const description = clean(metas.get("og:description") || metas.get("twitter:description") || metas.get("description"), 300);
  if (!title && !description) return null;
  const site = clean(metas.get("og:site_name") || metas.get("application-name"), 60) || host;
  const rawImage = metas.get("og:image") || metas.get("og:image:url") || metas.get("og:image:secure_url") || metas.get("twitter:image") || metas.get("twitter:image:src");
  let image: string | null = null;
  if (rawImage) {
    try {
      const resolved = new URL(decodeEntities(rawImage.trim()), pageUrl);
      if (resolved.protocol === "http:" || resolved.protocol === "https:") image = resolved.href;
    } catch {
      image = null;
    }
  }
  return { title: title || site, description, site, image };
}

// ----- The picture -----

// The type and size of a JPEG, PNG, GIF or WebP from its first bytes. Anything else (SVG among them) is refused.
export function imageInfo(buf: Buffer): { mime: string; w: number; h: number } | null {
  if (buf.length < 30) return null;
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mime: "image/png", w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  const head = buf.subarray(0, 6).toString("latin1");
  if (head === "GIF87a" || head === "GIF89a") return { mime: "image/gif", w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") {
    const chunk = buf.subarray(12, 16).toString("latin1");
    if (chunk === "VP8 ") return { mime: "image/webp", w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { mime: "image/webp", w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") return { mime: "image/webp", w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    return null;
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0xff) {
        i += marker === 0xff ? 1 : 2;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { mime: "image/jpeg", h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

async function fetchImage(url: string, signal: AbortSignal): Promise<{ src: string; w: number; h: number } | null> {
  const got = await guardedGet(url, "image/avif;q=0,image/webp,image/png,image/jpeg,image/gif;q=0.8", (t) => /^image\/(jpeg|jpg|pjpeg|png|gif|webp)$/.test(t), IMAGE_MAX_BYTES, signal);
  if (!got || got.truncated) return null;
  const info = imageInfo(got.body);
  // Too small to be a picture (a tracking pixel), or implausibly large.
  if (!info || info.w < 16 || info.h < 16 || info.w > 12000 || info.h > 12000) return null;
  const id = randomUUID().replace(/-/g, "").slice(0, 24);
  await createBlob(blobKey(id), got.body);
  await run("INSERT INTO media (id, owner_id, mime, size, created_at) VALUES (?, ?, ?, ?, ?)", [id, IMAGE_OWNER, info.mime, got.body.byteLength, Date.now()]);
  return { src: `/media/${id}`, w: info.w, h: info.h };
}

// Builds the card for one link, or null when the page has nothing to show or can't be fetched safely.
// ----- A post, as a card of its own -----

// A link to someone's post (on X, or a TikTok) makes a poor card from its page: the page is an app that draws itself, and
// says little before it has. These sites publish each post's own words for exactly this (oEmbed, an open format), so a post's
// card says who posted and what they said, the way the post reads, with the site named under it. Asked the same guarded way
// as any page; a site that doesn't answer leaves the page's own card.
const POST_SITES: { site: string; link: RegExp; ask: (url: string) => string }[] = [
  { site: "X", link: /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+/i, ask: (u) => `https://publish.x.com/oembed?omit_script=1&dnt=true&url=${encodeURIComponent(u)}` },
  { site: "TikTok", link: /^https?:\/\/(?:www\.|m\.)?tiktok\.com\/@[^/?#]+\/(?:video|photo)\/\d+/i, ask: (u) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}` },
];

// What a post's oEmbed answer says, as a card: who posted for its title (with their handle, when the answer names it), what
// they said under it.
export function postCardFrom(site: string, url: string, answer: unknown): { preview: LinkPreview; picture?: string } | null {
  if (!answer || typeof answer !== "object") return null;
  const a = answer as Record<string, unknown>;
  const name = clean(typeof a.author_name === "string" ? a.author_name : undefined, 80);
  if (!name) return null;
  const handle = typeof a.author_url === "string" ? /\/@?([A-Za-z0-9_.]{1,30})\/?$/.exec(a.author_url)?.[1] : undefined;
  // X sends the post as a quote in HTML: its words are the first paragraph (line breaks kept as spaces, links as their text).
  let words = typeof a.title === "string" ? a.title : "";
  if (!words && typeof a.html === "string") {
    const para = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(a.html)?.[1] ?? "";
    words = para.replace(/<br\s*\/?>(?=\S)/gi, " ").replace(/<[^>]+>/g, "");
  }
  const said = clean(words, 280);
  const title = handle && handle.toLowerCase() !== name.toLowerCase() ? `${name} (@${handle})` : name;
  const preview: LinkPreview = { url, title, site };
  if (said) preview.description = said;
  const picture = typeof a.thumbnail_url === "string" && /^https:\/\//i.test(a.thumbnail_url) ? a.thumbnail_url : undefined;
  return { preview, ...(picture ? { picture } : {}) };
}

async function postCard(url: string, signal: AbortSignal): Promise<LinkPreview | null> {
  const from = POST_SITES.find((p) => p.link.test(url));
  if (!from) return null;
  const got = await guardedGet(from.ask(url), "application/json", (t) => t === "application/json" || t === "text/json", 64 * 1024, signal).catch(() => null);
  if (!got) return null;
  let answer: unknown;
  try {
    answer = JSON.parse(got.body.toString("utf8"));
  } catch {
    return null;
  }
  const card = postCardFrom(from.site, url, answer);
  if (!card) return null;
  if (card.picture) {
    const picture = await fetchImage(card.picture, signal).catch(() => null);
    if (picture) Object.assign(card.preview, { image: picture.src, w: picture.w, h: picture.h });
  }
  return card.preview;
}

async function buildPreview(url: string): Promise<LinkPreview | null> {
  const signal = AbortSignal.timeout(TIMEOUT_MS * 2);
  try {
    const post = await postCard(url, signal).catch(() => null);
    if (post) return post;
    const html = (t: string) => t === "text/html" || t === "application/xhtml+xml";
    let page = await guardedGet(url, "text/html,application/xhtml+xml;q=0.9", html, PAGE_MAX_BYTES, signal).catch(() => null);
    // A bot check's page ("Just a moment…") is not the site's: it makes no card.
    const walled = (i: PageInfo | null) => (i && /^(?:just a moment|attention required|access denied|security check|are you a robot|verify(?:ing)? you are|please verify|one more step|pardon our interruption|request blocked|captcha)/i.test(i.title) ? null : i);
    let info = page ? walled(readPage(decodeHtml(page.body, page.charset), page.url)) : null;
    // A site that turned the preview fetcher away, or sent it nothing to show, is asked again as a browser asks.
    if (!info) {
      page = await guardedGet(url, "text/html,application/xhtml+xml,*/*;q=0.8", html, PAGE_MAX_BYTES, signal, { "User-Agent": BROWSER_UA, "Upgrade-Insecure-Requests": "1" }).catch(() => null);
      info = page ? walled(readPage(decodeHtml(page.body, page.charset), page.url)) : null;
    }
    if (!page || !info) return null;
    const preview: LinkPreview = { url, title: info.title, site: info.site };
    if (info.description) preview.description = info.description;
    if (info.image) {
      const picture = await fetchImage(info.image, signal).catch(() => null);
      if (picture) Object.assign(preview, { image: picture.src, w: picture.w, h: picture.h });
    }
    return preview;
  } catch {
    return null;
  }
}

// ----- The cache, one entry per link for a day -----

type Inflight = typeof globalThis & { __parleyPreviewInflight?: Map<string, Promise<LinkPreview | null>> };
const inflight: Map<string, Promise<LinkPreview | null>> = ((globalThis as Inflight).__parleyPreviewInflight ??= new Map());

// The cache doesn't keep the addresses people send. A card is filed under the address's mark (an HMAC under the server's key,
// lib/server/at-rest.ts) and sealed with a key made from the address itself, so the table reads as nothing, and even with the
// server's key a card opens only for someone who already has its link.
const cardKey = (url: string) => createHash("sha256").update(`parley link card\n${url}`).digest();
function sealCard(url: string, value: LinkPreview | null): string {
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cardKey(url), nonce);
  const body = Buffer.concat([c.update(JSON.stringify(value), "utf8"), c.final()]);
  return `c1.${Buffer.concat([nonce, body, c.getAuthTag()]).toString("base64url")}`;
}
function openCard(url: string, data: string): string | null {
  if (!data.startsWith("c1.")) return null;
  try {
    const buf = Buffer.from(data.slice(3), "base64url");
    const d = createDecipheriv("aes-256-gcm", cardKey(url), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(buf.length - 16));
    return Buffer.concat([d.update(buf.subarray(12, buf.length - 16)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

async function previewFor(url: string): Promise<LinkPreview | null> {
  const mark = markOf(url, "url");
  const row = await one<{ data: string; fetched_at: number }>("SELECT data, fetched_at FROM link_previews WHERE url = ?", [mark]);
  const opened = row ? openCard(url, row.data) : null;
  const cached = row && opened !== null ? { data: opened, fetched_at: row.fetched_at } : undefined;
  // A card is kept a day; a link that had none is tried again after a while (the site may have been down).
  if (cached && Date.now() - cached.fetched_at < (cached.data === "null" ? 20 * 60_000 : CACHE_MS)) {
    try {
      const value = JSON.parse(cached.data) as LinkPreview | null;
      // The same card for another message: the link as written in this one.
      return value ? { ...value, url } : null;
    } catch {
      // Fall through and fetch again.
    }
  }
  const running = inflight.get(url);
  if (running) return running;
  const job = buildPreview(url)
    .then(async (preview) => {
      await run("INSERT INTO link_previews (url, data, fetched_at) VALUES (?, ?, ?) ON CONFLICT(url) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at", [mark, sealCard(url, preview), Date.now()]);
      return preview;
    })
    .finally(() => inflight.delete(url));
  inflight.set(url, job);
  return job;
}

// ----- For a message the browser is sending end to end -----

// The card for the first link in a text message the browser is sending. The message's words are sealed on the
// browser, so the server never reads them: the browser sends the link alone, the server fetches the page, and the
// card goes back to the browser to be sealed inside the message. Nothing is kept per message. Off when the sender's
// Link previews setting is off.
export async function previewForSend(actor: string, url: string): Promise<LinkPreview | null> {
  const doc = await readDoc(actor);
  if (!(doc?.settings.linkPreviews ?? true)) return null;
  if (typeof url !== "string" || url.length > 2000 || !/^https?:\/\//i.test(url)) return null;
  return previewFor(url);
}

// ----- A site's own icon, for the link sheet -----

// The icon a site names for itself (its apple-touch-icon or icon link, else /favicon.ico), read the same guarded way as a page
// and kept for a day. The bytes decide the type, not what the site claims, and only a JPEG, PNG, GIF, WebP or ICO is kept (an
// SVG is refused). A site with no icon is remembered as having none for an hour.
const ICON_MAX_BYTES = 128 * 1024;
const ICON_HIT_MS = 24 * 3_600_000;
const ICON_MISS_MS = 3_600_000;
const ICON_CACHE_MAX = 200;

export type SiteIcon = { mime: string; bytes: Buffer };
const icons = new Map<string, { at: number; icon: SiteIcon | null }>();
const iconJobs = new Map<string, Promise<SiteIcon | null>>();

// A host name worth fetching an icon from: a name with a dot, not a local one. (An address is refused by vetUrl.)
function iconHost(host: string): boolean {
  return /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/.test(host) && !/\.(local|internal|localhost)$/.test(host);
}

// The icons a page names for itself, its touch icons first.
function iconLinks(html: string, pageUrl: URL): string[] {
  const touch: string[] = [];
  const plain: string[] = [];
  for (const tag of html.matchAll(/<link\b[^>]{0,2000}>/gi)) {
    const a = attributes(tag[0].slice(5));
    const rels = (a.rel ?? "").toLowerCase().split(/\s+/);
    const isTouch = rels.includes("apple-touch-icon") || rels.includes("apple-touch-icon-precomposed");
    if (!a.href || !(isTouch || rels.includes("icon"))) continue;
    try {
      const href = new URL(decodeEntities(a.href.trim()), pageUrl).href;
      (isTouch ? touch : plain).push(href);
    } catch {
      // Not a link the browser could follow.
    }
  }
  return [...touch, ...plain];
}

// The picture's real type from its bytes, or null when it isn't one this file serves (an SVG among them).
function iconMime(buf: Buffer): string | null {
  if (buf.length >= 6 && buf.readUInt32LE(0) === 0x00010000) return "image/x-icon";
  return imageInfo(buf)?.mime ?? null;
}

async function findIcon(host: string): Promise<SiteIcon | null> {
  const signal = AbortSignal.timeout(TIMEOUT_MS * 2);
  const base = `https://${host}/`;
  try {
    const page = await guardedGet(base, "text/html,application/xhtml+xml;q=0.9", (t) => t === "text/html" || t === "application/xhtml+xml", PAGE_MAX_BYTES, signal).catch(() => null);
    const named = page ? iconLinks(decodeHtml(page.body, page.charset), page.url) : [];
    const candidates = [...new Set([...named, new URL("/favicon.ico", base).href])].slice(0, 5);
    for (const url of candidates) {
      const got = await guardedGet(url, "image/*,*/*;q=0.1", (t) => t.startsWith("image/") || t === "application/octet-stream", ICON_MAX_BYTES, signal).catch(() => null);
      if (!got || got.truncated) continue;
      const mime = iconMime(got.body);
      if (mime) return { mime, bytes: got.body };
    }
    return null;
  } catch {
    return null;
  }
}

function remember(host: string, icon: SiteIcon | null): void {
  icons.delete(host);
  icons.set(host, { at: Date.now(), icon });
  const oldest = icons.keys().next().value;
  if (icons.size > ICON_CACHE_MAX && oldest !== undefined) icons.delete(oldest);
}

// The icon a site has, for the link sheet. Null when the sender's Link previews setting is off, the name isn't one to fetch
// from, or the site has none. The server fetches it, as it does a link preview, so the site never sees the phone.
export async function siteIconFor(actor: string, host: string): Promise<SiteIcon | null> {
  const name = host.toLowerCase();
  if (!iconHost(name)) return null;
  const doc = await readDoc(actor);
  if (!(doc?.settings.linkPreviews ?? true)) return null;
  const hit = icons.get(name);
  if (hit && Date.now() - hit.at < (hit.icon ? ICON_HIT_MS : ICON_MISS_MS)) return hit.icon;
  const running = iconJobs.get(name);
  if (running) return running;
  const job = findIcon(name)
    .then((icon) => {
      remember(name, icon);
      return icon;
    })
    .finally(() => iconJobs.delete(name));
  iconJobs.set(name, job);
  return job;
}
