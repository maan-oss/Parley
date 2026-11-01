"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { ShieldAlert } from "lucide-react";
import { linkRisk, type LinkRisk } from "@/lib/link-check";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";

// A pause before a link that looks like a scam opens, in any chat and from anyone (lib/link-check.ts says why a link stands
// out). A tap on such a link opens this sheet instead: what's odd about it, its real address, and Open anyway or Don't open.
// Other links open as they always have. The check runs on the phone, on the link alone.

type Pending = { href: string; risk: LinkRisk };
const listeners = new Set<(p: Pending) => void>();

// For a link's onClick: lets it open unless it stands out, in which case the sheet asks first. A link to Parley itself never
// stands out.
export function guardLink(e: MouseEvent<HTMLAnchorElement>, href: string): void {
  let same = false;
  try {
    same = new URL(href, window.location.href).origin === window.location.origin;
  } catch {
    // Not a link a browser can read: let the browser decide.
  }
  if (same || listeners.size === 0) return;
  const risk = linkRisk(href);
  if (!risk) return;
  e.preventDefault();
  e.stopPropagation();
  for (const l of listeners) l({ href, risk });
}

// Mounted once, where links show (the chat): the sheet that asks.
export function LinkWarningHost() {
  const { t } = useI18n();
  const [pending, setPending] = useState<Pending | null>(null);
  // Kept while the sheet closes, so its words don't vanish under it.
  const [shown, setShown] = useState<Pending | null>(null);
  useEffect(() => {
    const l = (p: Pending) => {
      setPending(p);
      setShown(p);
    };
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  const risk = shown?.risk;
  const why = !risk
    ? ""
    : risk.kind === "lookalike"
      ? t("thread.linkCheck.lookalike", { brand: risk.brand, host: risk.host })
      : risk.kind === "letters"
        ? t("thread.linkCheck.letters")
        : risk.kind === "number"
          ? t("thread.linkCheck.number")
          : risk.kind === "short"
            ? t("thread.linkCheck.short")
            : t("thread.linkCheck.app");
  return (
    <Sheet open={!!pending} onClose={() => setPending(null)} title={t("thread.linkCheck.title")}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6" data-link-warning>
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--danger)/12 text-(--danger)">
            <ShieldAlert size={20} strokeWidth={1.9} aria-hidden />
          </span>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{why}</p>
        </div>
        {risk && (
          <p dir="ltr" className="rounded-2xl bg-foreground/[0.05] px-3.5 py-2.5 text-[13.5px] break-all text-foreground" data-link-host>
            {shown?.href}
          </p>
        )}
        <p className="text-[12.5px] leading-snug text-muted-foreground">{t("thread.linkCheck.note")}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="metal" onClick={() => setPending(null)}>
            {t("thread.linkCheck.cancel")}
          </Button>
          <Button
            variant="glass"
            onClick={() => {
              if (shown) window.open(shown.href, "_blank", "noopener,noreferrer");
              setPending(null);
            }}
          >
            {t("thread.linkCheck.open")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
