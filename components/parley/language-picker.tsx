"use client";

import { cn } from "@/lib/cn";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { Tick } from "./ui";

// Every language is shown written in itself, so someone can find theirs without reading the one on screen.
// <bdi> keeps an Arabic name from pulling a left-to-right row around it, and the other way round.

// The languages under the sign-in form: two columns, so the names line up in rows rather than breaking unevenly.
export function LanguageChips({ value, onChange }: { value: Lang; onChange: (lang: Lang) => void }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t("common.language")} className="grid w-full grid-cols-2 gap-1.5">
      {LANGUAGES.map((l) => {
        const on = l.code === value;
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            lang={l.locale}
            onClick={() => onChange(l.code)}
            className={cn(
              // An odd count leaves the last language alone in its row, so it takes the whole row rather than half of it.
              "h-8 w-full rounded-full px-3 text-[13px] font-medium transition-[color,background-color,transform] duration-200 active:scale-[0.96] odd:last:col-span-2",
              on ? "metal" : "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
            )}
          >
            <bdi>{l.native}</bdi>
          </button>
        );
      })}
    </div>
  );
}

// The list in Settings → Appearance: each language in itself, with its name in the current language under it.
export function LanguageList() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t("common.language")} className="divide-y divide-foreground/[0.07]">
      {LANGUAGES.map((l) => {
        const on = l.code === lang;
        const here = t(`common.languageName.${l.code}`);
        return (
          <button
            key={l.code}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => {
              if (!on) setLang(l.code);
            }}
            className="focus-inset flex w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] md:py-2.5"
          >
            <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors", on ? "metal border-transparent" : "border-foreground/30")}>
              <Tick on={on} size={13} strokeWidth={2.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] font-medium">
                <bdi lang={l.locale}>{l.native}</bdi>
              </span>
              {here !== l.native && <span className="mt-0.5 block text-[13px] text-muted-foreground">{here}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
