"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { ChoiceMenu, Sheet } from "./ui";
import { useI18n } from "./i18n";

// Parley's own choice-of-many, where a browser would draw its <select>: the field shows the choice with a mark that it opens,
// and opens a sheet of the choices over the one it is in, the picked one ticked and in view. A long list (a time zone, a
// currency) has a search at its top. Picking closes it.
export interface SelectOption {
  value: string;
  label: string;
  // A second line, quieter: a currency's name, a time zone's region.
  sub?: string;
  // Extra words a search finds it by.
  keywords?: string;
  // A small round picture before it (a currency's flag).
  image?: string;
}

export function SelectField({
  value,
  options,
  onChange,
  label,
  title,
  display,
  bare = false,
  className,
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  // What the field is, for screen readers and as the sheet's title unless `title` is given.
  label: string;
  title?: string;
  // What the closed field shows; the picked option's label by default.
  display?: ReactNode;
  // Inside a box that is already a field (a labelled card): just the words and the mark.
  bare?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const picked = options.find((o) => o.value === value);
  // A few words to pick from are the app's menu, out of the field; a long list, or people, is a sheet with a search.
  const short = options.length <= 7 && !options.some((o) => o.image);
  return (
    <>
      <button
        type="button"
        aria-haspopup={short ? "menu" : "dialog"}
        aria-label={`${label}: ${picked?.label ?? value}`}
        onClick={() => setOpen(true)}
        className={cn(
          "flex min-w-0 items-center justify-between gap-2 text-start outline-none",
          bare ? "w-full text-[16px] leading-snug" : "field h-[50px] w-full px-5 text-[15px] transition-colors hover:bg-foreground/[0.065]",
          className,
        )}
      >
        <span className="min-w-0 truncate">{display === undefined && picked?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={picked.image} alt="" className="me-2 inline-block size-5 rounded-full object-cover align-[-4px] ring-1 ring-black/10" />
          )}
          {display ?? picked?.label ?? value}</span>
        <ChevronsUpDown size={15} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />
      </button>
      <ChoiceMenu open={open && short} onClose={() => setOpen(false)} title={title ?? label} value={value} options={options} onChange={onChange} layer="z-[60]" />
      <Sheet open={open && !short} onClose={() => setOpen(false)} title={title ?? label} layer="z-[60]" bodyClassName="px-3 pb-4">
        <SelectList
          value={value}
          options={options}
          onPick={(v) => {
            onChange(v);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}

function SelectList({ value, options, onPick }: { value: string; options: SelectOption[]; onPick: (value: string) => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const searchable = options.length > 12;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => `${o.label} ${o.sub ?? ""} ${o.keywords ?? ""} ${o.value}`.toLowerCase().includes(q));
  }, [options, query]);
  // The picked choice is in view when the sheet opens, in the middle of the list rather than at its edge.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div className="flex flex-col gap-2.5">
      {searchable && (
        // The same search field as the other pickers' (pickers.tsx, SearchField), drawn here so this doesn't load them.
        <label data-search-field className="search-field flex h-11 shrink-0 items-center gap-2.5 rounded-full px-4">
          <Search size={17} className="text-muted-foreground" aria-hidden />
          <input autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("common.search")} aria-label={t("common.search")} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
        </label>
      )}
      <div ref={list} role="listbox" className={cn("flex flex-col gap-0.5", searchable && "no-scrollbar h-[min(52dvh,420px)] overflow-y-auto overscroll-contain")}>
        {shown.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => onPick(o.value)}
              className={cn("flex min-h-12 w-full shrink-0 items-center gap-3 rounded-2xl px-3 py-2 text-start transition-colors", on ? "bg-foreground/[0.07]" : "hover:bg-foreground/[0.065] active:bg-foreground/[0.1]")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {o.image && <img src={o.image} alt="" loading="lazy" className="size-8 shrink-0 rounded-full object-cover ring-1 ring-black/10" />}
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate text-[15px] font-medium">{o.label}</span>
                {o.sub && <span dir="auto" className="block truncate text-[12.5px] text-muted-foreground">{o.sub}</span>}
              </span>
              {on && <Check size={17} strokeWidth={2.2} aria-hidden className="shrink-0" />}
            </button>
          );
        })}
        {shown.length === 0 && <p className="px-3 py-6 text-center text-[14px] text-muted-foreground">{t("chats.palette.noMatch", { query: query.trim() })}</p>}
      </div>
    </div>
  );
}
