"use client";

// Parley Plus's useful three, each in its drawer with the phone that shows it (plus-demo.tsx) over the thing itself: focus times
// (one folder is all that can alert, in the hours picked: lib/focus.ts), the six reactions over a held message, and each chat's
// folders named on its row.

import { useState } from "react";
import { Folders, Plus as PlusIcon, RotateCcw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAX_FOCUS_TIMES, clockIn, focusLeft } from "@/lib/focus";
import { EMOJI_QUICK } from "@/lib/look";
import type { ChatFolder, FocusTime } from "@/lib/types";
import { useI18n, useT } from "./i18n";
import { uid, useApp } from "./provider";
import { lazyPart } from "./lazy";
import { EmojiPanel } from "./emoji-panel";
import { PlusDemo } from "./plus-demo";
import { PERKS, type PerkKey } from "./plus-perks";
import { TimeRow } from "./settings";
import { Button, IconButton, Sheet, Switch } from "./ui";

const FolderSheet = lazyPart(() => import("./folders").then((m) => m.FolderSheet));

const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// The top of each: the phone, and what it does in a line.
function Top({ perk, onClose }: { perk: PerkKey; onClose: () => void }) {
  const t = useT();
  return (
    <div className="flex flex-col items-center text-center">
      <IconButton label={t("common.close")} icon={X} tone="bar" size="sm" className="absolute end-4 top-1 z-10" onClick={onClose} />
      <PlusDemo perk={perk} height={272} className="mt-10" />
      <h2 className="mt-4 text-[23px] leading-tight font-bold tracking-[-0.02em] text-balance">{t(PERKS[perk].row)}</h2>
      <p className="mt-1.5 max-w-[340px] text-[14.5px] leading-snug text-pretty text-muted-foreground">{t(PERKS[perk].text)}</p>
    </div>
  );
}

// The days of the week in the reader's language, from the day their week begins on.
function useDays(): { id: number; short: string; long: string }[] {
  const { locale } = useI18n();
  let first = 1;
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1;
  } catch {}
  return Array.from({ length: 7 }, (_, i) => {
    const id = (first + i) % 7;
    const at = new Date(2023, 0, 1 + id);
    return { id, short: at.toLocaleDateString(locale, { weekday: "narrow" }), long: at.toLocaleDateString(locale, { weekday: "long" }) };
  });
}

/** "Mon – Fri", "Sat, Sun": the days of a focus time, runs of three or more joined. */
function useDayText() {
  const { locale } = useI18n();
  const days = useDays();
  const name = (id: number) => new Date(2023, 0, 1 + id).toLocaleDateString(locale, { weekday: "short" });
  return (on: number[]) => {
    const order = days.map((d) => d.id).filter((d) => on.includes(d));
    const runs: number[][] = [];
    for (const d of order) {
      const last = runs.at(-1);
      if (last && days.findIndex((x) => x.id === d) === days.findIndex((x) => x.id === last.at(-1)) + 1) last.push(d);
      else runs.push([d]);
    }
    return runs.map((r) => (r.length > 2 ? `${name(r[0])} – ${name(r.at(-1)!)}` : r.map(name).join(", "))).join(", ");
  };
}

export function FocusSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, format } = useI18n();
  const { state, act } = useApp();
  const dayText = useDayText();
  const times = state.settings.focusTimes ?? [];
  const [edit, setEdit] = useState<{ open: boolean; time: FocusTime | null }>({ open: false, time: null });
  const [making, setMaking] = useState(false);
  const save = (next: FocusTime[]) => act({ type: "settings", patch: { focusTimes: next, focusZone: zone(), focusPaused: 0 } });
  const at = clockIn(undefined, Date.now());
  const clock = (m: number) => format.clock(new Date(2023, 0, 1, Math.floor(m / 60), m % 60).getTime());
  return (
    <>
      <Sheet open={open} onClose={onClose} bare>
        <div className="relative flex flex-col gap-4 px-5 pb-6" data-plus-focus>
          <Top perk="focus" onClose={onClose} />
          {times.length > 0 && (
            <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
              {times.map((f) => {
                const folder = state.folders.find((x) => x.id === f.folderId);
                const live = !!folder && focusLeft(f, at) > 0;
                return (
                  <li key={f.id} className="flex items-center gap-3 pe-4" data-focus-time={f.id}>
                    <button type="button" onClick={() => setEdit({ open: true, time: f })} className="focus-inset flex min-h-[62px] min-w-0 flex-1 items-center gap-3 py-2.5 ps-4 text-start">
                      <Folders size={20} strokeWidth={1.8} aria-hidden className={cn("shrink-0", live && "text-(--fresh-ink)")} />
                      <span className={cn("min-w-0 flex-1", (f.off || !folder) && "text-muted-foreground")}>
                        <span className="block truncate text-[15.5px] font-medium" dir="auto">{folder?.name ?? t("chats.folders.edit")}</span>
                        <span className="block truncate text-[13px] text-muted-foreground" suppressHydrationWarning>{dayText(f.days)} · {t("settings.family.quiet.span", { from: clock(f.from), to: clock(f.to) })}</span>
                      </span>
                    </button>
                    <Switch checked={!f.off} onChange={(on) => save(times.map((x) => (x.id === f.id ? { ...x, off: on ? undefined : true } : x)))} label={folder?.name ?? ""} />
                  </li>
                );
              })}
            </ul>
          )}
          <Button variant={times.length ? "glass" : "metal"} className="w-full" disabled={times.length >= MAX_FOCUS_TIMES} onClick={() => (state.folders.length ? setEdit({ open: true, time: null }) : setMaking(true))} data-focus-new>
            <PlusIcon size={16} strokeWidth={2.2} aria-hidden />
            {t(state.folders.length ? "settings.focus.new" : "chats.folders.new")}
          </Button>
          <p className="text-center text-[13px] leading-snug text-muted-foreground">{t("settings.focus.note")}</p>
        </div>
      </Sheet>
      <FocusEditor
        key={edit.time?.id ?? (edit.open ? "new" : "shut")}
        open={edit.open}
        time={edit.time}
        folders={state.folders}
        onClose={() => setEdit((e) => ({ ...e, open: false }))}
        onSave={(f) => save(times.some((x) => x.id === f.id) ? times.map((x) => (x.id === f.id ? f : x)) : [...times, f])}
        onDelete={(id) => save(times.filter((x) => x.id !== id))}
      />
      <FolderSheet open={making} folder={null} onClose={() => setMaking(false)} onDelete={() => setMaking(false)} />
    </>
  );
}

function FocusEditor({ open, time, folders, onClose, onSave, onDelete }: { open: boolean; time: FocusTime | null; folders: ChatFolder[]; onClose: () => void; onSave: (f: FocusTime) => void; onDelete: (id: string) => void }) {
  const t = useT();
  const days = useDays();
  const [folderId, setFolder] = useState(time?.folderId ?? folders[0]?.id ?? "");
  const [on, setOn] = useState<number[]>(time?.days ?? [1, 2, 3, 4, 5]);
  const [from, setFrom] = useState(time?.from ?? 9 * 60);
  const [to, setTo] = useState(time?.to ?? 17 * 60);
  const ok = on.length > 0 && from !== to && folders.some((f) => f.id === folderId);
  return (
    <Sheet open={open} onClose={onClose} title={t(time ? "settings.mode.focus" : "settings.focus.new")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-focus-editor>
        <div role="radiogroup" aria-label={t("chats.folders.chats")} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {folders.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={folderId === f.id} onClick={() => setFolder(f.id)} dir="auto" className={cn("h-10 shrink-0 rounded-full px-4 text-[14.5px] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.96]", folderId === f.id ? "metal" : "glass")}>
              {f.name}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t("settings.focus.days")} className="flex justify-between">
          {days.map((d) => {
            const picked = on.includes(d.id);
            return (
              <button key={d.id} type="button" aria-pressed={picked} aria-label={d.long} onClick={() => setOn(picked ? on.filter((x) => x !== d.id) : [...on, d.id])} data-focus-day={d.id} className={cn("grid size-11 place-items-center rounded-full text-[15px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.92]", picked ? "metal" : "glass text-muted-foreground")}>
                {d.short}
              </button>
            );
          })}
        </div>
        <div className="glass divide-y divide-foreground/[0.07] rounded-[22px]">
          <TimeRow label={t("settings.appearance.darkFrom")} minutes={from} onChange={setFrom} />
          <TimeRow label={t("settings.appearance.darkTo")} minutes={to} onChange={setTo} />
        </div>
        <div className="flex gap-2.5">
          {time && (
            <Button variant="glass" className="shrink-0 px-5 text-(--danger)" aria-label={t("common.delete")} onClick={() => { onDelete(time.id); onClose(); }}>
              <Trash2 size={17} strokeWidth={2} aria-hidden />
            </Button>
          )}
          <Button className="flex-1" disabled={!ok} data-focus-save onClick={() => { onSave({ id: time?.id ?? uid(), folderId, days: on, from, to, ...(time?.off ? { off: true } : {}) }); onClose(); }}>
            {t("common.save")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

// The six over a held message: each a key here; tapped, the emoji panel opens under them and the next one picked takes its place.
export function ReactionsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { state, act } = useApp();
  const saved = state.settings.reactionPicks ?? EMOJI_QUICK;
  const [at, setAt] = useState<number | null>(null);
  const own = saved.join() !== EMOJI_QUICK.join();
  const put = (emoji: string) => {
    if (at === null) return;
    const was = saved.indexOf(emoji);
    // One already there changes places with it, so no reaction shows twice.
    act({ type: "settings", patch: { reactionPicks: saved.map((e, i) => (i === at ? emoji : i === was ? saved[at] : e)) } });
    setAt(at < saved.length - 1 ? at + 1 : null);
  };
  return (
    <Sheet open={open} onClose={() => { setAt(null); onClose(); }} bare>
      <div className="relative flex flex-col gap-4 px-5 pb-6" data-plus-reactions>
        {at === null ? <Top perk="reactions" onClose={onClose} /> : <div className="h-9" />}
        {at !== null && <IconButton label={t("common.close")} icon={X} tone="bar" size="sm" className="absolute end-4 top-1 z-10" onClick={() => setAt(null)} />}
        <div role="group" aria-label={t("thread.react.bar")} className="menu-glass mx-auto flex items-center gap-1 rounded-full p-1.5">
          {saved.map((e, i) => (
            <button key={i} type="button" onClick={() => setAt(at === i ? null : i)} aria-label={e} aria-pressed={at === i} data-pick={i} className={cn("grid size-11 place-items-center rounded-full text-[26px] transition-[background-color,transform] duration-200 active:scale-[0.9]", at === i && "scale-110 bg-foreground/12")}>
              <span key={e} className="reaction-land">{e}</span>
            </button>
          ))}
        </div>
        {at !== null ? (
          <div className="-mx-5 h-[320px] overflow-hidden"><EmojiPanel onPick={put} /></div>
        ) : (
          <div className="flex min-h-10 items-center justify-center gap-2 text-[13.5px] text-muted-foreground">
            {own ? (
              <Button variant="glass" onClick={() => act({ type: "settings", patch: { reactionPicks: [...EMOJI_QUICK] } })}>
                <RotateCcw size={14} strokeWidth={2.2} aria-hidden />
                {t("settings.focus.reset")}
              </Button>
            ) : t("settings.focus.tapReaction")}
          </div>
        )}
      </div>
    </Sheet>
  );
}

export function TagsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { state, act } = useApp();
  return (
    <Sheet open={open} onClose={onClose} bare>
      <div className="relative flex flex-col gap-4 px-5 pb-6" data-plus-tags>
        <Top perk="tags" onClose={onClose} />
        <label className="glass flex min-h-[58px] items-center justify-between gap-3 rounded-[22px] px-4">
          <span className="text-[15.5px] font-medium">{t("settings.plus.row.tags")}</span>
          <Switch checked={!!state.settings.folderTags} onChange={(v) => act({ type: "settings", patch: { folderTags: v } })} label={t("settings.plus.row.tags")} />
        </label>
      </div>
    </Sheet>
  );
}
