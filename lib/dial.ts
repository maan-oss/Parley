// The country a phone number is in, from its calling code, for sign-up's number field (components/parley/phone-field.tsx).
// A number is kept as one string, "+61 412 345 678": the calling code, a space, then the number as it is written at home.
import { AsYouType, getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

// Where several countries share a calling code, the one it is taken for until the number says otherwise.
const MAIN: Record<string, CountryCode> = { "1": "US", "7": "RU", "39": "IT", "44": "GB", "47": "NO", "61": "AU", "212": "MA", "262": "RE", "290": "SH", "358": "FI", "590": "GP", "599": "CW" };

let codes: Map<string, CountryCode[]> | null = null;
function byCode() {
  if (codes) return codes;
  codes = new Map();
  for (const c of getCountries()) {
    const cc = getCountryCallingCode(c);
    codes.set(cc, [...(codes.get(cc) ?? []), c]);
  }
  return codes;
}

export type Country = CountryCode;

export function callingCode(country: string | null): string {
  try {
    return country ? getCountryCallingCode(country as CountryCode) : "";
  } catch {
    return "";
  }
}

export function allCountries(): Country[] {
  return getCountries();
}

// "+61 412 345 678" as its two parts, digits only in the code.
export function splitNumber(value: string): { code: string; rest: string } {
  const m = /^\+(\d*)(?:\s+([\s\S]*))?$/.exec(value);
  return m ? { code: m[1], rest: m[2] ?? "" } : { code: "", rest: value };
}

export function joinNumber(code: string, rest: string): string {
  return code ? `+${code} ${rest}` : rest;
}

// The country of a calling code and the number after it; `was` stays while the code is still its own.
export function countryOf(code: string, rest: string, was: Country | null): Country | null {
  const list = byCode().get(code);
  if (!list) return null;
  if (list.length === 1) return list[0];
  const typer = new AsYouType();
  typer.input(`+${code}${rest.replace(/\D/g, "")}`);
  const said = typer.getCountry();
  if (said && list.includes(said)) return said;
  return was && list.includes(was) ? was : (MAIN[code] ?? list[0]);
}

// What is typed or pasted starting with a calling code: the code by itself, and what follows it. Null while no code is whole.
export function takeCode(digits: string): { code: string; rest: string } | null {
  for (let n = 1; n <= 3 && n <= digits.length; n++) if (byCode().has(digits.slice(0, n))) return { code: digits.slice(0, n), rest: digits.slice(n) };
  return null;
}

// Whether more digits could still make a calling code (no code is the start of another).
export function couldBeCode(digits: string): boolean {
  for (const c of byCode().keys()) if (c.startsWith(digits)) return true;
  return false;
}

// A number as its country writes it, as far as it is typed.
export function spaced(country: Country | null, rest: string): string {
  if (!country) return rest;
  const digits = rest.replace(/[^\d]/g, "");
  const own = new AsYouType(country).input(digits);
  if (/\D/.test(own)) return own;
  // Without the 0 it is dialled with at home (412 345 678): as it is written after its country's code.
  const code = getCountryCallingCode(country);
  return new AsYouType().input(`+${code}${digits}`).slice(code.length + 1).trim();
}
