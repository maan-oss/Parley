"use client";

import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import {
  Archive,
  BadgeAlert,
  Ban,
  BellOff,
  Check,
  ChevronRight,
  Download,
  Eraser,
  FileText,
  Flag,
  HeartCrack,
  Lock,
  LogOut,
  MessageSquareWarning,
  MoreHorizontal,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { MUTE_CHOICES, isMuted, muteChoiceLabel, muteUntil } from "@/lib/mute";
import { systemText } from "@/lib/notices";
import type { Chat, Id, Message, State } from "@/lib/types";
import { openLockedChats, type PinResult } from "@/app/actions";
import { sendFeedback, sendReportReason, type ReportReason } from "./feedback";
import { useApp } from "./provider";
import { Avatar, Button, CharCount, Kbd, SectionLabel, Sheet, Spinner, Switch, fadeFast, popSpring, spring, useNow, useShake, Tick } from "./ui";
import { useI18n } from "./i18n";
import type { Key, Lang, Translate, Vars } from "@/lib/i18n";
import { answered, type Failure } from "@/lib/i18n/errors";

// ----- Mute -----

// Mute for 8 hours, a week or always, as in WhatsApp. A muted chat still gets its messages; it makes no
// sound and raises no alert, and its unread count turns grey and leaves the Chats badge.
function MuteSheet({ chat, onClose }: { chat: Chat | null; onClose: () => void }) {
  const { act, toast } = useApp();
  const { t, lang } = useI18n();
  const pick = (key: (typeof MUTE_CHOICES)[number]["key"]) => {
    if (!chat) return;
    act({ type: "chat", chatId: chat.id, patch: { mutedUntil: muteUntil(key) } });
    toast(key === "always" ? t("info.mute.muted") : t("info.mute.mutedFor", { length: muteChoiceLabel(key, lang) }));
    onClose();
  };
  return (
    <Sheet open={!!chat} onClose={onClose} title={t("info.mute.title")}>
      <div className="flex flex-col gap-3 px-5 pb-6">
        <p className="text-[13.5px] leading-relaxed text-muted-foreground">
          {t("info.mute.body", { name: chat?.name ?? t("info.mute.thisChat") })}
        </p>
        <ul role="list" className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]" aria-label={t("info.mute.for")}>
          {MUTE_CHOICES.map((o) => (
            <li key={o.key}>
              <button
                type="button"
                onClick={() => pick(o.key)}
                className="focus-inset flex w-full items-center gap-3 px-4 py-3.5 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05]"
              >
                <span className="flex-1 text-[15px] font-medium">{muteChoiceLabel(o.key, lang)}</span>
                <span className="text-[12.5px] text-muted-foreground">{o.key === "always" ? t("info.mute.untilUnmute") : t("info.mute.auto")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}

// Opens the mute choices, or unmutes straight away when the chat is muted.
export function useMuteToggle() {
  const { act, toast } = useApp();
  const { t } = useI18n();
  const [target, setTarget] = useState<Chat | null>(null);
  const toggle = (chat: Chat) => {
    if (isMuted(chat)) {
      act({ type: "chat", chatId: chat.id, patch: { mutedUntil: 0 } });
      toast(t("info.mute.unmuted"));
    } else setTarget(chat);
  };
  return { toggle, sheet: <MuteSheet chat={target} onClose={() => setTarget(null)} /> };
}

export function MuteMark({ chat, left }: { chat: Chat; left: string | null }) {
  const { t } = useI18n();
  return (
    <span className="flex shrink-0 items-center gap-0.5 text-muted-foreground" aria-label={left ? t("info.mute.markLeft", { left }) : t("info.mute.mark")} title={left ? t("info.mute.markLeftTitle", { left }) : t("info.mute.mark")} data-muted={chat.mutedUntil === "always" ? "always" : "timed"}>
      <BellOff size={13} aria-hidden />
      {left && <span className="text-[11px] font-medium tabular-nums" aria-hidden>{left}</span>}
    </span>
  );
}

// ----- PIN entry -----

const PIN = /^\d{4,6}$/;
// How long a digit just typed stays readable before it turns into a dot.
const PEEK_MS = 900;

interface PinStep {
  key: string;
  title: string;
  hint: string;
  // This step repeats an earlier one; a mismatch sends the person back to it.
  confirms?: string;
}

// The six cells a PIN is typed into: four needed, two more allowed (dashed). The real field sits on top,
// invisible, so typing, pasting and the phone's number pad all work, and screen readers hear a normal password
// field. Each digit shows for a moment as it is typed, then turns into a dot, as a phone's passcode does. A step
// that repeats a PIN (`reveal` off) shows only dots.
function PinSlots({ value, onChange, label, disabled, autoFocus, shake, reveal }: { value: string; onChange: (v: string) => void; label: string; disabled?: boolean; autoFocus?: boolean; shake: number; reveal: boolean }) {
  const controls = useAnimationControls();
  const ref = useRef<HTMLInputElement>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (shake) void controls.start({ x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.42 } });
  }, [shake, controls]);
  useEffect(() => {
    if (autoFocus && !disabled) ref.current?.focus({ preventScroll: true });
  }, [autoFocus, disabled, label]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const change = (raw: string) => {
    const next = raw.replace(/\D/g, "").slice(0, 6);
    window.clearTimeout(timer.current);
    // Only one digit typed: a paste, a deletion or a confirming step shows dots straight away.
    if (reveal && next.length === value.length + 1) {
      setPeek(next.length - 1);
      timer.current = window.setTimeout(() => setPeek(null), PEEK_MS);
    } else setPeek(null);
    onChange(next);
  };

  return (
    <motion.div animate={controls} className="relative mx-auto flex w-fit items-center gap-2" dir="ltr">
      {Array.from({ length: 6 }, (_, i) => {
        const filled = i < value.length;
        const shown = filled && peek === i;
        const next = focused && !disabled && i === value.length;
        return (
          <span
            key={i}
            aria-hidden
            className={cn(
              "relative grid h-[52px] w-[clamp(36px,11vw,44px)] place-items-center rounded-[15px] border transition-[border-color,background-color,box-shadow] duration-fast",
              filled ? "border-foreground/20 bg-foreground/[0.07]" : i < 4 ? "border-foreground/15 bg-foreground/[0.025]" : "border-dashed border-foreground/20",
              next && "border-foreground/50 shadow-[0_0_0_4px_color-mix(in_oklab,var(--foreground)_8%,transparent)]",
            )}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {shown ? (
                <motion.span key="digit" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.4 }} transition={fadeFast} className="text-[22px] leading-none font-semibold tabular-nums">
                  {value[i]}
                </motion.span>
              ) : filled ? (
                <motion.span key="dot" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={popSpring} className="size-3 rounded-full bg-foreground" />
              ) : null}
            </AnimatePresence>
          </span>
        );
      })}
      <input
        ref={ref}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        pattern="[0-9]*"
        maxLength={6}
        value={value}
        disabled={disabled}
        onChange={(e) => change(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label={label}
        className="absolute inset-0 size-full cursor-text opacity-0"
      />
    </motion.div>
  );
}

// One or more PIN steps (enter, or choose and confirm, or current, new and confirm), then onSubmit.
// Wrong PINs shake the slots and show why; after too many, it counts down to the next try.
export function PinFlow({
  steps,
  submitLabel,
  onSubmit,
  onDone,
  autoFocus = true,
}: {
  steps: PinStep[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<PinResult>;
  onDone: () => void;
  autoFocus?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [pin, setPin] = useState("");
  // What went wrong, kept as a key or the server's refusal rather than its words, so it follows the language.
  const [error, setError] = useState<PinError | null>(null);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const now = useNow(1000);
  const step = steps[index];
  const waiting = retryAt !== null && now !== null && retryAt > now;
  const last = index === steps.length - 1;

  const wrong = (why: PinError, back = 0) => {
    setError(why);
    setPin("");
    setIndex(back);
    setShake((n) => n + 1);
  };

  const next = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || waiting) return;
    if (!PIN.test(pin)) return wrong({ key: "errors.pin.digits" }, index);
    if (step.confirms && values[step.confirms] !== pin) {
      return wrong({ key: "errors.pin.mismatch" }, steps.findIndex((s) => s.key === step.confirms));
    }
    const all = { ...values, [step.key]: pin };
    setValues(all);
    if (!last) {
      setIndex(index + 1);
      setPin("");
      setError(null);
      return;
    }
    setBusy(true);
    const res = await answered(() => onSubmit(all));
    setBusy(false);
    if (res.ok) return onDone();
    setRetryAt("retryAt" in res ? res.retryAt ?? null : null);
    wrong({ failure: res }, 0);
  };

  const seconds = waiting && now !== null ? Math.ceil((retryAt - now) / 1000) : 0;
  return (
    <form onSubmit={next} className="flex flex-col items-center gap-4 text-center">
      <span className="metal grid size-14 place-items-center rounded-full shadow-[0_18px_36px_-18px_rgb(0_0_0/0.6)]">
        {step.confirms ? <ShieldCheck size={22} strokeWidth={1.8} /> : <Lock size={22} strokeWidth={1.8} />}
      </span>
      {steps.length > 1 && (
        <span className="-mb-1 flex items-center gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span key={s.key} className={cn("h-1 rounded-full transition-[width,background-color] duration-base", i === index ? "w-6 bg-foreground" : i < index ? "w-3 bg-foreground/45" : "w-3 bg-foreground/15")} />
          ))}
        </span>
      )}
      <div>
        <p className="text-[17px] font-semibold tracking-tight">{step.title}</p>
        <p className="mx-auto mt-1 max-w-[34ch] text-[13.5px] leading-relaxed text-muted-foreground">{step.hint}</p>
      </div>
      <PinSlots
        key={step.key}
        value={pin}
        onChange={(v) => {
          setPin(v);
          if (error && !waiting) setError(null);
        }}
        label={step.title}
        disabled={busy || waiting}
        autoFocus={autoFocus}
        shake={shake}
        reveal={!step.confirms}
      />
      <p role="alert" aria-live="assertive" className={cn("min-h-[20px] max-w-[36ch] text-[13.5px] leading-snug", error ? "text-(--danger)" : "text-muted-foreground")}>
        {waiting
          ? t("errors.pin.wait", { count: seconds })
          : error
            ? "key" in error
              ? t(error.key, error.vars)
              : errorText(error.failure)
            : steps.length > 1
              ? t("info.pin.step", { step: index + 1, total: steps.length })
              : ""}
      </p>
      <Button type="submit" className="w-full max-w-[320px]" disabled={busy || waiting || pin.length < 4}>
        {busy ? t("info.pin.checking") : last ? submitLabel : t("common.next")}
      </Button>
    </form>
  );
}

export function PinSheet({ open, onClose, title, ...flow }: { open: boolean; onClose: () => void; title: string } & Omit<Parameters<typeof PinFlow>[0], "onDone"> & { onDone?: () => void }) {
  // A fresh flow each time the sheet opens, so nothing typed last time is left behind.
  const [session, setSession] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSession((n) => n + 1);
  }
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="px-5 pt-2 pb-7">
        <PinFlow key={session} {...flow} onDone={() => { flow.onDone?.(); onClose(); }} />
      </div>
    </Sheet>
  );
}

type PinError = { key: Key; vars?: Vars } | { failure: Pick<Failure, "error" | "code" | "vars"> };

// Asks for the PIN, then opens Locked chats on this screen.
export function useOpenLocked() {
  const { setLockedOpen, setListView } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const [asking, setAsking] = useState<null | { go: boolean }>(null);
  const reveal = (go: boolean) => {
    setLockedOpen(true);
    setListView("locked");
    if (go) router.push("/chats");
  };
  return {
    ask: (go = false) => setAsking({ go }),
    sheet: (
      <PinSheet
        open={!!asking}
        onClose={() => setAsking(null)}
        title={t("chats.locked")}
        steps={[{ key: "pin", title: t("info.pin.enter"), hint: t("info.pin.enterHint") }]}
        submitLabel={t("info.pin.openLocked")}
        onSubmit={({ pin }) => openLockedChats(pin)}
        onDone={() => reveal(!!asking?.go)}
      />
    ),
  };
}

// Shown in place of a locked chat until Locked chats are opened with the PIN.
export function LockGate({ className }: { className?: string }) {
  const { setLockedOpen } = useApp();
  const { t } = useI18n();
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-10", className)}>
      <div className="w-full max-w-[360px]">
        <PinFlow
          steps={[{ key: "pin", title: t("info.lock.gateTitle"), hint: t("info.lock.gateHint") }]}
          submitLabel={t("info.lock.unlock")}
          onSubmit={({ pin }) => openLockedChats(pin)}
          onDone={() => setLockedOpen(true)}
        />
      </div>
    </div>
  );
}

// ----- Keyboard shortcuts -----

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const noop = () => () => {};

function Keys({ keys }: { keys: string[] }) {
  return (
    // Key caps read left to right, as on the keyboard, whatever the language.
    <span dir="ltr" className="flex shrink-0 items-center gap-1">
      {keys.map((k) => (
        <Kbd key={k}>{k}</Kbd>
      ))}
    </span>
  );
}

function ShortcutRow({ keys, children }: { keys: string[]; children: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-2.5 md:py-2">
      <span className="min-w-0 text-[14.5px]">{children}</span>
      <Keys keys={keys} />
    </li>
  );
}

// Every shortcut listed here works today. On a Mac, ⌘ takes Ctrl's place.
export function ShortcutsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  const mac = useSyncExternalStore(noop, isMac, () => false);
  const mod = mac ? "⌘" : t("chats.keys.ctrl");
  const alt = mac ? "⌥" : t("chats.keys.alt");
  const shift = mac ? "⇧" : t("chats.keys.shift");
  const enter = t("chats.keys.enter");
  const esc = t("chats.keys.esc");
  const enterSends = state.settings.enterToSend;
  const groups: { title: string; rows: { keys: string[]; text: string }[] }[] = [
    {
      title: t("info.keys.anywhere"),
      rows: [
        { keys: [mod, "K"], text: t("chats.palette.placeholder") },
        { keys: [mod, alt, "N"], text: t("chats.nav.newChat") },
        { keys: [mod, shift, "A"], text: t("info.keys.archived") },
        { keys: [esc], text: t("info.keys.close") },
      ],
    },
    {
      title: t("info.keys.writing"),
      rows: enterSends
        ? [
            { keys: [enter], text: t("thread.composer.send") },
            { keys: [shift, enter], text: t("info.keys.newLine") },
            { keys: [mod, enter], text: t("info.keys.sendAlways") },
          ]
        : [
            { keys: [enter], text: t("info.keys.newLineEnterOff") },
            { keys: [mod, enter], text: t("thread.composer.send") },
          ],
    },
    {
      title: t("info.keys.marks"),
      rows: [
        { keys: [mod, "B"], text: t("info.keys.bold") },
        { keys: [mod, "I"], text: t("info.keys.italic") },
        { keys: [mod, shift, "X"], text: t("info.keys.strike") },
        { keys: [mod, shift, "M"], text: t("info.keys.mono") },
      ],
    },
    {
      title: t("common.search"),
      rows: [
        { keys: ["↑", "↓"], text: t("info.keys.moveResults") },
        { keys: [enter], text: t("info.keys.openChat") },
      ],
    },
    {
      title: t("info.keys.viewer"),
      rows: [
        { keys: ["←", "→"], text: t("info.keys.photoStep") },
        { keys: [esc], text: t("info.keys.closePhoto") },
      ],
    },
    {
      title: t("info.keys.status"),
      rows: [
        { keys: ["←", "→"], text: t("info.keys.updateStep") },
        { keys: [t("chats.keys.space")], text: t("info.keys.pause") },
        { keys: ["M"], text: t("info.keys.mute") },
        { keys: [esc], text: t("info.keys.closeUpdates") },
      ],
    },
  ];
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.menu.keyboard")}>
      <div className="flex flex-col gap-5 px-5 pb-6 md:gap-4">
        {groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <SectionLabel>{g.title}</SectionLabel>
            <ul role="list" className="glass overflow-hidden rounded-[20px] divide-y divide-foreground/[0.07]">
              {g.rows.map((r) => (
                <ShortcutRow key={`${g.title}-${r.text}-${r.keys.join("+")}`} keys={r.keys}>{r.text}</ShortcutRow>
              ))}
            </ul>
          </section>
        ))}
        <p className="px-1 text-[12.5px] leading-relaxed text-muted-foreground">{t("info.keys.note")}</p>
      </div>
    </Sheet>
  );
}

// ----- Sheet pieces -----

// The foot of a sheet: the way out first, the action at the end. On a phone the action sits on top, full width,
// so a long label ("Report, leave and delete") never squeezes.
function SheetFoot({ children }: { children: ReactNode }) {
  return <div className="flex flex-col-reverse gap-2.5 pt-1 sm:grid sm:grid-cols-2">{children}</div>;
}

// The "done" face of a sheet: a check on metal, what happened, and a button to close.
function DoneFace({ title, text, extra, onClose }: { title: string; text: string; extra?: string | null; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <motion.div key="done" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="flex flex-col items-center gap-4 px-6 pt-3 pb-7 text-center">
      <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...popSpring, delay: 0.05 }} className="metal grid size-16 place-items-center rounded-full shadow-[0_18px_36px_-18px_rgb(0_0_0/0.6)]">
        <Check size={28} strokeWidth={2.2} />
      </motion.span>
      <div>
        <p className="text-[18px] font-semibold tracking-tight">{title}</p>
        <p className="mx-auto mt-1 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">{text}</p>
        {extra && <p className="mx-auto mt-2 max-w-[34ch] text-[13.5px] leading-relaxed font-medium">{extra}</p>}
      </div>
      <Button className="w-full max-w-[320px]" onClick={onClose}>{t("common.done")}</Button>
    </motion.div>
  );
}

// ----- Report a bug -----

// The sheet's limit; the server keeps the same one (components/parley/feedback.tsx).
const FEEDBACK_MAX = 2000;

// "Report a bug": a few words about what went wrong and, if the person likes, what it was about. It goes to the
// Parley team with the screen it was sent from (sendFeedback), then says thank you.
export function FeedbackSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.feedback.title")}>
      <FeedbackForm onClose={onClose} />
    </Sheet>
  );
}

function FeedbackForm({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"write" | "sending" | "sent">("write");
  const [problem, setProblem] = useState<Key | null>(null);
  const [shakes, setShakes] = useState(0);
  const fieldRef = useShake<HTMLTextAreaElement>(shakes);

  const send = async () => {
    if (phase === "sending") return;
    if (text.trim().length < 4) {
      setProblem("chats.feedback.tooShort");
      setShakes((n) => n + 1);
      return;
    }
    setPhase("sending");
    setProblem(null);
    const res = await answered(() => sendFeedback({ text, category: null, where: pathname, screen: `${window.innerWidth}x${window.innerHeight}` }));
    if (res.ok) return setPhase("sent");
    setPhase("write");
    setProblem("reason" in res ? (res.reason === "limit" ? "chats.feedback.limit" : res.reason === "invalid" ? "chats.feedback.tooShort" : "errors.network") : "errors.network");
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === "sent" ? (
        <DoneFace key="done" title={t("chats.feedback.thanksTitle")} text={t("chats.feedback.thanksText")} onClose={onClose} />
      ) : (
        <motion.form
          key="write"
          exit={{ opacity: 0, y: -6 }}
          transition={fadeFast}
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="flex flex-col gap-4 px-5 pt-0.5 pb-6"
        >
          <p className="px-1 text-[14px] leading-relaxed text-muted-foreground">{t("chats.feedback.intro")}</p>
          <textarea
            ref={fieldRef}
            autoFocus
            rows={6}
            value={text}
            maxLength={FEEDBACK_MAX}
            dir="auto"
            aria-label={t("chats.feedback.intro")}
            aria-invalid={problem === "chats.feedback.tooShort" || undefined}
            data-invalid={problem === "chats.feedback.tooShort" || undefined}
            onChange={(e) => {
              setText(e.target.value.slice(0, FEEDBACK_MAX));
              if (problem) setProblem(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void send();
              }
            }}
            className="field min-h-[152px] w-full resize-none rounded-[20px] px-4 py-3 text-[15.5px] leading-relaxed outline-none"
          />
          {problem && (
            <p role="alert" className="-mt-2 px-1 text-[13px] leading-snug text-(--danger)">
              {t(problem)}
            </p>
          )}
          <SheetFoot>
            <Button variant="glass" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={phase === "sending"}>
              {phase === "sending" ? <Spinner size={15} /> : <Send size={16} className="rtl:-scale-x-100" aria-hidden />}
              {phase === "sending" ? t("chats.feedback.sending") : t("chats.feedback.send")}
            </Button>
          </SheetFoot>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

// ----- Report a chat -----

// What else can happen with a report: the person blocks someone, leaves a group, or deletes or clears the chat.
export type ReportThen = "block" | "exit" | "delete" | "clear";

const NOTE_MAX = 1000;

const REASONS: { value: ReportReason; icon: LucideIcon; title: Key; text: Key }[] = [
  { value: "spam", icon: Ban, title: "info.report.reason.spam", text: "info.report.reason.spamText" },
  { value: "scam", icon: BadgeAlert, title: "info.report.reason.scam", text: "info.report.reason.scamText" },
  { value: "harassment", icon: MessageSquareWarning, title: "info.report.reason.harassment", text: "info.report.reason.harassmentText" },
  { value: "violence", icon: ShieldAlert, title: "info.report.reason.violence", text: "info.report.reason.violenceText" },
  { value: "hate", icon: HeartCrack, title: "info.report.reason.hate", text: "info.report.reason.hateText" },
  { value: "sexual", icon: Flag, title: "info.report.reason.sexual", text: "info.report.reason.sexualText" },
  { value: "other", icon: MoreHorizontal, title: "info.report.reason.other", text: "info.report.reason.otherText" },
];

// The one-to-one partner of a chat, or undefined in a group and in Message yourself.
function partnerIn(chat: Chat, state: State) {
  if (chat.kind !== "direct") return undefined;
  const id = chat.memberIds.find((m) => m !== state.me.id);
  return id ? state.users[id] : undefined;
}

// Reporting a chat asks why first: a list of reasons, each with what it covers. Then an optional note and what else
// to do (block the person, leave the group, or the step the report came from), then Send. The report itself is the
// "report" op (the reports review page reads it); the reason and note go with it through sendReportReason.
export function ReportSheet({ chat, then, onClose, onGone }: { chat: Chat | null; then: ReportThen | null; onClose: () => void; onGone: (chat: Chat) => void }) {
  const { state } = useApp();
  const { t } = useI18n();
  // Deleting takes the chat (and the screen it was reported from) away, so it waits until the sheet closes,
  // however it closes: Done, Escape or a tap outside.
  const pending = useRef<(() => void) | null>(null);
  const close = () => {
    const run = pending.current;
    pending.current = null;
    onClose();
    run?.();
  };
  const partner = chat ? partnerIn(chat, state) : undefined;
  const title = !chat ? "" : t("info.report.titleName", { name: chat.kind === "direct" ? (partner?.name.split(" ")[0] ?? chat.name) : chat.name });
  return (
    <Sheet open={!!chat} onClose={close} title={title}>
      {chat && <ReportFlow chat={chat} then={then} onClose={close} onSent={(run) => (pending.current = run)} onGone={onGone} />}
    </Sheet>
  );
}

function ReportFlow({ chat, then, onClose, onSent, onGone }: { chat: Chat; then: ReportThen | null; onClose: () => void; onSent: (run: (() => void) | null) => void; onGone: (chat: Chat) => void }) {
  const { state, act } = useApp();
  const { t, dir } = useI18n();
  const partner = partnerIn(chat, state);
  const first = partner?.name.split(" ")[0] ?? chat.name;
  const [step, setStep] = useState<"reason" | "details" | "sent">("reason");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState("");
  // The step the report came from (Report and exit, Report and delete) is on to start with; blocking or leaving
  // offered here is the person's own choice.
  const also: ReportThen | null = then ?? (partner && !state.blocked.includes(partner.id) ? "block" : chat.kind !== "direct" && !chat.exited ? "exit" : null);
  const [alsoOn, setAlsoOn] = useState(!!then);
  const picked = REASONS.find((r) => r.value === reason);
  const s = dir === "rtl" ? -1 : 1;

  const alsoTitle: Record<ReportThen, string> = {
    block: t("info.report.alsoBlock", { name: first }),
    exit: t("info.report.alsoExit"),
    delete: chat.kind === "direct" ? t("info.report.alsoDelete") : t("info.report.alsoLeaveDelete"),
    clear: t("info.report.alsoClear"),
  };
  const alsoText: Record<ReportThen, string> = {
    block: t("info.report.alsoBlockText"),
    exit: t("info.report.alsoExitText"),
    delete: t("info.report.alsoDeleteText"),
    clear: t("info.report.alsoClearText"),
  };
  const alsoDone: Record<ReportThen, string> = {
    block: t("info.report.didBlock", { name: first }),
    exit: t("info.report.didExit"),
    delete: t("info.report.didDelete"),
    clear: t("info.report.didClear"),
  };

  const send = () => {
    if (!reason) return;
    act({ type: "report", chatId: chat.id, at: Date.now() });
    const done = alsoOn && also ? also : null;
    void answered(() => sendReportReason({ chatId: chat.id, reason, note, then: done ? [done] : [] }));
    if (done === "block" && partner) act({ type: "block", userId: partner.id, value: true });
    if (done === "exit") act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
    if (done === "clear") act({ type: "clear", chatId: chat.id });
    onSent(done === "delete" ? () => onGone(chat) : null);
    setStep("sent");
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === "reason" && (
        <motion.div key="reason" initial={{ opacity: 0, x: -16 * s }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 * s }} transition={spring} className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14px] leading-relaxed text-muted-foreground">{chat.kind === "direct" ? t("info.report.introContact", { name: first }) : t("info.report.introGroup")}</p>
          <ul role="list" aria-label={t("info.report.reasonLabel")} className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
            {REASONS.map((r) => (
              <li key={r.value}>
                <button
                  type="button"
                  onClick={() => {
                    setReason(r.value);
                    setStep("details");
                  }}
                  className={cn("focus-inset flex w-full items-center gap-3.5 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.04] active:bg-foreground/[0.07]", reason === r.value && "bg-foreground/[0.05]")}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07]">
                    <r.icon size={18} strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-snug font-medium">{t(r.title)}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t(r.text)}</span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="-me-1 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" />
                </button>
              </li>
            ))}
          </ul>
          <p className="flex items-start gap-2 px-1 text-[12.5px] leading-relaxed text-muted-foreground">
            <ShieldCheck size={14} className="mt-[3px] shrink-0" aria-hidden />
            {t("info.report.privacyNote")}
          </p>
        </motion.div>
      )}
      {step === "details" && picked && (
        <motion.div key="details" initial={{ opacity: 0, x: 16 * s }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 * s }} transition={spring} className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <div className="glass flex items-center gap-3.5 rounded-[20px] px-4 py-3">
            <span className="danger-tile grid size-9 shrink-0 place-items-center rounded-[11px]">
              <picked.icon size={18} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-medium text-muted-foreground">{t("info.report.reasonLabel")}</span>
              <span className="block truncate text-[15px] font-semibold">{t(picked.title)}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => setStep("reason")}>
              {t("info.report.change")}
            </Button>
          </div>
          <label className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
            <span className="flex items-center justify-between gap-3 text-[12.5px] font-medium text-muted-foreground">
              {t("info.report.noteLabel")}
              <CharCount value={note} max={NOTE_MAX} />
            </span>
            <textarea
              rows={3}
              value={note}
              maxLength={NOTE_MAX}
              dir="auto"
              onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
              placeholder={t("info.report.notePlaceholder")}
              className="min-h-[72px] w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/75"
            />
          </label>
          {also && (
            <div className="glass flex items-center gap-3.5 rounded-[20px] py-3 ps-4 pe-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-medium">{alsoTitle[also]}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{alsoText[also]}</span>
              </span>
              <Switch checked={alsoOn} onChange={setAlsoOn} label={alsoTitle[also]} />
            </div>
          )}
          <SheetFoot>
            <Button variant="glass" onClick={() => setStep("reason")}>
              {t("common.back")}
            </Button>
            <Button variant="destructive" onClick={send}>
              <Flag size={16} aria-hidden /> {t("info.report.send")}
            </Button>
          </SheetFoot>
        </motion.div>
      )}
      {step === "sent" && (
        <DoneFace key="sent" title={t("info.report.sentTitle")} text={t("info.report.sentText")} extra={alsoOn && also ? alsoDone[also] : null} onClose={onClose} />
      )}
    </AnimatePresence>
  );
}

// ----- Choices before something that can't be undone -----

interface Choice {
  key: string;
  icon: LucideIcon;
  title: string;
  text: string;
  // The button's words while this choice is picked.
  action: string;
  danger?: boolean;
  run: () => void;
}

// Clearing, leaving and deleting ask what the person wants first: the plain step, the same with more (export
// first, block, report), or something gentler (archive, mute). Each choice says what it does. The first is
// picked to start with, so the plain step is one tap, as before.
function ChoiceSheet({ open, title, intro, choices, onClose }: { open: boolean; title: string; intro?: string; choices: Choice[]; onClose: () => void }) {
  return (
    <Sheet open={open && choices.length > 0} onClose={onClose} title={title}>
      {choices.length > 0 && <ChoiceForm title={title} intro={intro} choices={choices} onClose={onClose} />}
    </Sheet>
  );
}

function ChoiceForm({ title, intro, choices, onClose }: { title: string; intro?: string; choices: Choice[]; onClose: () => void }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState(choices[0].key);
  const choice = choices.find((c) => c.key === picked) ?? choices[0];
  const move = (step: number) => {
    const at = choices.findIndex((c) => c.key === choice.key);
    const to = choices[(at + step + choices.length) % choices.length];
    setPicked(to.key);
    return to.key;
  };
  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
      {intro && <p className="text-[14.5px] leading-relaxed text-muted-foreground">{intro}</p>}
      <div
        role="radiogroup"
        aria-label={title}
        className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]"
        onKeyDown={(e) => {
          const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          const key = move(step);
          e.currentTarget.querySelector<HTMLElement>(`[data-choice="${key}"]`)?.focus();
        }}
      >
        {choices.map((c) => {
          const on = c.key === choice.key;
          return (
            <button
              key={c.key}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-choice={c.key}
              onClick={() => setPicked(c.key)}
              className={cn("focus-inset flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors duration-fast hover:bg-foreground/[0.04]", on && "bg-foreground/[0.05]")}
            >
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-[11px]", c.danger ? "danger-tile" : "bg-foreground/[0.07]")}>
                <c.icon size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-[15px] leading-snug font-medium", c.danger && "text-(--danger)")}>{c.title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{c.text}</span>
              </span>
              <span aria-hidden className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-fast", on ? "metal border-transparent" : "border-foreground/25")}>
                <Tick on={on} size={12} strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>
      <SheetFoot>
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button
          variant={choice.danger ? "destructive" : "metal"}
          onClick={() => {
            onClose();
            choice.run();
          }}
        >
          {choice.action}
        </Button>
      </SheetFoot>
    </div>
  );
}

// ----- Export: the chat as a log -----

// The chat as lines of text, oldest first: "[date, time] Name: words". Photos, files and the rest are named, not
// included; group events read as the reader sees them.
export function chatLog(messages: Message[], state: Pick<State, "users">, t: Translate, locale: string, lang: Lang): string[] {
  return messages.map((m) => {
    const who = state.users[m.senderId]?.name ?? t("common.unknown");
    const body = m.deleted ? t("thread.export.deleted") : m.kind === "text" ? m.body : m.kind === "system" ? systemText(m, lang) : `<${m.kind}${m.meta.name ? `: ${m.meta.name}` : ""}>`;
    return `[${new Date(m.createdAt).toLocaleString(locale)}] ${who}: ${body}`;
  });
}

function downloadLog(chat: Chat, lines: string[], t: Translate) {
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = t("info.exportFile", { name: chat.name });
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const PREVIEW_LINES = 6;

// "Export chat": what the file holds, the last lines of the log as it will read, and the button. An empty chat
// says so instead. With `thenClear` (Clear chat → Export, then clear) the chat is emptied once the file is saved.
function ExportSheet({ chat, thenClear, onClose }: { chat: Chat | null; thenClear: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!chat} onClose={onClose} title={t("info.export")}>
      {chat && <ExportBody chat={chat} thenClear={thenClear} onClose={onClose} />}
    </Sheet>
  );
}

function ExportBody({ chat, thenClear, onClose }: { chat: Chat; thenClear: boolean; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t, lang, locale, format } = useI18n();
  const messages = state.messages[chat.id] ?? [];
  const lines = chatLog(messages, state, t, locale, lang);
  const first = messages[0];
  const last = messages.at(-1);
  const shown = lines.slice(-PREVIEW_LINES);
  const hidden = lines.length - shown.length;
  const save = () => {
    downloadLog(chat, lines, t);
    toast(t("info.exported"));
    if (thenClear) {
      act({ type: "clear", chatId: chat.id });
      toast(t("info.clear.done"));
    }
    onClose();
  };
  return (
    <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
      <div className="flex items-center gap-3.5">
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={46} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold tracking-[-0.01em]" dir="auto">{chat.name}</span>
          <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
            {lines.length > 0 && first && last
              ? `${t("info.export.count", { count: lines.length })} · ${t("info.export.range", { from: format.date(first.createdAt), to: format.date(last.createdAt) })}`
              : t("info.export.intro")}
          </span>
        </span>
      </div>

      <section aria-labelledby="export-log">
        <h3 id="export-log" className="flex items-center gap-2 px-1 pb-2 text-[12.5px] font-semibold tracking-wide text-muted-foreground uppercase">
          <FileText size={13} aria-hidden /> {t("info.export.preview")}
        </h3>
        {lines.length === 0 ? (
          <div className="glass flex flex-col items-center gap-2 rounded-[20px] px-6 py-8 text-center">
            <span className="grid size-12 place-items-center rounded-[16px] bg-foreground/[0.06] text-muted-foreground">
              <FileText size={22} strokeWidth={1.6} />
            </span>
            <p className="text-[15px] font-semibold">{t("info.export.emptyTitle")}</p>
            <p className="max-w-[30ch] text-[13px] leading-relaxed text-muted-foreground">{t("info.export.emptyText")}</p>
          </div>
        ) : (
          <div className="glass overflow-hidden rounded-[20px]">
            {hidden > 0 && <p className="border-b border-foreground/[0.07] px-4 py-2 text-[12px] text-muted-foreground">{t("info.export.more", { count: hidden })}</p>}
            <ol className="flex flex-col gap-1 px-4 py-3 font-mono text-[11.5px] leading-relaxed text-foreground/85">
              {shown.map((line, i) => (
                <li key={i} dir="auto" className="truncate text-start" suppressHydrationWarning>
                  {line}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <ul role="list" className="flex flex-col gap-2 px-1 text-[13px] leading-snug text-muted-foreground">
        {(["info.export.incText", "info.export.incEvents", "info.export.incMedia", "info.export.incPrivate"] as const).map((k) => (
          <li key={k} className="flex items-start gap-2.5">
            <Check size={14} strokeWidth={2.4} className="mt-[2px] shrink-0 text-foreground/70" aria-hidden />
            {t(k)}
          </li>
        ))}
      </ul>

      <SheetFoot>
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button variant={thenClear ? "destructive" : "metal"} disabled={lines.length === 0} onClick={save}>
          <Download size={16} aria-hidden /> {thenClear ? t("info.clear.exportAction") : t("info.export")}
        </Button>
      </SheetFoot>
    </div>
  );
}

// ----- The decisions on a chat: clear, exit, delete, report, export -----

type Decision = "clear" | "exit" | "delete";

// Everything a chat's info (and the chat list) asks before a step that can't be undone. Call clear, exit, remove,
// report or exportChat with the chat; render `sheets` once. `onGone` runs after a chat is deleted, to leave its screen.
export function useChatDecisions({ onGone }: { onGone?: (chat: Chat) => void } = {}) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const mute = useMuteToggle();
  const [ask, setAsk] = useState<{ kind: Decision; chatId: Id } | null>(null);
  const [report, setReport] = useState<{ chatId: Id; then: ReportThen | null } | null>(null);
  const [exporting, setExporting] = useState<{ chatId: Id; thenClear: boolean } | null>(null);
  const find = (id: Id | undefined) => (id ? (state.chats.find((c) => c.id === id) ?? null) : null);
  const askChat = find(ask?.chatId);
  const reportChat = find(report?.chatId);
  const exportChat = find(exporting?.chatId);

  // A group is left before it's removed, so it doesn't come back with the next message.
  const removeChat = (chat: Chat) => {
    if (chat.kind !== "direct" && !chat.exited) act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
    act({ type: "remove", chatId: chat.id });
    toast(t("info.delete.done"));
    onGone?.(chat);
  };
  const archive = (chat: Chat): Choice => ({
    key: "archive",
    icon: Archive,
    title: t("info.decide.archive"),
    text: t("info.decide.archiveText"),
    action: t("info.decide.archiveAction"),
    run: () => {
      act({ type: "chat", chatId: chat.id, patch: { archived: true } });
      toast(t("info.decide.archived"));
    },
  });
  const reportChoice = (chat: Chat, then: ReportThen, title: Key, text: Key): Choice => ({
    key: "report",
    icon: Flag,
    title: t(title),
    text: t(text),
    action: t("info.decide.continue"),
    danger: true,
    run: () => setReport({ chatId: chat.id, then }),
  });

  const sheetFor = (kind: Decision, chat: Chat): { title: string; intro?: string; choices: Choice[] } => {
    const partner = partnerIn(chat, state);
    const first = partner?.name.split(" ")[0] ?? chat.name;
    const self = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
    const isGroup = chat.kind !== "direct";
    const canReport = !self;
    if (kind === "clear") {
      const hasMessages = (state.messages[chat.id] ?? []).length > 0;
      return {
        title: t("info.clear.title"),
        intro: t("info.clear.intro"),
        choices: [
          {
            key: "clear",
            icon: Eraser,
            title: t("info.clear.all"),
            text: t("info.clear.allText"),
            action: t("info.clear.action"),
            danger: true,
            run: () => {
              act({ type: "clear", chatId: chat.id });
              toast(t("info.clear.done"));
            },
          },
          ...(!chat.advancedPrivacy && hasMessages
            ? [{ key: "export", icon: Download, title: t("info.clear.exportFirst"), text: t("info.clear.exportFirstText"), action: t("info.decide.continue"), run: () => setExporting({ chatId: chat.id, thenClear: true }) }]
            : []),
          ...(chat.archived || chat.locked ? [] : [archive(chat)]),
          ...(canReport ? [reportChoice(chat, "clear", "info.clear.report", "info.clear.reportText")] : []),
        ],
      };
    }
    if (kind === "exit") {
      // The last admin leaving hands the group to whoever has been in it longest. Say who, before they go.
      const heir = chat.kind === "group" && chat.admins.includes(state.me.id) && chat.admins.filter((a) => chat.memberIds.includes(a)).length === 1 ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
      const heirName = heir ? state.users[heir]?.name.split(" ")[0] : undefined;
      const intro = heir ? (heirName ? t("info.exit.bodyHeir", { name: heirName }) : t("info.exit.bodyHeirUnknown")) : t("info.exit.body");
      const exit = () => {
        act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
        toast(t("info.exit.done", { name: chat.name }));
      };
      return {
        title: t("info.exit.title"),
        intro,
        choices: [
          { key: "exit", icon: LogOut, title: t("info.exit.action"), text: t("info.exit.onlyText"), action: t("info.exit.action"), danger: true, run: exit },
          { key: "exitDelete", icon: Trash2, title: t("info.exit.delete"), text: t("info.exit.deleteText"), action: t("info.exit.delete"), danger: true, run: () => removeChat(chat) },
          reportChoice(chat, "exit", "info.exit.report", "info.exit.reportText"),
          ...(isMuted(chat) ? [] : [{ key: "mute", icon: BellOff, title: t("info.exit.mute"), text: t("info.exit.muteText"), action: t("info.exit.muteAction"), run: () => mute.toggle(chat) }]),
        ],
      };
    }
    // Delete.
    if (isGroup) {
      return {
        title: chat.exited ? t("info.delete.title") : t("info.delete.groupTitle"),
        choices: [
          { key: "delete", icon: Trash2, title: chat.exited ? t("chats.row.delete") : t("info.delete.groupAction"), text: chat.exited ? t("info.delete.exitedText") : t("info.delete.groupBody"), action: chat.exited ? t("chats.row.delete") : t("info.delete.groupAction"), danger: true, run: () => removeChat(chat) },
          reportChoice(chat, "delete", chat.exited ? "info.delete.report" : "info.delete.groupReport", chat.exited ? "info.delete.reportText" : "info.delete.groupReportText"),
          ...(chat.archived || chat.locked ? [] : [archive(chat)]),
        ],
      };
    }
    const blocked = !!partner && state.blocked.includes(partner.id);
    return {
      title: t("info.delete.title"),
      choices: [
        { key: "delete", icon: Trash2, title: t("chats.row.delete"), text: self ? t("info.delete.selfText") : t("info.delete.onlyText", { name: first }), action: t("chats.row.delete"), danger: true, run: () => removeChat(chat) },
        ...(partner && !blocked
          ? [
              {
                key: "block",
                icon: UserX,
                title: t("info.delete.block"),
                text: t("info.delete.blockText", { name: first }),
                action: t("info.delete.block"),
                danger: true,
                run: () => {
                  act({ type: "block", userId: partner.id, value: true });
                  removeChat(chat);
                },
              },
            ]
          : []),
        ...(canReport ? [reportChoice(chat, "delete", "info.delete.report", "info.delete.reportText")] : []),
        ...(chat.archived || chat.locked ? [] : [archive(chat)]),
      ],
    };
  };
  const open = ask && askChat ? sheetFor(ask.kind, askChat) : null;

  return {
    clear: (chat: Chat) => setAsk({ kind: "clear", chatId: chat.id }),
    exit: (chat: Chat) => setAsk({ kind: "exit", chatId: chat.id }),
    remove: (chat: Chat) => setAsk({ kind: "delete", chatId: chat.id }),
    report: (chat: Chat) => setReport({ chatId: chat.id, then: null }),
    exportChat: (chat: Chat) => setExporting({ chatId: chat.id, thenClear: false }),
    sheets: (
      <>
        <ChoiceSheet open={!!open} title={open?.title ?? ""} intro={open?.intro} choices={open?.choices ?? []} onClose={() => setAsk(null)} />
        <ReportSheet chat={reportChat} then={report?.then ?? null} onClose={() => setReport(null)} onGone={removeChat} />
        <ExportSheet chat={exportChat} thenClear={!!exporting?.thenClear} onClose={() => setExporting(null)} />
        {mute.sheet}
      </>
    ),
  };
}
