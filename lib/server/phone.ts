// Reading the phone numbers people type, the way WhatsApp does, and then doing better on the parts it leaves open.
//
// A stored number is digits: in full international form when it can be read (61412345678 for +61 412 345 678). A typed
// number is read with libphonenumber. One with "+" or "00" in front is international. Any other is a national number, read
// in the country the person's own number belongs to, and then in the browser's region (lib/region.ts). So "0412 345 678",
// "412345678" and "+61 412 345 678" all become the same number for someone in Australia, and a number saved with a "0"
// trunk or without its country code is still found.
import { isSupportedCountry, parsePhoneNumberWithError, type CountryCode } from "libphonenumber-js";

// Longest a typed number is read. Anything longer is cut, as it was before.
const MAX_TYPED = 40;

// Digits only, 6 to 15 long, as stored before international numbers were read; "invalid" for anything else typed.
export function digitsOf(raw: string): string | null | "invalid" {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length < 6 || digits.length > 15) return "invalid";
  return digits;
}

// The country a stored number belongs to, when it is in full international form.
export function countryOfStored(digits: string | null | undefined): CountryCode | undefined {
  if (!digits) return undefined;
  try {
    const parsed = parsePhoneNumberWithError(`+${digits}`);
    return parsed.isValid() ? parsed.country : undefined;
  } catch {
    return undefined;
  }
}

// The countries a national number is read in, first to last: the person's own (from their number), then the browser's.
export function readingCountries(ownStored: string | null | undefined, regionHint: string | null | undefined): CountryCode[] {
  const out: CountryCode[] = [];
  const add = (code: string | undefined) => {
    if (!code) return;
    const upper = code.toUpperCase() as CountryCode;
    if (/^[A-Z]{2}$/.test(upper) && isSupportedCountry(upper) && !out.includes(upper)) out.push(upper);
  };
  add(countryOfStored(ownStored));
  add(regionHint ?? undefined);
  return out;
}

// The international digits a typed number reads as, or null when no country reads it as a valid number.
export function internationalDigits(typed: string, countries: CountryCode[]): string | null {
  const compact = typed.trim().slice(0, MAX_TYPED).replace(/[\s().-]/g, "");
  if (!compact) return null;
  if (compact.startsWith("+") || compact.startsWith("00")) {
    const intl = compact.startsWith("+") ? compact : `+${compact.slice(2)}`;
    try {
      const parsed = parsePhoneNumberWithError(intl);
      return parsed.isValid() ? parsed.number.slice(1) : null;
    } catch {
      return null;
    }
  }
  for (const country of countries) {
    try {
      const parsed = parsePhoneNumberWithError(compact, country);
      if (parsed.isValid()) return parsed.number.slice(1);
    } catch {
      // Not a number in this country; try the next.
    }
  }
  return null;
}

// What to store for a number the person typed on their own account. In full international form when it can be read;
// otherwise the digits as before. "invalid" when it is too short or too long to be a number.
export function storedFromTyped(typed: string, countries: CountryCode[]): string | null | "invalid" {
  const digits = digitsOf(typed);
  if (digits === null || digits === "invalid") return digits;
  return internationalDigits(typed, countries) ?? digits;
}

// Every stored form a contact's typed number can match: the digits as typed (older numbers were stored that way), and
// the international form when it can be read.
export function matchForms(typed: string, countries: CountryCode[]): string[] {
  const out: string[] = [];
  const digits = digitsOf(typed);
  if (digits && digits !== "invalid") out.push(digits);
  const intl = internationalDigits(typed, countries);
  if (intl && !out.includes(intl)) out.push(intl);
  return out;
}
