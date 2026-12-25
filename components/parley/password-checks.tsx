"use client";

// What a new password still needs, each with a round mark that ticks itself as it is met (lib/password-rule.ts; the server
// holds it to the same rule). A screen reader hears each one with whether it is done.
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { PASSWORD_MIN, checkPassword } from "@/lib/password-rule";
import { useT } from "./i18n";
import { PickMark } from "./ui";

export function PasswordChecks({ password, own, className }: { password: string; own?: string[]; className?: string }) {
  const t = useT();
  const c = checkPassword(password, own);
  const rows: [boolean, Key][] = [
    [c.long, "auth.field.passwordRule"],
    [c.mixed, "errors.auth.passwordMix"],
    // Nothing is said to be hard to guess before there is enough of it to tell.
    [c.hard && password.length >= 6, "errors.auth.passwordGuess"],
  ];
  return (
    <ul data-password-checks className={cn("flex flex-col gap-2.5", className)}>
      {rows.map(([met, key]) => (
        <li key={key} data-met={met} aria-current={met || undefined} className={cn("flex items-center gap-2.5 text-[14.5px] font-medium transition-colors duration-200", met ? "text-foreground" : "text-muted-foreground")}>
          <PickMark on={met} size={20} />
          <span>{t(key, { min: PASSWORD_MIN })}</span>
        </li>
      ))}
    </ul>
  );
}
