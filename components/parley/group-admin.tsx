"use client";

import * as motion from "motion/react-m";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, Link2, MessageSquare, Pencil, Tag, Timer, UserPlus } from "lucide-react";
import { cn } from "@/lib/cn";
import { hueFor } from "@/lib/hues";
import { groupPermissions, type GroupAction } from "@/lib/groups";
import { SLOW_STEPS, slowStep } from "@/lib/slow-mode";
import type { Chat, GroupWho } from "@/lib/types";
import { inviteRefused } from "@/app/actions";
import { sendInviteLink } from "@/lib/e2e/group";
import { translator, type Key, type Translate } from "@/lib/i18n";
import { answered, failure } from "@/lib/i18n/errors";
import { useApp } from "./provider";
import { Avatar, Button, ForwardedManyIcon, Sheet, spring } from "./ui";
import { FormatBar } from "./format-bar";
import { useI18n, useT } from "./i18n";

const ENGLISH = translator("en");

// The tools a group's admins use from its info screen: editing its name and description, its rules,
// and the sheet that names people a group couldn't take because of their privacy.

// ----- Name and description -----

export function GroupTextSheet({
  open,
  onClose,
  title,
  label,
  initial,
  max,
  multiline = false,
  required = false,
  hint,
  preview,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  label: string;
  initial: string;
  max: number;
  multiline?: boolean;
  required?: boolean;
  hint?: string;
  // The group being edited, shown over the field so it's clear whose name or description this is.
  preview?: { name: string; hue: number; photo: string };
  onSave: (value: string) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {/* Mounted fresh each time the sheet opens, so it starts from the current text. */}
      <TextForm label={label} initial={initial} max={max} multiline={multiline} required={required} hint={hint} preview={preview} onCancel={onClose} onSave={(v) => { onSave(v); onClose(); }} />
    </Sheet>
  );
}

function TextForm({ label, initial, max, multiline, required, hint, preview, onCancel, onSave }: { label: string; initial: string; max: number; multiline: boolean; required: boolean; hint?: string; preview?: { name: string; hue: number; photo: string }; onCancel: () => void; onSave: (value: string) => void }) {
  const { t, format: f } = useI18n();
  const [value, setValue] = useState(initial);
  const box = useRef<HTMLTextAreaElement>(null);
  const clean = multiline ? value.trim() : value.replace(/\s+/g, " ").trim();
  const changed = clean !== initial.trim();
  const valid = !required || clean.length > 0;
  const save = () => {
    if (changed && valid) onSave(clean);
    else if (!changed) onCancel();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    }
  };
  const field = "w-full bg-transparent text-[16px] leading-snug outline-none placeholder:text-muted-foreground";
  return (
    <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
      {preview && (
        <div className="flex items-center gap-3 px-1 pb-1">
          <Avatar name={preview.name} hue={preview.hue} photo={preview.photo} size={40} />
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-[-0.01em]" dir="auto">{preview.name}</span>
        </div>
      )}
      <label data-invalid={(required && !valid) || undefined} className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
        <span className="flex items-center justify-between text-[12.5px] font-medium text-muted-foreground">
          {label}
          <span dir="ltr" className={cn("tabular-nums", value.length >= max && "font-semibold text-foreground")} aria-hidden>
            {f.number(value.length)}/{f.number(max)}
          </span>
        </span>
        {multiline ? (
          <textarea ref={box} autoFocus value={value} onChange={(e) => setValue(e.target.value.slice(0, max))} onKeyDown={onKey} rows={4} maxLength={max} aria-label={label} dir="auto" className={cn(field, "resize-none")} />
        ) : (
          <input autoFocus value={value} onChange={(e) => setValue(e.target.value.slice(0, max))} onKeyDown={onKey} maxLength={max} aria-label={label} dir="auto" className={field} />
        )}
      </label>
      {multiline && <FormatBar field={box} value={value} onChange={setValue} max={max} />}
      {hint && <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{hint}</p>}
      {required && !valid && <p role="alert" className="px-1 text-[13px] text-(--danger)">{t("groups.admin.nameRequired")}</p>}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button disabled={!changed || !valid} onClick={save}>
          <Check size={16} strokeWidth={2.2} aria-hidden /> {t("common.save")}
        </Button>
      </div>
    </div>
  );
}

// ----- Group permissions -----

const RULES: { action: GroupAction; title: Key; text: Key; icon: typeof Pencil | typeof ForwardedManyIcon }[] = [
  { action: "editInfo", title: "groups.admin.editInfo", text: "groups.admin.editInfoText", icon: Pencil },
  { action: "send", title: "groups.admin.send", text: "groups.admin.sendText", icon: MessageSquare },
  { action: "addMembers", title: "groups.admin.addMembers", text: "groups.admin.addMembersText", icon: UserPlus },
  { action: "tags", title: "groups.admin.tags", text: "groups.admin.tagsText", icon: Tag },
  { action: "viral", title: "groups.admin.viral", text: "groups.admin.viralText", icon: ForwardedManyIcon },
];

const WHO: { value: GroupWho; label: Key }[] = [
  { value: "all", label: "groups.admin.everyone" },
  { value: "admins", label: "groups.admin.onlyAdmins" },
];

// A slow-mode step as the picker shows it: "10s", "5m", "1h" in the language's own short units.
function slowLabel(seconds: number, locale: string): string {
  const unit = seconds >= 3600 ? "hour" : seconds >= 60 ? "minute" : "second";
  const n = seconds >= 3600 ? seconds / 3600 : seconds >= 60 ? seconds / 60 : seconds;
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow" }).format(n);
}

// Only shown to admins; the server refuses anyone else. Each change saves at once.
export function GroupPermissionsSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act } = useApp();
  const t = useT();
  const { locale } = useI18n();
  const rules = groupPermissions(chat);
  const slow = slowStep(chat.slowSeconds);
  return (
    <Sheet open={open} onClose={onClose} title={t("info.permissions")}>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
        {/* Member tags are sealed with the group's key, so only an encrypted group has them. */}
        {RULES.filter((r) => r.action !== "tags" || chat.nameCipher !== undefined).map((r) => (
          <section key={r.action} className="glass rounded-[22px] p-4" aria-labelledby={`rule-${r.action}`}>
            <div className="flex items-start gap-3.5">
              <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]">
                <r.icon size={17} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span id={`rule-${r.action}`} className="block text-[15.5px] font-medium">{t(r.title)}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t(r.text)}</span>
              </span>
            </div>
            <div role="radiogroup" aria-label={t(r.title)} className="mt-3.5 grid grid-cols-2 gap-1 rounded-full bg-foreground/[0.05] p-1">
              {WHO.map((w) => {
                const on = rules[r.action] === w.value;
                return (
                  <button
                    key={w.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      if (!on) act({ type: "groupPermissions", chatId: chat.id, patch: { [r.action]: w.value }, message: null });
                    }}
                    className={cn(
                      "relative h-9 rounded-full text-[13.5px] font-medium transition-colors duration-200 [--focus-offset:1px]",
                      on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {on && <motion.span layoutId={`rule-pill-${r.action}`} className="metal absolute inset-0 rounded-full" transition={spring} />}
                    <span className="relative">{t(w.label)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        {/* Slow mode: how long each member waits between their messages. Admins are never held back. */}
        <section className="glass rounded-[22px] p-4" aria-labelledby="slow-mode-title">
          <div className="flex items-start gap-3.5">
            <span className="metal grid size-9 shrink-0 place-items-center rounded-[11px]">
              <Timer size={17} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span id="slow-mode-title" className="block text-[15.5px] font-medium">{t("groups.slowMode.label")}</span>
            </span>
          </div>
          <div role="radiogroup" aria-labelledby="slow-mode-title" className="mt-3.5 grid grid-cols-7 gap-0.5 rounded-full bg-foreground/[0.05] p-1">
            {SLOW_STEPS.map((s) => {
              const on = slow === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    if (!on) act({ type: "slowMode", chatId: chat.id, seconds: s });
                  }}
                  className={cn(
                    "relative h-9 min-w-0 rounded-full text-[12.5px] font-medium tabular-nums transition-colors duration-200 [--focus-offset:1px]",
                    on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {on && <motion.span layoutId="slow-mode-pill" className="metal absolute inset-0 rounded-full" transition={spring} />}
                  <span className="relative">{s === 0 ? t("groups.slowMode.off") : slowLabel(s, locale)}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </Sheet>
  );
}

// A short line for the info screen: what only admins may do, if anything. Each combination is a whole
// sentence in the catalogue ("summary.es" is edit info and send), since the verbs change form in a list.
export function permissionsSummary(chat: Chat, t: Translate = ENGLISH): string {
  const rules = groupPermissions(chat);
  const only = `${rules.editInfo === "admins" ? "e" : ""}${rules.send === "admins" ? "s" : ""}${rules.addMembers === "admins" ? "a" : ""}`;
  return only ? t(`groups.summary.${only as "e" | "s" | "a" | "es" | "ea" | "sa" | "esa"}`) : t("groups.summary.none");
}

// ----- People a group couldn't take -----

export interface RefusedResult {
  chatId: string;
  chatName: string;
  refused: { id: string; name: string }[];
  // Whether this person may send the group's invite link (the group's "Add members" rule).
  canInvite: boolean;
}

// Names everyone whose "Groups" privacy refused the add, and offers to send them the invite link instead.
export function RefusedSheet({ result, onClose }: { result: RefusedResult | null; onClose: () => void }) {
  const { state, toast, send, sync } = useApp();
  const { t, lang, locale, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  // The latest state, for the invite's messages: each one goes to a chat this screen already knows (lib/e2e/group.ts sendInviteLink).
  const latest = useRef(state);
  useLayoutEffect(() => {
    latest.current = state;
  }, [state]);
  const people = result?.refused ?? [];
  const title = people.length === 1 ? t("groups.refused.titleOne", { name: people[0].name.split(" ")[0] }) : t("groups.refused.titleMany", { count: people.length });
  // The sentence is made here from the names, in the person's language.
  const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(people.map((p) => p.name));
  const invite = async () => {
    if (!result) return;
    setBusy(true);
    const res = await answered(() => inviteRefused(result.chatId, people.map((p) => p.id)));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    const chat = latest.current.chats.find((c) => c.id === result.chatId);
    const sent = chat
      ? await sendInviteLink(chat, res.targets.map((x) => x.chatId), lang, {
          send: (chatId, body) => send(chatId, { kind: "text", body }),
          sync,
          known: (chatId) => latest.current.chats.some((c) => c.id === chatId),
        })
      : failure("chats.gone");
    setBusy(false);
    if (!sent.ok) return toast(errorText(sent));
    toast(sent.sent === 1 ? t("groups.refused.sent") : t("groups.refused.sentTo", { count: sent.sent }));
    onClose();
  };
  return (
    <Sheet open={!!result} onClose={onClose} title={title}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <ul role="list" className="flex flex-wrap gap-2" aria-label={t("groups.refused.list")}>
          {people.map((p) => {
            const u = state.users[p.id];
            return (
              <li key={p.id} className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3.5 text-[13.5px] font-medium">
                <Avatar name={p.name} hue={u?.hue ?? hueFor(p.name)} photo={u?.photo} size={26} />
                {p.name}
              </li>
            );
          })}
        </ul>
        <p role="status" className="text-[14.5px] leading-relaxed text-muted-foreground">
          {people.length > 0 && t("groups.refused.text", { count: people.length, names })} {result?.canInvite ? t("groups.refused.invite") : ""}
        </p>
        {result?.canInvite ? (
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={onClose}>{t("groups.refused.notNow")}</Button>
            <Button disabled={busy} onClick={() => void invite()}>
              <Link2 size={16} /> {busy ? t("groups.refused.sending") : t("groups.refused.send")}
            </Button>
          </div>
        ) : (
          <Button variant="glass" onClick={onClose}>{t("groups.refused.ok")}</Button>
        )}
      </div>
    </Sheet>
  );
}
