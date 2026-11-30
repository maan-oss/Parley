"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Archive, Check, ChevronRight, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Id, Settings, StatusAudience, User } from "@/lib/types";
import { statusContacts } from "@/app/actions";
import { archiveSnapshot, archiveSwitchSnapshot, clearAccountArchive, serverArchive, setArchiveOn, subscribeArchive, subscribeArchiveSwitch } from "@/lib/status-archive";
import { useApp } from "./provider";
import { AutoHeight, Avatar, Button, RadioMark, Row, SectionLabel, spring, Loading, Switch } from "./ui";
import { PickerSheet, SearchField } from "./pickers";
import { CloseMark } from "./status-bits";
import { useI18n } from "./i18n";
import type { Translate } from "@/lib/i18n";

// Settings → Privacy → Status: who sees your status updates, your close friends, and (in Settings) the archive on this device.
// The server applies the privacy choice and the close friends list to updates already shared as well as new ones
// (lib/server/statuses.ts): each update follows the one it was shared to.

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

// The close friends list in a few words, for the rows that open it: "Cy", "Cy and Dee", "3 people", or a nudge to pick some.
export function closeFriendsLabel(s: Settings, users: Record<Id, User>, t: Translate, locale: string): string {
  return s.statusClose.length ? who(s.statusClose, users, t, locale) : t("status.close.empty");
}

// `inSheet`: shown in a sheet (Settings → Privacy → Status, or over the status composer), which has its own title, so the heading is left out
// and the people picker opens above the sheet (`layer`). `archive`: also the switch for the archive on this device (Settings only).
export function StatusPrivacy({ inSheet = false, layer, archive = false }: { inSheet?: boolean; layer?: string; archive?: boolean } = {}) {
  const { state, act, toast } = useApp();
  const { t, locale } = useI18n();
  const s = state.settings;
  const [picking, setPicking] = useState<null | "except" | "only">(null);
  const [closeOpen, setCloseOpen] = useState(false);
  const idBase = useId();
  const named = (ids: Id[]) => who(ids, state.users, t, locale);
  const card = inSheet ? "rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]" : "glass rounded-[22px]";
  const note = cn("pt-2.5 text-[13px] leading-relaxed text-muted-foreground", inSheet ? "px-1 pt-3" : "px-4");

  const options: { value: StatusAudience; label: string; sub?: string; picks: boolean }[] = [
    { value: "contacts", label: t("settings.visibility.contacts"), picks: false },
    {
      value: "except",
      label: t("status.privacy.except"),
      sub: s.statusExcept.length ? t("status.privacy.exceptSub", { who: named(s.statusExcept) }) : undefined,
      picks: true,
    },
    {
      value: "only",
      label: t("status.privacy.only"),
      sub: s.statusOnly.length ? t("status.privacy.onlySub", { who: named(s.statusOnly) }) : undefined,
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
              aria-describedby={o.sub ? `${idBase}-${o.value}` : undefined}
              onClick={() => choose(o.value)}
              className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] md:min-h-[56px] md:py-2.5"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{o.label}</span>
                {o.sub && <span id={`${idBase}-${o.value}`} className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{o.sub}</span>}
              </span>
              {o.picks && <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />}
              <RadioMark on={on} group={idBase} />
            </button>
          );
        })}
      </div>
      <p className={note}>{t("status.privacy.note")}</p>

      {/* Close friends: the list a close friends update goes to, picked update by update in the composer. */}
      <SectionLabel className={cn("pt-6", inSheet && "px-1")}>{t("status.close.title")}</SectionLabel>
      <div className={cn("overflow-hidden", card)}>
        <button
          type="button"
          onClick={() => setCloseOpen(true)}
          aria-label={t("status.close.edit")}
          aria-describedby={`${idBase}-close`}
          data-close-friends-row
          className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.07] md:min-h-[56px] md:py-2.5"
        >
          <CloseMark size={22} />
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] font-medium">{t("status.close.title")}</span>
            <span id={`${idBase}-close`} className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
              {closeFriendsLabel(s, state.users, t, locale)}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />
        </button>
      </div>
      <p className={note}>{t("status.close.note")}</p>
      <CloseFriendsSheet open={closeOpen} layer={layer} onClose={() => setCloseOpen(false)} onDone={() => setCloseOpen(false)} />

      {archive && <ArchiveSetting card={card} note={note} inSheet={inSheet} />}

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

// The close friends list, to pick from your contacts: from Settings → Privacy → Status and from the composer's audience sheet.
// Saved as it is done (Settings.statusClose); the server takes close friends updates already shared from anyone taken off it,
// and gives them to anyone put on it (lib/server/statuses.ts). `onDone` hears the new list.
export function CloseFriendsSheet({ open, onClose, onDone, layer }: { open: boolean; onClose: () => void; onDone: (ids: Id[]) => void; layer?: string }) {
  const { state, act, toast } = useApp();
  const { t, locale } = useI18n();
  return (
    <StatusPeopleSheet
      layer={layer}
      mode={open ? "close" : null}
      initial={state.settings.statusClose}
      onClose={onClose}
      onDone={(_, ids) => {
        act({ type: "settings", patch: { statusClose: ids } });
        toast(ids.length ? t("status.close.saved", { who: who(ids, state.users, t, locale) }) : t("status.close.cleared"));
        onDone(ids);
      }}
    />
  );
}

// "Keep my updates in the archive on this device", and a way to clear what is kept. The switch is this device's own
// (lib/status-archive.ts), so it is read from there, not from the account's settings.
export function ArchiveSetting({ card, note, inSheet, heading = true }: { card: string; note: string; inSheet: boolean; heading?: boolean }) {
  const { state, toast } = useApp();
  const { t } = useI18n();
  const me = state.me.id;
  const on = useSyncExternalStore(subscribeArchiveSwitch, archiveSwitchSnapshot, () => true);
  const subscribe = useCallback((cb: () => void) => subscribeArchive(me, cb), [me]);
  const kept = useSyncExternalStore(subscribe, archiveSnapshot, serverArchive).items.length;
  const [asking, setAsking] = useState(false);
  const askRef = useRef<HTMLDivElement>(null);
  return (
    <>
      {heading && <SectionLabel className={cn("pt-6", inSheet && "px-1")}>{t("status.archive.title")}</SectionLabel>}
      <div className={cn("divide-y divide-foreground/[0.07] overflow-hidden", card)}>
        <Row icon={Archive} title={t("status.archive.setting")} chevron={false} trailing={<Switch checked={on} onChange={setArchiveOn} label={t("status.archive.setting")} />} />
        {kept > 0 && (
          <div>
            <Row icon={Trash2} danger title={t("status.archive.clear")} value={kept} chevron={false} onClick={() => setAsking((a) => !a)} />
            {/* Asked here, in the same card, not in a second drawer over this one. It opens to its height as its words fade in,
                and folds away the same way at once, never sitting below the card before the card has made room for it; the
                drawer grows and shrinks with it in the same frames (Sheet). */}
            <AnimatePresence initial={false}>
              {asking && (
                // Marked while it opens or folds (data-growing): the drawer and the card round it then follow its height
                // frame by frame, rather than each gliding after it on a spring of its own, which shook.
                <motion.div
                  key="ask"
                  // Its words and buttons fade over the same time it takes to open or fold, so what is in it and the room it
                  // takes come and go as one, rather than the buttons vanishing first and an empty band closing after them.
                  initial={{ height: 0, opacity: 0 }}
                  // On a curve that lands exactly (a spring stops short and jumps its last half pixel, a judder at the very end).
                  animate={{ height: "auto", opacity: 1, transition: { height: { duration: 0.34, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.28, delay: 0.03, ease: "easeOut" } } }}
                  exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.32, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.24, ease: [0.4, 0, 1, 1] } } }}
                  onAnimationStart={() => askRef.current?.setAttribute("data-growing", "")}
                  onAnimationComplete={() => askRef.current?.removeAttribute("data-growing")}
                  ref={askRef}
                  className="overflow-hidden"
                >
                  <div className="flex flex-col gap-3 px-4 pt-0.5 pb-4">
                    <p className="text-[14px] leading-snug text-muted-foreground">{t("status.archive.clearBody", { count: kept })}</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button variant="glass" onClick={() => setAsking(false)}>
                        {t("common.cancel")}
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          setAsking(false);
                          void clearAccountArchive(me).then(() => toast(t("status.archive.cleared")));
                        }}
                      >
                        <Trash2 size={16} /> {t("status.archive.clearConfirm")}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
      {/* One line: where it's kept. */}
      <p className={note}>{t("status.archive.onlyHere")}</p>
    </>
  );
}

// Pick people from your contacts. For "except" the picked people won't see your updates; for "only", only they will; for
// "close", they are your close friends.
type PeopleMode = "except" | "only" | "close";
function StatusPeopleSheet({
  mode,
  initial,
  onClose,
  onDone,
  layer,
}: {
  layer?: string;
  mode: null | PeopleMode;
  initial: Id[];
  onClose: () => void;
  onDone: (mode: PeopleMode, ids: Id[]) => void;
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
  const { state } = useApp();
  // Picked people as they were picked (a Set keeps that order), found among the contacts or, while they load, among the people known.
  const pickedList = Array.from(picked)
    .map((id) => people?.find((u) => u.id === id) ?? state.users[id])
    .filter((u): u is User => !!u);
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
      : shown === "close"
        ? count === 0
          ? t("status.close.none")
          : t("status.close.count", { count })
        : count === 0
          ? t("status.privacy.onlyNone")
          : t("status.privacy.onlyCount", { count });

  return (
    <PickerSheet
      layer={layer}
      open={!!mode}
      onClose={onClose}
      title={shown === "except" ? t("status.privacy.hideFrom") : shown === "close" ? t("status.close.title") : t("status.privacy.shareWith")}
      footer={
        <div className="flex items-center gap-3">
          <p className="relative min-w-0 flex-1 overflow-hidden text-[13px] text-muted-foreground" aria-live="polite">
            {/* The count rolls to its new value. */}
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={summary} className="block truncate" initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-8px)" }} transition={spring}>
                {summary}
              </motion.span>
            </AnimatePresence>
          </p>
          <Button onClick={() => mode && onDone(mode, Array.from(picked))} disabled={people === null}>
            {t("common.done")}
          </Button>
        </div>
      }
    >
      {/* The people picked so far, in the order they were picked: each comes in as it is picked and goes as it is taken off. */}
      <AutoHeight>
        {pickedList.length > 0 && (
          <ul role="list" aria-label={summary} className="-mx-1 flex gap-1 overflow-x-auto overscroll-x-contain px-1 pt-1 pb-3 [scrollbar-width:none]" data-picked-strip>
            <AnimatePresence initial={false} mode="popLayout">
              {pickedList.map((u) => (
                <motion.li key={u.id} layout initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={spring} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => toggle(u.id)}
                    aria-label={t("status.privacy.unpick", { name: u.name })}
                    className="group flex w-[64px] flex-col items-center gap-1 rounded-2xl py-1 transition-transform active:scale-[0.96]"
                  >
                    <span className="relative">
                      <Avatar name={u.name} hue={u.hue} photo={u.photo} size={46} />
                      <span aria-hidden className="absolute -end-0.5 -bottom-0.5 grid size-[18px] place-items-center rounded-full bg-foreground/60 text-background ring-2 ring-(--sheet-bg,var(--background)) transition-colors group-hover:bg-foreground/80">
                        <X size={11} strokeWidth={2.8} />
                      </span>
                    </span>
                    <span dir="auto" className="w-full truncate text-center text-[11.5px] text-muted-foreground">{u.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </AutoHeight>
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
                    on
                      ? shown === "except"
                        ? "danger-solid border-transparent"
                        : shown === "close"
                          ? "border-transparent bg-(--close) text-(--close-ink)"
                          : "metal border-transparent"
                      : "border-foreground/25",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span key="on" initial={{ transform: "scale(0)" }} animate={{ transform: "scale(1)" }} exit={{ transform: "scale(0)" }} transition={spring} className="grid place-items-center">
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
