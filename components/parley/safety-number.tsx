"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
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
      {state.phase === "loading" && (
        <p role="status" className="flex items-center gap-2 py-6 text-[14px] text-muted-foreground">
          <Spinner size={14} />
          {t("info.encryption.working")}
        </p>
      )}
      {state.phase === "failed" && <p className="py-6 text-[14px] text-muted-foreground">{t("info.encryption.failed")}</p>}
      {state.phase === "done" && (
        <div className="flex flex-col gap-5 pb-2">
          <p className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-muted-foreground">
            <ShieldCheck size={18} strokeWidth={1.9} className="mt-px shrink-0 text-(--metal-text)" aria-hidden />
            <span>{t("info.encryption.explain", { name })}</span>
          </p>
          <div dir="ltr" className="grid grid-cols-3 gap-x-4 gap-y-3 rounded-2xl bg-foreground/[0.04] px-4 py-5 text-center text-[19px] font-medium tracking-[0.04em] tabular-nums">
            {groups.map((group, i) => (
              <span key={i}>{group}</span>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}
