// A look at a link, in any chat: is it pretending to be somewhere it isn't? Scam links usually borrow a bank's, a payment
// app's or a government office's name ("sbi-kyc-update.in", "paytm.refund-help.xyz"), use letters from another alphabet that
// look like ours ("pаypal.com" with a Cyrillic а), point at a bare number instead of a name, hide behind a link shortener, or
// sit on a free website builder under a name full of "verify" and "login".
//
// These are the rules read from the address alone. The browser runs them at once (the Parley browser shows them while the
// server looks further), and the server runs the same ones on every address the link passes through on its way, then adds
// what it learns from the page itself, the site's age and the scam lists (lib/server/link-view.ts). Each finding has a weight;
// together they make the verdict (verdictOf). A finding with no reason shown is not thereby safe.
//
// No imports: this file is also run on its own by the tests.

// What a finding is about. The words for each are thread.linkCheck.<code> (the server sends codes, never sentences).
export type SignalCode =
  | "lookalike"
  | "letters"
  | "number"
  | "short"
  | "app"
  | "userinfo"
  | "address"
  | "insecure"
  | "leadsTo"
  | "fakeLogin"
  | "secrets"
  | "sendsAway"
  | "young"
  | "listed"
  | "reported"
  | "pageSigns";

export type Signal = { code: SignalCode; weight: number; brand?: string; host?: string; count?: number };

export type LinkLevel = "safe" | "caution" | "danger" | "unknown";

// Kept for older callers: the strongest finding about the address, or null.
export type LinkRisk = { kind: "lookalike"; brand: string; host: string } | { kind: "letters" | "number" | "short" | "app"; host: string };

// Names scams borrow, with the domains that really are theirs. A host that mentions the name but isn't one of these (or under
// one) is a lookalike. `title` is how the name is written on a sign-in page, for the page check on the server.
export const BRANDS: ReadonlyArray<{ name: string; tokens: readonly string[]; domains: readonly string[]; title?: RegExp }> = [
  { name: "SBI", tokens: ["sbi", "onlinesbi", "yonosbi"], domains: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "onlinesbi.com", "sbicard.com", "yonobusiness.sbi", "sbi"], title: /\b(?:state bank of india|onlinesbi|yono sbi|sbi)\b/i },
  { name: "HDFC Bank", tokens: ["hdfc"], domains: ["hdfcbank.com", "hdfc.com", "hdfcbank.bank.in", "hdfclife.com", "hdfcergo.com"], title: /\bhdfc\b/i },
  { name: "ICICI Bank", tokens: ["icici"], domains: ["icicibank.com", "icici.bank.in", "iciciprulife.com", "icicilombard.com", "icicidirect.com"], title: /\bicici\b/i },
  { name: "Axis Bank", tokens: ["axisbank"], domains: ["axisbank.com", "axis.bank.in"], title: /\baxis bank\b/i },
  { name: "Kotak", tokens: ["kotak"], domains: ["kotak.com", "kotak.bank.in", "kotaksecurities.com"], title: /\bkotak\b/i },
  { name: "Paytm", tokens: ["paytm"], domains: ["paytm.com", "paytm.in", "paytmbank.com", "paytmmoney.com"], title: /\bpaytm\b/i },
  { name: "PhonePe", tokens: ["phonepe"], domains: ["phonepe.com"], title: /\bphonepe\b/i },
  { name: "Google", tokens: ["gpay", "googlepay", "gmail"], domains: ["google.com", "pay.google.com", "gpay.app.goo.gl", "gmail.com", "accounts.google.com"], title: /\b(?:google|gmail|google pay)\b/i },
  { name: "NPCI / UPI", tokens: ["npci", "bhim"], domains: ["npci.org.in", "bhimupi.org.in"], title: /\b(?:npci|bhim upi)\b/i },
  { name: "Aadhaar (UIDAI)", tokens: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in", "myaadhaar.uidai.gov.in"], title: /\b(?:uidai|aadhaa?r)\b/i },
  { name: "Income Tax", tokens: ["incometax", "itrefund"], domains: ["incometax.gov.in", "incometaxindia.gov.in"], title: /\bincome tax\b/i },
  { name: "EPFO", tokens: ["epfo"], domains: ["epfindia.gov.in", "epfo.gov.in"], title: /\bepfo\b/i },
  { name: "IRCTC", tokens: ["irctc"], domains: ["irctc.co.in", "irctc.com"], title: /\birctc\b/i },
  { name: "India Post", tokens: ["indiapost"], domains: ["indiapost.gov.in"], title: /\bindia post\b/i },
  { name: "Amazon", tokens: ["amazon"], domains: ["amazon.com", "amazon.in", "amazon.co.uk", "amazon.de", "amazon.com.au", "amazon.ca", "amazon.co.jp", "amazon.fr", "amazon.it", "amazon.es", "amazonpay.in", "amazon.ae", "amazon.sa", "amzn.to", "aws.amazon.com"], title: /\bamazon\b/i },
  { name: "Flipkart", tokens: ["flipkart"], domains: ["flipkart.com"], title: /\bflipkart\b/i },
  { name: "Apple", tokens: ["apple", "icloud"], domains: ["apple.com", "icloud.com", "apple.co"], title: /\b(?:apple id|apple account|icloud)\b/i },
  { name: "Microsoft", tokens: ["microsoft", "office365", "outlook"], domains: ["microsoft.com", "office.com", "live.com", "outlook.com", "microsoftonline.com", "office365.com"], title: /\b(?:microsoft|office 365|outlook)\b/i },
  { name: "PayPal", tokens: ["paypal"], domains: ["paypal.com", "paypal.me"], title: /\bpaypal\b/i },
  { name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"], title: /\bnetflix\b/i },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "whatsapp.net", "wa.me"], title: /\bwhatsapp\b/i },
  { name: "Facebook", tokens: ["facebook"], domains: ["facebook.com", "fb.com", "fb.me", "meta.com"], title: /\bfacebook\b/i },
  { name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"], title: /\binstagram\b/i },
  { name: "DHL", tokens: ["dhl"], domains: ["dhl.com", "dhl.de", "dhl.co.in"], title: /\bdhl\b/i },
  { name: "FedEx", tokens: ["fedex"], domains: ["fedex.com"], title: /\bfedex\b/i },
  { name: "Blue Dart", tokens: ["bluedart"], domains: ["bluedart.com"], title: /\bblue ?dart\b/i },
  { name: "Australia Post", tokens: ["auspost"], domains: ["auspost.com.au"], title: /\b(?:australia post|auspost)\b/i },
  { name: "Linkt", tokens: ["linkt"], domains: ["linkt.com.au"], title: /\blinkt\b/i },
  { name: "CommBank", tokens: ["commbank", "netbank"], domains: ["commbank.com.au", "netbank.com.au"], title: /\b(?:commbank|netbank|commonwealth bank)\b/i },
  { name: "Westpac", tokens: ["westpac"], domains: ["westpac.com.au", "westpac.co.nz"], title: /\bwestpac\b/i },
  { name: "ANZ", tokens: ["anzbank", "anz-"], domains: ["anz.com.au", "anz.com", "anz.co.nz"], title: /\banz (?:internet banking|bank|plus)\b/i },
  { name: "NAB", tokens: ["nabbank", "nab-"], domains: ["nab.com.au"], title: /\bnational australia bank\b/i },
  { name: "Telstra", tokens: ["telstra"], domains: ["telstra.com.au", "telstra.com"], title: /\btelstra\b/i },
  { name: "Optus", tokens: ["optus"], domains: ["optus.com.au"], title: /\boptus\b/i },
  { name: "Services Australia", tokens: ["servicesaustralia", "centrelink", "medicare"], domains: ["servicesaustralia.gov.au", "humanservices.gov.au"], title: /\b(?:services australia|centrelink|medicare)\b/i },
  { name: "ATO", tokens: ["atogov", "ato-gov", "atorefund", "ato-refund"], domains: ["ato.gov.au"], title: /\b(?:australian taxation office)\b/i },
  { name: "myGov", tokens: ["mygov"], domains: ["my.gov.au", "mygov.in"], title: /\bmygov\b/i },
  { name: "Binance", tokens: ["binance"], domains: ["binance.com", "binance.us"], title: /\bbinance\b/i },
  { name: "Coinbase", tokens: ["coinbase"], domains: ["coinbase.com"], title: /\bcoinbase\b/i },
  { name: "MetaMask", tokens: ["metamask"], domains: ["metamask.io"], title: /\bmetamask\b/i },
  { name: "Steam", tokens: ["steamcommunity", "steampowered"], domains: ["steamcommunity.com", "steampowered.com"], title: /\bsteam (?:community|account|guard)\b/i },
  { name: "Parley", tokens: ["parley"], domains: [], title: /\bparley\b/i },
];

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly", "is.gd", "shorturl.at", "ow.ly", "tiny.cc", "buff.ly", "rebrand.ly", "t.ly", "shorturl.asia", "s.id", "v.gd", "shorturl.gg", "bitly.ws", "lnkd.in", "qrco.de", "short.gy", "tiny.one", "u.to", "clck.ru", "urlz.fr", "bl.ink"]);

// Where anyone can put up a page for free under the service's own name. Scam pages often live on one, so the part of the
// name that belongs to the page's maker is one label further in ("paypal-login.netlify.app", not "netlify.app").
export const SHARED_HOSTS = new Set([
  "weebly.com", "wixsite.com", "000webhostapp.com", "firebaseapp.com", "web.app", "netlify.app", "vercel.app", "github.io", "pages.dev", "workers.dev", "glitch.me",
  "repl.co", "replit.app", "replit.dev", "ngrok.io", "ngrok-free.app", "ngrok.app", "trycloudflare.com", "blogspot.com", "webflow.io", "square.site", "godaddysites.com",
  "duckdns.org", "herokuapp.com", "onrender.com", "surge.sh", "r2.dev", "azurewebsites.net", "web.core.windows.net", "framer.website", "framer.app", "carrd.co", "wordpress.com",
  "mystrikingly.com", "jimdosite.com", "site123.me", "webnode.page", "yolasite.com", "ipfs.dweb.link", "fleek.co", "on.fleek.co", "gitbook.io", "notion.site", "canva.site",
]);

// Endings that cost next to nothing and turn up far more often on scam sites than on real ones. One of these alone says little.
const CHEAP_TLDS = new Set(["zip", "mov", "top", "xyz", "tk", "ml", "ga", "cf", "gq", "click", "country", "kim", "work", "rest", "cam", "icu", "cyou", "cfd", "sbs", "bond", "buzz", "quest", "monster", "lol", "bar", "bid", "loan", "win", "men", "date", "review", "stream", "gdn", "racing", "party", "science", "support", "help", "live", "online", "site", "store", "shop", "fun", "space", "website", "club", "info", "vip", "mobi", "best", "rocks", "pw"]);

// Words a scam puts in the name to look official. "login" in a bank's own name is fine; it only counts on a name that isn't theirs.
const BAIT_WORDS = /(?:^|[.-])(?:log-?in|sign-?in|verify|verification|secure|security|account|update|kyc|refund|reward|claim|bonus|unlock|re-?activate|wallet|recover|helpdesk|billing|payment|confirm|suspend(?:ed)?|blocked|validate|authenticate|auth|webscr|customer-?care|gift|prize|airdrop)(?:[.-]|$)/i;

// Files that install or run something.
const APP_FILE = /\.(?:apk|apks|xapk|aab|exe|scr|bat|cmd|msi|msix|appx|jar|vbs|vbe|js|jse|wsf|ps1|hta|dmg|pkg|iso|img|lnk|reg)$/i;

// Second-level names that sit under a country's domain, so "co.in" isn't mistaken for the site's own name.
const SECOND_LEVEL = new Set(["co", "com", "net", "org", "gov", "ac", "edu", "nic", "res", "gen", "firm", "ind", "bank", "ltd", "plc", "or", "ne", "go", "mil", "id", "asn"]);

// The part of a host its owner registered: "bank.example.co.in" is "example.co.in", and on a shared host the maker's own
// name under it ("paypal-login.netlify.app").
export function siteOf(host: string): string {
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const tld = parts[parts.length - 1];
  const second = parts[parts.length - 2];
  let take = tld.length === 2 && SECOND_LEVEL.has(second) ? 3 : 2;
  for (let n = 2; n <= 3; n++) if (parts.length > n && SHARED_HOSTS.has(parts.slice(-n).join("."))) take = n + 1;
  return parts.slice(-Math.min(take, parts.length)).join(".");
}

export function under(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

// Whether a host sits on a free website builder or host.
export function sharedHost(host: string): boolean {
  const parts = host.split(".");
  for (let n = 2; n <= 3; n++) if (parts.length > n && SHARED_HOSTS.has(parts.slice(-n).join("."))) return true;
  return false;
}

// A host with letters from more than one alphabet, or written in punycode (how a browser carries such letters).
function oddLetters(raw: string, host: string): boolean {
  if (host.split(".").some((l) => l.startsWith("xn--"))) return true;
  const letters = raw.replace(/[^\p{L}]/gu, "");
  const latin = /\p{Script=Latin}/u.test(letters);
  const other = /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}\p{Script=Cherokee}]/u.test(letters);
  return latin && other;
}

// Letters from other alphabets that look like ours, read as ours.
const CONFUSABLE: Record<string, string> = {
  а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", і: "i", ј: "j", ѕ: "s", ԁ: "d", һ: "h", ӏ: "l", ɡ: "g", ԛ: "q", ԝ: "w", к: "k", м: "m", т: "t", в: "b", н: "h",
  α: "a", ο: "o", ρ: "p", ν: "v", τ: "t", ι: "i", κ: "k", ε: "e", υ: "u", χ: "x", β: "b", η: "n", ω: "w", տ: "s", ո: "n", ս: "u", օ: "o", զ: "q",
};
function unconfuse(host: string): string {
  return [...host.normalize("NFKC")].map((c) => CONFUSABLE[c] ?? c).join("");
}

// A host as it reads at a glance: digits and letter pairs that pass for letters ("paypa1", "arnazon", "netfIix") read as the
// letters they stand in for, so a typosquat spells out the name it is copying.
function asRead(host: string): string {
  return host
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/cl/g, "d")
    .replace(/0/g, "o")
    .replace(/[1|]/g, "l")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/8/g, "b")
    .replace(/9/g, "g")
    .replace(/\$/g, "s");
}

// How many single letters must change (added, dropped, swapped or replaced next to each other) to turn one word into the other.
function nearlySame(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

// A host made to look like one of the brands' own sites without being it: its name a letter or two off theirs ("paypai.com",
// "amazom.in", "hdfcbnak.com"), or theirs written with lookalike digits ("paypa1.com"). Short names (under five letters) are
// left alone, as too many honest sites are a letter away from them.
export function typoBrand(host: string): { name: string } | null {
  const site = siteOf(host);
  const label = site.split(".")[0];
  if (label.length < 4) return null;
  const read = asRead(label);
  for (const brand of BRANDS) {
    if (brand.domains.some((d) => under(host, d))) return null;
    for (const d of brand.domains) {
      const own = siteOf(d).split(".")[0];
      if (own.length < 5 || own === label) continue;
      // Written with digits or letter pairs for its letters: only a copy does that.
      if (read !== label && read.includes(own)) return { name: brand.name };
      // A letter or two off: only for longer names, where an honest site is unlikely to be that close by chance.
      if (own.length >= 7 && nearlySame(read, own) <= (own.length >= 10 ? 2 : 1)) return { name: brand.name };
    }
  }
  return null;
}

// The brand a host borrows without being one of the brand's own sites, if any.
export function borrowedBrand(host: string): { name: string } | null {
  const flat = host.replace(/[-_.]/g, "");
  for (const brand of BRANDS) {
    if (!brand.tokens.some((tok) => (tok.endsWith("-") ? host.includes(tok) : flat.includes(tok)))) continue;
    if (brand.domains.some((d) => under(host, d))) return null;
    // Parley's own name is borrowed only alongside a bait word ("parley-verify.com"); a site merely called "parley" is fine.
    if (brand.name === "Parley" && !BAIT_WORDS.test(host)) continue;
    // A government's own sites are its own whatever they're called.
    if (/\.gov\.[a-z]{2}$|\.gov$|\.nic\.in$/.test(host) && brand.domains.every((d) => !d.endsWith(".com"))) return null;
    return { name: brand.name };
  }
  return null;
}

// Whether a host is one of the brands' own sites (their pages may ask for a password: that's what a sign-in page does).
export function brandOwns(host: string, brandName: string): boolean {
  const brand = BRANDS.find((b) => b.name === brandName);
  return !!brand && brand.domains.some((d) => under(host, d));
}

function parse(href: string): URL | null {
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:/i.test(href) ? href : `https://${href}`);
  } catch {
    return null;
  }
}

// Everything the address alone gives away, strongest first. `href` is the link as written.
export function addressSignals(href: string): Signal[] {
  const url = parse(href.trim());
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) return [];
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const rawHost = (/^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^/?#:]+)/i.exec(href)?.[1] ?? href.split(/[/?#:]/)[0]).toLowerCase();
  const site = siteOf(host);
  const out: Signal[] = [];
  // "https://paypal.com@evil.example/": everything before the @ is a name to sign in with, not the site.
  if (url.username || url.password) out.push({ code: "userinfo", weight: 6, host: site });
  if (oddLetters(rawHost, host)) {
    // Read the way it looks: with the lookalike letters swapped for ours, does it spell out a brand's own site?
    const seen = unconfuse(rawHost);
    const posing = BRANDS.find((b) => b.domains.some((d) => under(seen, d)) || b.tokens.some((tok) => !tok.endsWith("-") && seen.replace(/[-_.]/g, "").includes(tok)));
    out.push(posing ? { code: "letters", weight: 8, host, brand: posing.name } : { code: "letters", weight: 6, host });
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || /^(?:0x[0-9a-f]+|\d{8,10})$/i.test(host)) out.push({ code: "number", weight: 4, host });
  const borrowed = borrowedBrand(host);
  if (borrowed) out.push({ code: "lookalike", weight: 6, brand: borrowed.name, host: site });
  else {
    // A name a letter off a brand's own, or written with digits for letters: made to be misread, so as strong as a borrowed one.
    const typo = typoBrand(host);
    if (typo) out.push({ code: "lookalike", weight: 7, brand: typo.name, host: site });
  }
  if (APP_FILE.test(url.pathname)) out.push({ code: "app", weight: 6, host: site });
  if (SHORTENERS.has(host)) out.push({ code: "short", weight: 1, host });
  // The small signs, which count only together.
  let small = 0;
  const tld = host.split(".").pop() ?? "";
  if (CHEAP_TLDS.has(tld)) small += 1;
  if (BAIT_WORDS.test(host.slice(0, host.length - tld.length))) small += 1.5;
  if ((site.split(".")[0].match(/-/g)?.length ?? 0) >= 3) small += 1;
  if (host.split(".").length >= 5) small += 1;
  if (sharedHost(host)) small += 1;
  if (url.port && url.port !== "80" && url.port !== "443") small += 1.5;
  if (host.length > 45) small += 0.5;
  if (/%[0-9a-f]{2}/i.test(rawHost)) small += 1.5;
  // A brand's name, or a sign-in word, down the path of a site that isn't the brand's ("/paypal/signin", "/sbi-kyc/verify").
  const path = decodeURIComponentSafe(url.pathname + url.search).toLowerCase();
  if (!borrowed && BRANDS.some((b) => b.name !== "Parley" && b.tokens.some((tok) => !tok.endsWith("-") && path.includes(tok)) && !b.domains.some((d) => under(host, d)))) small += 1;
  if (/(?:log-?in|sign-?in|verify|kyc|otp|password|passcode|pin|wallet|seed|recover|unlock|refund|claim)/.test(path) && (CHEAP_TLDS.has(tld) || sharedHost(host) || SHORTENERS.has(host))) small += 1;
  // A page asking to be opened with an address in its query (an open redirect: "...?url=https://...").
  if (/[?&](?:url|redirect|next|goto|target|dest|r|u)=(?:https?%3a|https?:)/i.test(url.search)) small += 1;
  // A host made mostly of digits and dashes, or a long run of random letters, isn't a name anyone gave a real shop.
  if (/^[\d-]{6,}$/.test(site.split(".")[0]) || /[bcdfghjklmnpqrstvwxz]{6,}/.test(site.split(".")[0])) small += 1;
  // Beside a strong finding, any small sign tips it over: a borrowed name on a free host, or with "verify" in it, is a scam.
  const strong = out.some((s) => s.weight >= 4);
  if (small >= 2 || (strong && small >= 1)) out.push({ code: "address", weight: Math.min(3, Math.max(1, Math.round(small))), host: site });
  if (url.protocol === "http:" && !/^\d/.test(host)) out.push({ code: "insecure", weight: 1, host });
  return out.sort((a, b) => b.weight - a.weight);
}

function decodeURIComponentSafe(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

// The verdict from every finding: the weights add up, and a strong one alone is enough. Set tight on purpose: a link that only
// might be a scam is still worth a second look, so caution comes early and danger as soon as one strong sign has company.
export function verdictOf(signals: readonly Signal[], reached = true): LinkLevel {
  const score = signals.reduce((sum, s) => sum + s.weight, 0);
  if (score >= 6 || signals.some((s) => s.code === "listed") || signals.some((s) => s.weight >= 6 && s.code !== "userinfo") ) return "danger";
  if (score >= 2) return "caution";
  return reached ? "safe" : "unknown";
}

// What might be wrong with a link, or null when nothing here stands out. Kept for older callers: the strongest finding.
export function linkRisk(href: string): LinkRisk | null {
  const top = addressSignals(href).find((s) => s.weight >= 4 || s.code === "short");
  if (!top) return null;
  if (top.code === "lookalike") return { kind: "lookalike", brand: top.brand ?? "", host: top.host ?? "" };
  if (top.code === "letters" || top.code === "number" || top.code === "short" || top.code === "app") return { kind: top.code, host: top.host ?? "" };
  return null;
}
