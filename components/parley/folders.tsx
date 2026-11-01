"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { FOLDER_NAME_MAX, MAX_FOLDERS, MAX_FOLDER_CHATS } from "@/lib/folders";
import type { ChatFolder, FolderRules, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { uid, useApp } from "./provider";
import { Avatar, Button, SectionLabel, Sheet, Switch, Tick } from "./ui";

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
      ? state.folders.map((f) => (f.id === folder.id ? withRules({ ...f, name: clean, chatIds: picked }, rules) : f))
      : [...state.folders, withRules({ id: uid(), name: clean, chatIds: picked }, rules)];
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
      <div className="field relative flex h-14 items-center rounded-2xl">
        <input
          id="folder-name"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, FOLDER_NAME_MAX))}
          onKeyDown={onKey}
          maxLength={FOLDER_NAME_MAX}
          dir="auto"
          placeholder=" "
          className="peer h-full min-w-0 flex-1 bg-transparent ps-4 pe-4 pt-[19px] pb-[5px] text-[16px] outline-none placeholder:text-transparent"
        />
        <label
          htmlFor="folder-name"
          className={cn(
            "pointer-events-none absolute start-4 top-1/2 max-w-[calc(100%-2rem)] origin-[0_50%] -translate-y-1/2 truncate text-[16px] text-muted-foreground transition-[top,scale,color] duration-150 ease-out rtl:origin-[100%_50%]",
            name ? "top-[17px] scale-[0.74]" : "peer-focus:top-[17px] peer-focus:scale-[0.74]",
          )}
        >
          {t("chats.folders.name")}
        </label>
      </div>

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
        <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("chats.folders.hint")}</p>
        {chats.length === 0 ? (
          <p className="px-1 text-[14px] text-muted-foreground">{t("chats.folders.noChats")}</p>
        ) : (
          <ul role="list" className="flex max-h-[46vh] flex-col gap-1.5 overflow-y-auto">
            {chats.map((c) => {
              const on = picked.includes(c.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(c.id)}
                    className="glass flex w-full items-center gap-3 rounded-[18px] px-3 py-2.5 text-start transition-transform duration-base active:scale-[0.985]"
                  >
                    <Avatar name={c.name} hue={c.hue} photo={c.photo} size={38} />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.name}</span>
                    <span
                      aria-hidden
                      className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", on ? "metal border-transparent text-(--metal-text)" : "border-foreground/25")}
                    >
                      <Tick on={on} size={14} strokeWidth={2.4} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {full && (
        <p role="alert" className="px-1 text-[13px] text-(--danger)">
          {t("chats.folders.limit")}
        </p>
      )}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={!valid} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
      {folder && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(folder)}>
          <Trash2 size={16} aria-hidden /> {t("chats.folders.delete")}
        </Button>
      )}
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
          <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("chats.folders.addToHint")}</p>
          <ul role="list" className="flex max-h-[46vh] flex-col gap-1.5 overflow-y-auto">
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
                    className="glass flex w-full items-center gap-3 rounded-[18px] px-4 py-3 text-start transition-transform duration-base active:scale-[0.985] disabled:opacity-45"
                  >
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium" dir="auto">{f.name}</span>
                    <span
                      aria-hidden
                      className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", on ? "metal border-transparent text-(--metal-text)" : "border-foreground/25")}
                    >
                      <Tick on={on} size={14} strokeWidth={2.4} />
                    </span>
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
      <div className="mt-1 grid grid-cols-2 gap-2.5">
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
