"use client";

import { useId, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { ChevronRight, Gem, VibrateOff } from "lucide-react";
import { DEFAULT_RINGTONE, isRingtone } from "@/lib/ringtones";
import { listSetting } from "@/lib/folders";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { VIBRATION_PATTERNS, chatTone } from "@/lib/chat-sound";
import { vibrate } from "@/lib/haptics";
import type { Translate } from "@/lib/i18n";
import type { Chat, Settings, ToneName, VibrateChoice } from "@/lib/types";
import { TONES, previewTone } from "./tones";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import * as motion from "motion/react-m";
import { RadioMark, Sheet, spring } from "./ui";

// The ringtone list (plus-pages.tsx), loaded when it is first opened.
const RingtoneSheet = dynamic(() => import("./plus-pages").then((m) => m.RingtoneSheet), { ssr: false });
const ringName = (id: string, t: Translate) => t(`settings.ringtone.${isRingtone(id) ? id : DEFAULT_RINGTONE}` as Key);

// A chat's own notifications (Chat info → Notifications): the tone its messages play, Silent, and a vibration of its own. Kept with
// the person's copy of the chat, so it follows them to their other devices. While Parley is open the tone plays here
// (components/parley/provider.tsx); an alert while it's closed is quiet for Silent and carries the vibration where the browser
// vibrates for alerts (lib/chat-sound.ts).

const VIBRATIONS: { value: VibrateChoice; label: "info.notify.vibrateDefault" | "info.notify.vibrateOff" | "info.notify.vibrateShort" | "info.notify.vibrateLong" }[] = [
  { value: "default", label: "info.notify.vibrateDefault" },
  { value: "off", label: "info.notify.vibrateOff" },
  { value: "short", label: "info.notify.vibrateShort" },
  { value: "long", label: "info.notify.vibrateLong" },
];

// Whether this device can vibrate at all (Android browsers and the Android app; not iPhone or a computer).
const noop = () => () => {};
function useCanVibrate(): boolean {
  return useSyncExternalStore(noop, () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function", () => false);
}

// The line under the row: the tone (or Silent), and the vibration when the chat has its own.
export function notifySummary(chat: Pick<Chat, "tone" | "vibrate">, settings: Pick<Settings, "tone">, t: Translate): string {
  const own = chatTone(chat);
  const tone = own === "silent" ? t("info.notify.silent") : own !== "default" ? toneName(own, t) : defaultToneLabel(settings.tone, t);
  const v = chat.vibrate && chat.vibrate !== "default" && chat.tone !== "silent" ? VIBRATIONS.find((x) => x.value === chat.vibrate) : undefined;
  return v ? t("info.notify.summary", { tone, vibration: t(v.label) }) : tone;
}

// The app's tone, as the info row sums up a chat that follows it: "Default (Pop)", or just "Default" while the app's tone
// is the one already called Default (Glass), rather than "Default (Default)". The sheet keeps the full wording, since
// Glass is listed there under its own name too.
function defaultToneLabel(tone: ToneName, t: Translate): string {
  return tone === "glass" ? toneName(tone, t) : t("info.notify.default", { name: toneName(tone, t) });
}

function toneName(tone: ToneName, t: Translate): string {
  return t(TONES.find((x) => x.id === tone)?.label ?? "settings.tone.glass");
}

export function ChatNotificationsSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { state, act } = useApp();
  const { t } = useI18n();
  const canVibrate = useCanVibrate();
  const set = (patch: { tone?: NonNullable<Chat["tone"]>; vibrate?: VibrateChoice }) => act({ type: "chat", chatId: chat.id, patch });
  // The tone choices: the app's default (Settings → Notifications), each tone, and Silent. While the app's tone is the one
  // itself called Default, the first row is that tone ("Default", with its own line under it) and it isn't listed twice,
  // rather than reading "Default (Default)".
  const appTone = state.settings.tone;
  const plainDefault = appTone === "glass";
  const appHint = TONES.find((x) => x.id === appTone)?.hint;
  const choices: { value: NonNullable<Chat["tone"]>; label: string; hint?: string; tone?: ToneName }[] = [
    plainDefault
      ? { value: "default", label: toneName(appTone, t), hint: appHint ? t(appHint) : undefined, tone: appTone }
      : { value: "default", label: t("info.notify.default", { name: toneName(appTone, t) }), tone: appTone },
    // Silent is listed once, below, with the chat's own wording (TONES has a Silent entry for the app's sound list too).
    ...TONES.filter((x) => x.id !== "silent" && !(plainDefault && x.id === "glass")).map((x) => ({ value: x.id, label: t(x.label), hint: t(x.hint), tone: x.id })),
    { value: "silent", label: t("info.notify.silent") },
  ];
  const marks = useId();
  const current = chatTone(chat);
  // The chat's ring for calls (Parley Plus): its own, or what it follows (its folder's, the app's). Shown where Plus has a place.
  const plusShown = !!state.plusOn && (!!state.plus?.plus || !inPhoneApp());
  const [ringing, setRinging] = useState(false);
  const followed = listSetting(chat, state.folders, "ringtone") ?? state.settings.ringtone;
  const ownRing = chat.ringtone && chat.ringtone !== "default" ? chat.ringtone : null;
  const row = "focus-inset flex min-h-[56px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]";
  return (
    <Sheet open={open} onClose={onClose} title={t("info.notify.title")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <section aria-labelledby="chat-tone">
          <h3 id="chat-tone" className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("info.notify.tone")}</h3>
          <ul role="radiogroup" aria-labelledby="chat-tone" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
            {choices.map((c) => {
              const on = current === c.value;
              return (
                <li key={c.value} role="none" className="flex items-center">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-tone={c.value}
                    onClick={() => {
                      set({ tone: c.value });
                      if (c.tone) void previewTone(c.tone);
                    }}
                    className={row}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15.5px] font-medium">{c.label}</span>
                      {c.hint && <span className="block truncate text-[12.5px] text-muted-foreground">{c.hint}</span>}
                    </span>
                    <RadioMark on={on} group={marks} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {plusShown && (
          <section aria-labelledby="chat-ring">
            <h3 id="chat-ring" className="flex items-center gap-1.5 px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">
              {t("settings.ringtone.title")}
              <Gem size={12} strokeWidth={2.2} aria-hidden />
            </h3>
            <button type="button" onClick={() => setRinging(true)} className={cn(row, "glass rounded-[22px]")} data-chat-ringtone>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{ownRing ? ringName(ownRing, t) : t("info.notify.default", { name: ringName(followed, t) })}</span>
              </span>
              <ChevronRight size={18} aria-hidden className="-me-1 shrink-0 text-muted-foreground/60 rtl:-scale-x-100" />
            </button>
          </section>
        )}

        <section aria-labelledby="chat-vibrate" className={cn(chat.tone === "silent" && "pointer-events-none opacity-45")} aria-disabled={chat.tone === "silent" || undefined}>
          <h3 id="chat-vibrate" className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("info.notify.vibrate")}</h3>
          <div role="radiogroup" aria-labelledby="chat-vibrate" className="glass grid grid-cols-4 gap-1 rounded-full p-1">
            {VIBRATIONS.map((v) => {
              const on = (chat.vibrate ?? "default") === v.value;
              return (
                <button
                  key={v.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-vibrate={v.value}
                  onClick={() => {
                    set({ vibrate: v.value });
                    if (v.value === "short" || v.value === "long") vibrate(VIBRATION_PATTERNS[v.value]);
                  }}
                  className={cn("relative h-9 min-w-0 rounded-full px-1 text-[13px] font-medium transition-colors duration-200", on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground")}
                >
                  {on && <motion.span layoutId="chat-vibrate-light" aria-hidden className="metal absolute inset-0 rounded-full" transition={spring} />}
                  <span className="relative block truncate">{t(v.label)}</span>
                </button>
              );
            })}
          </div>
          {!canVibrate && (
            <p className="mt-2 flex items-center gap-1.5 px-1 text-[12.5px] text-muted-foreground">
              <VibrateOff size={18} aria-hidden /> {t("info.notify.vibrateNone")}
            </p>
          )}
        </section>
      </div>
      {plusShown && (
        <RingtoneSheet
          open={ringing}
          onClose={() => setRinging(false)}
          value={ownRing ?? "default"}
          defaultRow={{ label: t("info.notify.default", { name: ringName(followed, t) }) }}
          onPick={(id) => act({ type: "chat", chatId: chat.id, patch: { ringtone: id } })}
          layer="z-[60]"
        />
      )}
    </Sheet>
  );
}

