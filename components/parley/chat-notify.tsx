"use client";

import { useSyncExternalStore } from "react";
import { BellOff, Play, VibrateOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { VIBRATION_PATTERNS, chatTone } from "@/lib/chat-sound";
import { vibrate } from "@/lib/haptics";
import type { Translate } from "@/lib/i18n";
import type { Chat, Settings, ToneName, VibrateChoice } from "@/lib/types";
import { TONES, previewTone } from "./tones";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Sheet } from "./ui";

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
  // The tone choices: the app's default (Settings → Notifications), each tone, and Silent.
  const choices: { value: NonNullable<Chat["tone"]>; label: string; hint?: string; tone?: ToneName }[] = [
    { value: "default", label: t("info.notify.default", { name: toneName(state.settings.tone, t) }), tone: state.settings.tone },
    // Silent is listed once, below, with the chat's own wording (TONES has a Silent entry for the app's sound list too).
    ...TONES.filter((x) => x.id !== "silent").map((x) => ({ value: x.id, label: t(x.label), hint: t(x.hint), tone: x.id })),
    { value: "silent", label: t("info.notify.silent"), hint: t("info.notify.silentHint") },
  ];
  const current = chatTone(chat);
  const row = "focus-inset flex min-h-[56px] w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]";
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
                    <Dot on={on} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15.5px] font-medium">{c.label}</span>
                      {c.hint && <span className="block truncate text-[12.5px] text-muted-foreground">{c.hint}</span>}
                    </span>
                    {c.value === "silent" && <BellOff size={17} aria-hidden className="shrink-0 text-muted-foreground" />}
                  </button>
                  {c.tone && (
                    <button
                      type="button"
                      onClick={() => void previewTone(c.tone!)}
                      aria-label={t("info.notify.play", { name: c.label })}
                      className="hit-area relative me-2.5 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground"
                    >
                      <Play size={15} className="fill-current" aria-hidden />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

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
                  className={cn("h-9 min-w-0 truncate rounded-full px-1 text-[13px] font-medium transition-[background-color,color] duration-150", on ? "metal" : "text-muted-foreground hover:text-foreground")}
                >
                  {t(v.label)}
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
    </Sheet>
  );
}

function Dot({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-150", on ? "border-foreground bg-foreground" : "border-foreground/30")}>
      {on && <span className="size-2 rounded-full bg-background" />}
    </span>
  );
}
