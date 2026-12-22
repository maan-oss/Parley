"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { lazyPart } from "./lazy";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BellRing, Briefcase, ChevronRight, GraduationCap, House, Users, Lock, Minus, PhoneIncoming, Plus, Search, Trash2, Wallpaper } from "lucide-react";
import { ringtoneName } from "./ringtone-name";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Key } from "@/lib/i18n";
import type { ToneName } from "@/lib/types";
import { cn } from "@/lib/cn";
import { FOLDER_NAME_MAX, MAX_FOLDERS, MAX_FOLDER_CHATS } from "@/lib/folders";
import type { Chat, ChatFolder, FolderRules, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { PlusHeading } from "./plus-heading";
import { SearchField } from "./pickers";
import { uid, useApp } from "./provider";
import { Avatar, Button, NotchedField, SectionLabel, Sheet, StepDots, Switch, PickMark, Unfold, useReduceMotion } from "./ui";

// A folder's theme, alert tone and ringtone (Parley Plus), each chosen in its own sheet, loaded when first opened.
const WallpaperSheet = lazyPart(() => import("./pickers").then((m) => m.WallpaperSheet));
const ToneSheet = lazyPart(() => import("./plus-pages").then((m) => m.ToneSheet));
const RingtoneSheet = lazyPart(() => import("./plus-pages").then((m) => m.RingtoneSheet));
const PerkSheet = lazyPart(() => import("./plus-perks").then((m) => m.PerkSheet));
const loadNames = () => import("./pickers");

const IDEA_ICONS = { family: House, friends: Users, work: Briefcase, college: GraduationCap };
// Making or changing a chat folder: its name and the chats in it. Deleting is asked for by the caller (onDelete),
// which confirms first.
export function FolderSheet({ open, onClose, folder, onDelete, layer }: { open: boolean; onClose: () => void; folder: ChatFolder | null; onDelete: (folder: ChatFolder) => void; layer?: string }) {
  const { t } = useI18n();
  // The sheet keeps what it was opened as while it closes.
  const [making, setMaking] = useState(!folder);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setMaking(!folder);
  }
  if (making)
    return (
      <Sheet open={open} onClose={onClose} title={t("chats.folders.new")} layer={layer} className="h-[min(88dvh,680px)] md:h-[min(620px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
        {(open || wasOpen) && <FolderSteps onClose={onClose} />}
      </Sheet>
    );
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.folders.edit")} layer={layer}>
      {open && <FolderForm folder={folder} onClose={onClose} onDelete={onDelete} />}
    </Sheet>
  );
}

const PAGE = { type: "tween", duration: 0.36, ease: [0.32, 0.72, 0, 1] } as const;

// A new folder, a step at a time, as a new channel is made (channel-create.tsx): what it is called, what goes into it by
// itself, and the chats picked by hand. What Plus adds to a folder (a theme, sounds) is on its Edit screen.
function FolderSteps({ onClose }: { onClose: () => void }) {
  const { state, act } = useApp();
  const { t, dir } = useI18n();
  const reduce = useReduceMotion();
  const [step, setStep] = useState(0);
  const [way, setWay] = useState<1 | -1>(1);
  const [name, setName] = useState("");
  const [rules, setRules] = useState<FolderRules>({});
  const [picked, setPicked] = useState<Id[]>([]);
  const [query, setQuery] = useState("");
  const chats = useMemo(() => state.chats.filter((c) => !c.locked && !c.exited).sort((a, b) => a.name.localeCompare(b.name)), [state.chats]);
  const full = state.folders.length >= MAX_FOLDERS;
  const clean = name.trim();
  const go = (to: number) => {
    setWay(to > step ? 1 : -1);
    setStep(to);
  };
  const toggle = (id: Id) => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= MAX_FOLDER_CHATS ? list : [...list, id]));
  const save = () => {
    act({ type: "folders", folders: [...state.folders, withRules({ id: uid(), name: clean, chatIds: picked }, rules)] });
    onClose();
  };
  const blocked = !clean || full;
  const titles = [t("chats.folders.new"), t("chats.folders.auto"), t("chats.folders.chats")];
  const sign = (dir === "rtl" ? -1 : 1) * way;
  const q = query.trim().toLowerCase();
  const found = chats.filter((c) => !q || c.name.toLowerCase().includes(q));
  return (
    <form
      className="contents"
      data-folder-steps={step}
      onSubmit={(e) => {
        e.preventDefault();
        if (blocked) return;
        if (step < 2) go(step + 1);
        else save();
      }}
    >
      <div data-meet-page className="flex shrink-0 items-start gap-3 ps-5 pe-[60px] pt-4 pb-3 md:px-6 md:pe-[64px]">
        <h3 className="min-w-0 flex-1 text-[26px] leading-[1.15] font-bold tracking-[-0.02em]">{titles[step]}</h3>
        <StepDots count={3} at={step} label={t("setup.progress", { step: step + 1, total: 3 })} name={t("chats.folders.new")} className="mt-[13px] shrink-0" />
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={sign}>
          <motion.div
            key={step}
            custom={sign}
            variants={{ enter: (s: number) => ({ x: `${100 * s}%` }), center: { x: "0%" }, leave: (s: number) => ({ x: `${-100 * s}%` }) }}
            initial="enter"
            animate="center"
            exit="leave"
            transition={reduce ? { duration: 0 } : PAGE}
            className="scroll-edge absolute inset-0 overflow-y-auto overscroll-contain px-5 pt-1 pb-4 md:px-6"
          >
            {step === 0 && (
              <>
                <NotchedField id="folder-name" size="lg" label={t("chats.folders.name")} value={name} onChange={(v) => setName(v.slice(0, FOLDER_NAME_MAX))} maxLength={FOLDER_NAME_MAX} dir="auto" className="mt-1.5" />
                <div className="grid grid-cols-2 gap-2.5 pt-5" role="group" aria-label={t("chats.folders.ideas")}>
                  {(["family", "friends", "work", "college"] as const).map((k) => {
                    const word = t(`chats.folders.idea.${k}`);
                    const Icon = IDEA_ICONS[k];
                    const on = name === word;
                    return (
                      <button key={k} type="button" aria-pressed={on} onClick={() => setName(word)} data-folder-idea={k} className={cn("flex h-[104px] flex-col items-start justify-between rounded-[24px] p-4 text-start text-[17px] font-semibold transition-[background-color,box-shadow,scale] active:scale-[0.97]", on ? "bg-foreground/[0.07] shadow-[inset_0_0_0_2px_var(--foreground)]" : "bg-foreground/[0.045]")}>
                        <Icon size={25} strokeWidth={1.7} aria-hidden />
                        {word}
                      </button>
                    );
                  })}
                </div>
                {full && (
                  <p role="alert" className="px-1 pt-4 text-[13.5px] text-(--danger)">
                    {t("chats.folders.limit")}
                  </p>
                )}
              </>
            )}
            {step === 1 && <FolderRulesEditor rules={rules} onRules={setRules} />}
            {step === 2 && (
              <>
                {chats.length > 0 && <SearchField value={query} onChange={setQuery} placeholder={t("chats.favorites.search")} />}
                <ul role="list" className="-mx-2 flex flex-col pt-2" data-folder-chats>
                  {found.map((c) => {
                    const on = picked.includes(c.id);
                    return (
                      <li key={c.id}>
                        <button type="button" role="checkbox" aria-checked={on} aria-label={c.name} onClick={() => toggle(c.id)} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-start transition-colors active:bg-foreground/[0.08]">
                          <Avatar name={c.name} hue={c.hue} photo={c.photo} size={46} />
                          <span dir="auto" className="min-w-0 flex-1 truncate text-[16px] font-medium">{c.name}</span>
                          <PickMark on={on} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {found.length === 0 && <p className="px-1 pt-6 text-center text-[14px] text-muted-foreground">{t(chats.length ? "chats.favorites.noMatch" : "chats.folders.noChats")}</p>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div data-sheet-pinned className="flex shrink-0 gap-2.5 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6 md:pb-6">
        {step > 0 && (
          <Button type="button" variant="glass" className="px-6" onClick={() => go(step - 1)}>
            {t("common.back")}
          </Button>
        )}
        <Button type="submit" className="min-w-0 flex-1" disabled={blocked}>
          {step < 2 ? t("common.next") : t("common.save")}
        </Button>
      </div>
    </form>
  );
}

// Chats the folder takes in by itself, and the ones it leaves out, so it keeps up without being edited. Each heading sits
// close over its own card and well clear of the one before it.
function FolderRulesEditor({ rules, onRules, titled }: { rules: FolderRules; onRules: (next: FolderRules) => void; titled?: boolean }) {
  const { t } = useI18n();
  const rule = (k: keyof FolderRules) => (on: boolean) => onRules({ ...rules, [k]: on });
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        {titled && <SectionLabel className="px-1 pb-0">{t("chats.folders.auto")}</SectionLabel>}
        <div className="glass flex flex-col rounded-[20px]">
          <RuleRow label={t("chats.folders.rule.groups")} checked={!!rules.groups} onChange={rule("groups")} />
          <RuleRow label={t("chats.folders.rule.direct")} checked={!!rules.direct} onChange={rule("direct")} />
          <RuleRow label={t("chats.folders.rule.unread")} checked={!!rules.unread} onChange={rule("unread")} />
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <SectionLabel className="px-1 pb-0">{t("chats.folders.leaveOut")}</SectionLabel>
        <div className="glass flex flex-col rounded-[20px]">
          <RuleRow label={t("chats.folders.rule.excludeMuted")} checked={!!rules.excludeMuted} onChange={rule("excludeMuted")} />
          <RuleRow label={t("chats.folders.rule.excludeRead")} checked={!!rules.excludeRead} onChange={rule("excludeRead")} />
        </div>
      </section>
    </div>
  );
}

function FolderForm({ folder, onClose, onDelete }: { folder: ChatFolder | null; onClose: () => void; onDelete: (folder: ChatFolder) => void }) {
  const { state, act } = useApp();
  const { t } = useI18n();
  const [name, setName] = useState(folder?.name ?? "");
  const [picked, setPicked] = useState<Id[]>(folder?.chatIds ?? []);
  const [rules, setRules] = useState<FolderRules>(folder?.rules ?? {});
  // Parley Plus: a theme, an alert tone and a ringtone for every chat in the folder.
  const [look, setLook] = useState<Pick<ChatFolder, "wallpaper" | "tone" | "ringtone">>({ wallpaper: folder?.wallpaper, tone: folder?.tone, ringtone: folder?.ringtone });
  const [lookSheet, setLookSheet] = useState<null | "wallpaper" | "tone" | "ringtone" | "perk">(null);
  const member = !!state.plusOn && !!state.plus?.plus;
  const plusShown = member || (!!state.plusOn && !inPhoneApp());
  // Locked chats stay out of folders (they only appear in Locked chats), and so do chats you've left.
  const chats = useMemo(() => state.chats.filter((c) => !c.locked && !c.exited).sort((a, b) => a.name.localeCompare(b.name)), [state.chats]);
  const clean = name.trim();
  const full = !folder && state.folders.length >= MAX_FOLDERS;
  const valid = clean.length > 0 && !full;

  const toggle = (id: Id) =>
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= MAX_FOLDER_CHATS ? list : [...list, id]));
  const save = () => {
    if (!valid) return;
    const folders = folder
      ? state.folders.map((f) => (f.id === folder.id ? withLook(withRules({ ...f, name: clean, chatIds: picked }, rules), look) : f))
      : [...state.folders, withLook(withRules({ id: uid(), name: clean, chatIds: picked }, rules), look)];
    act({ type: "folders", folders });
    onClose();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      save();
    }
  };

  return (
    <div className="flex flex-col gap-6 px-5 pt-1 pb-6">
      {/* The name field waits to be pressed: the sheet opens on its choices, not on a keyboard. */}
      <NotchedField id="folder-name" label={t("chats.folders.name")} value={name} onChange={(v) => setName(v.slice(0, FOLDER_NAME_MAX))} onKeyDown={onKey} maxLength={FOLDER_NAME_MAX} dir="auto" className="mt-1.5" />
      <FolderRulesEditor titled rules={rules} onRules={setRules} />

      <FolderChats chats={chats} picked={picked} onToggle={toggle} startOpen={!folder} />

      {plusShown && <FolderLook look={look} member={member} onOpen={(k) => setLookSheet(member ? k : "perk")} />}

      {full && (
        <p role="alert" className="px-1 text-[13px] text-(--danger)">
          {t("chats.folders.limit")}
        </p>
      )}
      {/* Delete sits above the foot, so Cancel and Save stay the last thing in reach. */}
      {folder && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(folder)}>
          <Trash2 size={16} aria-hidden /> {t("chats.folders.delete")}
        </Button>
      )}
      <div className="sheet-foot mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={!valid} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
      {plusShown && (
        <>
          {member && (
            <>
              <WallpaperSheet open={lookSheet === "wallpaper"} onClose={() => setLookSheet(null)} current={look.wallpaper ?? "default"} backgroundOnly layer="z-[60]" onPick={(id) => setLook((l) => ({ ...l, wallpaper: id === "default" ? undefined : id }))} />
              <ToneSheet open={lookSheet === "tone"} onClose={() => setLookSheet(null)} value={look.tone ?? "default"} layer="z-[60]" onPick={(id) => setLook((l) => ({ ...l, tone: id === "default" ? undefined : id }))} />
              <RingtoneSheet
                open={lookSheet === "ringtone"}
                onClose={() => setLookSheet(null)}
                value={look.ringtone ?? "default"}
                defaultRow={{ label: t("info.notify.default", { name: ringtoneName(state.settings.ringtone, t) }) }}
                layer="z-[60]"
                onPick={(id) => setLook((l) => ({ ...l, ringtone: id === "default" ? undefined : id }))}
              />
            </>
          )}
          {!member && <PerkSheet perk={lookSheet === "perk" ? "lists" : null} onClose={() => setLookSheet(null)} />}
        </>
      )}
    </div>
  );
}

// The chats picked by hand: a card of them, each with a way out, and under it the way to add more, a search over your chats
// that opens in place (a new folder opens with it, since picking is what it is made for). Everything is part of the sheet's
// own page: no list scrolling inside it, so nothing is cut short or faded at either end, and however many chats there are
// the search finds one without a long walk.
function FolderChats({ chats, picked, onToggle, startOpen }: { chats: Chat[]; picked: Id[]; onToggle: (id: Id) => void; startOpen: boolean }) {
  const { t } = useI18n();
  const [adding, setAdding] = useState(startOpen && picked.length === 0 && chats.length > 0);
  const [query, setQuery] = useState("");
  const byId = useMemo(() => new Map(chats.map((c) => [c.id, c])), [chats]);
  const inFolder = picked.map((id) => byId.get(id)).filter((c): c is Chat => !!c);
  const q = query.trim().toLowerCase();
  const found = chats.filter((c) => !picked.includes(c.id) && (!q || c.name.toLowerCase().includes(q))).slice(0, 40);
  if (chats.length === 0)
    return (
      <section className="flex flex-col gap-2">
        <SectionLabel className="px-1 pb-0">{t("chats.folders.chats")}</SectionLabel>
        <p className="px-1 text-[14px] text-muted-foreground">{t("chats.folders.noChats")}</p>
      </section>
    );
  return (
    <section className="flex flex-col gap-2" data-folder-chats>
      <SectionLabel className="px-1 pb-0">{t("chats.folders.chats")}</SectionLabel>
      {inFolder.length > 0 && (
        <ul role="list" className="glass flex flex-col overflow-hidden rounded-[20px]">
          <AnimatePresence initial={false}>
            {inFolder.map((c) => (
              <Unfold as="li" key={c.id} className="border-b border-foreground/[0.07] last:border-b-0">
                <div className="flex min-h-[58px] items-center gap-3 px-3.5 py-2">
                  <Avatar name={c.name} hue={c.hue} photo={c.photo} size={38} />
                  <span dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.name}</span>
                  <button type="button" role="checkbox" aria-checked aria-label={c.name} onClick={() => onToggle(c.id)} className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full bg-(--danger) text-white transition-transform active:scale-90">
                    <Minus size={15} strokeWidth={3} aria-hidden />
                  </button>
                </div>
              </Unfold>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <AnimatePresence initial={false} mode="popLayout">
        {adding ? (
          <Unfold key="add" className="flex flex-col gap-2.5 pt-1">
            <label data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full px-4">
              <Search size={16} className="shrink-0 text-muted-foreground" aria-hidden />
              <input autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("chats.favorites.search")} aria-label={t("chats.favorites.search")} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
            </label>
            <ul role="list" className="glass flex flex-col overflow-hidden rounded-[20px]">
              {found.map((c) => (
                <li key={c.id} className="border-b border-foreground/[0.07] last:border-b-0">
                  <button type="button" role="checkbox" aria-checked={false} aria-label={c.name} onClick={() => onToggle(c.id)} className="focus-inset flex min-h-[58px] w-full items-center gap-3 px-3.5 py-2 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
                    <Avatar name={c.name} hue={c.hue} photo={c.photo} size={38} />
                    <span dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.name}</span>
                    <span aria-hidden className="metal grid size-7 shrink-0 place-items-center rounded-full">
                      <Plus size={15} strokeWidth={2.4} />
                    </span>
                  </button>
                </li>
              ))}
              {found.length === 0 && <li className="px-4 py-5 text-center text-[13.5px] text-muted-foreground">{t("chats.favorites.noMatch")}</li>}
            </ul>
            <Button
              variant="glass"
              onClick={() => {
                setAdding(false);
                setQuery("");
              }}
            >
              {t("common.done")}
            </Button>
          </Unfold>
        ) : (
          <Unfold key="more">
            <button type="button" onClick={() => setAdding(true)} disabled={picked.length >= MAX_FOLDER_CHATS} className="glass flex min-h-[54px] w-full items-center gap-3 rounded-[20px] px-3.5 text-start text-[15px] font-medium transition-transform active:scale-[0.98] disabled:opacity-50">
              <span aria-hidden className="metal grid size-8 shrink-0 place-items-center rounded-full">
                <Plus size={16} strokeWidth={2.3} />
              </span>
              {t("chats.favorites.addMore")}
            </button>
          </Unfold>
        )}
      </AnimatePresence>
    </section>
  );
}

// A folder's look and sounds as they are kept: only the ones set.
function withLook(folder: ChatFolder, look: Pick<ChatFolder, "wallpaper" | "tone" | "ringtone">): ChatFolder {
  const next = { ...folder };
  for (const k of ["wallpaper", "tone", "ringtone"] as const) {
    if (look[k]) (next as Record<string, unknown>)[k] = look[k];
    else delete next[k];
  }
  return next;
}

// "Parley Plus" and its three rows: Theme, Alert tone, Ringtone, each with what it is set to. Locked without Plus.
function FolderLook({ look, member, onOpen }: { look: Pick<ChatFolder, "wallpaper" | "tone" | "ringtone">; member: boolean; onOpen: (k: "wallpaper" | "tone" | "ringtone") => void }) {
  const { t } = useI18n();
  // The theme's name comes from the pickers' module, loaded once a theme is set.
  const [names, setNames] = useState<null | { wallpaper: (id: string, tr: typeof t) => string }>(null);
  const wantNames = !!look.wallpaper && !names;
  useEffect(() => {
    if (!wantNames) return;
    let live = true;
    void loadNames().then((m) => live && setNames({ wallpaper: m.wallpaperName }));
    return () => {
      live = false;
    };
  }, [wantNames]);
  const none = t("settings.plus.listDefault");
  const tones: Record<ToneName | "silent", Key> = { glass: "settings.tone.glass", pop: "settings.tone.pop", chime: "settings.tone.chime", drop: "settings.tone.drop", silent: "info.notify.silent" };
  const rows = [
    { k: "wallpaper" as const, icon: Wallpaper, title: t("settings.plus.listTheme"), value: look.wallpaper ? (names?.wallpaper(look.wallpaper, t) ?? "") : none },
    { k: "tone" as const, icon: BellRing, title: t("info.notify.tone"), value: look.tone ? t(tones[look.tone]) : none },
    { k: "ringtone" as const, icon: PhoneIncoming, title: t("settings.ringtone.title"), value: look.ringtone ? ringtoneName(look.ringtone, t) : none },
  ];
  return (
    <div className="flex flex-col gap-2" data-folder-look={member ? "member" : "locked"}>
      <PlusHeading className="pt-1" />
      <div className="glass flex flex-col overflow-hidden rounded-[20px]">
        {rows.map(({ k, icon: Icon, title, value }) => (
          <button key={k} type="button" onClick={() => onOpen(k)} data-folder-look-row={k} className="focus-inset flex min-h-[52px] items-center gap-3 border-b border-foreground/[0.07] px-4 py-2.5 text-start transition-colors last:border-b-0 hover:bg-foreground/[0.065]">
            <Icon size={19} strokeWidth={1.8} aria-hidden className="shrink-0" />
            <span className="min-w-0 flex-1 text-[15px]">{title}</span>
            <span className="max-w-[45%] truncate text-[14px] text-muted-foreground">{value}</span>
            {member ? <ChevronRight size={17} aria-hidden className="-me-1 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" /> : <Lock size={14} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />}
          </button>
        ))}
      </div>
    </div>
  );
}

// A folder's rules as they are kept: only the ones that are on, or none.
function withRules(folder: ChatFolder, rules: FolderRules): ChatFolder {
  const on = Object.fromEntries(Object.entries(rules).filter(([, v]) => v === true)) as FolderRules;
  const next = { ...folder };
  if (Object.keys(on).length) next.rules = on;
  else delete next.rules;
  return next;
}

function RuleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-foreground/[0.07] px-4 py-2.5 last:border-b-0">
      <span className="text-[15px]">{label}</span>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

// Adds a chat to folders, or takes it out of them: a tick list of the person's folders, saved to the same folder list the
// Folders sheet saves. With no folders yet it says so, and offers New folder (a folder sheet over this one).
export function AddToFolderSheet({ chatId, onClose }: { chatId: Id | null; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!chatId} onClose={onClose} title={t("chats.folders.addTo")}>
      {chatId && <AddToFolderForm chatId={chatId} onClose={onClose} />}
    </Sheet>
  );
}

function AddToFolderForm({ chatId, onClose }: { chatId: Id; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const [picked, setPicked] = useState<Id[]>(() => state.folders.filter((f) => f.chatIds.includes(chatId)).map((f) => f.id));
  const [newOpen, setNewOpen] = useState(false);

  const toggle = (id: Id) => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const save = () => {
    const folders = state.folders.map((f) => {
      const has = f.chatIds.includes(chatId);
      const want = picked.includes(f.id);
      if (has === want) return f;
      return { ...f, chatIds: want ? [...f.chatIds, chatId] : f.chatIds.filter((x) => x !== chatId) };
    });
    if (folders.some((f, i) => f !== state.folders[i])) {
      act({ type: "folders", folders });
      toast(t("chats.folders.saved"));
    }
    onClose();
  };

  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      {state.folders.length === 0 ? (
        <div className="flex flex-col items-start gap-3 px-1">
          <p className="text-[14px] leading-relaxed text-muted-foreground">{t("chats.folders.addToNone")}</p>
          <Button variant="glass" size="sm" onClick={() => setNewOpen(true)}>
            {t("chats.folders.new")}
          </Button>
        </div>
      ) : (
        <>
          <ul role="list" className="scroll-edge flex max-h-[46vh] flex-col gap-1.5 overflow-y-auto">
            {state.folders.map((f) => {
              const on = picked.includes(f.id);
              // A folder that is full (MAX_FOLDER_CHATS) can't take this chat; one it is already in can still let it go.
              const full = !on && f.chatIds.length >= MAX_FOLDER_CHATS;
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={full}
                    onClick={() => toggle(f.id)}
                    className="glass flex w-full items-center gap-3 rounded-[18px] px-4 py-3 text-start transition-transform duration-base active:scale-[0.98] disabled:opacity-45"
                  >
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium" dir="auto">{f.name}</span>
                    <PickMark on={on} size={24} />
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => setNewOpen(true)} className="self-start rounded-full px-1 text-[14px] font-medium text-foreground underline-offset-4 hover:underline">
            {t("chats.folders.new")}
          </button>
        </>
      )}
      <div className="sheet-foot mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={state.folders.length === 0} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
      <FolderSheet open={newOpen} onClose={() => setNewOpen(false)} folder={null} onDelete={() => {}} layer="z-[60]" />
    </div>
  );
}
