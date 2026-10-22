"use client";

import { useEffect, useState } from "react";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { safetyNumber } from "@/lib/e2e/client";
import { useI18n } from "./i18n";
import { Sheet, Spinner } from "./ui";

// A direct chat's safety number: the same 60 digits on both phones, when both people see the same devices. Comparing
// them in person shows that nobody sits between the two of you. Worked out here, from the public keys the server holds.
export function SafetyNumberSheet({ open, onClose, name, userIds }: { open: boolean; onClose: () => void; name: string; userIds: string[] }) {
  const { t } = useI18n();
  const people = userIds.join(",");
  // The answer is kept with the people it was worked out for, so a different pair never shows the last pair's digits.
  const [result, setResult] = useState<{ people: string; digits: string | null } | null>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    safetyNumber(people.split(",")).then(
      (digits) => alive && setResult({ people, digits }),
      () => alive && setResult({ people, digits: null }),
    );
    return () => {
      alive = false;
    };
  }, [open, people]);

  const current = result && result.people === people ? result : null;
  const state = !current ? { phase: "loading" as const } : current.digits === null ? { phase: "failed" as const } : { phase: "done" as const, digits: current.digits };

  const groups = state.phase === "done" ? state.digits.match(/.{5}/g) ?? [] : [];

  return (
    <Sheet open={open} onClose={onClose} title={t("info.encryption.sheet")}>
      <div className="px-5 pb-6">
        {state.phase === "loading" && (
          <p role="status" className="flex items-center gap-2 py-6 text-[14px] text-muted-foreground">
            <Spinner size={14} />
            {t("info.encryption.working")}
          </p>
        )}
        {state.phase === "failed" && <p className="py-6 text-[14px] text-muted-foreground">{t("info.encryption.failed")}</p>}
        {state.phase === "done" && (
          <div className="flex flex-col gap-5">
            <p className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-muted-foreground">
              <ShieldCheck size={18} strokeWidth={1.9} className="mt-px shrink-0 text-foreground/80" aria-hidden />
              <span>{t("info.encryption.explain", { name })}</span>
            </p>
            <div dir="ltr" className="grid grid-cols-3 gap-x-4 gap-y-3 rounded-2xl bg-foreground/[0.04] px-4 py-5 text-center text-[19px] font-medium tracking-[0.04em] tabular-nums">
              {groups.map((group, i) => (
                <span key={i}>{group}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Sheet>
  );
}

// A group's encryption, opened from the notice at the top of the chat: what is end-to-end encrypted and what isn't yet,
// as the README's End-to-end encryption section has it. A group has no single safety number to compare.
export function GroupEncryptionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const sealed = [t("info.encryption.groupMessages"), t("info.encryption.groupPolls"), t("info.encryption.groupCalls"), t("info.encryption.groupName")];
  return (
    <Sheet open={open} onClose={onClose} title={t("info.encryption.title")}>
      <div className="flex flex-col gap-5 px-5 pb-6">
        <div className="flex flex-col items-center gap-2.5 pt-1 text-center">
          <span aria-hidden className="grid size-14 place-items-center rounded-full bg-foreground/[0.06] text-foreground/85">
            <Lock size={24} strokeWidth={1.8} />
          </span>
          <p className="max-w-[320px] text-[16.5px] leading-snug font-semibold tracking-tight text-balance">{t("info.encryption.groupTitle")}</p>
          <p className="max-w-[340px] text-[14px] leading-[1.45] text-muted-foreground">{t("info.encryption.groupExplain")}</p>
        </div>
        <ul role="list" aria-label={t("info.encryption.groupSealed")} className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]">
          {sealed.map((line) => (
            <li key={line} className="flex items-start gap-3 px-4 py-3 text-[14.5px] leading-snug">
              <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-foreground/[0.07] text-foreground/80">
                <Check size={12} strokeWidth={2.6} />
              </span>
              <span className="min-w-0">{line}</span>
            </li>
          ))}
        </ul>
        <p className="text-[12.5px] leading-[1.5] text-muted-foreground">{t("info.encryption.groupNotYet")}</p>
      </div>
    </Sheet>
  );
}
