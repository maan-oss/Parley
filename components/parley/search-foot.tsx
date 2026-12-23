"use client";

import { useEffect, useEffectEvent } from "react";
import * as motion from "motion/react-m";
import { CalendarSearch, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";

// The words looked for, lit where they stand, while something is searched.
export function useLitWords(words: string, root: () => HTMLElement | null, listing?: boolean) {
  const light = useEffectEvent(() => {
    const reg = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights;
    const Make = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
    const el = root();
    if (!reg || !Make || !el || !words) return void reg?.delete("parley-search");
    const ranges: Range[] = [];
    for (const row of el.querySelectorAll<HTMLElement>("[data-bubble-face], [data-channel-post]")) {
      const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n && ranges.length < 400; n = walk.nextNode()) {
        const text = (n.nodeValue ?? "").toLowerCase();
        for (let i = text.indexOf(words); i >= 0; i = text.indexOf(words, i + words.length)) {
          if (i + words.length > (n.nodeValue ?? "").length) break;
          const r = document.createRange();
          r.setStart(n, i);
          r.setEnd(n, i + words.length);
          ranges.push(r);
        }
      }
    }
    reg.set("parley-search", new Make(...ranges));
  });
  useEffect(() => {
    light();
    // Rows drawn as the chat moves to a match are lit too.
    let frame = 0;
    const el = root();
    const watch = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => light());
    });
    if (el) watch.observe(el, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      (CSS as unknown as { highlights?: Map<string, unknown> }).highlights?.delete("parley-search");
    };
  }, [words, listing, root]);
}

// The bar at the foot of a chat or a channel while it is searched, where the message box was (Telegram's): the days to jump to,
// which match is showing out of how many, all of them as a list, and the keys to the older one and the newer one. The words
// looked for are lit where they stand, with nothing drawn again for it (the CSS Custom Highlight API; app/globals.css).
export function SearchFoot({ query, count, at, onStep, listing, onListing, onDate, root }: { query: string; count: number; at: number; onStep: (by: 1 | -1) => void; listing?: boolean; onListing?: (on: boolean) => void; onDate?: () => void; root: () => HTMLElement | null }) {
  const { t, format } = useI18n();
  const words = query.trim().toLowerCase();
  useLitWords(words, root, listing);
  const key = "crisp-face hit-area relative grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-[scale,opacity] duration-150 active:scale-[0.92] disabled:opacity-35";
  return (
    <motion.div
      data-search-foot
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", visualDuration: 0.3, bounce: 0.12 }}
      className="pointer-events-auto mx-auto flex w-full max-w-[800px] items-center gap-2 px-3 pt-1 pb-[calc(env(safe-area-inset-bottom)+10px)] md:px-5"
    >
      <button
        type="button"
        data-search-list
        aria-pressed={listing}
        disabled={!onListing || (count === 0 && !listing)}
        onClick={() => onListing?.(!listing)}
        className="crisp-face flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14.5px] font-medium transition-[scale] duration-150 active:scale-[0.98]"
      >
        <span aria-live="polite" className={cn("truncate tabular-nums", !count && "text-muted-foreground")}>
          {!count ? (words ? t("thread.pdf.find.none") : t("settings.search.placeholder")) : listing ? t("thread.search.found", { count }) : t("thread.pdf.find.count", { n: format.number(at + 1), count: format.number(count) })}
        </span>
        {onListing && count > 0 && <span className="truncate font-semibold">{listing ? t("thread.search.asChat") : t("thread.search.asList")}</span>}
      </button>
      {!listing && (
        <>
          <button type="button" aria-label={t("thread.pdf.find.previous")} title={t("thread.pdf.find.previous")} disabled={at + 1 >= count} onClick={() => onStep(1)} className={key}>
            <ChevronUp size={22} strokeWidth={2} aria-hidden />
          </button>
          <button type="button" aria-label={t("thread.pdf.find.next")} title={t("thread.pdf.find.next")} disabled={at <= 0} onClick={() => onStep(-1)} className={key}>
            <ChevronDown size={22} strokeWidth={2} aria-hidden />
          </button>
        </>
      )}
      {onDate && (
        <button type="button" aria-label={t("thread.search.byDate")} title={t("thread.search.byDate")} onClick={onDate} className={key}>
          <CalendarSearch size={20} strokeWidth={1.9} aria-hidden />
        </button>
      )}
    </motion.div>
  );
}
