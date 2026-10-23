"use client";

import { useMemo, useState } from "react";
import { History, UserPlus } from "lucide-react";
import { cn } from "@/lib/cn";
import { messagesInSpan, type ShareSpan } from "@/lib/e2e/member-share";
import type { Chat, Id } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Sheet } from "./ui";

// Adding someone to a group from its info screen: who and where, and "Share recent messages" (as WhatsApp's recent history
// sharing): nothing, the last day, the last seven days or the last 100 messages. What is shared goes from this device, sealed for
// the new member's devices alone (lib/e2e/member-share.ts); the group sees a line saying recent messages were shared.

const SPANS: { span: ShareSpan; label: "groups.share.none" | "groups.share.day" | "groups.share.week" | "groups.share.hundred" }[] = [
  { span: "none", label: "groups.share.none" },
  { span: "day", label: "groups.share.day" },
  { span: "week", label: "groups.share.week" },
  { span: "hundred", label: "groups.share.hundred" },
];

export function AddPersonSheet({ chat, personId, onClose, onAdd }: { chat: Chat; personId: Id | null; onClose: () => void; onAdd: (id: Id, span: ShareSpan) => Promise<void> }) {
  const { state } = useApp();
  const { t } = useI18n();
  const person = personId ? state.users[personId] : undefined;
  return (
    <Sheet open={!!person} onClose={onClose} title={person ? t("groups.share.title", { name: person.name.split(" ")[0] }) : undefined}>
      {person && <AddForm key={person.id} chat={chat} personId={person.id} onClose={onClose} onAdd={onAdd} />}
    </Sheet>
  );
}

function AddForm({ chat, personId, onClose, onAdd }: { chat: Chat; personId: Id; onClose: () => void; onAdd: (id: Id, span: ShareSpan) => Promise<void> }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [span, setSpan] = useState<ShareSpan>("none");
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const person = state.users[personId];
  const first = person?.name.split(" ")[0] ?? "";
  // How many messages each span would share, as this device has them.
  const counts = useMemo(() => Object.fromEntries(SPANS.map((s) => [s.span, messagesInSpan(state, chat.id, s.span, now).length])) as Record<ShareSpan, number>, [state, chat.id, now]);
  const add = async () => {
    setBusy(true);
    await onAdd(personId, span).finally(() => setBusy(false));
    onClose();
  };
  const row = "focus-inset flex min-h-[54px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07] disabled:pointer-events-none disabled:opacity-45";
  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
      <div className="flex items-center gap-3 px-1">
        <Avatar name={person?.name ?? ""} hue={person?.hue ?? 0} photo={person?.photo} size={46} />
        <p className="min-w-0 flex-1 text-[14.5px] leading-snug text-muted-foreground">
          {t("groups.share.lead", { name: person?.name ?? "", group: chat.name })}
        </p>
      </div>
      <section aria-labelledby="share-history">
        <h3 id="share-history" className="flex items-center gap-2 px-1 pb-2 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
          <History size={14} aria-hidden /> {t("groups.share.history")}
        </h3>
        <ul role="radiogroup" aria-labelledby="share-history" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
          {SPANS.map((s) => {
            const on = span === s.span;
            const n = counts[s.span];
            const empty = s.span !== "none" && n === 0;
            return (
              <li key={s.span} role="none">
                <button type="button" role="radio" aria-checked={on} disabled={empty} data-share-span={s.span} onClick={() => setSpan(s.span)} className={row}>
                  <span aria-hidden className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-150", on ? "border-foreground bg-foreground" : "border-foreground/30")}>
                    {on && <span className="size-2 rounded-full bg-background" />}
                  </span>
                  <span className="min-w-0 flex-1 text-[15.5px] font-medium">{t(s.label)}</span>
                  {s.span !== "none" && (
                    <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{empty ? t("groups.share.countNone") : t("groups.share.messages", { count: n })}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 px-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("groups.share.note", { name: first })}</p>
      </section>
      <div className="grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
        <Button disabled={busy} onClick={() => void add()}>
          <UserPlus size={16} aria-hidden /> {span === "none" ? t("groups.share.add") : t("groups.share.addShare")}
        </Button>
      </div>
    </div>
  );
}
