"use client";

// The top of Appearance (settings.tsx, AppearanceSection): a chat as it will look, and the three themes as three small
// screens to pick from. The preview is drawn with the chat's own pieces (its background, its bubble style, its colours and
// the text size), so every choice on the page shows in it at once, as an iPhone's Display & Brightness shows its own.
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { findWallpaper, bubbleAccentStyle } from "@/lib/look";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { usePhotoAccent } from "./photo-accent";
import { Tail } from "./bubble-tail";
import { Ticks } from "./ui";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useReadyWallpaper } from "./wallpaper-ready";

// Nine forty-one, as phones show it in their pictures; written the way this device writes a time.
const SHOWN_AT = new Date(2026, 0, 1, 9, 41).getTime();

export function AppearancePreview() {
  const { state } = useApp();
  const { t, format } = useI18n();
  const wall = usePhotoAccent(findWallpaper(state.settings.wallpaperDefault));
  // A picture picked for the first time shows from its small copy until the full one is ready (wallpaper-ready.ts).
  const shownWall = useReadyWallpaper(wall && wall.id !== "default" ? wall.css : "none");
  const choice = chatBubble(undefined, state.settings.bubbleDefault);
  const style = (choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice)) as CSSProperties | undefined;
  const bubble = "relative max-w-[78%] rounded-(--bubble-radius) px-3 pt-1.5 pb-1.5 text-[0.9375rem] leading-[1.42] [backdrop-filter:var(--bubble-backdrop)]";
  const stamp = "relative top-[3px] float-end ms-2.5 mt-[6px] flex h-[14px] items-center gap-1 text-[11px] leading-none whitespace-nowrap tabular-nums";
  return (
    <div
      aria-hidden
      data-chat-bubble={bubbleShape(choice)}
      className="appearance-preview relative isolate overflow-hidden rounded-[24px] border border-(--glass-line) bg-background"
      style={style}
    >
      {wall && wall.id !== "default" && <div className="absolute inset-0 -z-10" style={{ background: shownWall.css }} />}
      <div className="flex flex-col gap-1.5 px-5 pt-5 pb-5">
        <span className="mx-auto mb-1.5 rounded-full bg-(--bubble-in) px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground [box-shadow:var(--bubble-in-shadow)]">{t("calls.schedule.today")}</span>
        <div className="flex justify-start ps-2">
          <div className={cn(bubble, "rounded-ss-(--bubble-corner) bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]")}>
            <Tail mine={false} />
            <span dir="auto">{t("settings.appearance.previewIn")}</span>
            <span className={cn(stamp, "text-muted-foreground")}>
              <time dir="ltr">{format.clock(SHOWN_AT)}</time>
            </span>
          </div>
        </div>
        <div className="flex justify-end pe-2">
          <div className={cn(bubble, "rounded-se-(--bubble-corner) bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]")}>
            <Tail mine />
            <span dir="auto">{t("settings.appearance.previewOut")}</span>
            <span className={cn(stamp, "opacity-70")}>
              <time dir="ltr">{format.clock(SHOWN_AT + 60_000)}</time>
              <span className="inline-grid size-[14px] place-items-center [--read:var(--read-on-out)]">
                <Ticks ticks="read" className="size-[14px]" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export type ThemeChoice = "light" | "dark" | "auto";

// The three themes as three small screens: a page, a header and two bubbles in that theme's own colours, whatever the
// page around them is in now. Automatic is both, cut across. The one picked carries a ring and its mark.
export function ThemeCards({ value, onChange, labels }: { value: ThemeChoice; onChange: (v: ThemeChoice) => void; labels: Record<ThemeChoice, string> }) {
  const order: ThemeChoice[] = ["light", "dark", "auto"];
  return (
    <div role="radiogroup" className="grid grid-cols-3 gap-3">
      {order.map((v) => {
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className="group flex flex-col items-center gap-2.5 rounded-[20px] pt-1 pb-0.5 transition-transform duration-200 ease-out select-none active:scale-[0.97]"
          >
            <span className={cn("theme-card relative block aspect-[4/5] w-full overflow-hidden rounded-[18px] md:aspect-[4/3] transition-[box-shadow] duration-300 ease-out", on ? "theme-card-on" : "group-hover:[--card-ring:color-mix(in_oklab,var(--foreground)_22%,transparent)]")}>
              {v === "auto" ? (
                <>
                  <MiniScreen tone="light" />
                  <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
                    <MiniScreen tone="dark" />
                  </span>
                </>
              ) : (
                <MiniScreen tone={v} />
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <span className={cn("grid size-[18px] place-items-center rounded-full border-[1.5px] transition-colors duration-200", on ? "border-transparent bg-foreground text-background" : "border-foreground/30")}>
                <svg viewBox="0 0 24 24" className={cn("size-[11px] transition-[opacity,scale] duration-200", on ? "scale-100 opacity-100" : "scale-50 opacity-0")} fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5.5 12.6l4.3 4.2L18.5 7.6" />
                </svg>
              </span>
              <span className={cn("text-[13.5px] font-medium transition-colors duration-200", on ? "text-foreground" : "text-muted-foreground")}>{labels[v]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const MINI = {
  light: { page: "#f4efe6", bar: "#ebe4d8", line: "#d9d1c3", in: "#ffffff", out: "#1f1d1a", dot: "#cfc6b6" },
  dark: { page: "#141311", bar: "#1f1d1a", line: "#34312c", in: "#2b2925", out: "#ece6da", dot: "#4a463f" },
} as const;

function MiniScreen({ tone }: { tone: "light" | "dark" }) {
  const c = MINI[tone];
  return (
    <span className="absolute inset-0 flex flex-col" style={{ background: c.page }}>
      <span className="flex h-[18%] items-center gap-[6%] px-[9%]" style={{ background: c.bar }}>
        <span className="aspect-square h-[44%] rounded-full" style={{ background: c.dot }} />
        <span className="h-[16%] w-[38%] rounded-full" style={{ background: c.line }} />
      </span>
      <span className="flex flex-1 flex-col justify-end gap-[7%] px-[9%] pb-[12%]">
        <span className="h-[13%] w-[62%] rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ background: c.in }} />
        <span className="h-[13%] w-[46%] rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.08)]" style={{ background: c.in }} />
        <span className="ms-auto h-[13%] w-[56%] rounded-full" style={{ background: c.out }} />
      </span>
    </span>
  );
}
