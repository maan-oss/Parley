// A look at a link before it opens, in any chat: is it pretending to be somewhere it isn't? Scam links usually borrow a
// bank's, a payment app's or a government office's name ("sbi-kyc-update.in", "paytm.refund-help.xyz"), use letters from
// another alphabet that look like ours ("pаypal.com" with a Cyrillic а), point at a bare number instead of a name, or hide
// behind a link shortener. These are plain rules, run in the browser on the link alone: nothing about it is sent anywhere,
// and a link with no reason shown is not thereby safe. A warning is a pause before opening, never a block.
//
// No imports: this file is also run on its own by the tests.

export type LinkRisk =
  | { kind: "lookalike"; brand: string; host: string }
  | { kind: "letters"; host: string }
  | { kind: "number"; host: string }
  | { kind: "short"; host: string }
  | { kind: "app"; host: string };

// Names scams borrow, with the domains that really are theirs. A host that mentions the name but isn't one of these (or under
// one) is a lookalike.
const BRANDS: ReadonlyArray<{ name: string; tokens: readonly string[]; domains: readonly string[] }> = [
  { name: "SBI", tokens: ["sbi", "onlinesbi", "yonosbi"], domains: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "onlinesbi.com", "sbicard.com", "yonobusiness.sbi", "sbi"] },
  { name: "HDFC Bank", tokens: ["hdfc"], domains: ["hdfcbank.com", "hdfc.com", "hdfcbank.bank.in", "hdfclife.com", "hdfcergo.com"] },
  { name: "ICICI Bank", tokens: ["icici"], domains: ["icicibank.com", "icici.bank.in", "iciciprulife.com", "icicilombard.com", "icicidirect.com"] },
  { name: "Axis Bank", tokens: ["axisbank"], domains: ["axisbank.com", "axis.bank.in"] },
  { name: "Kotak", tokens: ["kotak"], domains: ["kotak.com", "kotak.bank.in", "kotaksecurities.com"] },
  { name: "Paytm", tokens: ["paytm"], domains: ["paytm.com", "paytm.in", "paytmbank.com", "paytmmoney.com"] },
  { name: "PhonePe", tokens: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Google Pay", tokens: ["gpay", "googlepay"], domains: ["google.com", "pay.google.com", "gpay.app.goo.gl"] },
  { name: "NPCI / UPI", tokens: ["npci", "bhim"], domains: ["npci.org.in", "bhimupi.org.in"] },
  { name: "Aadhaar (UIDAI)", tokens: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in", "myaadhaar.uidai.gov.in"] },
  { name: "Income Tax", tokens: ["incometax", "itrefund"], domains: ["incometax.gov.in", "incometaxindia.gov.in"] },
  { name: "EPFO", tokens: ["epfo"], domains: ["epfindia.gov.in", "epfo.gov.in"] },
  { name: "IRCTC", tokens: ["irctc"], domains: ["irctc.co.in", "irctc.com"] },
  { name: "India Post", tokens: ["indiapost"], domains: ["indiapost.gov.in"] },
  { name: "Amazon", tokens: ["amazon"], domains: ["amazon.com", "amazon.in", "amazon.co.uk", "amazon.de", "amazon.com.au", "amazon.ca", "amazon.co.jp", "amazon.fr", "amazon.it", "amazon.es", "amazonpay.in", "amazon.ae", "amazon.sa", "amzn.to", "aws.amazon.com"] },
  { name: "Flipkart", tokens: ["flipkart"], domains: ["flipkart.com"] },
  { name: "Apple", tokens: ["apple", "icloud"], domains: ["apple.com", "icloud.com", "apple.co"] },
  { name: "Microsoft", tokens: ["microsoft", "office365", "outlook"], domains: ["microsoft.com", "office.com", "live.com", "outlook.com", "microsoftonline.com", "office365.com"] },
  { name: "PayPal", tokens: ["paypal"], domains: ["paypal.com", "paypal.me"] },
  { name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"] },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "whatsapp.net", "wa.me"] },
  { name: "Facebook", tokens: ["facebook"], domains: ["facebook.com", "fb.com", "fb.me", "meta.com"] },
  { name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"] },
  { name: "DHL", tokens: ["dhl"], domains: ["dhl.com", "dhl.de", "dhl.co.in"] },
  { name: "FedEx", tokens: ["fedex"], domains: ["fedex.com"] },
  { name: "Blue Dart", tokens: ["bluedart"], domains: ["bluedart.com"] },
  { name: "Australia Post", tokens: ["auspost"], domains: ["auspost.com.au"] },
  { name: "Linkt", tokens: ["linkt"], domains: ["linkt.com.au"] },
  { name: "CommBank", tokens: ["commbank", "netbank"], domains: ["commbank.com.au", "netbank.com.au"] },
  { name: "Westpac", tokens: ["westpac"], domains: ["westpac.com.au", "westpac.co.nz"] },
  { name: "Telstra", tokens: ["telstra"], domains: ["telstra.com.au", "telstra.com"] },
  { name: "Optus", tokens: ["optus"], domains: ["optus.com.au"] },
  { name: "Services Australia", tokens: ["servicesaustralia", "centrelink", "medicare"], domains: ["servicesaustralia.gov.au", "humanservices.gov.au"] },
  { name: "ATO", tokens: ["atogov", "ato-gov", "atorefund", "ato-refund"], domains: ["ato.gov.au"] },
  { name: "myGov", tokens: ["mygov"], domains: ["my.gov.au", "mygov.in"] },
];

const SHORTENERS = new Set(["bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "cutt.ly", "is.gd", "shorturl.at", "ow.ly", "tiny.cc", "buff.ly", "rebrand.ly", "t.ly", "shorturl.asia", "s.id", "v.gd"]);

// Second-level names that sit under a country's domain, so "co.in" isn't mistaken for the site's own name.
const SECOND_LEVEL = new Set(["co", "com", "net", "org", "gov", "ac", "edu", "nic", "res", "gen", "firm", "ind", "bank", "ltd", "plc", "or", "ne", "go", "mil"]);

// The part of a host its owner registered: "bank.example.co.in" is "example.co.in".
function siteOf(host: string): string {
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const tld = parts[parts.length - 1];
  const second = parts[parts.length - 2];
  const take = tld.length === 2 && SECOND_LEVEL.has(second) ? 3 : 2;
  return parts.slice(-take).join(".");
}

function under(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

// A host with letters from more than one alphabet, or written in punycode (how a browser carries such letters).
function oddLetters(raw: string, host: string): boolean {
  if (host.split(".").some((l) => l.startsWith("xn--"))) return true;
  const letters = raw.replace(/[^\p{L}]/gu, "");
  const latin = /\p{Script=Latin}/u.test(letters);
  const other = /[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}\p{Script=Cherokee}]/u.test(letters);
  return latin && other;
}

// What might be wrong with a link, or null when nothing here stands out. `href` is the link as written in the message.
export function linkRisk(href: string): LinkRisk | null {
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(href) ? href : `https://${href}`);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const rawHost = (/^[a-z][a-z0-9+.-]*:\/\/([^/?#:]+)/i.exec(href)?.[1] ?? href.split(/[/?#:]/)[0]).toLowerCase();
  if (oddLetters(rawHost, host)) return { kind: "letters", host };
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith("[")) return { kind: "number", host };
  if (SHORTENERS.has(host)) return { kind: "short", host };
  if (/\.apk$/i.test(url.pathname)) return { kind: "app", host };
  const site = siteOf(host);
  const flat = host.replace(/[-_.]/g, "");
  for (const brand of BRANDS) {
    if (!brand.tokens.some((tok) => flat.includes(tok))) continue;
    if (brand.domains.some((d) => under(host, d))) return null;
    // A government's own sites are its own whatever they're called.
    if (/\.gov\.[a-z]{2}$|\.gov$|\.nic\.in$/.test(host) && brand.domains.every((d) => !d.endsWith(".com"))) return null;
    return { kind: "lookalike", brand: brand.name, host: site };
  }
  return null;
}

export { isMapLink } from "./map-link";
