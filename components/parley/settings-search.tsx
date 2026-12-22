"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, animate, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Bell, CircleHelp, Compass, Database, Gem, Lock, MessageCircle, Palette, Search, ShieldCheck, ShieldHouse, Smartphone, Store, User, X, type LucideIcon } from "lucide-react";
import { useI18n } from "./i18n";
import { useIsSplit, useLayer, useReduceMotion } from "./ui";
import { SECTION_TITLES } from "./settings-sections";
import { SETTINGS_ROWS } from "./settings-search-rows";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";

// Settings' search, as Telegram's: the glass with Search in it swells into a search field across the top, the page under it
// gives way to the results, and the tab bar steps down out of the way.
//
// - Nothing typed: what was opened from search before, newest first (each can be taken off, or all with Clear), or, before
//   there is any, a few that people look for most.
// - Typed: every setting whose name, or its section's, has words starting with each of the words typed, with the section it
//   is on under it.
// - Picked: it goes to the top of the recent ones, and its section opens with that row brought into view and lit briefly.
//   Coming back, the search is as it was left (open, with what was typed), as Telegram's is; only the close button or a
//   tap on the tab ends it.
const SECTION_ICONS: Record<string, LucideIcon> = {
  account: User,
  plus: Gem,
  privacy: Lock,
  safety: ShieldCheck,
  meet: Compass,
  family: ShieldHouse,
  business: Store,
  chats: MessageCircle,
  notifications: Bell,
  storage: Database,
  appearance: Palette,
  help: CircleHelp,
  devices: Smartphone,
};
type Item = { id: string; section: string; key: Key; crumb: Key | null };
const ITEMS: Item[] = [
  ...Object.keys(SECTION_ICONS).map((section) => ({ id: section, section, key: SECTION_TITLES[section], crumb: null })),
  ...SETTINGS_ROWS.map(([section, key]) => ({ id: `${section}:${key}`, section, key: key as Key, crumb: SECTION_TITLES[section] ?? null })),
];
const SUGGESTED = ["privacy:settings.privacy.lastSeen", "notifications", "appearance:settings.appearance.theme", "storage", "safety:settings.twoStep.title", "devices"];
const RECENT_KEY = "parley.settingsRecent";
const STATE_KEY = "parley.settingsSearch";
export const FIND_KEY = "parley.settingsFind";

// The search as it was left, kept for this tab, so coming back from a result finds it open with the same words.
export function keptSearch(): { open: boolean; query: string } {
  try {
    const v = JSON.parse(sessionStorage.getItem(STATE_KEY) ?? "null");
    return v && typeof v.query === "string" ? { open: !!v.open, query: v.query } : { open: false, query: "" };
  } catch {
    return { open: false, query: "" };
  }
}
function keepSearch(open: boolean, query: string) {
  try {
    if (open) sessionStorage.setItem(STATE_KEY, JSON.stringify({ open, query }));
    else sessionStorage.removeItem(STATE_KEY);
  } catch {}
}
function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string" && ITEMS.some((i) => i.id === x)).slice(0, 30) : [];
  } catch {
    return [];
  }
}
function writeRecent(ids: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, 30)));
  } catch {}
}
// Words, lower-cased and without accents, for matching the start of words.
const words = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export function SettingsSearch({ from, area, restored, onClose }: { from: DOMRect | null; area: DOMRect; restored: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const reduce = useReduceMotion();
  // A result opened on a phone stands over the list, and so over the search: out of the way while it is open, and as it was
  // left on coming back.
  const split = useIsSplit();
  const away = usePathname() !== "/settings" && !split;
  const [present, safeToRemove] = usePresence();
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(() => (restored ? keptSearch().query : ""));
  const [recent, setRecent] = useState<string[]>(() => readRecent());
  useLayer(true, onClose, root);
  useEffect(() => keepSearch(true, query), [query]);
  // The tab bar steps down while the search is open.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-settings-search", present);
    return () => document.documentElement.removeAttribute("data-settings-search");
  }, [present]);

  // The field: from the glass with Search in it to the width of the top, on a spring; back again as it closes.
  const at = useRef({ p: 0, dy: 0 }).current;
  const clock = useRef<{ stop: () => void } | null>(null);
  const paint = (p: number) => {
    at.p = p;
    const f = field.current;
    const r = root.current;
    if (!f || !r) return;
    r.style.setProperty("--search-in", Math.min(1, Math.max(0, p)).toFixed(3));
    if (!from) return;
    const box = f.getBoundingClientRect();
    // The field's own box at rest; its clip starts at the glass's place inside it.
    const l = Math.max(0, from.left - box.left);
    const rr = Math.max(0, box.right - from.right);
    const k = Math.max(0, p);
    // The key's own height too: the search keys stand a little higher than the field comes to rest.
    const dy = (from.top + from.height / 2 - (box.top + box.height / 2 - at.dy)) * (1 - k);
    at.dy = dy;
    f.style.clipPath = `inset(0px ${(rr * (1 - k)).toFixed(1)}px 0px ${(l * (1 - k)).toFixed(1)}px round 22px)`;
    f.style.transform = dy ? `translateY(${dy.toFixed(1)}px)` : "";
    // What is in it comes along from the key rather than waiting under the clip.
    for (const c of f.children) (c as HTMLElement).style.transform = k < 1 ? `translateX(${((l - 4) * (1 - k)).toFixed(1)}px)` : "";
  };
  useLayoutEffect(() => {
    if (restored || reduce) {
      paint(1);
      if (!restored) input.current?.focus({ preventScroll: true });
      return;
    }
    paint(0);
    clock.current = animate(0, 1, { type: "spring", visualDuration: 0.4, bounce: 0, onUpdate: paint });
    // Typing starts at once: the keyboard comes up with the field.
    input.current?.focus({ preventScroll: true });
    return () => clock.current?.stop();
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (present) return;
    clock.current?.stop();
    if (reduce) return void safeToRemove?.();
    clock.current = animate(at.p, 0, { type: "spring", visualDuration: 0.3, bounce: 0, onUpdate: paint, onComplete: () => safeToRemove?.() });
    // Once, as it goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  const q = words(query);
  const results = useMemo(() => {
    if (!q.length) return null;
    return ITEMS.filter((it) => {
      const hay = words(`${t(it.key)} ${it.crumb ? t(it.crumb) : ""}`);
      return q.every((w) => hay.some((h) => h.startsWith(w)));
    }).slice(0, 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, t]);
  const recentItems = recent.map((id) => ITEMS.find((i) => i.id === id)).filter((i): i is Item => !!i);
  const suggested = SUGGESTED.map((id) => ITEMS.find((i) => i.id === id)).filter((i): i is Item => !!i);

  const pick = (it: Item) => {
    const next = [it.id, ...recent.filter((x) => x !== it.id)];
    setRecent(next);
    writeRecent(next);
    keepSearch(true, query);
    try {
      if (it.crumb) sessionStorage.setItem(FIND_KEY, t(it.key));
      else sessionStorage.removeItem(FIND_KEY);
    } catch {}
    input.current?.blur();
    router.push(`/settings/${it.section}`, { scroll: false });
  };
  const forget = (id: string) => {
    const next = recent.filter((x) => x !== id);
    setRecent(next);
    writeRecent(next);
  };

  const row = (it: Item, removable: boolean, i: number) => {
    const Icon = SECTION_ICONS[it.section] ?? Search;
    return (
      <motion.li
        key={it.id}
        layout={reduce ? false : "position"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.22, delay: Math.min(i, 10) * 0.018 } }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        className="group relative"
      >
        <button type="button" onClick={() => pick(it)} className="flex min-h-[58px] w-full items-center gap-3.5 rounded-[18px] px-3 py-2 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.08]">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-foreground/80">
            <Icon size={18} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16px] leading-tight">{t(it.key)}</span>
            {it.crumb && <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{t(it.crumb)}</span>}
          </span>
        </button>
        {removable && (
          <button
            type="button"
            aria-label={t("settings.search.forget", { name: t(it.key) })}
            onClick={() => forget(it.id)}
            className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground opacity-70 transition hover:bg-foreground/[0.06] hover:opacity-100"
          >
            <X size={16} strokeWidth={2} />
          </button>
        )}
      </motion.li>
    );
  };

  const close = () => {
    keepSearch(false, "");
    onClose();
  };

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-label={t("settings.search.title")}
      inert={away}
      className={cn("fixed z-40 flex flex-col transition-opacity duration-200", (!present || away) && "pointer-events-none", away && "opacity-0")}
      style={{ left: area.left, top: area.top, width: area.width, height: area.height, "--search-in": 0 } as React.CSSProperties}
    >
      {/* The page under it gives way. */}
      <div aria-hidden className="absolute inset-0 bg-background" style={{ opacity: "var(--search-in)" }} />
      <div className="relative flex h-[calc(env(safe-area-inset-top)+66px)] shrink-0 items-end gap-2 ps-3 pe-4 pb-2.5 md:px-4">
        <div ref={field} className="glass flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full ps-3.5 pe-3.5">
          <Search size={18} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={input}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("settings.search.placeholder")}
            aria-label={t("settings.search.placeholder")}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <button
          type="button"
          aria-label={t("common.close")}
          onClick={close}
          className="glass grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform active:scale-[0.92]"
          style={{ opacity: "var(--search-in)", transform: "scale(calc(0.6 + 0.4 * var(--search-in)))" }}
        >
          <X size={20} strokeWidth={2} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-3 pb-28" style={{ opacity: "var(--search-in)", transform: "translateY(calc((1 - var(--search-in)) * 14px))" }}>
        {results ? (
          results.length ? (
            <ul className="flex flex-col" data-settings-results>
              <AnimatePresence initial={false}>{results.map((it, i) => row(it, false, i))}</AnimatePresence>
            </ul>
          ) : (
            <motion.p key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 pt-16 text-center text-[15px] text-muted-foreground">
              {t("settings.search.none", { query: query.trim() })}
            </motion.p>
          )
        ) : recentItems.length ? (
          <section>
            <div className="flex items-center justify-between px-4 pb-1">
              <h2 className="text-[13px] font-semibold text-muted-foreground">{t("settings.search.recent")}</h2>
              <button
                type="button"
                onClick={() => {
                  setRecent([]);
                  writeRecent([]);
                }}
                className="rounded-full px-2 py-1 text-[13px] font-semibold text-foreground/80 hover:bg-foreground/[0.06]"
              >
                {t("settings.search.clearRecent")}
              </button>
            </div>
            <ul className="flex flex-col" data-settings-recent>
              <AnimatePresence initial={false}>{recentItems.map((it, i) => row(it, true, i))}</AnimatePresence>
            </ul>
          </section>
        ) : (
          <section>
            <h2 className="px-4 pb-1 text-[13px] font-semibold text-muted-foreground">{t("settings.search.suggested")}</h2>
            <ul className="flex flex-col">{suggested.map((it, i) => row(it, false, i))}</ul>
          </section>
        )}
      </div>
    </div>,
    document.body,
  );
}

// On a section's page, the row a search picked: brought into view and lit for a moment, once.
export function useFoundRow(container: React.RefObject<HTMLElement | null>, section: string) {
  useEffect(() => {
    let text: string | null = null;
    try {
      text = sessionStorage.getItem(FIND_KEY);
      sessionStorage.removeItem(FIND_KEY);
    } catch {}
    if (!text) return;
    const id = window.setTimeout(() => {
      const box = container.current;
      if (!box) return;
      const hit = [...box.querySelectorAll<HTMLElement>("button, a, label, [role=switch], [role=button], h2, h3, span, p")].find((el) => el.textContent?.trim() === text && el.offsetParent);
      const target = hit?.closest<HTMLElement>("li, a, button, label, [role=button], section > div") ?? hit;
      if (!target) return;
      target.scrollIntoView({ block: "center", behavior: "smooth" });
      target.classList.remove("settings-found");
      void target.offsetWidth;
      target.classList.add("settings-found");
      window.setTimeout(() => target.classList.remove("settings-found"), 1900);
    }, 380);
    return () => window.clearTimeout(id);
  }, [container, section]);
}
