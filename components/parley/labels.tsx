"use client";

import { useState, type KeyboardEvent } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { LABEL_COLORS, LABEL_NAME_MAX, MAX_LABEL_CHATS, MAX_LABELS, labelColor, type ChatLabel } from "@/lib/business";
import type { Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { uid, useApp } from "./provider";
import { Button, Sheet, Tick } from "./ui";

// A business's labels on its chats (lib/business.ts): kept with its saved copy and checked by the server the way chat folders
// are (folders.tsx). They show as dots on the chat rows, as filter chips in Chats, and in a chat's info.

const NO_LABELS: ChatLabel[] = [];

export function useLabels(): ChatLabel[] {
  const { state } = useApp();
  return state.labels ?? NO_LABELS;
}

// Each chat's labels, worked out once for the list rather than in every row. A chat with none gets the same empty list, so a
// row that compares its labels by reference isn't drawn again for nothing.
export function labelsByChat(labels: ChatLabel[]): Map<Id, ChatLabel[]> {
  const out = new Map<Id, ChatLabel[]>();
  for (const l of labels) for (const c of l.chatIds) out.set(c, [...(out.get(c) ?? []), l]);
  return out;
}
export const NO_CHAT_LABELS = NO_LABELS;

// A label's colour as a dot.
export function LabelDot({ color, size = 8, className }: { color: number; size?: number; className?: string }) {
  return <span aria-hidden className={cn("inline-block shrink-0 rounded-full", className)} style={{ width: size, height: size, background: labelColor(color) }} />;
}

// A chat row's labels: a dot each (up to four), named for screen readers, and on a computer the first one's name beside them.
export function LabelDots({ labels, named = false }: { labels: ChatLabel[]; named?: boolean }) {
  const { t, locale } = useI18n();
  if (labels.length === 0) return null;
  const names = new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(labels.map((l) => l.name));
  return (
    <span data-chat-labels={labels.map((l) => l.name).join("|")} role="img" aria-label={t("chats.labels.on", { names })} title={names} className="flex shrink-0 items-center gap-[3px]">
      {labels.slice(0, 4).map((l) => (
        <LabelDot key={l.id} color={l.color} size={8} className="ring-[1.5px] ring-background" />
      ))}
      {named && <span className="ms-1 max-w-[7rem] truncate text-[11.5px] leading-none font-medium text-muted-foreground">{labels[0].name}</span>}
    </span>
  );
}

// ----- Making and changing a label -----

// Deleting is asked for by the caller (onDelete), which closes this sheet and confirms first, as a folder's is.
export function LabelSheet({ open, onClose, label, layer, onDelete }: { open: boolean; onClose: () => void; label: ChatLabel | null; layer?: string; onDelete?: (label: ChatLabel) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={label ? t("settings.business.labels.edit") : t("settings.business.labels.add")} layer={layer}>
      {open && <LabelForm label={label} onClose={onClose} onDelete={onDelete} />}
    </Sheet>
  );
}

function LabelForm({ label, onClose, onDelete }: { label: ChatLabel | null; onClose: () => void; onDelete?: (label: ChatLabel) => void }) {
  const { act } = useApp();
  const labels = useLabels();
  const { t } = useI18n();
  const [name, setName] = useState(label?.name ?? "");
  // A new label takes the first colour no other label has yet (the first colour once all are taken).
  const [color, setColor] = useState(() => label?.color ?? Math.max(0, LABEL_COLORS.findIndex((_, i) => !labels.some((l) => l.color === i))));
  const clean = name.replace(/\s+/g, " ").trim();
  const full = !label && labels.length >= MAX_LABELS;
  const valid = clean.length > 0 && !full;
  const save = () => {
    if (!valid) return;
    const next = label ? labels.map((l) => (l.id === label.id ? { ...l, name: clean, color } : l)) : [...labels, { id: uid(), name: clean, color, chatIds: [] }];
    act({ type: "labels", labels: next });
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
      <label className="field flex items-center gap-3 rounded-[20px] px-4 py-3">
        <LabelDot color={color} size={12} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[12.5px] font-medium text-muted-foreground">{t("settings.business.labels.name")}</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, LABEL_NAME_MAX))}
            onKeyDown={onKey}
            maxLength={LABEL_NAME_MAX}
            dir="auto"
            aria-label={t("settings.business.labels.name")}
            className="w-full bg-transparent text-[16px] leading-snug outline-none"
          />
        </span>
      </label>
      <div className="flex flex-col gap-2">
        <p className="px-1 text-[12.5px] font-semibold text-muted-foreground" id="label-colours">{t("settings.business.labels.color")}</p>
        <div role="radiogroup" aria-labelledby="label-colours" className="flex flex-wrap gap-2.5 px-1">
          {LABEL_COLORS.map((hex, i) => {
            const on = i === color;
            return (
              <button
                key={hex}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t("settings.business.labels.colorName", { n: i + 1 })}
                onClick={() => setColor(i)}
                className={cn("hit-area relative grid size-9 place-items-center rounded-full text-white transition-transform duration-150 active:scale-90", on && "ring-2 ring-foreground/70 ring-offset-2 ring-offset-background")}
                style={{ background: hex }}
              >
                <Tick on={on} size={15} strokeWidth={2.8} />
              </button>
            );
          })}
        </div>
      </div>
      {full && (
        <p role="alert" className="px-1 text-[13px] text-(--danger)">
          {t("settings.business.labels.limit", { max: MAX_LABELS })}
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
      {label && onDelete && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(label)}>
          <Trash2 size={16} aria-hidden /> {t("settings.business.labels.delete")}
        </Button>
      )}
    </div>
  );
}

// ----- Putting labels on one chat -----

export function LabelChatSheet({ chatId, onClose }: { chatId: Id | null; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!chatId} onClose={onClose} title={t("chats.labels.sheetTitle")}>
      {chatId && <LabelChatForm chatId={chatId} onClose={onClose} />}
    </Sheet>
  );
}

function LabelChatForm({ chatId, onClose }: { chatId: Id; onClose: () => void }) {
  const { act, toast } = useApp();
  const labels = useLabels();
  const { t } = useI18n();
  const [picked, setPicked] = useState<Id[]>(() => labels.filter((l) => l.chatIds.includes(chatId)).map((l) => l.id));
  const [newOpen, setNewOpen] = useState(false);
  const toggle = (id: Id) => setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  const save = () => {
    const next = labels.map((l) => {
      const has = l.chatIds.includes(chatId);
      const want = picked.includes(l.id);
      if (has === want) return l;
      return { ...l, chatIds: want ? [...l.chatIds, chatId] : l.chatIds.filter((x) => x !== chatId) };
    });
    if (next.some((l, i) => l !== labels[i])) {
      act({ type: "labels", labels: next });
      toast(t("chats.labels.saved"));
    }
    onClose();
  };
  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      {labels.length === 0 ? (
        <p className="px-1 text-[14px] leading-relaxed text-muted-foreground">{t("chats.labels.none")}</p>
      ) : (
        <>
          <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("chats.labels.sheetHint")}</p>
          <ul role="list" className="flex max-h-[46vh] flex-col gap-1.5 overflow-y-auto">
            {labels.map((l) => {
              const on = picked.includes(l.id);
              const full = !on && l.chatIds.length >= MAX_LABEL_CHATS;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={full}
                    onClick={() => toggle(l.id)}
                    className="glass flex min-h-11 w-full items-center gap-3 rounded-[18px] px-4 py-3 text-start transition-transform duration-base active:scale-[0.985] disabled:opacity-45"
                  >
                    <LabelDot color={l.color} size={12} />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium" dir="auto">{l.name}</span>
                    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", on ? "metal border-transparent text-(--metal-text)" : "border-foreground/25")}>
                      <Tick on={on} size={14} strokeWidth={2.4} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {labels.length < MAX_LABELS && (
        <button type="button" onClick={() => setNewOpen(true)} className="self-start rounded-full px-1 text-[14px] font-medium text-foreground underline-offset-4 hover:underline">
          {t("chats.labels.new")}
        </button>
      )}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={labels.length === 0} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
      <LabelSheet open={newOpen} onClose={() => setNewOpen(false)} label={null} layer="z-[60]" />
    </div>
  );
}
