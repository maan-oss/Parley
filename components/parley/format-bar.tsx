"use client";

import type { RefObject } from "react";
import { Bold, Code, Italic, Strikethrough } from "lucide-react";
import { useI18n } from "./i18n";

// Bold, italic, struck through and monospace over a box of words: a key puts its mark round what is selected (or takes it off
// again), and with nothing selected puts the pair in with the cursor between them. The marks are the ones typed by hand.
const KEYS = [
  { mark: "*", icon: Bold, label: "info.keys.bold" },
  { mark: "_", icon: Italic, label: "info.keys.italic" },
  { mark: "~", icon: Strikethrough, label: "info.keys.strike" },
  { mark: "```", icon: Code, label: "info.keys.mono" },
] as const;

export function FormatBar({ field, value, onChange, max, className }: { field: RefObject<HTMLTextAreaElement | null>; value: string; onChange: (v: string) => void; max: number; className?: string }) {
  const { t } = useI18n();
  const put = (mark: string) => {
    const el = field.current;
    if (!el) return;
    let from = el.selectionStart;
    let to = el.selectionEnd;
    // A mark can't sit against a space, so one at either end of the selection stays outside it.
    while (from < to && /\s/.test(value[from])) from++;
    while (to > from && /\s/.test(value[to - 1])) to--;
    const n = mark.length;
    const on = value.slice(from - n, from) === mark && value.slice(to, to + n) === mark && from >= n;
    const next = on ? value.slice(0, from - n) + value.slice(from, to) + value.slice(to + n) : value.slice(0, from) + mark + value.slice(from, to) + mark + value.slice(to);
    if (next.length > max) return;
    onChange(next);
    const by = on ? -n : n;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + by, to + by);
    });
  };
  return (
    <div role="toolbar" className={className ?? "-mx-1.5 flex items-center gap-0.5"} data-format-bar>
      {KEYS.map((k) => (
        // The box keeps the focus and what is selected in it.
        <button key={k.mark} type="button" aria-label={t(k.label)} title={t(k.label)} onPointerDown={(e) => e.preventDefault()} onClick={() => put(k.mark)} className="grid size-9 place-items-center rounded-full text-muted-foreground transition-[background-color,color,scale] hover:bg-foreground/[0.07] hover:text-foreground active:scale-90">
          <k.icon size={17} strokeWidth={2.1} aria-hidden />
        </button>
      ))}
    </div>
  );
}
