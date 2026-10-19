// Unit checks for reading phone numbers (lib/server/phone.ts): what a number typed on an account is stored as, and which
// stored numbers a contact's typed number finds. No server needed:
//   node --experimental-strip-types e2e/phone-numbers.mjs
import { internationalDigits, matchForms, readingCountries, storedFromTyped } from "../lib/server/phone.ts";
import { regionFromLanguageTag } from "../lib/region.ts";

let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Full international numbers read the same however they are written.
for (const typed of ["+61 412 345 678", "+61412345678", "0061 412 345 678", "+61-412-345-678", "(+61) 412 345 678"]) {
  check(internationalDigits(typed, []) === "61412345678", `"${typed}" is +61412345678 with no region`, String(internationalDigits(typed, [])));
}

// A national number reads in the country it is given, with or without the trunk 0.
check(internationalDigits("0412 345 678", ["AU"]) === "61412345678", "a national Australian number with its 0 reads as AU");
check(internationalDigits("412 345 678", ["AU"]) === "61412345678", "the same number without the 0 reads as AU");
check(internationalDigits("98450 12345", ["IN"]) === "919845012345", "an Indian mobile without its country code reads as IN");
check(internationalDigits("98450 12345", ["AU"]) === null, "an Indian mobile is not read as Australian", String(internationalDigits("98450 12345", ["AU"])));

// The order of countries decides a number that reads in more than one of them: 0212 345 678 is valid in both Australia
// and New Zealand, so the country tried first (the person's own) wins.
check(internationalDigits("0212 345 678", ["AU", "NZ"]) === "61212345678", "a number valid in two countries reads in the first given (AU)");
check(internationalDigits("0212 345 678", ["NZ", "AU"]) === "64212345678", "the same number reads in NZ when NZ is first");
check(internationalDigits("0412 345 678", ["GB", "AU"]) === "61412345678", "a number that reads in no earlier country falls to the next");

// Numbers that are not numbers read as nothing, and are never guessed into one.
check(internationalDigits("abc", ["AU"]) === null, "letters read as no number");
check(internationalDigits("", ["AU"]) === null, "an empty entry reads as no number");
check(internationalDigits("+1 2", []) === null, "a too-short international number is not valid");

// What an account stores: the international digits when they read; the digits as before otherwise; invalid lengths refused.
check(storedFromTyped("+61 412 345 678", []) === "61412345678", "a typed +61 number is stored as 61412345678");
check(storedFromTyped("0412 345 678", ["AU"]) === "61412345678", "a national number with a region is stored in full form");
check(storedFromTyped("0412 345 678", []) === "0412345678", "without a region a national number is stored as its digits, as before");
check(storedFromTyped("", []) === null, "an empty number stores nothing");
check(storedFromTyped("123", ["AU"]) === "invalid", "a number too short is refused");
check(storedFromTyped("1234567890123456", []) === "invalid", "a number too long is refused");

// A person's own number says which country the national numbers they type belong to.
check(eq(readingCountries("61412345678", "IN"), ["AU", "IN"]), "own number (AU) first, then the browser's region");
check(eq(readingCountries("0412345678", "AU"), ["AU"]), "an own number not in full form falls to the browser's region");
check(eq(readingCountries(null, "au"), ["AU"]), "a lower-case region is read");
check(eq(readingCountries(null, "ZZ"), []), "an unknown region is ignored");
check(eq(readingCountries("61412345678", "AU"), ["AU"]), "the same country is listed once");

// What a contact's typed number is matched against: its digits as typed, and its international form when it reads.
check(eq(matchForms("0412 345 678", ["AU"]), ["0412345678", "61412345678"]), "a national contact matches the old digits and the full form");
check(eq(matchForms("+61 412 345 678", []), ["61412345678"]), "an international contact matches its full form once");
check(eq(matchForms("abc", ["AU"]), []), "a contact that is not a number matches nothing");
check(eq(matchForms("12", ["AU"]), []), "a contact too short to be a number matches nothing");

// The region a browser language points at.
check(regionFromLanguageTag("en-AU") === "AU", "en-AU is AU");
check(regionFromLanguageTag("zh-Hant-TW") === "TW", "a script subtag is skipped: zh-Hant-TW is TW");
check(regionFromLanguageTag("es-419") === null, "a numeric region (es-419) is no country");
check(regionFromLanguageTag("hi") === null, "a bare language has no region");
check(regionFromLanguageTag(undefined) === null, "no tag, no region");

console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
