"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { CameraOff, Check, ListChecks, Lock, ScanQrCode, ShieldAlert, ShieldCheck } from "lucide-react";
import { checkDevices, safetyNumber } from "@/lib/e2e/client";
import { KEYS_EVENT, digitsFromQr, keyNoticesOf, safetyQr, setVerified, verifiedNumber } from "@/lib/e2e/key-notices";
import { DIRECTORY_EVENT } from "@/lib/key-directory";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Segmented, Sheet, Spinner, fade, spring } from "./ui";
import { QrPlate } from "./qr-plate";
import { QrScanner } from "./link-with-code";

// A direct chat's safety number: the same 60 digits on both phones, when both people see the same devices. Comparing
// them in person shows that nobody sits between the two of you. Worked out here, from the public keys the server holds.
// The number is also a QR code: scanning the other person's (Scan) checks every digit at once, as WhatsApp's security code
// does, and marks the chat verified on this device. The mark lasts until their devices change (lib/e2e/key-notices.ts).
// Under it, whether their keys were found in Parley's key directory (lib/e2e/key-directory.ts), checked again as it opens.
export function SafetyNumberSheet({ open, onClose, name, userIds }: { open: boolean; onClose: () => void; name: string; userIds: string[] }) {
  const { t } = useI18n();
  const people = userIds.join(",");
  const partner = userIds[userIds.length - 1];
  // The answer is kept with the people it was worked out for, so a different pair never shows the last pair's digits.
  const [result, setResult] = useState<{ people: string; digits: string | null } | null>(null);
  const [tab, setTab] = useState<"code" | "scan">("code");
  const [scan, setScan] = useState<"camera" | "match" | "mismatch" | "other" | "noCamera">("camera");
  const [round, setRound] = useState(0);
  const verified = useVerified(partner);
  const [how, setHow] = useState(false);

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
  const digits = state.phase === "done" ? state.digits : null;
  const isVerified = !!digits && verified === digits;
  const groups = digits ? (digits.match(/.{5}/g) ?? []) : [];
  // Checked once the number is worked out, so the check uses the devices the number was made from.
  const [directory, resetDirectory] = useDirectory(partner, open && digits !== null);

  const close = () => {
    onClose();
    setHow(false);
    // Back to the code for next time, once the sheet has gone, and the number worked out afresh then (devices may change).
    window.setTimeout(() => {
      setTab("code");
      setScan("camera");
      setResult(null);
      resetDirectory();
    }, 300);
  };
  const found = (text: string) => {
    const theirs = digitsFromQr(text);
    if (!theirs) return setScan("other");
    if (digits && theirs === digits) {
      haptic("success");
      void setVerified(partner, digits);
      return setScan("match");
    }
    setScan("mismatch");
  };
  const scanAgain = () => {
    setScan("camera");
    setRound((n) => n + 1);
  };

  return (
    <>
      <Sheet open={open} onClose={close} title={t("info.encryption.sheet")}>
        <div className="flex flex-col gap-4 px-5 pb-6">
          <Segmented
            id="safety-tabs"
            label={t("info.encryption.sheet")}
            value={tab}
            onChange={(v) => {
              setTab(v);
              if (v === "scan") scanAgain();
            }}
            options={[
              { value: "code", label: t("info.encryption.tabCode") },
              { value: "scan", label: t("info.encryption.tabScan") },
            ]}
          />
          {/* While the number is worked out, its own shape stands where it will be (the code, the digits, the line under them), so
              the sheet opens at its full size and the number simply comes into it, rather than a line that grows into a page. */}
          {state.phase === "loading" && tab === "code" && (
            <div role="status" aria-label={t("info.encryption.working")} className="flex flex-col gap-4">
              <div className="skeleton-bar mx-auto aspect-square w-[min(220px,60vw)] rounded-[22px] bg-foreground/[0.06]" />
              <div className="grid grid-cols-3 gap-x-4 gap-y-2.5 rounded-2xl bg-foreground/[0.04] px-4 py-4">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="skeleton-bar mx-auto my-[3px] h-[18px] w-[62%] rounded-full bg-foreground/[0.07]" />
                ))}
              </div>
              <span className="skeleton-bar h-[13px] w-[86%] rounded-full bg-foreground/[0.07]" />
              <span className="skeleton-bar h-11 w-full rounded-full bg-foreground/[0.06]" />
            </div>
          )}
          {state.phase === "loading" && tab === "scan" && (
            <p role="status" className="flex items-center gap-2 py-6 text-[14px] text-muted-foreground">
              <Spinner size={14} />
              {t("info.encryption.working")}
            </p>
          )}
          {state.phase === "failed" && <p className="py-6 text-[14px] text-muted-foreground">{t("info.encryption.failed")}</p>}
          {digits && tab === "code" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade} className="flex flex-col gap-4">
              <div className="mx-auto aspect-square w-[min(220px,60vw)] rounded-[22px] p-2 shadow-[0_22px_44px_-24px_rgb(0_0_0/0.5)] ring-1 ring-foreground/10" data-safety-qr>
                <QrPlate value={safetyQr(digits)} label={t("info.encryption.qrLabel", { name })} />
              </div>
              <div dir="ltr" data-safety-digits className="grid grid-cols-3 gap-x-4 gap-y-2.5 rounded-2xl bg-foreground/[0.04] px-4 py-4 text-center text-[18px] font-medium tracking-[0.04em] tabular-nums">
                {groups.map((group, i) => (
                  <span key={i}>{group}</span>
                ))}
              </div>
              <p className="flex items-start gap-2 text-[13px] leading-[1.4] text-pretty text-muted-foreground">
                <ShieldCheck size={16} strokeWidth={1.9} className="mt-px shrink-0 text-foreground/80" aria-hidden />
                <span>{t("info.encryption.explainScan", { name })}</span>
              </p>
              <AnimatePresence initial={false} mode="popLayout">
                {isVerified ? (
                  <motion.div key="yes" initial={{ opacity: 0, transform: "scale(0.96)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.96)" }} transition={spring} className="glass flex items-center gap-3 rounded-2xl py-2.5 ps-3.5 pe-2">
                    <span aria-hidden className="metal grid size-7 shrink-0 place-items-center rounded-full">
                      <Check size={15} strokeWidth={2.6} />
                    </span>
                    <span className="min-w-0 flex-1 text-[14.5px] font-medium">{t("info.encryption.verified")}</span>
                    <Button variant="ghost" size="sm" onClick={() => void setVerified(partner, null)}>
                      {t("info.encryption.unverify")}
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div key="no" initial={{ opacity: 0, transform: "scale(0.96)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.96)" }} transition={spring}>
                    <Button variant="glass" className="w-full" onClick={() => void setVerified(partner, digits)}>
                      <ShieldCheck size={16} strokeWidth={1.9} /> {t("info.encryption.markVerified")}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
              <DirectoryLine view={directory} name={name} onHow={() => setHow(true)} />
            </motion.div>
          )}
          {digits && tab === "scan" && (
            <div className="mx-auto flex w-full max-w-[360px] flex-col gap-4">
              {scan === "camera" ? (
                <QrScanner key={round} hint={t("info.encryption.pointCamera", { name })} onFound={found} onClose={(p) => p && setScan("noCamera")} />
              ) : (
                <motion.div
                  key={scan}
                  initial={{ opacity: 0, transform: "scale(0.94)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  transition={spring}
                  role="status"
                  className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-[26px] bg-foreground/[0.04] px-6 text-center ring-1 ring-foreground/[0.06] ring-inset"
                >
                  <motion.span
                    aria-hidden
                    initial={{ transform: "scale(0.4) rotate(-12deg)" }}
                    animate={{ transform: "scale(1) rotate(0deg)" }}
                    transition={{ type: "spring", visualDuration: 0.42, bounce: 0.38 }}
                    className={cn("grid size-[72px] place-items-center rounded-full", scan === "match" ? "metal" : "bg-foreground/[0.07] text-foreground/80")}
                  >
                    {scan === "match" ? <Check size={34} strokeWidth={2.4} /> : scan === "noCamera" ? <CameraOff size={30} strokeWidth={1.8} /> : <ShieldAlert size={30} strokeWidth={1.8} />}
                  </motion.span>
                  <p className="text-[17px] leading-snug font-semibold tracking-tight">{t(`info.encryption.scan.${scan}`)}</p>
                  <p className="max-w-[280px] text-[13.5px] leading-[1.45] text-muted-foreground">{t(`info.encryption.scan.${scan}Body`, { name })}</p>
                </motion.div>
              )}
              {scan === "match" ? (
                <Button className="w-full" onClick={close}>
                  {t("common.done")}
                </Button>
              ) : (
                scan !== "camera" && (
                  <Button variant="glass" className="w-full" onClick={scanAgain}>
                    <ScanQrCode size={16} strokeWidth={1.9} /> {t("info.encryption.scanAgain")}
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </Sheet>
      <DirectorySheet open={how} onClose={() => setHow(false)} name={name} failed={directory.phase === "failed"} />
    </>
  );
}

type DirectoryView = { phase: "checking" } | { phase: "ok"; at: number } | { phase: "failed" } | { phase: "unchecked" };

// Whether a person's keys are in Parley's key directory, checked afresh each time `run` turns on (lib/e2e/key-directory.ts,
// checkNow), and read again when a check in the background changes the answer. "checking" until this opening's check is back.
// The second value forgets the answer, so the next opening starts from "checking" again.
function useDirectory(userId: string, run: boolean): [DirectoryView, () => void] {
  const [seen, setSeen] = useState<{ id: string; view: DirectoryView } | null>(null);
  useEffect(() => {
    if (!run) return;
    let alive = true;
    let lib: typeof import("@/lib/e2e/key-directory") | null = null;
    const read = () => {
      if (!lib) return;
      void lib.directoryState(userId).then((state) => alive && setSeen({ id: userId, view: state.phase === "failed" ? { phase: "failed" } : state }));
    };
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === userId) read();
    };
    window.addEventListener(DIRECTORY_EVENT, on);
    void import("@/lib/e2e/key-directory").then(async (m) => {
      lib = m;
      await m.checkNow(userId).catch(() => null);
      read();
    });
    return () => {
      alive = false;
      window.removeEventListener(DIRECTORY_EVENT, on);
    };
  }, [userId, run]);
  const view: DirectoryView = seen && seen.id === userId ? seen.view : { phase: "checking" };
  return [view, () => setSeen(null)];
}

// One short line under the verification: when the keys were last found in the key directory, and a way to read what that
// means. A failed check is a red card instead, since it is the one thing here that asks the person to act.
function DirectoryLine({ view, name, onHow }: { view: DirectoryView; name: string; onHow: () => void }) {
  const { t, format } = useI18n();
  const how = (className: string) => (
    <button type="button" onClick={onHow} className={cn("shrink-0 rounded-full px-1 underline-offset-4 transition-colors duration-fast hover:underline", className)}>
      {t("info.encryption.directory.how")}
    </button>
  );
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {view.phase === "failed" ? (
        <motion.div
          key="failed"
          role="alert"
          data-key-directory="failed"
          initial={{ opacity: 0, transform: "scale(0.96)" }}
          animate={{ opacity: 1, transform: "scale(1)" }}
          exit={{ opacity: 0, transform: "scale(0.96)" }}
          transition={spring}
          className="flex items-start gap-2.5 rounded-2xl bg-(--danger)/10 py-3 ps-3.5 pe-4 text-(--danger)"
        >
          <ShieldAlert size={18} strokeWidth={1.9} className="mt-px shrink-0" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] leading-snug font-semibold">{t("info.encryption.directory.failed")}</span>
            <span className="mt-0.5 block text-[13px] leading-[1.45]">{t("info.encryption.directory.failedBody", { name })}</span>
            {how("-ms-1 mt-1.5 text-[13px] font-semibold")}
          </span>
        </motion.div>
      ) : (
        <motion.p
          key={view.phase}
          role="status"
          data-key-directory={view.phase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={fade}
          className="-mt-1.5 flex items-center gap-2 ps-1 text-[12.5px] leading-snug text-muted-foreground"
        >
          <span aria-hidden className="grid size-4 shrink-0 place-items-center">
            {view.phase === "checking" ? <Spinner size={12} /> : <ListChecks size={15} strokeWidth={1.9} className={view.phase === "ok" ? "text-foreground/80" : undefined} />}
          </span>
          <span className="min-w-0 flex-1" suppressHydrationWarning>
            {view.phase === "ok"
              ? t("info.encryption.directory.checked", { when: format.listTime(view.at) })
              : view.phase === "checking"
                ? t("info.encryption.directory.checking")
                : t("info.encryption.directory.unchecked")}
          </span>
          {how("-me-1 font-medium text-foreground")}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

// What the key directory line means, in plain words: what was checked, and why it would catch a key slipped in. Opened over
// the safety number sheet, so it sits a layer above it.
function DirectorySheet({ open, onClose, name, failed }: { open: boolean; onClose: () => void; name: string; failed: boolean }) {
  const { t } = useI18n();
  const points = [t("info.encryption.directory.howList"), t("info.encryption.directory.howSame"), t("info.encryption.directory.howFool", { name }), t("info.encryption.directory.howOwn", { name })];
  return (
    <Sheet open={open} onClose={onClose} title={t("info.encryption.directory.howTitle")} layer="z-[60]">
      <div className="flex flex-col gap-5 px-5 pb-6">
        <div className="flex flex-col items-center gap-2.5 pt-1 text-center">
          <span aria-hidden className={cn("grid size-14 place-items-center rounded-full", failed ? "bg-(--danger)/10 text-(--danger)" : "bg-foreground/[0.06] text-foreground/85")}>
            {failed ? <ShieldAlert size={24} strokeWidth={1.8} /> : <ListChecks size={24} strokeWidth={1.8} />}
          </span>
          <p className="max-w-[320px] text-[16.5px] leading-snug font-semibold tracking-tight text-balance">{t("info.encryption.directory.howHeading")}</p>
          <p className="max-w-[340px] text-[14px] leading-[1.45] text-muted-foreground">{t(failed ? "info.encryption.directory.howFailed" : "info.encryption.directory.howIntro", { name })}</p>
        </div>
        <ol aria-label={t("info.encryption.directory.howTitle")} className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]">
          {points.map((line, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-3 text-[14.5px] leading-snug">
              <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-foreground/[0.07] text-[11.5px] font-semibold text-foreground/80 tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0">{line}</span>
            </li>
          ))}
        </ol>
      </div>
    </Sheet>
  );
}

// The safety number this device verified with a person, kept up to date as it is set, cleared, or their devices change.
function useVerified(userId: string | undefined): string | null {
  const [value, setValue] = useState<{ id: string; digits: string | null } | null>(null);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    const read = () => void verifiedNumber(userId).then((digits) => alive && setValue({ id: userId, digits }));
    read();
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === userId) read();
    };
    window.addEventListener(KEYS_EVENT, on);
    return () => {
      alive = false;
      window.removeEventListener(KEYS_EVENT, on);
    };
  }, [userId]);
  return value && value.id === userId ? value.digits : null;
}

// When a person's safety number changed, as this device saw it: the lines the chat with them shows.
export function useKeyNotices(userId: string | undefined): number[] {
  const [value, setValue] = useState<{ id: string; list: number[] } | null>(null);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    const read = () => void keyNoticesOf(userId).then((list) => alive && setValue({ id: userId, list }));
    read();
    // Asked again when the chat opens, so a change shows soon even when nothing has been sent to them since.
    void checkDevices([userId]);
    const on = (e: Event) => {
      if ((e as CustomEvent<string>).detail === userId) read();
    };
    window.addEventListener(KEYS_EVENT, on);
    return () => {
      alive = false;
      window.removeEventListener(KEYS_EVENT, on);
    };
  }, [userId]);
  return value && value.id === userId ? value.list : NONE;
}
const NONE: number[] = [];

// A group's encryption, opened from the notice at the top of the chat: what is end-to-end encrypted and what isn't yet,
// as the README's End-to-end encryption section has it. A group has no single safety number to compare.
export function GroupEncryptionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const sealed = [
    t("info.encryption.groupMessages"),
    t("info.encryption.groupReactions"),
    t("info.encryption.groupPolls"),
    t("info.encryption.groupCalls"),
    t("info.encryption.groupName"),
    t("info.encryption.groupPhoto"),
    t("info.encryption.groupPins"),
  ];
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
        <p className="text-[12.5px] leading-[1.5] text-muted-foreground">{t("info.encryption.groupStillOpen")}</p>
      </div>
    </Sheet>
  );
}
