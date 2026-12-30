"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Copy, QrCode } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { payWay } from "@/lib/plan-costs";
import type { MoneyChip } from "@/lib/chips";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { PickerSheet } from "./pickers";
import { Button, FloatField, Unfold } from "./ui";
import { QrPlate } from "./qr-plate";

// A rupee amount in a message (lib/chips.ts), tapped: the UPI ID copied to pay in any UPI app, or the amount copied. The UPI ID
// is the one written in the message, or the one used for this person last time (kept on this device only). UPI apps
// refuse a payment to a person that another app starts (lib/plan-gifts.ts), so on a phone the ID is copied to paste there; on a
// computer a QR code fills it in for the phone's camera. Parley never holds the money.

const UPI_ID = /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,30}$/;
const kept = (who: string) => `parley.upi:${who}`;

export function MoneySheet({ chip, who, name, onClose }: { chip: MoneyChip | null; who: string; name: string; onClose: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useApp();
  const [upi, setUpi] = useState("");
  const [phone, setPhone] = useState(true);
  const open = !!chip;
  useEffect(() => {
    if (!chip) return;
    const id = window.setTimeout(() => {
      let saved = "";
      try {
        saved = localStorage.getItem(kept(who)) ?? "";
      } catch {
        // Storage blocked: the field starts empty.
      }
      setUpi(chip.upi ?? saved);
      setPhone(matchMedia("(pointer: coarse)").matches);
    }, 0);
    return () => window.clearTimeout(id);
  }, [chip, who]);
  if (!chip) return <PickerSheet open={false} onClose={onClose} title="">{null}</PickerSheet>;
  const amount = rupees(chip.rupees, lang);
  const valid = UPI_ID.test(upi.trim());
  const way = valid ? payWay(upi.trim(), Math.round(chip.rupees * 100), "INR", 2, name, "Parley") : null;
  const url = way?.kind === "upi" ? way.url : null;
  const remember = () => {
    try {
      localStorage.setItem(kept(who), upi.trim());
    } catch {
      // Not kept: asked again next time.
    }
  };
  return (
    <PickerSheet
      open={open}
      onClose={onClose}
      title={t("thread.chip.payTitle", { amount })}
      footer={
        phone ? (
          <Button
            className="w-full"
            disabled={!url}
            data-chip-pay
            onClick={() => {
              if (!url) return;
              remember();
              void copyToClipboard(upi.trim()).then((ok) => toast(ok ? t("chats.plan.payCopied", { name, amount }) : t("common.copyFailed")));
            }}
          >
            <Copy size={16} aria-hidden /> {t("common.copy")}
          </Button>
        ) : undefined
      }
    >
      <p className="mb-4 text-[14px] leading-relaxed text-muted-foreground">{t("thread.chip.payText", { name })}</p>
      <FloatField id="chip-upi" label={t("thread.chip.upiId")} value={upi} onChange={setUpi} inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} invalid={upi.trim().length > 3 && !valid} onBlur={() => valid && remember()} />
      <AnimatePresence initial={false}>
        {!phone && url && (
          <Unfold key="qr" className="overflow-hidden">
            <div className="flex flex-col items-center gap-2 pt-4" data-chip-qr>
              <div className="w-[200px]">
                <QrPlate value={url} label={t("thread.chip.scan")} />
              </div>
              <p className="flex items-center gap-1.5 text-[13.5px] text-muted-foreground">
                <QrCode size={15} aria-hidden /> {t("thread.chip.scan")}
              </p>
            </div>
          </Unfold>
        )}
      </AnimatePresence>
      <button
        type="button"
        data-chip-copy
        onClick={() => void copyToClipboard(String(chip.rupees)).then((ok) => toast(ok ? t("thread.chip.copied") : t("common.copyFailed")))}
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-medium transition-colors hover:bg-foreground/[0.06] active:bg-foreground/[0.1]"
      >
        <Copy size={16} aria-hidden /> {t("thread.chip.copyAmount")}
      </button>
    </PickerSheet>
  );
}

// "₹1,250.50", in India's grouping and the reader's digits.
export function rupees(n: number, lang: string): string {
  try {
    return new Intl.NumberFormat(`${lang.split("-")[0]}-IN`, { style: "currency", currency: "INR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  } catch {
    return `₹${n}`;
  }
}
