import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { domainToUnicode } from "node:url";
import { parseHTML } from "linkedom";
import { Readability } from "@mozilla/readability";
import { addressSignals, BRANDS, brandOwns, sharedHost, siteOf, verdictOf, type Signal } from "../link-check";
import { scamScore, scamSignals } from "../scam";
import type { LinkCheck, LinkView, ReaderNode, ReaderTag, ViewKind } from "../link-view-types";
import { decodeHtml, imageInfo, readCapped, requestOnce, vetUrl } from "./link-preview";
import { onPhishList, warmPhishList } from "./phish-list";
import { all, run } from "./pg";

// The Parley browser's server side. A link someone taps in Parley opens in Parley's safe view (components/parley/link-browser.tsx):
// the server fetches the page, follows it through every redirect, reads it the way a reader mode does, and sends back only
// words, headings, lists, quotes, tables and pictures, which the app draws itself. Nothing on the page can run, ask for a
// password or send anything anywhere, and the site sees Parley's server, not the person.
//
// On the way it checks the link (the link check): the address of every hop (lib/link-check.ts), where it leads, the page itself
// (a copy of a bank's sign-in on someone else's site, fields for card numbers or one-time codes, a form that sends what's typed
// to a Telegram bot, hidden code, scam wording, an app download), how new the website is (RDAP, the registries' public record),
// the public list of active phishing sites (phish-list.ts), Google Safe Browsing when a key is set (PARLEY_SAFE_BROWSING_KEY),
// and scam reports from people on Parley. Every fetch goes through the link preview's guard against server-side request
// forgery (lib/server/link-preview.ts: public addresses only, checked on every hop).

const PAGE_MAX = 2 * 1024 * 1024;
const MAX_HOPS = 8;
const TIMEOUT_MS = 9000;
const CACHE_MS = 10 * 60_000;
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAX_NODES = 6000;
const MAX_IMAGES = 80;

type Globals = typeof globalThis & { __parleyLinkKey?: Buffer; __parleyLinkCache?: Map<string, { at: number; view: Omit<LinkView, "check"> & { check: LinkCheck } }> };
const g = globalThis as Globals;
const KEY = (g.__parleyLinkKey ??= randomBytes(32));
const cache = (g.__parleyLinkCache ??= new Map());

// ----- Pictures, through Parley -----

// A page's pictures are fetched through Parley (app/api/link/img), so the site never sees who is reading. Only the addresses the
// safe view wrote are served: each carries a signature from this server.
function sign(src: string): string {
  return createHmac("sha256", KEY).update(src).digest("base64url").slice(0, 32);
}
export function imageAddress(src: string): string {
  return `/api/link/img?u=${Buffer.from(src).toString("base64url")}&s=${sign(src)}`;
}
export function imageFromAddress(u: string | null, s: string | null): string | null {
  if (!u || !s) return null;
  let src: string;
  try {
    src = Buffer.from(u, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const want = Buffer.from(sign(src));
  const got = Buffer.from(s);
  return want.length === got.length && timingSafeEqual(want, got) ? src : null;
}

const IMAGE_TYPES = /^image\/(jpeg|jpg|pjpeg|png|gif|webp|avif)$/;
export async function fetchImageThrough(src: string): Promise<{ mime: string; bytes: Buffer } | null> {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let hop = 0; hop <= 4; hop++) {
    const vetted = vetUrl(url);
    if (!vetted) return null;
    const res = await requestOnce(url, vetted.allowLoopback, "image/avif,image/webp,image/png,image/jpeg,image/gif;q=0.8", signal, { "User-Agent": BROWSER_UA, Referer: `${url.protocol}//${siteOf(url.hostname.toLowerCase()) || url.hostname}/` }).catch(() => null);
    if (!res) return null;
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
    const type = String(res.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    if (status !== 200 || !IMAGE_TYPES.test(type)) {
      res.destroy();
      return null;
    }
    const { body, truncated } = await readCapped(res, 8 * 1024 * 1024, signal);
    if (truncated) return null;
    // The type served is the one the bytes show, never the one the site claims (an SVG or a page passed off as a picture is refused).
    const info = imageInfo(body);
    if (info) return { mime: info.mime, bytes: body };
    if (body.subarray(4, 12).toString("latin1") === "ftypavif") return { mime: "image/avif", bytes: body };
    return null;
  }
  return null;
}

// ----- Following the link -----

type Landed = { final: URL; hops: string[]; status: number; type: string; html: string | null; download: boolean; failed: boolean; framable: boolean; walled: boolean };

// Whether the site lets its page be shown inside another one (Parley's), by its X-Frame-Options and Content-Security-Policy
// frame-ancestors. A policy names the pages that may hold it; only one open to any page lets Parley's in. A site that says
// nothing can be held, as a browser would.
function framable(xfo: string | string[] | undefined, csp: string | string[] | undefined): boolean {
  const policies = (Array.isArray(csp) ? csp : csp ? [csp] : []).flatMap((v) => v.split(","));
  const ancestors = policies.map((p) => /(?:^|;)\s*frame-ancestors\s+([^;]*)/i.exec(p)?.[1]?.trim().toLowerCase()).filter((v): v is string => v !== undefined);
  // frame-ancestors, when given, is what the browser goes by; X-Frame-Options is then ignored.
  if (ancestors.length) return ancestors.every((list) => list.split(/\s+/).some((src) => src === "*" || src === "https:" || src === "http:"));
  const x = (Array.isArray(xfo) ? xfo.join(",") : (xfo ?? "")).trim().toLowerCase();
  return !x || x === "allowall";
}

// A page that isn't the website's but a check of who is asking (a bot check, a captcha, "access denied"): shown as the page,
// it would be the wrong page. The site is then opened in the browser, where the person passes the check as usual.
function walledPage(status: number, headers: Record<string, string | string[] | undefined>, html: string): boolean {
  if (headers["cf-mitigated"]) return true;
  const head = html.slice(0, 60000);
  const title = /<title[^>]*>([^<]{0,200})/i.exec(head)?.[1]?.trim().toLowerCase() ?? "";
  if (/^(?:just a moment|attention required|access denied|security check|are you a robot|verify(?:ing)? you are (?:a )?human|please verify|one more step|pardon our interruption|request blocked|captcha)/.test(title)) return true;
  if (/challenge-platform|cf-browser-verification|captcha-delivery\.com|_incapsula_resource|px-captcha|perimeterx|geo\.captcha-delivery|hcaptcha\.com\/1\/api|recaptcha\/api\.js\?render/.test(head.toLowerCase()) && (status === 403 || status === 429 || status === 503 || head.length < 20000)) return true;
  return false;
}

const APP_TYPES = /^application\/(?:vnd\.android\.package-archive|x-msdownload|x-msdos-program|x-dosexec|x-msi|x-ms-installer|java-archive|x-java-archive|x-apple-diskimage|x-sh|x-bat|hta)$/;

// The page a soft redirect sends on to: <meta http-equiv="refresh" content="0;url=…">, or a near-empty page whose script only sets
// location. Scam links often bounce through one of these so a quick look sees a harmless first page.
function softRedirect(html: string, base: URL): URL | null {
  const meta = /<meta[^>]{0,300}http-equiv\s*=\s*["']?refresh["']?[^>]{0,300}>/i.exec(html.slice(0, 20000))?.[0];
  const fromMeta = meta ? /content\s*=\s*["'][^"']*?url\s*=\s*['"]?([^"'>\s]+)/i.exec(meta)?.[1] : undefined;
  let target = fromMeta;
  if (!target && html.length < 6000) {
    target = /(?:window\.|document\.|top\.|self\.)?location(?:\.href)?\s*=\s*["'`]([^"'`]{4,2000})["'`]|location\.(?:replace|assign)\(\s*["'`]([^"'`]{4,2000})["'`]\s*\)/i.exec(html)?.slice(1).find(Boolean);
  }
  if (!target) return null;
  try {
    const next = new URL(target.replace(/&amp;/g, "&"), base);
    return next.protocol === "http:" || next.protocol === "https:" ? next : null;
  } catch {
    return null;
  }
}

async function land(start: URL, lang: string, ua: string): Promise<Landed> {
  const hops: string[] = [start.href];
  let url = start;
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let soft = 0;
  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const vetted = vetUrl(url);
    if (!vetted) return { final: url, hops, status: 0, type: "", html: null, download: false, failed: true, framable: false, walled: false };
    url.hash = "";
    let res;
    try {
      res = await requestOnce(url, vetted.allowLoopback, "text/html,application/xhtml+xml,*/*;q=0.8", signal, { "User-Agent": ua, "Accept-Language": `${lang},en;q=0.7`, "Upgrade-Insecure-Requests": "1" });
    } catch {
      return { final: url, hops, status: 0, type: "", html: null, download: false, failed: true, framable: false, walled: false };
    }
    const status = res.statusCode ?? 0;
    if (status >= 300 && status < 400 && res.headers.location) {
      res.destroy();
      try {
        url = new URL(res.headers.location, url);
      } catch {
        return { final: url, hops, status, type: "", html: null, download: false, failed: true, framable: false, walled: false };
      }
      hops.push(url.href);
      continue;
    }
    const type = String(res.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    const disposition = String(res.headers["content-disposition"] ?? "");
    const named = /filename\*?=(?:UTF-8'')?["']?([^"';]+)/i.exec(disposition)?.[1] ?? "";
    const download = APP_TYPES.test(type) || /\.(?:apk|apks|xapk|exe|scr|msi|bat|cmd|jar|vbs|ps1|hta|dmg|pkg)$/i.test(named) || (/attachment/i.test(disposition) && !type.includes("html"));
    if (download || !(type.includes("html") || type === "" || type === "text/plain")) {
      res.destroy();
      return { final: url, hops, status, type, html: null, download, failed: status >= 400, framable: false, walled: false };
    }
    const charset = /charset=["']?([\w.:-]+)/i.exec(String(res.headers["content-type"] ?? ""))?.[1] ?? null;
    const { body } = await readCapped(res, PAGE_MAX, signal).catch(() => ({ body: Buffer.alloc(0), truncated: true }));
    const html = decodeHtml(body, charset);
    const next = soft < 2 && status < 400 ? softRedirect(html, url) : null;
    if (next && next.href !== url.href) {
      soft++;
      url = next;
      hops.push(url.href);
      continue;
    }
    const walled = walledPage(status, res.headers, html);
    return { final: url, hops, status, type: type || "text/html", html, download: false, failed: status >= 400 && !walled, framable: !walled && framable(res.headers["x-frame-options"], res.headers["content-security-policy"]), walled };
  }
  return { final: url, hops, status: 0, type: "", html: null, download: false, failed: true, framable: false, walled: false };
}

// ----- Looking at the page -----

const SECRET_FIELD = /card.?num|cc-?(?:num|csc|exp)|\bcvv|\bcvc|security code|expir|\botp\b|one.?time|verification code|\bpin\b|mpin|upi|aadhaa?r|\bpan\b|\bssn\b|social security|tax file|\btfn\b|bank.?account|account.?number|\bifsc\b|\bbsb\b|routing|seed|mnemonic|recovery phrase|secret phrase|private key|wallet phrase/i;

function pageSignals(doc: Document, html: string, url: URL): Signal[] {
  const out: Signal[] = [];
  const host = url.hostname.toLowerCase();
  const site = siteOf(host);
  const inputs = [...doc.querySelectorAll("input, textarea, select")];
  const password = inputs.some((i) => (i.getAttribute("type") ?? "").toLowerCase() === "password");
  const secrets = inputs.some((i) => {
    const words = ["name", "id", "placeholder", "aria-label", "autocomplete", "title"].map((a) => i.getAttribute(a) ?? "").join(" ");
    return SECRET_FIELD.test(words) || /cc-number|cc-csc|one-time-code/.test(i.getAttribute("autocomplete") ?? "");
  });
  // Whose name the page puts on itself: its title, its site name, its first heading, its logo's words.
  const heading = [doc.title, doc.querySelector('meta[property="og:site_name"]')?.getAttribute("content"), doc.querySelector("h1")?.textContent, doc.querySelector("img[alt*='logo' i]")?.getAttribute("alt"), ...[...doc.querySelectorAll("img[alt]")].slice(0, 6).map((i) => i.getAttribute("alt"))]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 1500);
  const posing = BRANDS.find((b) => b.title?.test(heading) && !brandOwns(host, b.name));
  if (posing && (password || secrets)) out.push({ code: "fakeLogin", weight: 8, brand: posing.name, host: site });
  else if (password || secrets) out.push({ code: "secrets", weight: url.protocol === "http:" ? 3 : 1, host: site });
  if (url.protocol === "http:" && (password || secrets)) out.push({ code: "insecure", weight: 4, host });
  // Where what's typed goes: a form that sends to another website, or a script that hands it to a Telegram bot or a Discord
  // webhook (how most phishing kits collect what they catch).
  const bot = /api\.telegram\.org\/bot|discord(?:app)?\.com\/api\/webhooks|hooks\.slack\.com\/services/i.test(html);
  const away = [...doc.querySelectorAll("form[action]")].some((f) => {
    try {
      const to = new URL(f.getAttribute("action") ?? "", url);
      return (to.protocol === "http:" || to.protocol === "https:") && siteOf(to.hostname) !== site && f.querySelector("input[type=password], input[name*=pass i], input[name*=card i], input[name*=otp i]");
    } catch {
      return false;
    }
  });
  if (bot) out.push({ code: "sendsAway", weight: password || secrets ? 7 : 4, host: site });
  else if (away) out.push({ code: "sendsAway", weight: 4, host: site });
  // Tricks: hidden code, a page that fights being looked at, a countdown to "your account is blocked", a crypto drainer.
  let tricks = 0;
  if (/eval\s*\(\s*(?:atob|unescape|decodeURIComponent|String\.fromCharCode)\s*\(/i.test(html) || /document\.write\s*\(\s*(?:unescape|atob)\s*\(/i.test(html)) tricks += 1.5;
  if ((html.match(/\\x[0-9a-f]{2}/gi)?.length ?? 0) > 400) tricks += 1;
  if (/oncontextmenu\s*=\s*["']\s*return false/i.test(html) || /(?:keyCode|which)\s*===?\s*123\b/.test(html) || /setInterval\([^)]{0,80}debugger/.test(html)) tricks += 1;
  const text = (doc.body?.textContent ?? "").replace(/\s+/g, " ").slice(0, 20000);
  if (/connect (?:your )?wallet/i.test(text) && /\b(?:claim|airdrop|reward|mint)\b/i.test(text)) tricks += 2;
  if (/\b(?:expires?|blocked|suspended|deactivated|closed)\b[^.]{0,40}\b(?:in|within)\s+\d+\s*(?:min|minutes|hours|hrs)\b/i.test(text)) tricks += 1;
  const words = scamScore(scamSignals([doc.title ?? "", text.slice(0, 4000)]));
  if (words >= 4) tricks += 1.5;
  if (tricks >= 1.5) out.push({ code: "pageSigns", weight: Math.min(4, Math.round(tricks)), host: site });
  return out;
}

// ----- The safe view -----

const BLOCK: Record<string, ReaderTag> = { p: "p", h1: "h2", h2: "h2", h3: "h3", h4: "h4", h5: "h4", h6: "h4", ul: "ul", ol: "ol", li: "li", blockquote: "blockquote", pre: "pre", figure: "figure", figcaption: "figcaption", table: "table", tr: "tr", th: "th", td: "td", hr: "hr", br: "br" };
const INLINE: Record<string, ReaderTag> = { code: "code", kbd: "code", samp: "code", strong: "strong", b: "strong", em: "em", i: "em", cite: "em", dfn: "em", s: "s", del: "s", strike: "s", sub: "sub", sup: "sup", mark: "mark" };
const DROP = new Set(["script", "style", "noscript", "object", "embed", "form", "input", "button", "select", "textarea", "svg", "canvas", "video", "audio", "template", "link", "meta", "head", "title", "map", "area", "dialog", "math"]);

function youtubeId(url: URL): string | null {
  const host = url.hostname.replace(/^(?:www|m|music)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else id = /^\/(?:shorts|embed|live|v)\/([^/?#]+)/.exec(url.pathname)?.[1] ?? null;
  }
  return id && /^[\w-]{6,20}$/.test(id) ? id : null;
}

function imageSource(el: Element, base: URL): { src: string; w?: number; h?: number } | null {
  const attr = (n: string) => el.getAttribute(n) ?? "";
  // The largest picture a srcset offers up to 1600 wide, else the lazy-loading attributes, else src.
  let pick = "";
  const set = attr("srcset") || attr("data-srcset");
  if (set) {
    const options = set.split(/,\s+/).map((part) => {
      const [u, size] = part.trim().split(/\s+/);
      return { u, n: size ? parseFloat(size) : 1 };
    });
    options.sort((a, b) => a.n - b.n);
    pick = (options.filter((o) => o.n <= 1600).pop() ?? options[0])?.u ?? "";
  }
  pick ||= attr("data-src") || attr("data-original") || attr("data-lazy-src") || attr("src");
  if (!pick || pick.startsWith("data:")) return null;
  let url: URL;
  try {
    url = new URL(pick, base);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const w = parseInt(attr("width"), 10);
  const h = parseInt(attr("height"), 10);
  // Spacers and tracking pixels.
  if ((w && w < 24) || (h && h < 24)) return null;
  return { src: url.href, w: w || undefined, h: h || undefined };
}

function toNodes(root: Element, base: URL): ReaderNode[] {
  let count = 0;
  let images = 0;
  const walk = (node: Node, pre: boolean): ReaderNode[] => {
    if (count > MAX_NODES) return [];
    if (node.nodeType === 3) {
      const text = node.textContent ?? "";
      if (pre) return text ? [text] : [];
      const flat = text.replace(/\s+/g, " ");
      return flat ? [flat] : [];
    }
    if (node.nodeType !== 1) return [];
    const el = node as Element;
    const tag = el.tagName.toLowerCase();
    if (DROP.has(tag)) return [];
    const kids = () => [...el.childNodes].flatMap((c) => walk(c, pre || tag === "pre"));
    count++;
    if (tag === "iframe") {
      try {
        const id = youtubeId(new URL(el.getAttribute("src") ?? "", base));
        return id ? [{ t: "yt", id }] : [];
      } catch {
        return [];
      }
    }
    if (tag === "img") {
      const img = images < MAX_IMAGES ? imageSource(el, base) : null;
      if (!img) return [];
      images++;
      return [{ t: "img", src: imageAddress(img.src), alt: (el.getAttribute("alt") ?? "").slice(0, 300), w: img.w, h: img.h }];
    }
    if (tag === "picture") {
      const img = el.querySelector("img");
      return img ? walk(img, pre) : [];
    }
    if (tag === "a") {
      const inner = kids();
      try {
        const to = new URL(el.getAttribute("href") ?? "", base);
        if ((to.protocol === "https:" || to.protocol === "http:") && inner.length) return [{ t: "a", href: to.href, c: inner }];
      } catch {
        // Not a link to follow: its words stay.
      }
      return inner;
    }
    if (tag === "dt") return [{ t: "p", c: [{ t: "strong", c: kids() }] }];
    if (tag === "dd") return [{ t: "p", c: kids() }];
    const block = BLOCK[tag];
    if (block) {
      if (block === "br" || block === "hr") return [{ t: block }];
      const c = kids();
      if (!c.length && block !== "td" && block !== "th") return [];
      if ((block === "p" || block === "li") && c.every((n) => typeof n === "string" && !n.trim())) return [];
      return [{ t: block, c }];
    }
    const inline = INLINE[tag];
    if (inline) {
      const c = kids();
      return c.length ? [{ t: inline, c }] : [];
    }
    // Everything else (div, section, span, thead…) gives up its children and goes.
    return kids();
  };
  return [...root.childNodes].flatMap((c) => walk(c, false));
}

function meta(doc: Document, ...names: string[]): string {
  for (const n of names) {
    const v = doc.querySelector(`meta[property="${n}"], meta[name="${n}"]`)?.getAttribute("content");
    if (v && v.trim()) return v.trim();
  }
  return "";
}

function textOf(nodes: ReaderNode[]): string {
  return nodes.map((n) => (typeof n === "string" ? n : n.c ? textOf(n.c) : "")).join(" ");
}

// A page made to stop whoever reads it: tags opened inside one another by the hundred thousand, which every step after this would
// climb down one at a time (sixty thousand held the server for three seconds). No real page goes a fraction as deep. Counted in one
// pass over the text, before anything is built from it.
const DEEPEST = 1500;
const ALONE = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
  // And those a browser closes by itself when the next one opens, which older pages leave open all the way down.
  "p", "li", "dt", "dd", "tr", "td", "th", "thead", "tbody", "tfoot", "option", "optgroup"]);
export function tooDeep(html: string): boolean {
  let depth = 0;
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]{0,40})/g)) {
    if (ALONE.has(m[2].toLowerCase())) continue;
    if (m[1]) depth = Math.max(0, depth - 1);
    else if (++depth > DEEPEST) return true;
  }
  return false;
}

type Read = Omit<LinkView, "check" | "url" | "host" | "frame" | "frameRun"> & { signals: Signal[] };

// What the page says about itself, and the findings on it. With `reader`, also its words for Parley's reading view (only
// needed when the page can't be shown as the website draws it).
function readPage(html: string, url: URL, reader: boolean): Read {
  const { document } = parseHTML(tooDeep(html) ? "<!doctype html><html><body></body></html>" : html);
  const doc = document as unknown as Document;
  const signals = pageSignals(doc, html, url);
  const title = (meta(doc, "og:title", "twitter:title") || doc.title || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const site = (meta(doc, "og:site_name", "application-name") || "").slice(0, 120);
  const excerpt = meta(doc, "og:description", "description", "twitter:description").replace(/\s+/g, " ").slice(0, 400);
  let image: string | null = null;
  const og = meta(doc, "og:image", "og:image:url", "twitter:image");
  if (og) {
    try {
      const u = new URL(og, url);
      if (u.protocol === "https:" || u.protocol === "http:") image = imageAddress(u.href);
    } catch {
      // No picture.
    }
  }
  const lang = (doc.documentElement?.getAttribute("lang") ?? "").slice(0, 16) || null;
  const published = meta(doc, "article:published_time", "og:published_time", "date", "pubdate") || null;
  const base: Read = { kind: "page", title, site, byline: "", published, excerpt, image, lang, dir: null, minutes: 0, blocks: null, video: null, live: false, signals };
  if (!reader) return base;
  let article: ReturnType<Readability<string>["parse"]> = null;
  try {
    article = new Readability(doc, { charThreshold: 400, maxElemsToParse: 30000, keepClasses: false }).parse();
  } catch {
    article = null;
  }
  if (!article?.content || (article.length ?? 0) < 400) return base;
  const { document: body } = parseHTML(`<!doctype html><html><body>${article.content}</body></html>`);
  const blocks = toNodes(body.body as unknown as Element, url);
  const words = textOf(blocks).trim();
  const count = words.split(/\s+/).length + Math.round((words.match(/[぀-ヿ㐀-鿿가-힯]/g)?.length ?? 0) / 2);
  if (!blocks.length || count < 60) return base;
  return {
    ...base,
    kind: "article",
    title: title || (article.title ?? "").slice(0, 300),
    site: site || (article.siteName ?? "").slice(0, 120),
    byline: (article.byline ?? "").replace(/\s+/g, " ").trim().slice(0, 160),
    published: base.published ?? article.publishedTime ?? null,
    dir: article.dir === "rtl" ? "rtl" : article.dir === "ltr" ? "ltr" : null,
    lang: base.lang ?? article.lang ?? null,
    minutes: Math.max(1, Math.round(count / 230)),
    blocks,
  };
}

// ----- The website as it looks -----

// The page as the website draws it: its own HTML and styles, its pictures and fonts loaded from the site as a browser would,
// with every script, frame, plug-in and form action taken out. It is served from app/api/link/frame into a sandboxed frame
// with no origin of its own, under a policy that runs only Parley's small script below (by its nonce). So the page looks
// like the website, but nothing of the site's runs, nothing typed into it can be sent, and it can't reach Parley.
//
// Parley's script (FRAME_SCRIPT) does what the site's own code would have done to show the page: it fills pictures that
// wait for a script to load them, shows parts that wait for a script to fade them in, puts away cookie banners that only a
// script could close, and lets the page scroll. A link tapped in it, and a form, are handed to the Parley browser.
//
// A page the check found nothing wrong with is also kept a second way, with the site's own code left in (`run`), so it looks
// and moves as the website does: its pictures that a script loads, its slideshows, its animations and its videos. It runs in
// the same sandbox, with no origin of its own, so it still can't reach Parley, its cookies or what Parley keeps, can't move
// Parley's page, open windows or send a form. Parley's first script (RUN_SHIM) gives it what a page in that sandbox lacks: the
// page's own address in the address bar (so the site's code finds itself on the page it drew), and storage and cookies kept
// in memory (they would otherwise stop its code at the first line that uses them). A site whose code leaves for its own
// address anyway is shown the first way instead (link-browser.tsx).

type Snapshot = { html: string; nonce: string; at: number; run: boolean };
const g2 = globalThis as typeof globalThis & { __parleyFrames?: Map<string, Snapshot> };
const frames = (g2.__parleyFrames ??= new Map());
const FRAME_MS = 20 * 60_000;

export function frameSnapshot(id: string): Snapshot | null {
  const kept = frames.get(id);
  if (!kept || Date.now() - kept.at > FRAME_MS) return null;
  return kept;
}

function keepFrame(html: string, nonce: string, run: boolean): string {
  const id = randomBytes(18).toString("base64url");
  frames.set(id, { html, nonce, at: Date.now(), run });
  // At most 80 pages (each page is kept both ways), about 80 MB at worst, the oldest let go first.
  while (frames.size > 80) frames.delete(frames.keys().next().value as string);
  for (const [k, v] of frames) if (Date.now() - v.at > FRAME_MS) frames.delete(k);
  return `/api/link/frame?id=${id}`;
}

const FRAME_SCRIPT = `(() => {
  const post = (data) => parent.postMessage(Object.assign({ parley: "" }, data), "*");
  const page = document.baseURI.split("#")[0];
  const run = !!window.__parleyRun;
  // Said first, so the Parley browser knows this is still its copy of the page (and not the site having left for itself).
  post({ parley: "hello" });
  const fix = () => {
    // Pictures that wait for a script: data-src and the like become src.
    for (const img of document.querySelectorAll("img, source")) {
      for (const [from, to] of [["data-src", "src"], ["data-lazy-src", "src"], ["data-original", "src"], ["data-srcset", "srcset"], ["data-lazy-srcset", "srcset"]]) {
        const v = img.getAttribute(from);
        if (v && (!img.getAttribute(to) || /^data:|placeholder|blank|spacer|lazy/i.test(img.getAttribute(to)))) img.setAttribute(to, v);
      }
      if (img.loading === "lazy") img.loading = "eager";
    }
    for (const el of document.querySelectorAll("[data-bg], [data-background-image], [data-bg-src]")) {
      const v = el.getAttribute("data-bg") || el.getAttribute("data-background-image") || el.getAttribute("data-bg-src");
      if (v && !el.style.backgroundImage) el.style.backgroundImage = "url(" + JSON.stringify(v) + ")";
    }
    // A picture kept in <noscript> for browsers without scripts, beside an empty placeholder.
    for (const ns of document.querySelectorAll("noscript")) {
      const t = document.createElement("template");
      t.innerHTML = ns.textContent || "";
      const img = t.content.querySelector("img");
      const prev = ns.previousElementSibling;
      if (img && prev && prev.tagName === "IMG" && (!prev.getAttribute("src") || /^data:/.test(prev.getAttribute("src")))) prev.replaceWith(img);
    }
    // Parts a script would have faded in.
    for (const el of document.querySelectorAll("[data-aos], [data-sal], [data-w-id], [data-framer-appear-id], [data-scroll], [data-animate], [data-animation], [data-sr-id], .wow, [style*=opacity]")) {
      const cs = getComputedStyle(el);
      if (parseFloat(cs.opacity) < 0.05 && cs.visibility !== "hidden") { el.style.setProperty("opacity", "1", "important"); el.style.setProperty("transform", "none", "important"); }
      if (cs.visibility === "hidden" && el.classList.contains("wow")) el.style.setProperty("visibility", "visible", "important");
    }
    // Cookie banners and loading covers that only a script could close.
    const w = innerWidth, h = innerHeight;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") continue;
      const name = (el.id + " " + el.className).toString().toLowerCase();
      const r = el.getBoundingClientRect();
      const banner = /cookie|consent|gdpr|onetrust|cmp-|cc-window|privacy-banner|truste/.test(name);
      const cover = r.width >= w * 0.9 && r.height >= h * 0.9 && /load|preload|spinner|splash|overlay|modal|popup|newsletter/.test(name);
      if (banner || cover) el.style.setProperty("display", "none", "important");
    }
    for (const el of [document.documentElement, document.body]) {
      if (el && getComputedStyle(el).overflowY === "hidden") el.style.setProperty("overflow-y", "auto", "important");
    }
  };
  // The Parley browser shows the page once its styles are in (or after three seconds), as a browser paints it.
  let told = false;
  const ready = () => { if (!told) { told = true; post({ parley: "ready" }); } };
  // With the site's own code running, its code loads the pictures and fades things in: Parley's fixes wait a few seconds and
  // then only touch what is still blank, so they never fight the site's own animation.
  const settle = () => (run ? setTimeout(fix, 2500) : fix());
  const start = () => {
    settle();
    const sheets = [...document.querySelectorAll("link[rel~=stylesheet]")].filter((l) => !l.sheet);
    let left = sheets.length;
    if (!left) return ready();
    for (const l of sheets) { const done = () => { if (--left <= 0) ready(); }; l.addEventListener("load", done); l.addEventListener("error", done); }
    setTimeout(ready, 3000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  addEventListener("load", () => { settle(); ready(); });
  // A link goes to the Parley browser, which checks it and opens it there. A link within the page scrolls to its place.
  addEventListener("click", (e) => {
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (a) {
      const href = a.href;
      // A link that is only a hook for the site's own code (javascript:, an empty #) is left to that code.
      if (!/^https?:/i.test(href)) { if (!run) e.preventDefault(); return; }
      e.preventDefault();
      const [base, hash] = href.split("#");
      if (base === page && hash !== undefined) {
        const to = document.getElementById(decodeURIComponent(hash)) || document.getElementsByName(decodeURIComponent(hash))[0];
        if (to) to.scrollIntoView({ behavior: "smooth" });
        else if (!hash) scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      post({ parley: "link", href });
      return;
    }
    const button = e.target instanceof Element ? e.target.closest("button, input[type=submit], input[type=image]") : null;
    if (button && button.closest("form")) { e.preventDefault(); post({ parley: "form" }); }
  }, true);
  addEventListener("submit", (e) => { e.preventDefault(); post({ parley: "form" }); }, true);
  // A link the pointer rests on, or presses, is fetched ahead by the Parley browser, so it opens at once.
  let rest = 0;
  const warm = (e, wait) => {
    clearTimeout(rest);
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    const href = a && typeof a.href === "string" ? a.href : "";
    if (!/^https?:/i.test(href) || href.split("#")[0] === page) return;
    rest = setTimeout(() => post({ parley: "warm", href }), wait);
  };
  addEventListener("pointerover", (e) => warm(e, 140), { passive: true });
  addEventListener("pointerdown", (e) => warm(e, 0), { passive: true, capture: true });
})();`;

const STRIP_TAGS = "script, iframe, frame, frameset, object, embed, applet, portal, base, meta[http-equiv], link[rel~=preload], link[rel~=modulepreload], link[rel~=prefetch], link[rel~=prerender], link[rel~=manifest], link[rel~=serviceworker], link[rel~=import]";
// With the site's code left in: only what would act outside the sandbox or replace Parley's base, policy or address.
const STRIP_RUN = "frameset, object, embed, applet, portal, base, meta[http-equiv], link[rel~=manifest], link[rel~=serviceworker], link[rel~=import]";

// What a page with its own code running needs first, in a sandbox with no origin: the site's own address in the address bar
// (the same origin's, only the path, which is all the sandbox allows), storage and cookies that live in memory, and no
// database (code that finds none goes without; code that finds one in this sandbox stops on its first use).
const RUN_SHIM = (path: string) => `(() => {
  window.__parleyRun = true;
  try { history.replaceState(history.state, "", location.protocol + "//" + location.host + ${JSON.stringify(path)}); } catch (e) {}
  const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => void m.set(String(k), String(v)), removeItem: (k) => void m.delete(String(k)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
  for (const name of ["localStorage", "sessionStorage"]) { try { void window[name]; } catch (e) { try { Object.defineProperty(window, name, { value: memory(), configurable: true }); } catch (e2) {} } }
  try { void document.cookie; } catch (e) { const jar = new Map(); try { Object.defineProperty(document, "cookie", { configurable: true, get: () => [...jar].map(([k, v]) => k + "=" + v).join("; "), set: (v) => { const p = String(v).split(";")[0]; const i = p.indexOf("="); if (i > 0) jar.set(p.slice(0, i).trim(), p.slice(i + 1).trim()); } }); } catch (e2) {} }
  try { void window.indexedDB; } catch (e) {}
  try { if (!window.indexedDB || (() => { try { indexedDB.open("parley-probe"); return false; } catch (e) { return true; } })()) Object.defineProperty(window, "indexedDB", { value: undefined, configurable: true }); } catch (e) {}
})();`;

// The page, made safe to draw, or null when it is only a shell its code would fill. `run`: the site's own code is left in.
function snapshot(html: string, url: URL, run = false): string | null {
  let doc: Document;
  if (tooDeep(html)) return null;
  try {
    doc = parseHTML(html).document as unknown as Document;
  } catch {
    return null;
  }
  if (!doc.documentElement || !doc.body) return null;
  for (const el of [...doc.querySelectorAll(run ? STRIP_RUN : STRIP_TAGS)]) el.remove();
  for (const el of [...doc.querySelectorAll("*")]) {
    // A picture, a style sheet or a plain script asked for with CORS comes from a page with no origin here, which a site's
    // CDN that answers only its own origin refuses: the picture is then missing. Asked for plainly, it loads as it would in a
    // browser (a check of its contents, which needs CORS, goes with it). A module script always asks with CORS, so it keeps both.
    const tag = el.tagName.toLowerCase();
    const plainFetch = tag === "img" || tag === "source" || tag === "video" || tag === "audio" || (tag === "link" && /\bstylesheet\b/i.test(el.getAttribute("rel") ?? "")) || (tag === "script" && (el.getAttribute("type") ?? "").toLowerCase() !== "module");
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase().replace(/[\s\u0000-\u001f]+/g, "");
      if (run) {
        if (name === "formaction" || name === "ping" || name === "http-equiv" || (plainFetch && (name === "crossorigin" || name === "integrity"))) el.removeAttribute(attr.name);
        continue;
      }
      if (name.startsWith("on") || name === "integrity" || name === "crossorigin" || name === "nonce" || name === "srcdoc" || name === "formaction" || name === "ping" || name === "http-equiv") el.removeAttribute(attr.name);
      else if ((name === "href" || name === "src" || name === "action" || name === "xlink:href" || name === "data" || name === "poster") && (value.startsWith("javascript:") || value.startsWith("vbscript:") || value.startsWith("data:text/html"))) el.removeAttribute(attr.name);
    }
  }
  // An empty shell: its code would draw it ("Loading…", or a note asking for JavaScript). Words, or a few words beside a
  // picture or a field, say there is a page to show (a small sign-in page is one, and is shown, with its form switched off).
  const hidden = [...doc.body.querySelectorAll("noscript, template, style")].reduce((n, el) => n + (el.textContent ?? "").replace(/\s+/g, " ").trim().length, 0);
  const text = (doc.body.textContent ?? "").replace(/\s+/g, " ").trim().length - hidden;
  const pictures = doc.body.querySelectorAll("img[src], img[data-src], picture").length;
  const fields = doc.body.querySelectorAll("input:not([type=hidden]), textarea, button").length;
  if (text < 80 && !(text >= 15 && (pictures > 0 || fields > 0))) return null;
  const nonce = randomBytes(16).toString("base64");
  const head = doc.head ?? doc.documentElement.insertBefore(doc.createElement("head"), doc.body);
  for (const m of [...head.querySelectorAll("meta[charset]")]) m.remove();
  const charset = doc.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  const base = doc.createElement("base");
  base.setAttribute("href", url.href);
  const script = doc.createElement("script");
  script.setAttribute("nonce", nonce);
  script.textContent = FRAME_SCRIPT;
  head.insertBefore(script, head.firstChild);
  if (run) {
    const shim = doc.createElement("script");
    shim.setAttribute("nonce", nonce);
    shim.textContent = RUN_SHIM(url.pathname + url.search);
    head.insertBefore(shim, head.firstChild);
  }
  head.insertBefore(base, head.firstChild);
  head.insertBefore(charset, head.firstChild);
  const out = "<!doctype html>\n" + doc.documentElement.outerHTML;
  return keepFrame(out, nonce, run);
}

// ----- Reports, lists and the site's age -----

const ageCache = new Map<string, { at: number; created: number | null }>();

// When the website was registered, from RDAP (the registries' public record). Null when the registry doesn't say.
const ageAsking = new Map<string, Promise<number | null>>();
function registered(site: string): Promise<number | null> {
  const kept = ageCache.get(site);
  if (kept && Date.now() - kept.at < 24 * 3_600_000) return Promise.resolve(kept.created);
  let asking = ageAsking.get(site);
  if (!asking) {
    asking = askRegistry(site).finally(() => ageAsking.delete(site));
    ageAsking.set(site, asking);
  }
  return asking;
}
async function askRegistry(site: string): Promise<number | null> {
  let created: number | null = null;
  try {
    let url = new URL(`https://rdap.org/domain/${encodeURIComponent(site)}`);
    const signal = AbortSignal.timeout(3500);
    for (let hop = 0; hop < 4; hop++) {
      const vetted = vetUrl(url);
      if (!vetted) break;
      const res = await requestOnce(url, vetted.allowLoopback, "application/rdap+json, application/json", signal);
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.destroy();
        url = new URL(res.headers.location, url);
        continue;
      }
      if (status !== 200) {
        res.destroy();
        break;
      }
      const { body } = await readCapped(res, 256 * 1024, signal);
      const data = JSON.parse(body.toString("utf8")) as { events?: { eventAction?: string; eventDate?: string }[] };
      const at = data.events?.find((e) => e.eventAction === "registration")?.eventDate;
      created = at ? Date.parse(at) || null : null;
      break;
    }
  } catch {
    created = null;
  }
  ageCache.set(site, { at: Date.now(), created });
  if (ageCache.size > 5000) ageCache.delete(ageCache.keys().next().value as string);
  return created;
}

// What Safe Browsing said of each address, kept half an hour: a site's pages are looked at again as the person moves through
// it, and each page asks about the same addresses.
const listedCache = new Map<string, { at: number; listed: boolean }>();
const LISTED_MS = 30 * 60_000;

const listedAsking = new Map<string, Promise<boolean>>();
function safeBrowsing(all: string[]): Promise<boolean> {
  const id = all.join(" ");
  let asking = listedAsking.get(id);
  if (!asking) {
    asking = askSafeBrowsing(all).finally(() => listedAsking.delete(id));
    listedAsking.set(id, asking);
  }
  return asking;
}
async function askSafeBrowsing(all: string[]): Promise<boolean> {
  const key = process.env.PARLEY_SAFE_BROWSING_KEY;
  if (!key) return false;
  const now = Date.now();
  const kept = all.map((u) => listedCache.get(u)).filter((k) => k && now - k.at < LISTED_MS);
  if (kept.some((k) => k!.listed)) return true;
  const urls = all.filter((u) => {
    const k = listedCache.get(u);
    return !k || now - k.at >= LISTED_MS;
  });
  if (urls.length === 0) return false;
  try {
    const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(3000),
      body: JSON.stringify({
        client: { clientId: "parley", clientVersion: "1.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: urls.slice(0, 10).map((url) => ({ url })),
        },
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { matches?: { threat?: { url?: string } }[] };
    const hit = new Set((data.matches ?? []).map((m) => m.threat?.url ?? ""));
    for (const u of urls.slice(0, 10)) listedCache.set(u, { at: Date.now(), listed: hit.has(u) });
    if (listedCache.size > 5000) listedCache.delete(listedCache.keys().next().value as string);
    return !!data.matches?.length;
  } catch {
    return false;
  }
}

// What a slow lookup has said by `ms`, or `fallback`. The lookup carries on and keeps its answer for the next page.
function within<T>(work: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    void work.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

// Big, well-known sites a public list or a few reports must never mark as scams.
function wellKnown(host: string): boolean {
  if (BRANDS.some((b) => b.domains.some((d) => host === d || host.endsWith(`.${d}`)))) return true;
  return /(?:^|\.)(?:google\.[a-z.]+|youtube\.com|wikipedia\.org|github\.com|x\.com|twitter\.com|linkedin\.com|reddit\.com|spotify\.com|zoom\.us|yahoo\.com|bing\.com|bbc\.co\.uk|bbc\.com|nytimes\.com|theguardian\.com|abc\.net\.au|ndtv\.com|thehindu\.com|timesofindia\.indiatimes\.com|stackoverflow\.com|medium\.com|gov\.au|gov\.in|nic\.in)$/.test(host);
}

const REPORTS_TO_WARN = 3;

async function reportCount(site: string, viewer: string): Promise<{ count: number; mine: boolean }> {
  try {
    const rows = await all<{ reporter_id: string }>("SELECT reporter_id FROM link_reports WHERE site = ? AND at > ?", [site, Date.now() - 90 * 86_400_000]);
    return { count: rows.length, mine: rows.some((r) => r.reporter_id === viewer) };
  } catch {
    return { count: 0, mine: false };
  }
}

export async function reportLink(viewer: string, raw: string): Promise<boolean> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  const site = siteOf(url.hostname.toLowerCase());
  await run("INSERT INTO link_reports (site, reporter_id, at) VALUES (?, ?, ?) ON CONFLICT (site, reporter_id) DO UPDATE SET at = EXCLUDED.at", [site, viewer, Date.now()]);
  cache.clear();
  return true;
}

// ----- The whole look -----

function hostSignals(hops: string[]): Signal[] {
  // Every address on the way is looked at; a finding about the same thing is counted once, at its strongest.
  const best = new Map<string, Signal>();
  for (const hop of hops) {
    for (const s of addressSignals(hop)) {
      const key = `${s.code}:${s.brand ?? ""}`;
      const had = best.get(key);
      if (!had || had.weight < s.weight) best.set(key, s);
    }
  }
  return [...best.values()];
}

async function build(start: URL, lang: string, ua: string): Promise<Omit<LinkView, "check"> & { check: LinkCheck }> {
  void warmPhishList();
  const landed = await land(start, lang, ua);
  const final = landed.final;
  const host = final.hostname.toLowerCase();
  const signals = hostSignals(landed.hops);
  // A short link that turns out to lead somewhere ordinary is no longer a worry: where it leads is shown instead.
  const startSite = siteOf(start.hostname.toLowerCase());
  const finalSite = siteOf(host);
  const shortIdx = signals.findIndex((s) => s.code === "short");
  if (shortIdx >= 0 && !landed.failed && finalSite !== startSite) signals.splice(shortIdx, 1);
  if (finalSite !== startSite) signals.push({ code: "leadsTo", weight: landed.hops.length > 4 ? 1 : 0, host: domainToUnicode(host).replace(/^www\./, "") || host });
  if (start.protocol === "https:" && final.protocol === "http:") signals.push({ code: "insecure", weight: 2, host });
  let kind: ViewKind = "error";
  let read: Read | null = null;
  let frame: string | null = null;
  let frameRun: string | null = null;
  let live = false;
  const video = youtubeId(final) ?? youtubeId(start);
  if (landed.download) {
    kind = "file";
    if (!signals.some((s) => s.code === "app")) signals.push({ code: "app", weight: 6, host: finalSite });
  } else if (landed.walled) {
    // The site asked who is there instead of sending its page: nothing of that check page is shown or judged.
    kind = "page";
  } else if (landed.html !== null && !landed.failed) {
    // A site that lets itself be held is shown live, as itself, in the Parley browser; one that doesn't, as Parley's copy of
    // it, or in Parley's reading view when the page is only a shell its code would fill.
    live = landed.framable && !video;
    if (!live) frame = snapshot(landed.html, final);
    // The same page with its own code running, for when the check finds nothing wrong with it (link-browser.tsx).
    if (frame) frameRun = snapshot(landed.html, final, true);
    read = readPage(landed.html, final, !live && !frame);
    signals.push(...read.signals);
    kind = video ? "video" : read.kind;
  } else if (!landed.failed && /^image\//.test(landed.type)) {
    kind = "image";
  } else if (!landed.failed && landed.status === 200) {
    kind = "file";
  }
  const done: LinkCheck["done"] = ["address", "route"];
  if (read) done.push("page");
  // One finding of each kind, at its strongest (an insecure page found again on the page itself, with a password field).
  const strongest = new Map<string, Signal>();
  for (const s of signals) {
    const key = `${s.code}:${s.brand ?? ""}`;
    const had = strongest.get(key);
    if (!had || had.weight < s.weight) strongest.set(key, s);
  }
  const check: LinkCheck = { level: "unknown", signals: [...strongest.values()], done, final: final.href, hops: landed.hops.map((h) => new URL(h).hostname) };
  return {
    url: final.href,
    host: domainToUnicode(host).replace(/^www\./, "") || host,
    kind,
    title: read?.title ?? "",
    site: read?.site ?? "",
    byline: read?.byline ?? "",
    published: read?.published ?? null,
    excerpt: read?.excerpt ?? "",
    image: kind === "image" ? imageAddress(final.href) : (read?.image ?? null),
    lang: read?.lang ?? null,
    dir: read?.dir ?? null,
    minutes: read?.minutes ?? 0,
    blocks: read?.blocks ?? null,
    video,
    frame,
    frameRun,
    live,
    check,
  };
}

// The lists, the reports and the site's age, added to a look (each time: reports change, and the list may have loaded since).
async function finish(view: Omit<LinkView, "check"> & { check: LinkCheck }, viewer: string): Promise<LinkView> {
  const final = new URL(view.check.final);
  const host = final.hostname.toLowerCase();
  const site = siteOf(host);
  const signals = view.check.signals.filter((s) => s.code !== "listed" && s.code !== "reported" && s.code !== "young");
  const known = wellKnown(host);
  // The site's age and the public list are asked while the page itself is fetched (viewLink), and here waited on only a short
  // while: a registry that is slow to answer never holds the page back. What comes later is kept for the site's next page.
  const [created, listed, reports] = await Promise.all([
    known || sharedHost(host) || /^\d/.test(host) ? Promise.resolve(null) : within(registered(site), 700, null),
    known ? Promise.resolve(false) : within(safeBrowsing([...new Set([view.check.final, ...view.check.hops.map((h) => `https://${h}/`)])]), 1200, false),
    known ? Promise.resolve({ count: 0, mine: false }) : reportCount(site, viewer),
  ]);
  const onList = known ? false : view.check.hops.some((h) => onPhishList(h.toLowerCase(), siteOf(h.toLowerCase())) === true);
  if (listed || onList) signals.push({ code: "listed", weight: 10, host: site });
  if (reports.count >= REPORTS_TO_WARN || reports.mine) signals.push({ code: "reported", weight: reports.count >= REPORTS_TO_WARN ? 6 : 3, count: reports.count, host: site });
  if (created) {
    const days = Math.floor((Date.now() - created) / 86_400_000);
    if (days >= 0 && days < 30) signals.push({ code: "young", weight: days < 7 ? 4 : 3, count: Math.max(1, days), host: site });
  }
  const done = [...view.check.done, "reports" as const];
  signals.sort((a, b) => b.weight - a.weight);
  const reached = done.includes("page") || view.kind === "image" || view.kind === "file";
  return { ...view, check: { ...view.check, signals, done, level: verdictOf(signals, reached) } };
}

const inFlight = new Map<string, Promise<Omit<LinkView, "check"> & { check: LinkCheck }>>();

// The safe view of a link and its check, for the person `viewer`. Null when the link isn't a web address Parley will fetch.
// `ua` is the person's own browser, so the website sends the page it would send them (a phone's or a computer's).
export async function viewLink(viewer: string, raw: string, lang: string, agent: string | null): Promise<LinkView | null> {
  const ua = agent && /^Mozilla\/5\.0 /.test(agent) && agent.length < 400 ? agent : BROWSER_UA;
  const phone = /Mobi|Android|iPhone|iPad/i.test(ua);
  let start: URL;
  try {
    start = new URL(raw.trim());
  } catch {
    return null;
  }
  if (start.protocol !== "http:" && start.protocol !== "https:") return null;
  const key = `${lang}|${phone ? "phone" : "computer"}|${start.href}`;
  const kept = cache.get(key);
  let base = kept && Date.now() - kept.at < CACHE_MS ? kept.view : null;
  if (!base) {
    // The address alone is always known; a link the guard won't fetch (a private address, an odd port) is shown with that.
    if (!vetUrl(new URL(start.href))) {
      const signals = addressSignals(start.href);
      return { url: start.href, host: start.hostname, kind: "error", title: "", site: "", byline: "", published: null, excerpt: "", image: null, lang: null, dir: null, minutes: 0, blocks: null, video: null, frame: null, frameRun: null, live: false, check: { level: verdictOf(signals, false), signals, done: ["address"], final: start.href, hops: [start.hostname] } };
    }
    let pending = inFlight.get(key);
    if (!pending) {
      // The site's age and the public list are asked at once, beside the page: most links land on the site they name, so by
      // the time the page is in, both have usually answered (finish, above).
      const startHost = start.hostname.toLowerCase();
      if (!wellKnown(startHost)) {
        if (!sharedHost(startHost) && !/^\d/.test(startHost)) void registered(siteOf(startHost));
        void safeBrowsing([start.href, `https://${start.hostname}/`]);
      }
      pending = build(start, lang, ua).finally(() => inFlight.delete(key));
      inFlight.set(key, pending);
    }
    base = await pending;
    cache.set(key, { at: Date.now(), view: base });
    if (cache.size > 300) cache.delete(cache.keys().next().value as string);
  }
  return finish(base, viewer);
}
