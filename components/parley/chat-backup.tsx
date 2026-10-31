"use client";

// Settings → Chats → Chat backup, and the offer to restore on a device that has just signed in. A backup is made and sealed on
// the device (lib/e2e/cloud-backup.ts) and the server keeps only ciphertext (lib/server/cloud-backup.ts). It is opened with a
// 64-digit recovery key or a passkey, never by Parley, and restores on a new phone with no other device online.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArchiveRestore, Check, Clock, CloudOff, CloudUpload, Download, FileKey, Fingerprint, KeyRound, RotateCcw, Trash2, Wifi, type LucideIcon } from "lucide-react";
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { Failure } from "@/lib/i18n/errors";
import { digitsIn, recoveryGroups, RECOVERY_DIGITS } from "@/lib/e2e/cloud-backup-crypto";
import {
  CloudBackupError,
  backUp,
  backupStatus,
  canTellNetwork,
  heldKey,
  lastMade,
  liveProgress,
  markOffered,
  newRecoveryKey,
  olderOnServer,
  passkeySupport,
  protectWithKey,
  protectWithPasskey,
  restore,
  saveSettings,
  subscribeProgress,
  turnOff,
  unlockWithKey,
  unlockWithPasskey,
  versionProblem,
  type BackupFrequency,
  type BackupMeta,
  type BackupStatus,
  type CloudBackupFailure,
  type Progress,
} from "@/lib/e2e/cloud-backup";
import { passkeysList } from "@/app/actions";
import { BACKUP_EVENT, useApp } from "./provider";
import { useI18n, useT } from "./i18n";
import { ActionButton, Button, ConfirmSheet, CopyButton, Group, Loading, Row, Sheet, Switch, Tick } from "./ui";
import { ScrollPage } from "./shell";
import { Choices, SHEET_CARD, SubHeader } from "./settings";
import { PickerSheet } from "./pickers";
import { BackupSheet } from "./backup";
import { deviceName } from "./device-name";

type Refusal = Pick<Failure, "code" | "vars">;

function refusalOf(err: unknown): Refusal | null {
  if ((err as Error)?.name === "AbortError") return null;
  return { code: err instanceof CloudBackupError ? err.code : "cloudBackup.failed" };
}

function noSubscribe() {
  return () => {};
}

// What a run in this tab is doing, live.
function useProgress(): Progress | null {
  return useSyncExternalStore(subscribeProgress, liveProgress, () => null);
}

// The account's backup as the server lists it, asked again whenever it changes (the server's "backup" event) and after this
// device does something to it. `held`: this device holds the key, so it can back up without asking for it.
function useBackup(userId: string) {
  const [status, setStatus] = useState<BackupStatus | null>(null);
  const [held, setHeld] = useState(false);
  const [behind, setBehind] = useState(false);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const [s, h, last] = await Promise.all([backupStatus(), heldKey(userId), lastMade()]);
      setStatus(s);
      setHeld(!!h);
      setBehind(olderOnServer(s, last));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [userId]);
  useEffect(() => {
    // Asked once the page is up, and again whenever the account's backup changes.
    const first = window.setTimeout(() => void refresh(), 0);
    const again = () => void refresh();
    window.addEventListener(BACKUP_EVENT, again);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener(BACKUP_EVENT, again);
    };
  }, [refresh]);
  return { status, held, behind, failed, refresh };
}

// "Today, 2:14 AM", "Yesterday, 9:02 PM", "12 Oct 2026, 8:00 AM". `inline`: inside a sentence, where "today" and "yesterday"
// take no capital (a weekday or a date keeps its own).
function useWhen() {
  const { t, format, locale } = useI18n();
  return (ts: number, inline = false) => {
    let day = format.dayLabel(ts);
    const now = Date.now();
    if (inline && (day === format.dayLabel(now) || day === format.dayLabel(now - 86_400_000))) day = day.toLocaleLowerCase(locale);
    return t("settings.chatBackup.when", { day, time: format.clock(ts) });
  };
}

// A recovery key as it is typed: its digits in groups of 4, four groups to a line, as the key was shown. Text with anything but
// digits and separators in it is left as typed, so the refusal can say what is wrong.
function groupedKey(raw: string): string {
  if (!/^[\p{Nd}\s\-‐-―_.,·•/]*$/u.test(raw)) return raw;
  return (digitsIn(raw).match(/.{1,4}/g) ?? []).map((g, i) => (i === 0 ? g : i % 4 === 0 ? `\n${g}` : ` ${g}`)).join("");
}

function usePercent() {
  const { locale } = useI18n();
  return useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }), [locale]);
}

// A tile with the backup's icon, as the screens of Settings draw one.
function Tile({ icon: Icon, size = "md" }: { icon: LucideIcon; size?: "md" | "lg" }) {
  return (
    <span aria-hidden className={cn("metal grid shrink-0 place-items-center", size === "lg" ? "size-14 rounded-[18px]" : "size-12 rounded-[16px]")}>
      <Icon size={size === "lg" ? 26 : 22} strokeWidth={1.7} />
    </span>
  );
}

function Bar({ fraction, label }: { fraction: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-foreground/[0.08]">
      <div className="metal h-full rounded-full transition-[width] duration-slow ease-out" style={{ width: `${Math.max(pct, 3)}%` }} />
    </div>
  );
}

// A backup or a restore on its way: what it is doing, how far it has got, and the bytes moved.
function ProgressBlock({ progress }: { progress: Progress }) {
  const { t, format } = useI18n();
  const percent = usePercent();
  const p = percent.format(progress.fraction);
  const label =
    progress.kind === "backup"
      ? progress.phase === "prepare" && progress.bytes === 0
        ? t("settings.chatBackup.preparing")
        : progress.phase === "finish" || progress.phase === "done"
          ? t("settings.chatBackup.finishing")
          : t("settings.chatBackup.backingUp", { percent: p })
      : progress.phase === "prepare"
        ? t("settings.chatBackup.checking")
        : t("settings.chatBackup.restoring", { percent: p });
  const detail =
    progress.kind === "backup"
      ? progress.bytes > 0
        ? t("settings.chatBackup.sent", { size: format.bytes(progress.bytes) })
        : ""
      : progress.total && progress.bytes > 0
        ? t("settings.chatBackup.downloading", { got: format.bytes(progress.bytes), total: format.bytes(progress.total) })
        : "";
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2.5">
      <span className="text-[14.5px] font-medium tabular-nums">{label}</span>
      <Bar fraction={progress.fraction} label={label} />
      <span className="min-h-[1.25em] text-[12.5px] leading-tight text-muted-foreground tabular-nums">{detail}</span>
    </div>
  );
}

function ErrorText({ refusal }: { refusal: Refusal | null }) {
  const { errorText } = useI18n();
  if (!refusal) return null;
  return (
    <p role="alert" className="text-[13.5px] leading-relaxed text-(--danger)">
      {errorText({ error: "", code: refusal.code, vars: refusal.vars })}
    </p>
  );
}

// ----- The page -----

export function ChatBackupPage() {
  const router = useRouter();
  const { state, toast, sync } = useApp();
  const t = useT();
  const { format: f } = useI18n();
  const when = useWhen();
  const { status, held, behind, failed, refresh } = useBackup(state.me.id);
  const progress = useProgress();
  const running = progress?.kind === "backup" && progress.phase !== "done";
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [protect, setProtect] = useState<null | { purpose: "on" | "change"; start: "choose" | "key" | "passkey" }>(null);
  const [change, setChange] = useState(false);
  const [unlock, setUnlock] = useState<null | "restore" | "unlock">(null);
  const [frequency, setFrequency] = useState(false);
  const [file, setFile] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const [support, setSupport] = useState<"yes" | "no" | "unknown">("unknown");
  const canTell = useSyncExternalStore(noSubscribe, canTellNetwork, () => false);

  useEffect(() => {
    void passkeySupport().then(setSupport);
  }, []);

  const settings = status?.settings ?? null;
  const backup = status?.backup ?? null;
  const on = !!settings;
  const mine = !!settings && settings.deviceId === status?.device;

  const run = useCallback(
    async (extra?: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean }) => {
      setRefusal(null);
      try {
        const made = await backUp(state.me.id, { videos: extra?.videos ?? settings?.videos ?? true, settings: extra });
        if (made) toast(t("settings.chatBackup.doneToast"));
      } catch (err) {
        setRefusal(refusalOf(err));
      } finally {
        void refresh();
      }
    },
    [state.me.id, settings?.videos, toast, t, refresh],
  );

  // Back up now: at once on a device that holds the key; one that doesn't asks for it first (or starts afresh when there is no
  // backup to take the key from).
  const backUpNow = () => {
    if (held) void run();
    else if (backup) setUnlock("unlock");
    else setProtect({ purpose: "on", start: "choose" });
  };

  const patch = async (p: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean }) => {
    setRefusal(null);
    try {
      await saveSettings(p);
    } catch (err) {
      setRefusal(refusalOf(err));
    }
    void refresh();
  };

  const off = async () => {
    setRefusal(null);
    try {
      await turnOff();
      toast(t("settings.chatBackup.turnedOff"));
    } catch (err) {
      setRefusal(refusalOf(err));
    }
    void refresh();
  };

  const frequencies: { value: BackupFrequency; label: string; sub: string }[] = [
    { value: "daily", label: t("settings.chatBackup.daily"), sub: t("settings.chatBackup.dailySub") },
    { value: "weekly", label: t("settings.chatBackup.weekly"), sub: t("settings.chatBackup.weeklySub") },
    { value: "monthly", label: t("settings.chatBackup.monthly"), sub: t("settings.chatBackup.monthlySub") },
    { value: "off", label: t("settings.chatBackup.off"), sub: t("settings.chatBackup.offSub") },
  ];

  let note: string | null = null;
  if (on && behind) note = t("settings.chatBackup.olderOnServer");
  else if (on && !mine && settings.deviceLive && settings.device) note = t("settings.chatBackup.otherDevice", { device: deviceName(settings.device, t) });
  else if (on && !mine && !settings.deviceLive && backup) note = t("settings.chatBackup.deviceGone");

  return (
    <>
      <SubHeader title={t("settings.section.chatBackup")} back="/settings/chats" onBack={() => (window.history.length > 1 ? router.back() : router.push("/settings/chats"))} />
      <ScrollPage>
        <div className="px-4 pb-10 md:px-8">
          {status === null ? (
            failed ? (
              <div className="glass mb-6 flex flex-col items-start gap-3 rounded-[24px] p-5">
                <ErrorText refusal={{ code: "cloudBackup.network" }} />
                <Button variant="glass" onClick={() => void refresh()}>
                  <RotateCcw size={16} aria-hidden /> {t("common.tryAgain")}
                </Button>
              </div>
            ) : (
              <div className="glass mb-6 grid min-h-[236px] place-items-center rounded-[24px]">
                <Loading />
              </div>
            )
          ) : !on && !running ? (
            <section aria-labelledby="backup-off" className="glass mb-6 flex flex-col gap-5 rounded-[24px] p-5 md:p-6">
              <div className="flex flex-col items-start gap-4 sm:flex-row">
                <Tile icon={CloudOff} size="lg" />
                <div className="min-w-0 flex-1 sm:pt-0.5">
                  <h2 id="backup-off" className="text-[18px] leading-snug font-semibold tracking-tight">
                    {t("settings.chatBackup.offTitle")}
                  </h2>
                  <p className="mt-1.5 max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.offBody")}</p>
                </div>
              </div>
              <Button className="w-full md:w-auto md:self-start" onClick={() => setProtect({ purpose: "on", start: "choose" })}>
                <CloudUpload size={17} aria-hidden /> {t("settings.chatBackup.turnOn")}
              </Button>
              <ErrorText refusal={refusal} />
            </section>
          ) : (
            <section aria-labelledby="backup-on" className="glass mb-6 flex flex-col gap-5 rounded-[24px] p-5 md:p-6">
              <div className="flex items-start gap-4">
                <Tile icon={CloudUpload} />
                <div className="min-w-0 flex-1 pt-0.5">
                  <h2 id="backup-on" className="text-[17px] leading-snug font-semibold tracking-tight">
                    {backup ? t("settings.chatBackup.onTitle") : t("settings.chatBackup.noneYetTitle")}
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-muted-foreground">
                    {backup
                      ? backup.deviceId && backup.deviceId === status.device
                        ? t("settings.chatBackup.madeHere")
                        : t("settings.chatBackup.madeOn", { device: deviceName(backup.device, t) })
                      : t("settings.chatBackup.noneYet")}
                  </p>
                </div>
              </div>
              {backup && (
                <dl className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-[18px] bg-foreground/[0.045] px-4 py-3">
                    <dt className="text-[12.5px] text-muted-foreground">{t("settings.chatBackup.lastBackup")}</dt>
                    <dd className="mt-0.5 text-[15px] leading-snug font-semibold tabular-nums" suppressHydrationWarning>
                      {when(backup.madeAt)}
                    </dd>
                  </div>
                  <div className="rounded-[18px] bg-foreground/[0.045] px-4 py-3">
                    <dt className="text-[12.5px] text-muted-foreground">{t("settings.chatBackup.size")}</dt>
                    <dd className="mt-0.5 text-[15px] leading-snug font-semibold tabular-nums">{f.bytes(backup.size)}</dd>
                  </div>
                </dl>
              )}
              {note && <p className="text-[13.5px] leading-relaxed text-muted-foreground">{note}</p>}
              {running && progress ? (
                <ProgressBlock progress={progress} />
              ) : (
                <Button className="w-full md:w-auto md:self-start" onClick={backUpNow} disabled={progress?.kind === "restore"}>
                  <CloudUpload size={17} aria-hidden /> {t("settings.chatBackup.backUpNow")}
                </Button>
              )}
              <ErrorText refusal={refusal} />
            </section>
          )}

          {on && (
            <>
              <Group title={t("settings.chatBackup.settings")} note={t("settings.chatBackup.settingsNote")}>
                <Row
                  icon={Clock}
                  title={t("settings.chatBackup.frequency")}
                  subtitle={frequencies.find((o) => o.value === settings.frequency)?.label}
                  onClick={() => setFrequency(true)}
                />
                <Row
                  icon={Video}
                  title={t("settings.chatBackup.videos")}
                  subtitle={settings.videos ? t("settings.chatBackup.videosOn") : t("settings.chatBackup.videosOff")}
                  chevron={false}
                  trailing={<Switch checked={settings.videos} onChange={(v) => void patch({ videos: v })} label={t("settings.chatBackup.videos")} />}
                />
                {canTell && (
                  <Row
                    icon={Wifi}
                    title={t("settings.chatBackup.wifi")}
                    subtitle={settings.wifiOnly ? t("settings.chatBackup.wifiOn") : t("settings.chatBackup.wifiOff")}
                    chevron={false}
                    trailing={<Switch checked={settings.wifiOnly} onChange={(v) => void patch({ wifiOnly: v })} label={t("settings.chatBackup.wifi")} />}
                  />
                )}
              </Group>
              <Group title={t("settings.chatBackup.protection")} note={t("settings.chatBackup.protectionNote")}>
                {(() => {
                  const mode = backup?.mode ?? "key";
                  return (
                    <Row
                      icon={mode === "passkey" ? Fingerprint : KeyRound}
                      title={mode === "passkey" ? t("settings.chatBackup.byPasskey") : t("settings.chatBackup.byKey")}
                      subtitle={mode === "passkey" ? t("settings.chatBackup.byPasskeySub") : t("settings.chatBackup.byKeySub")}
                      onClick={() => setChange(true)}
                    />
                  );
                })()}
              </Group>
              {backup && (
                <Group>
                  <Row icon={ArchiveRestore} title={t("settings.chatBackup.restoreRow")} subtitle={t("settings.chatBackup.restoreRowSub")} onClick={() => setUnlock("restore")} />
                </Group>
              )}
            </>
          )}

          <Group title={t("settings.chatBackup.fileGroup")}>
            <Row icon={FileKey} title={t("settings.chatBackup.fileRow")} subtitle={t("settings.backup.sub")} onClick={() => setFile(true)} />
          </Group>

          {on && (
            <Group className="mt-10 mb-0">
              <Row icon={Trash2} title={t("settings.chatBackup.turnOff")} subtitle={t("settings.chatBackup.turnOffSub")} danger chevron={false} onClick={() => setConfirmOff(true)} />
            </Group>
          )}
        </div>
      </ScrollPage>

      <PickerSheet open={frequency} onClose={() => setFrequency(false)} title={t("settings.chatBackup.frequency")}>
        <div className={SHEET_CARD}>
          <Choices
            label={t("settings.chatBackup.frequency")}
            value={settings?.frequency ?? "daily"}
            options={frequencies}
            onChange={(v) => {
              setFrequency(false);
              void patch({ frequency: v });
            }}
          />
        </div>
      </PickerSheet>

      <Sheet open={change} onClose={() => setChange(false)} title={t("settings.chatBackup.changeTitle")}>
        <div className="flex flex-col gap-3 px-5 pb-6">
          <div className={SHEET_CARD}>
            {(backup?.mode ?? "key") === "key" ? (
              <>
                <Row icon={RotateCcw} title={t("settings.chatBackup.changeKey")} subtitle={t("settings.chatBackup.changeKeySub")} onClick={() => (setChange(false), setProtect({ purpose: "change", start: "key" }))} />
                {support !== "no" && (
                  <Row icon={Fingerprint} title={t("settings.chatBackup.usePasskey")} subtitle={t("settings.chatBackup.usePasskeySub")} onClick={() => (setChange(false), setProtect({ purpose: "change", start: "passkey" }))} />
                )}
              </>
            ) : (
              <Row icon={KeyRound} title={t("settings.chatBackup.useKey")} subtitle={t("settings.chatBackup.useKeySub")} onClick={() => (setChange(false), setProtect({ purpose: "change", start: "key" }))} />
            )}
          </div>
          <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.changeNote")}</p>
        </div>
      </Sheet>

      <ProtectSheet
        state={protect}
        support={support}
        onClose={() => setProtect(null)}
        onProtected={(purpose) => {
          setProtect(null);
          void run(purpose === "on" ? { frequency: "daily", videos: true, wifiOnly: false } : undefined);
        }}
      />

      {backup && (
        <UnlockSheet
          open={unlock !== null}
          purpose={unlock ?? "restore"}
          meta={backup}
          onClose={() => setUnlock(null)}
          onUnlocked={() => {
            if (unlock === "unlock") {
              setUnlock(null);
              void run();
            }
          }}
          onRestored={() => {
            void sync();
            void refresh();
          }}
        />
      )}

      <BackupSheet open={file} onClose={() => setFile(false)} />
      <ConfirmSheet
        state={confirmOff ? { title: t("settings.chatBackup.turnOffTitle"), body: t("settings.chatBackup.turnOffBody"), label: t("settings.chatBackup.turnOffAction"), danger: true, run: () => void off() } : null}
        onClose={() => setConfirmOff(false)}
      />
    </>
  );
}

// The row in Settings → Chats, with when the last backup was made.
export function ChatBackupRow() {
  const { state } = useApp();
  const t = useT();
  const when = useWhen();
  const { status } = useBackup(state.me.id);
  const subtitle = !status ? t("settings.chatBackup.rowOff") : !status.settings ? t("settings.chatBackup.rowOff") : status.backup ? t("settings.chatBackup.rowLast", { when: when(status.backup.madeAt, true) }) : t("settings.chatBackup.rowNone");
  return <Row icon={CloudUpload} title={t("settings.chatBackup.row")} subtitle={status ? <span suppressHydrationWarning>{subtitle}</span> : <span aria-hidden>&nbsp;</span>} href="/settings/chat-backup" />;
}

// ----- Turning protection on, or changing it -----

function OptionCard({ icon: Icon, title, sub, badge, picked, disabled, onPick }: { icon: LucideIcon; title: string; sub: string; badge?: string; picked: boolean; disabled?: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={picked}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onPick()}
      className={cn(
        "flex w-full items-start gap-3.5 rounded-[20px] border px-4 py-4 text-start transition-[background-color,border-color,transform] duration-base active:scale-[0.99]",
        picked ? "border-foreground/70 bg-foreground/[0.05]" : "border-foreground/[0.1] hover:bg-foreground/[0.03]",
        disabled && "cursor-not-allowed opacity-50 active:scale-100",
      )}
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-[13px]", picked ? "metal" : "bg-foreground/[0.07]")}>
        <Icon size={19} strokeWidth={1.8} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[15.5px] leading-snug font-semibold">{title}</span>
          {badge && <span className="rounded-full bg-foreground/[0.08] px-2 py-0.5 text-[11.5px] font-medium">{badge}</span>}
        </span>
        <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{sub}</span>
      </span>
      <span className={cn("mt-2.5 grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px]", picked ? "metal border-transparent" : "border-foreground/30")}>
        <Tick on={picked} size={13} strokeWidth={2.6} />
      </span>
    </button>
  );
}

// The recovery key as a plate: 16 numbered groups of 4, so it reads and copies down in order, and the confirm step can ask for
// groups by number.
function KeyPlate({ value }: { value: string }) {
  const t = useT();
  const groups = recoveryGroups(value);
  return (
    <div role="group" aria-label={t("settings.chatBackup.keyAria")} className="metal rounded-[22px] px-4 pt-3.5 pb-4 select-text" dir="ltr">
      <ol className="grid grid-cols-4 gap-x-2 gap-y-2.5">
        {groups.map((g, i) => (
          <li key={i} className="flex flex-col items-center rounded-[12px] bg-white/[0.06] py-1.5">
            <span className="text-[10.5px] leading-none tabular-nums opacity-55" aria-hidden>
              {i + 1}
            </span>
            <span className="mt-1 text-[18px] leading-none font-semibold tracking-[0.06em] tabular-nums" aria-label={t("settings.chatBackup.groupDigits", { n: i + 1, digits: g.split("").join(" ") })}>
              {g}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function pickGroups(): [number, number] {
  const a = 1 + Math.floor(Math.random() * 16);
  let b = 1 + Math.floor(Math.random() * 15);
  if (b >= a) b += 1;
  return a < b ? [a, b] : [b, a];
}

function ProtectSheet({ state, support, onClose, onProtected }: { state: null | { purpose: "on" | "change"; start: "choose" | "key" | "passkey" }; support: "yes" | "no" | "unknown"; onClose: () => void; onProtected: (purpose: "on" | "change") => void }) {
  const { state: app, toast } = useApp();
  const t = useT();
  const [step, setStep] = useState<"choose" | "key" | "confirm" | "passkey">("choose");
  const [pick, setPick] = useState<"key" | "passkey">("key");
  const [key, setKey] = useState("");
  const [groups, setGroups] = useState<[number, number]>([3, 11]);
  const [typed, setTyped] = useState(["", ""]);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const passkeyIds = useRef<string[] | null>(null);
  const open = state !== null;
  const purpose = state?.purpose ?? "on";

  const makeKey = useCallback(() => {
    void newRecoveryKey().then((fresh) => {
      setKey(fresh);
      setGroups(pickGroups());
      setTyped(["", ""]);
      setWrong(false);
      setRefusal(null);
      setStep("key");
    });
  }, []);

  // Each opening starts from the step it was opened for. The account's passkeys are asked for now, so the tap on the passkey
  // button goes straight to the browser's prompt.
  const [shownFor, setShownFor] = useState<typeof state>(null);
  if (state !== shownFor) {
    setShownFor(state);
    if (state) {
      setRefusal(null);
      setBusy(false);
      setPick(support === "yes" ? "passkey" : "key");
      setStep(state.start === "passkey" ? "passkey" : state.start === "key" ? "key" : "choose");
      setKey("");
    }
  }
  useEffect(() => {
    if (!state) return;
    passkeyIds.current = null;
    void passkeysList().then((r) => {
      passkeyIds.current = r.passkeys.map((p) => p.id);
    }, () => undefined);
    if (state.start === "key") makeKey();
  }, [state, makeKey]);

  const lockWithPasskey = async () => {
    setBusy(true);
    setRefusal(null);
    try {
      const ids = passkeyIds.current ?? (await passkeysList()).passkeys.map((p) => p.id);
      await protectWithPasskey(app.me.id, t("settings.chatBackup.passkeyName"), ids);
      onProtected(purpose);
    } catch (err) {
      setRefusal(refusalOf(err));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    const [a, b] = groups;
    const want = recoveryGroups(key);
    if (digitsIn(typed[0]) !== want[a - 1] || digitsIn(typed[1]) !== want[b - 1]) {
      setWrong(true);
      return;
    }
    setBusy(true);
    setRefusal(null);
    try {
      await protectWithKey(app.me.id, key);
      onProtected(purpose);
    } catch (err) {
      setRefusal(refusalOf(err));
    } finally {
      setBusy(false);
    }
  };

  // Copies the key as groups, and says what happened on the button and in a toast.
  const copyKey = (ok: boolean) => toast(t(ok ? "settings.chatBackup.copied" : "common.copyFailed"));

  // Downloads the key as a text file. Returns whether the download started.
  const save = () => {
    const text = `${t("settings.chatBackup.keyFileTitle", { handle: app.me.handle })}\n\n${recoveryGroups(key)
      .reduce<string[]>((rows, g, i) => (i % 4 === 0 ? [...rows, g] : [...rows.slice(0, -1), `${rows[rows.length - 1]} ${g}`]), [])
      .join("\n")}\n\n${t("settings.chatBackup.keyFileNote")}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "parley-recovery-key.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return true;
  };

  const title =
    step === "choose" ? t("settings.chatBackup.protectTitle") : step === "key" ? t("settings.chatBackup.keyTitle") : step === "confirm" ? t("settings.chatBackup.confirmTitle") : t("settings.chatBackup.passkeyOption");

  return (
    <Sheet open={open} onClose={() => !busy && onClose()} title={title}>
      <div className="flex flex-col gap-5 px-5 pt-0.5 pb-6">
        {step === "choose" && (
          <>
            <p className="text-[14px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.protectBody")}</p>
            <div role="radiogroup" aria-label={t("settings.chatBackup.protectTitle")} className="flex flex-col gap-2.5">
              <OptionCard
                icon={Fingerprint}
                title={t("settings.chatBackup.passkeyOption")}
                sub={support === "no" ? t("settings.chatBackup.passkeyNo") : t("settings.chatBackup.passkeyOptionSub")}
                badge={support === "yes" ? t("settings.chatBackup.recommended") : undefined}
                picked={pick === "passkey"}
                disabled={support === "no"}
                onPick={() => setPick("passkey")}
              />
              <OptionCard icon={KeyRound} title={t("settings.chatBackup.keyOption")} sub={t("settings.chatBackup.keyOptionSub")} picked={pick === "key"} onPick={() => setPick("key")} />
            </div>
            <Button
              className="w-full"
              onClick={() => {
                if (pick === "key") makeKey();
                else {
                  setStep("passkey");
                  void lockWithPasskey();
                }
              }}
            >
              {t("settings.chatBackup.continue")}
            </Button>
          </>
        )}

        {step === "key" && (
          <>
            <p className="text-[14px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.keyBody")}</p>
            {key ? <KeyPlate value={key} /> : <div className="metal grid h-[208px] place-items-center rounded-[22px]" aria-hidden />}
            <div className="grid grid-cols-2 gap-2.5">
              <CopyButton text={recoveryGroups(key).join(" ")} label={t("settings.chatBackup.copy")} doneLabel={t("common.copied")} onCopied={copyKey} disabled={!key} className="w-full" />
              <ActionButton icon={Download} label={t("settings.chatBackup.download")} doneLabel={t("settings.chatBackup.downloaded")} onRun={save} disabled={!key} className="w-full" />
            </div>
            <Button className="w-full" disabled={!key} onClick={() => setStep("confirm")}>
              {t("settings.chatBackup.saved")}
            </Button>
          </>
        )}

        {step === "confirm" && (
          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void confirm();
            }}
          >
            <p className="text-[14px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.confirmBody", { a: groups[0], b: groups[1] })}</p>
            <div className="grid grid-cols-2 gap-2.5" dir="ltr">
              {groups.map((n, i) => (
                <label key={n} className="flex flex-col gap-1.5">
                  <span className="px-1 text-[12.5px] font-medium text-muted-foreground">{t("settings.chatBackup.group", { n })}</span>
                  <input
                    value={typed[i]}
                    onChange={(e) => {
                      const next = [...typed];
                      next[i] = e.target.value;
                      setTyped(next);
                      setWrong(false);
                    }}
                    inputMode="numeric"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={8}
                    autoFocus={i === 0}
                    aria-invalid={wrong || undefined}
                    className={cn("field h-14 rounded-2xl px-4 text-center text-[22px] font-semibold tracking-[0.18em] tabular-nums outline-none", wrong && "ring-2 ring-(--danger)/60")}
                  />
                </label>
              ))}
            </div>
            {wrong && (
              <p role="alert" className="text-[13.5px] leading-relaxed text-(--danger)">
                {t("settings.chatBackup.confirmWrong")}
              </p>
            )}
            <ErrorText refusal={refusal} />
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="glass" onClick={() => setStep("key")} disabled={busy}>
                {t("settings.chatBackup.showAgain")}
              </Button>
              <Button type="submit" disabled={busy || digitsIn(typed[0]).length !== 4 || digitsIn(typed[1]).length !== 4}>
                {purpose === "on" ? t("settings.chatBackup.confirm") : t("settings.chatBackup.confirmChange")}
              </Button>
            </div>
          </form>
        )}

        {step === "passkey" && (
          <>
            <div className="flex flex-col items-center gap-4 pt-2 text-center">
              <Tile icon={Fingerprint} size="lg" />
              <p className="max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground">{t("settings.chatBackup.passkeyOptionSub")}</p>
            </div>
            {busy ? (
              <Loading label={t("settings.chatBackup.passkeyWaiting")} className="py-2" />
            ) : (
              <Button className="w-full" onClick={() => void lockWithPasskey()}>
                <Fingerprint size={17} aria-hidden /> {t("settings.chatBackup.continue")}
              </Button>
            )}
            <ErrorText refusal={refusal} />
            {refusal && (
              <Button variant="glass" className="w-full" onClick={() => makeKey()}>
                <KeyRound size={16} aria-hidden /> {t("settings.chatBackup.useKey")}
              </Button>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}

// ----- Restoring, or giving this device the key -----

type Phase = "enter" | "check" | "run" | "done";

// Opens the backup on this device: with the recovery key typed in, or with one tap on the passkey. "restore" then brings the
// messages back; "unlock" only keeps the key, so this device can make the backups.
function UnlockSheet({
  open,
  purpose,
  meta,
  onClose,
  onUnlocked,
  onRestored,
  dismiss,
}: {
  open: boolean;
  purpose: "restore" | "unlock";
  meta: BackupMeta;
  onClose: () => void;
  onUnlocked?: () => void;
  onRestored?: () => void;
  // The words of the button that closes it before anything is done ("Not now" on the offer).
  dismiss?: string;
}) {
  const { state } = useApp();
  const t = useT();
  const { format: f } = useI18n();
  const when = useWhen();
  const progress = useProgress();
  const [phase, setPhase] = useState<Phase>("enter");
  const [input, setInput] = useState("");
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [result, setResult] = useState<{ messages: number; madeAt: number } | null>(null);
  const [shown, setShown] = useState(open);
  if (open !== shown) {
    setShown(open);
    if (open) {
      setPhase("enter");
      setInput("");
      setRefusal(null);
      setResult(null);
    }
  }
  const problem = versionProblem(meta.version);
  const passkey = meta.mode === "passkey";
  const count = digitsIn(input).length;

  const go = async () => {
    setRefusal(null);
    setPhase("check");
    try {
      if (passkey) await unlockWithPasskey(state.me.id, meta);
      else await unlockWithKey(state.me.id, meta, input);
      if (purpose === "unlock") {
        onUnlocked?.();
        return;
      }
      setPhase("run");
      const done = await restore(state.me.id, meta);
      // The device that restored makes the backups from now on: most often a new phone, whose lost one is still signed in.
      await saveSettings({ takeOver: true }).catch(() => undefined);
      void import("@/lib/import/vault").then((m) => m.syncVault()).catch(() => undefined);
      void markOffered();
      setResult({ messages: done.messages, madeAt: done.madeAt });
      setPhase("done");
      onRestored?.();
    } catch (err) {
      setRefusal(refusalOf(err) as { code: CloudBackupFailure });
      setPhase("enter");
    }
  };

  const busy = phase === "check" || phase === "run";
  const title = phase === "done" ? t("settings.chatBackup.restoredTitle") : purpose === "unlock" ? t("settings.chatBackup.unlockTitle") : t("settings.chatBackup.restoreTitle");

  let body: ReactNode;
  if (phase === "done" && result) {
    body = (
      <>
        <div className="flex flex-col items-center gap-4 pt-1 text-center">
          <span className="metal grid size-14 place-items-center rounded-full" aria-hidden>
            <Check size={26} strokeWidth={2.2} />
          </span>
          <p className="text-[15.5px] leading-relaxed font-medium">
            {result.messages > 0 ? t("settings.chatBackup.restored", { count: result.messages }) : t("settings.chatBackup.restoredNone")}
          </p>
        </div>
        <p className="text-[13.5px] leading-relaxed text-muted-foreground" suppressHydrationWarning>
          {t("settings.chatBackup.restoredNote", { when: when(result.madeAt, true) })}
        </p>
        <Button className="w-full" onClick={onClose}>
          {t("settings.chatBackup.close")}
        </Button>
      </>
    );
  } else {
    body = (
      <>
        <div className="glass flex items-center gap-3.5 rounded-[20px] px-4 py-3.5">
          <Tile icon={purpose === "unlock" ? CloudUpload : ArchiveRestore} />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] leading-snug font-semibold" suppressHydrationWarning>
              {t("settings.chatBackup.restoreFrom", { when: when(meta.madeAt, true) })}
            </p>
            <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{t("settings.chatBackup.restoreSize", { size: f.bytes(meta.size), device: deviceName(meta.device, t) })}</p>
          </div>
        </div>
        {problem ? (
          <>
            <ErrorText refusal={{ code: problem }} />
            <Button variant="glass" className="w-full" onClick={onClose}>
              {t("common.close")}
            </Button>
          </>
        ) : phase === "run" && progress?.kind === "restore" ? (
          <ProgressBlock progress={progress} />
        ) : passkey ? (
          <>
            <p className="text-[14px] leading-relaxed text-muted-foreground">{purpose === "unlock" ? t("settings.chatBackup.unlockPasskeyBody") : t("settings.chatBackup.restorePasskeyBody")}</p>
            <ErrorText refusal={refusal} />
            <Button className="w-full" onClick={() => void go()} disabled={busy}>
              <Fingerprint size={17} aria-hidden /> {busy ? t("settings.chatBackup.checking") : purpose === "unlock" ? t("settings.chatBackup.unlockPasskey") : t("settings.chatBackup.restorePasskey")}
            </Button>
          </>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void go();
            }}
          >
            <p className="text-[14px] leading-relaxed text-muted-foreground">{purpose === "unlock" ? t("settings.chatBackup.unlockBody") : t("settings.chatBackup.restoreBody")}</p>
            <label className="mt-1 flex flex-col gap-1.5">
              <span className="flex items-baseline justify-between px-1">
                <span className="text-[12.5px] font-medium text-muted-foreground">{t("settings.chatBackup.keyLabel")}</span>
                <span className={cn("text-[12px] tabular-nums", count === RECOVERY_DIGITS ? "text-foreground" : "text-muted-foreground")} aria-live="polite">
                  {t("settings.chatBackup.keyCount", { count })}
                </span>
              </span>
              <textarea
                value={input}
                onChange={(e) => {
                  // Grouped as it is typed or pasted at the end; an edit in the middle is left alone, so the caret stays put.
                  const el = e.target;
                  setInput(el.selectionStart === el.value.length ? groupedKey(el.value) : el.value);
                  setRefusal(null);
                }}
                rows={4}
                inputMode="numeric"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                dir="ltr"
                placeholder={t("settings.chatBackup.keyPlaceholder")}
                aria-invalid={!!refusal || undefined}
                disabled={busy}
                className={cn(
                  "field resize-none rounded-2xl px-4 py-3 text-[17px] leading-[1.6] font-medium tracking-[0.06em] [word-spacing:0.25em] tabular-nums outline-none placeholder:tracking-normal placeholder:[word-spacing:normal] placeholder:text-muted-foreground",
                  refusal && "ring-2 ring-(--danger)/60",
                )}
              />
            </label>
            <ErrorText refusal={refusal} />
            <Button type="submit" className="w-full" disabled={busy || count === 0}>
              {busy ? t("settings.chatBackup.checking") : purpose === "unlock" ? t("settings.chatBackup.unlock") : t("settings.chatBackup.restore")}
            </Button>
          </form>
        )}
        {dismiss && !busy && (
          <Button variant="ghost" className="w-full" onClick={onClose}>
            {dismiss}
          </Button>
        )}
      </>
    );
  }

  return (
    <Sheet open={open} onClose={() => !busy && onClose()} title={title}>
      <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">{body}</div>
    </Sheet>
  );
}

// The offer on a device that has just signed in to an account with a backup (components/parley/backup-boot.tsx).
export function RestoreOffer({ meta, onClose }: { meta: BackupMeta; onClose: () => void }) {
  const { sync } = useApp();
  const t = useT();
  const [open, setOpen] = useState(true);
  return (
    <UnlockSheet
      open={open}
      purpose="restore"
      meta={meta}
      dismiss={t("settings.chatBackup.notNow")}
      onClose={() => {
        setOpen(false);
        void markOffered();
        window.setTimeout(onClose, 400);
      }}
      onRestored={() => void sync()}
    />
  );
}
