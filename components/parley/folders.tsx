"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { Check, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { FOLDER_NAME_MAX, MAX_FOLDERS, MAX_FOLDER_CHATS } from "@/lib/folders";
import type { ChatFolder, Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { uid, useApp } from "./provider";
import { Avatar, Button, SectionLabel, Sheet, Tick } from "./ui";

// Making or changing a chat folder: its name and the chats in it. Deleting is asked for by the caller (onDelete),
// which confirms first.
export function FolderSheet({ open, onClose, folder, onDelete }: { open: boolean; onClose: () => void; folder: ChatFolder | null; onDelete: (folder: ChatFolder) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={folder ? t("chats.folders.edit") : t("chats.folders.new")}>
      {open && <FolderForm folder={folder} onClose={onClose} onDelete={onDelete} />}
    </Sheet>
  );
}

function FolderForm({ folder, onClose, onDelete }: { folder: ChatFolder | null; onClose: () => void; onDelete: (folder: ChatFolder) => void }) {
  const { state, act } = useApp();
  const { t } = useI18n();
  const [name, setName] = useState(folder?.name ?? "");
  const [picked, setPicked] = useState<Id[]>(folder?.chatIds ?? []);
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
      ? state.folders.map((f) => (f.id === folder.id ? { ...f, name: clean, chatIds: picked } : f))
      : [...state.folders, { id: uid(), name: clean, chatIds: picked }];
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
      <label className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
        <span className="text-[12.5px] font-medium text-muted-foreground">{t("chats.folders.name")}</span>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, FOLDER_NAME_MAX))}
          onKeyDown={onKey}
          maxLength={FOLDER_NAME_MAX}
          aria-label={t("chats.folders.name")}
          dir="auto"
          className="w-full bg-transparent text-[16px] leading-snug outline-none placeholder:text-muted-foreground"
        />
      </label>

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
          <Check size={16} strokeWidth={2.2} aria-hidden /> {t("common.save")}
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
