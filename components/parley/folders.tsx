"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { BellRing, ChevronRight, Gem, Lock, PhoneIncoming, Trash2, Wallpaper } from "lucide-react";
import { DEFAULT_RINGTONE, isRingtone } from "@/lib/ringtones";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Key } from "@/lib/i18n";
import type { ToneName } from "@/lib/types";
import {  } from "@/lib/cn";
import { FOLDER_NAME_MAX, MAX_FOLDERS, MAX_FOLDER_CHATS } from "@/lib/folders";
import type { ChatFolder, FolderRules, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { uid, useApp } from "./provider";
import { Avatar, Button, NotchedField, SectionLabel, Sheet, Switch, PickMark } from "./ui";

// A folder's theme, alert tone and ringtone (Parley Plus), each chosen in its own sheet, loaded when first opened.
const WallpaperSheet = dynamic(() => import("./pickers").then((m) => m.WallpaperSheet), { ssr: false });
const ToneSheet = dynamic(() => import("./plus-pages").then((m) => m.ToneSheet), { ssr: false });
const RingtoneSheet = dynamic(() => import("./plus-pages").then((m) => m.RingtoneSheet), { ssr: false });
const PerkSheet = dynamic(() => import("./plus-perks").then((m) => m.PerkSheet), { ssr: false });
const loadNames = () => import("./pickers");

// Making or changing a chat folder: its name and the chats in it. Deleting is asked for by the caller (onDelete),
// which confirms first.
export function FolderSheet({ open, onClose, folder, onDelete, layer }: { open: boolean; onClose: () => void; folder: ChatFolder | null; onDelete: (folder: ChatFolder) => void; layer?: string }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={folder ? t("chats.folders.edit") : t("chats.folders.new")} layer={layer}>
      {open && <FolderForm folder={folder} onClose={onClose} onDelete={onDelete} />}
    </Sheet>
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
  const rule = (k: keyof FolderRules) => (on: boolean) => setRules((r) => ({ ...r, [k]: on }));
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
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      {/* The name field waits to be pressed: the sheet opens on its choices, not on a keyboard. */}
      <NotchedField id="folder-name" label={t("chats.folders.name")} value={name} onChange={(v) => setName(v.slice(0, FOLDER_NAME_MAX))} onKeyDown={onKey} maxLength={FOLDER_NAME_MAX} dir="auto" className="mt-1.5" />

      {/* Chats the folder takes in by itself, and the ones it leaves out, so it keeps up without being edited. */}
      <div className="flex flex-col gap-2">
        <SectionLabel>{t("chats.folders.auto")}</SectionLabel>
        <div className="glass flex flex-col rounded-[20px]">
          <RuleRow label={t("chats.folders.rule.groups")} checked={!!rules.groups} onChange={rule("groups")} />
          <RuleRow label={t("chats.folders.rule.direct")} checked={!!rules.direct} onChange={rule("direct")} />
          <RuleRow label={t("chats.folders.rule.unread")} checked={!!rules.unread} onChange={rule("unread")} />
        </div>
        <SectionLabel>{t("chats.folders.leaveOut")}</SectionLabel>
        <div className="glass flex flex-col rounded-[20px]">
          <RuleRow label={t("chats.folders.rule.excludeMuted")} checked={!!rules.excludeMuted} onChange={rule("excludeMuted")} />
          <RuleRow label={t("chats.folders.rule.excludeRead")} checked={!!rules.excludeRead} onChange={rule("excludeRead")} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <SectionLabel>{t("chats.folders.chats")}</SectionLabel>
        {chats.length === 0 ? (
          <p className="px-1 text-[14px] text-muted-foreground">{t("chats.folders.noChats")}</p>
        ) : (
          <ul role="list" className="scroll-edge flex max-h-[46vh] flex-col gap-1.5 overflow-y-auto">
            {chats.map((c) => {
              const on = picked.includes(c.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(c.id)}
                    className="glass flex w-full items-center gap-3 rounded-[18px] px-3 py-2.5 text-start transition-transform duration-base active:scale-[0.98]"
                  >
                    <Avatar name={c.name} hue={c.hue} photo={c.photo} size={38} />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.name}</span>
                    <PickMark on={on} size={24} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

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
                defaultRow={{ label: t("info.notify.default", { name: t(`settings.ringtone.${isRingtone(state.settings.ringtone) ? state.settings.ringtone : DEFAULT_RINGTONE}` as Key) }) }}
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
    { k: "ringtone" as const, icon: PhoneIncoming, title: t("settings.ringtone.title"), value: look.ringtone ? t(`settings.ringtone.${isRingtone(look.ringtone) ? look.ringtone : DEFAULT_RINGTONE}` as Key) : none },
  ];
  return (
    <div className="flex flex-col gap-2" data-folder-look={member ? "member" : "locked"}>
      <SectionLabel>
        <span className="inline-flex items-center gap-1.5">
          <Gem size={12} strokeWidth={2.2} aria-hidden />
          {t("settings.plus.title")}
        </span>
      </SectionLabel>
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
      <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("settings.plus.listNote")}</p>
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
