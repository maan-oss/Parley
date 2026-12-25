"use client";

// What a new password must have, each with a round mark that ticks itself as it is met (lib/password-rule.ts; the server holds
// it to the same rule). With all four met, one that is still no good says why: too common, or the person's own name.
// `flagged`: Next was pressed, or the field left, so what is still missing turns red.
import { CircleAlert } from "lucide-react";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { PASSWORD_MIN, checkPassword } from "@/lib/password-rule";
import { useT } from "./i18n";
import { PickMark } from "./ui";

export function PasswordChecks({ password, own, flagged, className }: { password: string; own?: string[]; flagged?: boolean; className?: string }) {
  const t = useT();
  const c = checkPassword(password, own);
  const rows: [boolean, Key][] = [
    [c.long, "auth.field.passwordRule"],
    [c.cases, "errors.auth.passwordShortCase"],
    [c.number, "errors.auth.passwordShortNumber"],
    [c.symbol, "errors.auth.passwordShortSymbol"],
  ];
  const easy = c.easy && rows.every(([met]) => met) ? c.easy : null;
  return (
    <div className={className}>
      <ul data-password-checks className="flex flex-col gap-2.5">
        {rows.map(([met, key]) => (
          <li key={key} data-met={met} aria-current={met || undefined} className={cn("flex items-center gap-2.5 text-[14.5px] font-medium transition-colors duration-200", met ? "text-foreground" : flagged ? "text-danger" : "text-muted-foreground")}>
            <PickMark on={met} size={20} />
            <span>{t(key, { min: PASSWORD_MIN })}</span>
          </li>
        ))}
      </ul>
      <div role="status">
        {easy && (
          <p data-password-easy className="mt-2.5 flex items-center gap-2.5 text-[14.5px] font-medium text-danger">
            <CircleAlert size={20} strokeWidth={2} className="shrink-0" aria-hidden />
            {t(easy === "name" ? "errors.auth.passwordShortName" : "errors.auth.passwordShortCommon")}
          </p>
        )}
      </div>
    </div>
  );
}
