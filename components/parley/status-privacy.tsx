"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Id, Settings, StatusAudience, User } from "@/lib/types";
import { statusContacts } from "@/app/actions";
import { useApp } from "./provider";
import { Avatar, Button, SectionLabel, spring, Loading, Tick } from "./ui";
import { PickerSheet, SearchField } from "./pickers";
import { useI18n } from "./i18n";
import type { Translate } from "@/lib/i18n";

// Settings → Privacy → Status: who sees your status updates. The server applies the choice to updates
// already shared as well as new ones (lib/server/statuses.ts).

const firstNames = (ids: Id[], users: Record<Id, User>) => ids.map((id) => users[id]?.name.split(" ")[0]).filter((n): n is string => !!n);

// "Cy", "Cy and Dee", or "3 people", in the language's own words for "and".
function who(ids: Id[], users: Record<Id, User>, t: Translate, locale: string) {
  const names = firstNames(ids, users);
  if (ids.length === 1 && names.length === 1) return names[0];
  if (ids.length === 2 && names.length === 2) return new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
  return t("status.privacy.people", { count: ids.length });
}

// Who sees your status, in a few words, for the row in Settings → Privacy: "My contacts", "Hidden from Cy",
// "Shared with 3 people".
export function statusAudienceLabel(s: Settings, users: Record<Id, User>, t: Translate, locale: string): string {
  if (s.statusAudience === "except" && s.statusExcept.length) return t("status.privacy.exceptSub", { who: who(s.statusExcept, users, t, locale) });
  if (s.statusAudience === "only") return s.statusOnly.length ? t("status.privacy.onlySub", { who: who(s.statusOnly, users, t, locale) }) : t("status.privacy.onlyNone");
  return t("settings.visibility.contacts");
}

// `inSheet`: shown in a sheet (Settings → Privacy → Status, or over the status composer), which has its own title, so the heading is left out
// and the people picker opens above the sheet (`layer`).
export function StatusPrivacy({ inSheet = false, layer }: { inSheet?: boolean; layer?: string } = {}) {
  const { state, act, toast } = useApp();
  const { t, locale } = useI18n();
  const s = state.settings;
  const [picking, setPicking] = useState<null | "except" | "only">(null);
  const idBase = useId();
  const named = (ids: Id[]) => who(ids, state.users, t, locale);

  const options: { value: StatusAudience; label: string; sub: string; picks: boolean }[] = [
    { value: "contacts", label: t("settings.visibility.contacts"), sub: t("status.privacy.contactsSub"), picks: false },
    {
      value: "except",
      label: t("status.privacy.except"),
      sub: s.statusExcept.length ? t("status.privacy.exceptSub", { who: named(s.statusExcept) }) : t("status.privacy.exceptEmpty"),
      picks: true,
    },
    {
      value: "only",
      label: t("status.privacy.only"),
      sub: s.statusOnly.length ? t("status.privacy.onlySub", { who: named(s.statusOnly) }) : t("status.privacy.onlyEmpty"),
      picks: true,
    },
  ];

  const choose = (value: StatusAudience) => {
    if (value === "contacts") {
      if (s.statusAudience !== "contacts") {
        act({ type: "settings", patch: { statusAudience: "contacts" } });
        toast(t("status.privacy.sharedAll"));
      }
      return;
    }
    setPicking(value);
  };

  return (
    <section id={inSheet ? undefined : "status"} className={inSheet ? undefined : "mb-6 scroll-mt-4"}>
      {!inSheet && <SectionLabel>{t("status.privacy.title")}</SectionLabel>}
      {/* In a sheet the choices sit on a flat card, so no shadow is cut by the sheet's edge. */}
      <div
        role="radiogroup"
        aria-label={t("status.privacy.question")}
        className={cn(
          "divide-y divide-foreground/[0.07] overflow-hidden",
          inSheet ? "rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]" : "glass rounded-[22px]",
        )}
      >
        {options.map((o) => {
          const on = s.statusAudience === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={o.label}
              aria-describedby={`${idBase}-${o.value}`}
              onClick={() => choose(o.value)}
              className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] md:min-h-[56px] md:py-2.5"
            >
              <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors", on ? "metal border-transparent" : "border-foreground/30")}>
                <Tick on={on} size={13} strokeWidth={2.6} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{o.label}</span>
                <span id={`${idBase}-${o.value}`} className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{o.sub}</span>
              </span>
              {o.picks && <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />}
            </button>
          );
        })}
      </div>
      <p className={cn("pt-2.5 text-[13px] leading-relaxed text-muted-foreground", inSheet ? "px-1 pt-3" : "px-4")}>{t("status.privacy.note")}</p>
      <StatusPeopleSheet
        layer={layer}
        mode={picking}
        initial={picking === "except" ? s.statusExcept : picking === "only" ? s.statusOnly : []}
        onClose={() => setPicking(null)}
        onDone={(mode, ids) => {
          act({ type: "settings", patch: mode === "except" ? { statusAudience: "except", statusExcept: ids } : { statusAudience: "only", statusOnly: ids } });
          setPicking(null);
          toast(
            mode === "except"
              ? ids.length
                ? t("status.privacy.hiddenFrom", { who: named(ids) })
                : t("status.privacy.sharedAll")
              : ids.length
                ? t("status.privacy.sharedOnly", { who: named(ids) })
                : t("status.privacy.sharedNone"),
          );
        }}
      />
    </section>
  );
}

// Pick people from your contacts. For "except" the picked people won't see your updates; for "only", only they will.
function StatusPeopleSheet({
  mode,
  initial,
  onClose,
  onDone,
  layer,
}: {
  layer?: string;
  mode: null | "except" | "only";
  initial: Id[];
  onClose: () => void;
  onDone: (mode: "except" | "only", ids: Id[]) => void;
}) {
  const { t } = useI18n();
  const [people, setPeople] = useState<User[] | null>(null);
  const [picked, setPicked] = useState<Set<Id>>(() => new Set(initial));
  const [q, setQ] = useState("");
  // Each opening starts from the saved list.
  const [openFor, setOpenFor] = useState(mode);
  if (openFor !== mode) {
    setOpenFor(mode);
    if (mode) {
      setPicked(new Set(initial));
      setQ("");
    }
  }

  useEffect(() => {
    if (!mode) return;
    let alive = true;
    void statusContacts().then((list) => {
      if (alive) setPeople(list);
    });
    return () => {
      alive = false;
    };
  }, [mode]);

  const shown = mode ?? openFor;
  const needle = q.trim().toLowerCase();
  const list = (people ?? []).filter((u) => !needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle));
  const count = picked.size;
  const toggle = (id: Id) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const summary =
    shown === "except"
      ? count === 0
        ? t("status.privacy.exceptAll")
        : t("status.privacy.exceptCount", { count })
      : count === 0
        ? t("status.privacy.onlyNone")
        : t("status.privacy.onlyCount", { count });

  return (
    <PickerSheet
      layer={layer}
      open={!!mode}
      onClose={onClose}
      title={shown === "except" ? t("status.privacy.hideFrom") : t("status.privacy.shareWith")}
      footer={
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 text-[13px] text-muted-foreground" aria-live="polite">{summary}</p>
          <Button onClick={() => mode && onDone(mode, Array.from(picked))} disabled={people === null}>
            {t("common.done")}
          </Button>
        </div>
      }
    >
      <SearchField value={q} onChange={setQ} placeholder={t("status.privacy.search")} />
      {people === null && <Loading label={t("status.privacy.loading")} className="pt-6 pb-2" />}
      {people && people.length === 0 && (
        <p className="px-2 pt-8 text-center text-[14px] leading-relaxed text-muted-foreground">{t("status.privacy.noContacts")}</p>
      )}
      {people && people.length > 0 && list.length === 0 && <p className="px-2 pt-8 text-center text-[14px] text-muted-foreground">{t("status.privacy.noMatch")}</p>}
      <ul role="list" className="mt-2 flex flex-col">
        {list.map((u) => {
          const on = picked.has(u.id);
          return (
            <li key={u.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(u.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]"
              >
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground"><bdi dir="ltr">@{u.handle}</bdi></span>
                </span>
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200",
                    on ? (shown === "except" ? "danger-metal border-transparent" : "metal border-transparent") : "border-foreground/25",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span key="on" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className="grid place-items-center">
                        {shown === "except" ? <span className="block h-[2.5px] w-2.5 rounded-full bg-current" /> : <Check size={13} strokeWidth={3} />}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </PickerSheet>
  );
}
