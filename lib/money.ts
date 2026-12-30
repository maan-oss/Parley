// Money as Parley shows it: the currencies a price (a business's item, a plan's cost) can be in, which one a person's device
// points at, and a price in words. Amounts are kept as whole numbers of a currency's smallest unit (cents, paise), so sums
// never drift. Nothing here loads anything.

// The currencies a price can be in, by ISO code. The names come from the browser (Intl.DisplayNames).
export const CURRENCIES = [
  "INR", "USD", "EUR", "GBP", "AUD", "CAD", "NZD", "SGD", "AED", "SAR", "QAR", "KWD", "BHD", "OMR", "PKR", "BDT", "LKR", "NPR",
  "IDR", "MYR", "PHP", "THB", "VND", "JPY", "KRW", "CNY", "HKD", "TWD", "BRL", "MXN", "ARS", "COP", "CLP", "PEN", "NGN", "KES",
  "GHS", "ZAR", "EGP", "MAD", "TRY", "ILS", "RUB", "UAH", "PLN", "CZK", "HUF", "RON", "SEK", "NOK", "DKK", "CHF",
] as const;
const CURRENCY_SET: ReadonlySet<string> = new Set(CURRENCIES);
export const isCurrency = (code: unknown): code is string => typeof code === "string" && CURRENCY_SET.has(code);

const EURO = new Set(["AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"]);
const REGION_CURRENCY: Record<string, string> = {
  IN: "INR", US: "USD", GB: "GBP", AU: "AUD", CA: "CAD", NZ: "NZD", SG: "SGD", AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD", BH: "BHD",
  OM: "OMR", PK: "PKR", BD: "BDT", LK: "LKR", NP: "NPR", ID: "IDR", MY: "MYR", PH: "PHP", TH: "THB", VN: "VND", JP: "JPY", KR: "KRW",
  CN: "CNY", HK: "HKD", TW: "TWD", BR: "BRL", MX: "MXN", AR: "ARS", CO: "COP", CL: "CLP", PE: "PEN", NG: "NGN", KE: "KES", GH: "GHS",
  ZA: "ZAR", EG: "EGP", MA: "MAD", TR: "TRY", IL: "ILS", RU: "RUB", UA: "UAH", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", SE: "SEK",
  NO: "NOK", DK: "DKK", CH: "CHF",
};

// The currency a new item starts in: the one of the country the browser's language points at, else US dollars.
export function currencyForRegion(region: string | null): string {
  if (!region) return "USD";
  if (EURO.has(region)) return "EUR";
  return REGION_CURRENCY[region] ?? "USD";
}

// How many digits a currency's prices have after the point (2 for rupees and dollars, 0 for yen, 3 for dinars).
export function minorDigits(currency: string): number {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

// A price for people to read, in their own language's way: "₹1,299.00", "1.299,00 €".
export function formatPrice(price: number, currency: string, locale: string): string {
  const digits = minorDigits(currency);
  const value = price / 10 ** digits;
  try {
    // The narrow symbol (₹, $, €) reads as a price in any language; the plain one can turn into a code ("INR 40").
    return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(value) ? 0 : digits, maximumFractionDigits: digits }).format(value);
  } catch {
    return `${currency} ${value.toFixed(digits)}`;
  }
}

// A sum that has to fit: as it is up to nine characters, then the language's own short way ("$11.11M"), never rounded up.
export function shortPrice(price: number, currency: string, locale: string): string {
  const full = formatPrice(price, currency, locale);
  if (full.length <= 9 || price < 1_000_000) return full;
  const value = price / 10 ** minorDigits(currency);
  try {
    const f = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 2, roundingMode: "trunc" } as Intl.NumberFormatOptions);
    const short = f.format(value);
    return short.length < full.length ? short : full;
  } catch {
    return full;
  }
}

// How much smaller an amount is written so the whole of it fits: full size up to `room` characters. An amount is never cut or rounded.
export const amountFit = (text: string, room: number): number => Math.min(1, room / Math.max(1, text.length));

// The country a device's clock is set for, where that says more than its language: someone in India often has their phone
// in US English, and would be given dollars by its language alone. Only zones that are a single country are read.
const ZONE_REGION: Record<string, string> = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Pacific/Auckland": "NZ", "Europe/London": "GB", "Asia/Singapore": "SG", "Asia/Dubai": "AE",
  "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Kathmandu": "NP", "Asia/Colombo": "LK", "Asia/Tokyo": "JP", "Asia/Seoul": "KR",
  "Asia/Manila": "PH", "Asia/Jakarta": "ID", "Asia/Kuala_Lumpur": "MY", "Asia/Bangkok": "TH", "Asia/Ho_Chi_Minh": "VN", "Asia/Riyadh": "SA",
  "Asia/Qatar": "QA", "Africa/Lagos": "NG", "Africa/Nairobi": "KE", "Africa/Johannesburg": "ZA", "Africa/Cairo": "EG", "Europe/Istanbul": "TR",
};
export function regionOfZone(zone: string | undefined): string | null {
  if (!zone) return null;
  if (zone.startsWith("Australia/")) return "AU";
  return ZONE_REGION[zone] ?? null;
}

// The currency this device points at: its clock's country, else its language's (`languageRegion`), else US dollars.
export function deviceCurrency(languageRegion: string | null): string {
  let zone: string | undefined;
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    zone = undefined;
  }
  return currencyForRegion(regionOfZone(zone) ?? languageRegion);
}

// An amount typed by a person ("12", "12.5", "1,299.00", "12,50") in a currency's smallest unit, or null when it isn't one.
// A comma followed by one or two digits at the end is read as the decimal mark (as much of Europe writes it).
export function amountFromText(typed: string, currency: string): number | null {
  const digits = minorDigits(currency);
  let s = typed.replace(/[\s'’]/g, "").replace(/[^\d.,]/g, "");
  if (!s) return null;
  if (/,\d{1,2}$/.test(s) && !/\.\d*,/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/,/g, "");
  if (!/^\d+(\.\d*)?$/.test(s)) return null;
  const value = Math.round(Number(s) * 10 ** digits);
  return Number.isFinite(value) && value > 0 ? value : null;
}
