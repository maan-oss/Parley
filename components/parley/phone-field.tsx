"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronRight, CircleAlert, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { allCountries, callingCode, couldBeCode, countryOf, joinNumber, spaced, splitNumber, takeCode, type Country } from "@/lib/dial";
import { useI18n } from "./i18n";
import { LANGUAGE_SHEET } from "./language-picker";
import { PickMark, Sheet, useShake } from "./ui";

// Sign-up's phone number: the country on a row of its own, and under it the calling code and the number. The country follows
// the code as it is typed (+61 is Australia), and picking a country puts its code in. A number pasted or filled in whole
// ("+61 412 345 678") is taken apart into the two. `value` is lib/dial.ts's one string.
export function PhoneField({ id, value, country, onChange, error, shake }: { id: string; value: string; country: Country | null; onChange: (value: string, country: Country | null) => void; error?: string | null; shake?: number }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const { code, rest } = splitNumber(value);
  const number = useRef<HTMLInputElement>(null);
  const codeBox = useRef<HTMLInputElement>(null);
  const shaker = useShake<HTMLDivElement>(shake, "field", !!error);
  const names = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const put = (c: string, r: string, was = country) => {
    const next = countryOf(c, r, was);
    onChange(joinNumber(c, r), next);
  };
  const typeCode = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (couldBeCode(digits)) {
      put(digits, rest);
      if (takeCode(digits) && digits.length > code.length) number.current?.focus();
      return;
    }
    // More than a code: the rest of it is the number.
    const cut = takeCode(digits);
    if (!cut) return;
    put(cut.code, spaced(countryOf(cut.code, cut.rest, country), cut.rest + rest));
    number.current?.focus();
  };
  const typeNumber = (raw: string) => {
    if (raw.trim().startsWith("+")) {
      const cut = takeCode(raw.replace(/\D/g, ""));
      if (cut) return put(cut.code, spaced(countryOf(cut.code, cut.rest, country), cut.rest));
    }
    const clean = raw.replace(/[^\d\s()-]/g, "");
    // Spaced as the country writes it while typing goes on at the end; an edit in the middle is left as it is typed.
    const box = number.current;
    const atEnd = !box || box.selectionEnd === null || box.selectionEnd >= raw.length;
    put(code, atEnd && clean.length > rest.length ? spaced(country, clean) : clean);
  };
  return (
    <div className="pb-3">
      <div ref={shaker} data-phone-field data-invalid={error ? "" : undefined} className={cn("overflow-hidden rounded-[22px] border bg-(--field) transition-colors", error ? "border-destructive" : "border-foreground/15 focus-within:border-foreground/45")}>
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" data-country={country ?? ""} className="focus-inset flex h-[58px] w-full items-center gap-3 px-5 text-start transition-colors active:bg-foreground/[0.05]">
          <span className={cn("min-w-0 flex-1 truncate text-[18px] font-medium", !country && "text-muted-foreground")}>{country ? names.of(country) : t("auth.phone.pickCountry")}</span>
          <ChevronRight size={19} aria-hidden className="-me-1 shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />
        </button>
        <div aria-hidden className="ms-5 h-px bg-foreground/10" />
        <div className="flex h-[62px] items-stretch" dir="ltr">
          <label className="flex w-[92px] shrink-0 items-center ps-5 text-[21px] font-medium tabular-nums">
            <span aria-hidden>+</span>
            <input
              ref={codeBox}
              value={code}
              onChange={(e) => typeCode(e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              aria-label={t("auth.phone.code")}
              data-dial-code
              className="h-full w-full min-w-0 bg-transparent outline-none"
            />
          </label>
          <span aria-hidden className="my-3.5 w-px bg-foreground/10" />
          <input
            ref={number}
            id={id}
            type="tel"
            value={rest}
            onChange={(e) => typeNumber(e.target.value)}
            onKeyDown={(e) => {
              // Backspace in an empty number goes back into the code.
              if (e.key !== "Backspace" || rest) return;
              e.preventDefault();
              codeBox.current?.focus();
            }}
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("auth.field.phoneIndia")}
            aria-label={t("auth.field.phoneIndia")}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="min-w-0 flex-1 bg-transparent px-4 text-[21px] font-medium tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground/60"
          />
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 px-1 pt-2 text-[13px] leading-snug text-destructive">
          <CircleAlert size={14} className="mt-[2px] shrink-0" />
          {error}
        </p>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("auth.phone.country")} className={LANGUAGE_SHEET} bodyClassName="flex flex-col overflow-hidden">
        <CountryList
          value={country}
          names={names}
          locale={locale}
          onPick={(c) => {
            setOpen(false);
            onChange(joinNumber(callingCode(c), spaced(c, rest)), c);
            window.setTimeout(() => number.current?.focus({ preventScroll: true }), 60);
          }}
        />
      </Sheet>
    </div>
  );
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function CountryList({ value, names, locale, onPick }: { value: Country | null; names: Intl.DisplayNames; locale: string; onPick: (c: Country) => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const all = useMemo(() => {
    const order = new Intl.Collator(locale);
    return allCountries()
      .map((c) => ({ c, name: names.of(c) ?? c, code: callingCode(c) }))
      .sort((a, b) => order.compare(a.name, b.name));
  }, [names, locale]);
  const q = fold(query.trim());
  const digits = q.replace(/\D/g, "");
  const shown = q ? all.filter((x) => fold(x.name).includes(q) || (digits && x.code.startsWith(digits)) || x.c.toLowerCase() === q) : all;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-4 pb-2">
      <label data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full px-4">
        <Search size={16} className="shrink-0 text-muted-foreground" aria-hidden />
        <input autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("auth.phone.search")} aria-label={t("auth.phone.search")} className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" />
      </label>
      </div>
      <div role="radiogroup" aria-label={t("auth.phone.country")} className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {shown.map((x) => (
          <button key={x.c} type="button" role="radio" aria-checked={x.c === value} data-pick-country={x.c} onClick={() => onPick(x.c)} className="focus-inset flex min-h-[52px] w-full items-center gap-3.5 px-5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.08]">
            <span className="min-w-0 flex-1 truncate text-[16px] font-medium">{x.name}</span>
            <span dir="ltr" className="shrink-0 text-[15.5px] text-muted-foreground tabular-nums">+{x.code}</span>
            {x.c === value && <PickMark on />}
          </button>
        ))}
        {shown.length === 0 && <p className="px-5 py-8 text-center text-[14px] text-muted-foreground">{t("auth.phone.none")}</p>}
      </div>
    </div>
  );
}
