"use client";

// The sheets behind chat-controls.tsx: muting, the PIN pad, keyboard shortcuts, reporting a bug or a chat, the choices
// before clearing, leaving or deleting, and exporting. They load the first time one opens (chat-controls.tsx), so the
// chat list doesn't carry them.

import { usePathname } from "next/navigation";
import { AnimatePresence, useAnimationControls } from "motion/react";
import * as motion from "motion/react-m";
import { lazy, Suspense, type CSSProperties, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import {
  BadgeAlert,
  Ban,
  Check,
  ChevronRight,
  FileText,
  Flag,
  HeartCrack,
  Lock,
  MessageSquareWarning,
  MoreHorizontal,
  ShieldAlert,
  Share,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { easyPin } from "@/lib/password-rule";
import { MUTE_CHOICES, isMuted, muteChoiceLabel, muteSummary, muteUntil } from "@/lib/mute";
import { systemText } from "@/lib/notices";
import type { Chat, Message, State } from "@/lib/types";
import { openLockedChats, type PinResult } from "@/app/actions";
import { sendFeedback, sendReportReason, type ReportReason } from "./feedback";
import { clearChatWithDissolve } from "./clear-chat";
import { useApp } from "./provider";
import { partnerIn, type Choice, type ReportThen } from "./chat-controls";
import { Avatar, Button, CharCount, Kbd, RadioMark, SectionLabel, Sheet, Spinner, Switch, fadeFast, popSpring, spring, useNow, useShake, PickMark } from "./ui";
import { useI18n } from "./i18n";
import type { Key, Lang, Translate, Vars } from "@/lib/i18n";
import { answered, type Failure } from "@/lib/i18n/errors";
// The on-screen keys load only with the app lock, which is the only screen that shows them.
const PinPad = lazy(() => import("./pin-pad").then((m) => ({ default: m.PinPad })));

// ----- Mute -----

// Mute for 8 hours, a week or always, as in WhatsApp. A muted chat still gets its messages; it makes no
// sound and raises no alert, and its unread count turns grey and leaves the Chats badge.
export function MuteSheet({ chat, onClose }: { chat: Chat | null; onClose: () => void }) {
  const { act, toast } = useApp();
  const { t, lang } = useI18n();
  const now = useNow(30_000) ?? 0;
  // Off is one of the choices, so the sheet always shows where the chat is now, with a tick; picking another moves the
  // tick there, and the sheet goes a moment later.
  const current: Choice4 | null = !chat ? null : chat.mutedUntil === "always" ? "always" : !now || !isMuted(chat, now) ? "off" : (chat.mutedUntil as number) - now <= 8 * 3_600_000 + 60_000 ? "8h" : "1w";
  const [picked, setPicked] = useState<Choice4 | null>(null);
  const shown = picked ?? current;
  const pick = (key: Choice4) => {
    if (!chat || key === current) return onClose();
    setPicked(key);
    if (key === "off") {
      act({ type: "chat", chatId: chat.id, patch: { mutedUntil: 0 } });
      toast(t("info.mute.unmuted"));
    } else {
      act({ type: "chat", chatId: chat.id, patch: { mutedUntil: muteUntil(key) } });
      toast(key === "always" ? t("info.mute.muted") : t("info.mute.mutedFor", { length: muteChoiceLabel(key, lang) }));
    }
    window.setTimeout(() => {
      onClose();
      setPicked(null);
    }, 260);
  };
  const rows: { key: Choice4; label: string; hint?: string }[] = [
    { key: "off", label: t("info.mute.summaryOff") },
    ...MUTE_CHOICES.map((o) => ({
      key: o.key,
      label: muteChoiceLabel(o.key, lang),
      // The length it is on now says until when.
      hint: o.key === current && chat && o.key !== "always" ? muteSummary(chat, now, lang) : undefined,
    })),
  ];
  return (
    <Sheet open={!!chat} onClose={onClose} title={t("info.mute.title")}>
      <div className="flex flex-col gap-3.5 px-5 pb-6">
        <ul role="radiogroup" className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]" aria-label={t("info.mute.for")}>
          {rows.map((o) => {
            const on = shown === o.key;
            return (
              <li key={o.key}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-mute-choice={o.key}
                  onClick={() => pick(o.key)}
                  className="focus-inset flex min-h-[60px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.05]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-medium">{o.label}</span>
                    {o.hint && <span suppressHydrationWarning className="block text-[13px] text-muted-foreground">{o.hint}</span>}
                  </span>
                  {/* One tick, which travels to the choice picked, over a ring on every choice. */}
                  <RadioMark on={on} group={`mute-${chat?.id ?? ""}`} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Sheet>
  );
}
type Choice4 = "off" | "8h" | "1w" | "always";

// ----- PIN entry -----

const PIN = /^\d{4,6}$/;
// How long a digit just typed stays readable before it turns into a dot.
const PEEK_MS = 900;

interface PinStep {
  key: string;
  title: string;
  hint?: string;
  // This step repeats an earlier one; a mismatch sends the person back to it.
  confirms?: string;
  // How many digits it has, where that is known: a new PIN has six, and the lock remembers how many its own has. A PIN from
  // before six were asked for can have four or five, and then any of them may be right.
  digits?: number;
}

// The six cells a PIN is typed into, all six alike; where the next digit goes, a caret
// blinks, as in a phone's own code fields. The real field sits on top,
// invisible, so typing, pasting and the phone's number pad all work, and screen readers hear a normal password
// field. Each digit shows for a moment as it is typed, then turns into a dot, as a phone's passcode does. A step
// that repeats a PIN (`reveal` off) shows only dots.
// `keypad`: the digits are typed on keys drawn under the slots, as a phone's passcode screen does, instead of the system
// keyboard (which, put up by itself as the app opened, slid the screen about). The hidden field is then left alone.
function PinSlots({ value, onChange, label, disabled, autoFocus, shake, reveal, keypad = false, big = false }: { value: string; onChange: (v: string) => void; label: string; disabled?: boolean; autoFocus?: boolean; shake: number; reveal: boolean; keypad?: boolean; big?: boolean }) {
  const controls = useAnimationControls();
  const ref = useRef<HTMLInputElement>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (shake) void controls.start({ x: [0, -10, 9, -7, 5, -2, 0], transition: { duration: 0.42 } });
  }, [shake, controls]);
  useEffect(() => {
    if (autoFocus && !disabled && !keypad) ref.current?.focus({ preventScroll: true });
  }, [autoFocus, disabled, label, keypad]);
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

  const slots = (
    <motion.div animate={controls} className={cn("relative mx-auto flex w-fit items-center gap-2", big && "md:gap-2.5")} dir="ltr">
      {Array.from({ length: 6 }, (_, i) => {
        const filled = i < value.length;
        const shown = filled && peek === i;
        const next = (focused || keypad) && !disabled && i === value.length;
        return (
          <span
            key={i}
            aria-hidden
            className={cn(
              "relative grid place-items-center border border-foreground/15 bg-foreground/[0.05] transition-[border-color,background-color] duration-150",
              // The lock screen's own: larger, as a phone's passcode cells are, with the cell being typed into picked out.
              big ? "h-[56px] w-[clamp(40px,12vw,58px)] rounded-[17px] md:h-[68px] md:rounded-[20px]" : "h-[52px] w-[clamp(36px,11vw,44px)] rounded-[15px]",
              big && next && !filled && "border-foreground/40 bg-foreground/[0.08]",
            )}
          >
            {next && !filled && <span className={cn("pin-caret w-[2px] rounded-full bg-foreground", big ? "h-7 md:h-8" : "h-6")} />}
            <AnimatePresence initial={false} mode="popLayout">
              {shown ? (
                <motion.span key="digit" initial={{ opacity: 0, transform: "translateY(6px) scale(1)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }} exit={{ opacity: 0, transform: "translateY(0px) scale(0.4)" }} transition={fadeFast} className={cn("leading-none font-semibold tabular-nums", big ? "text-[26px] md:text-[30px]" : "text-[22px]")}>
                  {value[i]}
                </motion.span>
              ) : filled ? (
                <motion.span key="dot" initial={{ opacity: 0, transform: "scale(0.3)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={popSpring} className={cn("rounded-full bg-foreground", big ? "size-3.5 md:size-4" : "size-3")} />
              ) : null}
            </AnimatePresence>
          </span>
        );
      })}
      {/* A text field masked like one, not a password field: a phone's browser offers to save a password field's value as
          the account's password, every time a PIN is typed. */}
      <input
        ref={ref}
        type="text"
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        style={{ WebkitTextSecurity: "disc" } as CSSProperties}
        pattern="[0-9]*"
        maxLength={6}
        value={value}
        disabled={disabled}
        onChange={(e) => change(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label={label}
        tabIndex={keypad ? -1 : undefined}
        inputMode={keypad ? "none" : "numeric"}
        className={cn("absolute inset-0 size-full cursor-text opacity-0", keypad && "pointer-events-none")}
      />
    </motion.div>
  );
  if (!keypad) return slots;
  return (
    <>
      {slots}
      <Suspense fallback={<div aria-hidden className="h-[calc(4*clamp(64px,19vw,74px)+3*12px+4px)]" />}>
        <PinPad
          disabled={disabled}
          canDelete={value.length > 0}
          onDigit={(d) => {
            if (value.length < 6) change(value + d);
          }}
          onDelete={() => change(value.slice(0, -1))}
        />
      </Suspense>
    </>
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
  keypad = false,
  big = false,
}: {
  steps: PinStep[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<PinResult>;
  onDone: () => void;
  autoFocus?: boolean;
  // Keys on the screen instead of the system keyboard (the app lock on a phone).
  keypad?: boolean;
  // The app lock's own screen: the words are its heading, large, and the cells are large under them, each part arriving in
  // turn as the screen opens (app-lock-rise, globals.css).
  big?: boolean;
}) {
  const form = useRef<HTMLFormElement>(null);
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
  const sends = steps.length === 1 && !!step.digits;
  const ready = step.digits ? pin.length === step.digits : PIN.test(pin);

  const wrong = (why: PinError, back = 0) => {
    setError(why);
    setPin("");
    setIndex(back);
    setShake((n) => n + 1);
  };

  const next = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || waiting) return;
    if (!ready) return;
    // The PINs tried first (123456, 000000) are turned down as they are chosen, not after they are typed again.
    if (last ? false : steps.some((s) => s.confirms === step.key) && easyPin(pin)) return wrong({ key: "errors.auth.passwordGuess" }, index);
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
    <form ref={form} onSubmit={next} className={cn("flex flex-col items-center text-center", big ? "gap-4 md:gap-5" : "gap-4")}>
      {/* The lock screen has its own mark over its heading already. */}
      {!keypad && !big && (
        <span className="metal grid size-14 place-items-center rounded-full shadow-[0_18px_36px_-18px_rgb(0_0_0/0.6)]">
          {step.confirms ? <ShieldCheck size={22} strokeWidth={1.8} /> : <Lock size={22} strokeWidth={1.8} />}
        </span>
      )}
      {/* Where the steps are: the one being typed is a short bar, the others are dots. The bar slides from one to the next. */}
      {steps.length > 1 && (
        <span className="-mb-1 flex items-center gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span key={s.key} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)]", i === index ? "w-6 bg-foreground" : i < index ? "w-1.5 bg-foreground/45" : "w-1.5 bg-foreground/15")} />
          ))}
        </span>
      )}
      {/* Each step's words and slots come in from the side the steps go, as the last ones go out the other way. */}
      <AnimatePresence mode="popLayout" initial={false} custom={index}>
        <motion.div
          key={step.key}
          initial={{ opacity: 0, transform: "translateX(28px)" }}
          animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }}
          exit={{ opacity: 0, transform: "translateX(-28px)" }}
          transition={spring}
          className={cn("flex w-full flex-col items-center", big ? "gap-6 md:gap-8" : "gap-4")}
        >
          <div className={cn(big && "app-lock-rise [--i:1]")}>
            {big ? (
              <h1 id="app-lock-title" className="text-[30px] leading-[1.1] font-bold tracking-[-0.025em] text-balance md:text-[40px]">
                {step.title}
              </h1>
            ) : (
              <p className="text-[17px] font-semibold tracking-tight">{step.title}</p>
            )}
            {step.hint && <p className="mx-auto mt-1 max-w-[34ch] text-[13.5px] leading-relaxed text-muted-foreground">{step.hint}</p>}
          </div>
          <div className={cn("w-full", big && "app-lock-rise [--i:2]")}>
          <PinSlots
            value={pin}
            onChange={(v) => {
              setPin(v);
              if (error && !waiting) setError(null);
              // Only opening something, with its length known: the last digit sends it.
              if (sends && step.digits === v.length && !busy && !waiting) window.setTimeout(() => form.current?.requestSubmit(), 90);
            }}
            label={step.title}
            disabled={busy || waiting}
            autoFocus={autoFocus}
            shake={shake}
            reveal={!step.confirms}
            keypad={keypad}
            big={big}
          />
          </div>
        </motion.div>
      </AnimatePresence>
      <p role="alert" aria-live="assertive" className={cn("min-h-[20px] max-w-[36ch] leading-snug", big ? "text-[14.5px]" : "text-[13.5px]", error ? "text-(--danger)" : "text-muted-foreground")}>
        {waiting
          ? t("errors.pin.wait", { count: seconds })
          : error
            ? "key" in error
              ? t(error.key, error.vars)
              : errorText(error.failure)
            : ""}
      </p>
      {/* The button comes with the last digit: until then there is nothing to press. Its room is kept, so nothing moves. Where
          the last digit sends the PIN by itself, there is no button at all. */}
      {!sends && (
      <Button
        type="submit"
        data-pin-go={ready || busy ? "on" : "off"}
        className={cn("w-full transition-[opacity,scale,translate] duration-[260ms] ease-(--ease-out)", big ? "max-w-[398px] md:h-12 md:text-[16px]" : "max-w-[320px]", ready || busy ? "" : "invisible translate-y-2 scale-95 opacity-0")}
        disabled={busy || waiting || !ready}
      >
        {busy ? t("info.pin.checking") : last ? submitLabel : t("common.next")}
      </Button>
      )}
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


// Shown in place of a locked chat until Locked chats are opened with the PIN.
export function LockGate({ className }: { className?: string }) {
  const { setLockedOpen } = useApp();
  const { t } = useI18n();
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-10", className)}>
      <div className="w-full max-w-[360px]">
        <PinFlow
          steps={[{ key: "pin", title: t("info.lock.gateTitle") }]}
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
function DoneFace({ title, text, extra, onClose }: { title: string; text?: string; extra?: string | null; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <motion.div key="done" role="status" initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="flex flex-col items-center gap-4 px-6 pt-3 pb-7 text-center">
      <motion.span initial={{ transform: "scale(0.5)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} transition={{ ...popSpring, delay: 0.05 }} className="metal grid size-16 place-items-center rounded-full shadow-[0_18px_36px_-18px_rgb(0_0_0/0.6)]">
        <Check size={28} strokeWidth={2.2} />
      </motion.span>
      <div>
        <p className="text-[18px] font-semibold tracking-tight">{title}</p>
        {text && <p className="mx-auto mt-1 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">{text}</p>}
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
        <DoneFace key="done" title={t("chats.feedback.thanksTitle")} onClose={onClose} />
      ) : (
        <motion.form
          key="write"
          exit={{ opacity: 0, y: -6 }}
          transition={fadeFast}
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="flex flex-col gap-3.5 px-3 pt-0.5 pb-4 md:px-4"
        >
          <textarea
            ref={fieldRef}
            autoFocus
            rows={8}
            value={text}
            maxLength={FEEDBACK_MAX}
            dir="auto"
            aria-label={t("chats.feedback.label")}
            placeholder={t("chats.feedback.placeholder")}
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
            className="field min-h-[224px] w-full resize-none rounded-[24px] px-4 py-3.5 text-[15.5px] leading-relaxed outline-none"
          />
          {/* What goes with the report, under the box; what to write is the box's own placeholder. */}
          <p className="flex items-center gap-1.5 px-2 text-[13px] leading-snug text-muted-foreground"><Lock size={14} strokeWidth={2} aria-hidden className="shrink-0" />{t("chats.feedback.note")}</p>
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
        <motion.div key="reason" initial={{ opacity: 0, transform: `translateX(${-16 * s}px)` }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: `translateX(${-16 * s}px)` }} transition={spring} className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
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
                  className={cn("focus-inset flex w-full items-center gap-3.5 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]", reason === r.value && "bg-foreground/[0.05]")}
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
        <motion.div key="details" initial={{ opacity: 0, transform: `translateX(${16 * s}px)` }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: `translateX(${16 * s}px)` }} transition={spring} className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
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
        <DoneFace key="sent" title={t("info.report.sentTitle")} extra={alsoOn && also ? alsoDone[also] : null} onClose={onClose} />
      )}
    </AnimatePresence>
  );
}

// ----- Choices before something that can't be undone -----


// Clearing, leaving and deleting ask what the person wants first: the plain step, the same with more (export
// first, block, report), or something gentler (archive, mute). Each choice says what it does. The first is
// picked to start with, so the plain step is one tap, as before.
export function ChoiceSheet({ open, title, intro, choices, onClose }: { open: boolean; title: string; intro?: string; choices: Choice[]; onClose: () => void }) {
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
              className={cn("focus-inset flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors duration-fast hover:bg-foreground/[0.065]", on && "bg-foreground/[0.05]")}
            >
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-[11px]", c.danger ? "danger-tile" : "bg-foreground/[0.07]")}>
                <c.icon size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-[15px] leading-snug font-medium", c.danger && "text-(--danger)")}>{c.title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{c.text}</span>
              </span>
              <PickMark on={on} />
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
  return messages.filter((m) => !m.deleted).map((m) => {
    const who = state.users[m.senderId]?.name ?? t("common.unknown");
    const body = m.kind === "text" ? m.body : m.kind === "system" ? systemText(m, lang) : `<${m.kind}${m.meta.name ? `: ${m.meta.name}` : ""}>`;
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
export function ExportSheet({ chat, thenClear, onClose }: { chat: Chat | null; thenClear: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!chat} onClose={onClose} title={t("info.export")}>
      {chat && <ExportBody chat={chat} thenClear={thenClear} onClose={onClose} />}
    </Sheet>
  );
}

type ExportPart = "text" | "events" | "media";

function ExportBody({ chat, thenClear, onClose }: { chat: Chat; thenClear: boolean; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t, lang, locale, format } = useI18n();
  // Choose what goes in the file: the words, the events (joins, renames), or the media's names and times.
  const [parts, setParts] = useState<Record<ExportPart, boolean>>({ text: true, events: true, media: true });
  const messages = (state.messages[chat.id] ?? []).filter((m) => m.kind !== "pin" && parts[m.kind === "text" ? "text" : m.kind === "system" ? "events" : "media"]);
  const lines = chatLog(messages, state, t, locale, lang);
  const first = messages[0];
  const last = messages.at(-1);
  const toggle = (k: ExportPart) => setParts((p) => ({ ...p, [k]: !p[k] }));
  const shown = lines.slice(-PREVIEW_LINES);
  const hidden = lines.length - shown.length;
  const save = () => {
    downloadLog(chat, lines, t);
    toast(t("info.exported"));
    if (thenClear) {
      clearChatWithDissolve(chat.id, () => {
        act({ type: "clear", chatId: chat.id });
        toast(t("info.clear.done"));
      });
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
        <h3 id="export-log" className="flex items-center gap-2 px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">
          <FileText size={13} aria-hidden /> {t("info.export.preview")}
        </h3>
        {/* The preview follows the choices below: lines come and go as a kind is ticked or not, and with nothing ticked
            the empty card takes the list's place. */}
        <AnimatePresence initial={false} mode="popLayout">
        {lines.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0, transform: "scale(0.97)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.97)" }} transition={spring} className="glass flex flex-col items-center gap-2 rounded-[20px] px-6 py-8 text-center">
            <span className="grid size-12 place-items-center rounded-[16px] glass-tile text-muted-foreground">
              <FileText size={22} strokeWidth={1.6} />
            </span>
            <p className="text-[15px] font-semibold">{t("info.export.emptyTitle")}</p>
          </motion.div>
        ) : (
          <motion.div key="log" layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={spring} className="glass overflow-hidden rounded-[20px]">
            {hidden > 0 && <p className="border-b border-foreground/[0.07] px-4 py-2 text-[12px] text-muted-foreground">{t("info.export.more", { count: hidden })}</p>}
            <ol className="flex flex-col gap-1 px-4 py-3 font-mono text-[11.5px] leading-relaxed text-foreground/85">
              <AnimatePresence initial={false} mode="popLayout">
                {shown.map((line, i) => (
                  <motion.li
                    key={shown.indexOf(line) === i ? line : `${line}#${i}`}
                    layout
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={spring}
                    dir="auto"
                    className="truncate text-start"
                    suppressHydrationWarning
                  >
                    {line}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </motion.div>
        )}
        </AnimatePresence>
      </section>

      <div role="group" aria-label={t("info.export")} className="flex flex-col gap-1.5">
        {(
          [
            { k: "text", label: t("info.export.incText") },
            { k: "events", label: t("info.export.incEvents") },
            { k: "media", label: t("info.export.incMedia") },
          ] as { k: ExportPart; label: string }[]
        ).map((o) => (
          <button
            key={o.k}
            type="button"
            role="checkbox"
            aria-checked={parts[o.k]}
            onClick={() => toggle(o.k)}
            className="glass focus-inset flex min-h-[48px] w-full items-center gap-3 rounded-[16px] px-4 text-start text-[14.5px] font-medium transition-transform duration-base active:scale-[0.98]"
          >
            <PickMark on={parts[o.k]} size={24} />
            <span className="min-w-0 flex-1">{o.label}</span>
          </button>
        ))}
      </div>

      <SheetFoot>
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button variant={thenClear ? "destructive" : "metal"} disabled={lines.length === 0 || !Object.values(parts).some(Boolean)} onClick={save}>
          <Share size={16} aria-hidden /> {thenClear ? t("info.clear.exportAction") : t("info.export")}
        </Button>
      </SheetFoot>
    </div>
  );
}

// ----- The decisions on a chat: clear, exit, delete, report, export -----
