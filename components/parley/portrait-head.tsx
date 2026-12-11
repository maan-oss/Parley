"use client";

// The Plus chat style "Portrait" (Settings, Parley Plus): the chat's header as a portrait over the wallpaper instead of a bar.
// The picture large in the middle, and under it one glass tile with the name and, on the line below it, how they are
// (online, last seen, typing with its dots): the tile is the one thing that says who and how. A round glass back arrow at
// one side; at the other the call key and the chat's … menu, each its own round glass key. The call key opens downward into a
// voice and a video call, and a tap anywhere else folds it back into the one key. A tap on the picture or the tile opens the
// chat's info, the picture growing into the info's own and the name into its title (chat-morph.ts).
// Only the chat screen changes: the chat list, info and everything else look as they always do.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowLeft, Ellipsis } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TypingKind } from "@/lib/protocol";
import { ActivityMark, TypingDots } from "./activity";
import { PhoneGlyph as Phone, VideoGlyph } from "./call-glyphs";
import { useI18n } from "./i18n";
import { RevealLine } from "./reveal-line";
import { StatusHalo } from "./status-strip";
import { Avatar, Spinner, spring, useReduceMotion } from "./ui";
import { loadMorph } from "./screen-push";

// The call key opening into its two calls: one spring with a touch of give, so it lands as a thing pulled open does.
const UNFOLD = { type: "spring", visualDuration: 0.34, bounce: 0.14 } as const;
const FOLD = { type: "spring", visualDuration: 0.24, bounce: 0 } as const;
// The key's own size, and each call's row in the opened panel (the first row sits exactly where the key was): the same as the
// back arrow and the … key, so the three round keys read as one set.
const KEY = 44;
// A round glass key over the wallpaper.
// `relative`: the 44 px touch area (hit-area) is sized to the key itself; unpositioned, it took the whole header, so a tap meant
// for the picture or the name (or between them) could land on the last key.
const GLASS_KEY =
  "glass solid-face press-quiet hit-area relative grid size-11 shrink-0 place-items-center rounded-full text-foreground shadow-[0_8px_22px_-14px_rgb(0_0_0/0.5)] transition-[transform,box-shadow] duration-base active:scale-[0.92]";

// `lead`: what goes before it, quieter (a business's category, before its online).
export type PortraitPresence = { kind: "online" | "seen" | "info"; text: string; lead?: string };

export function PortraitHead({
  chatId,
  title,
  badge,
  avatar,
  ring,
  ringPieces,
  presence,
  activity,
  linkLine,
  still,
  back,
  onOpen,
  call,
  groupCall,
  extra,
  onMore,
}: {
  chatId: string;
  title: string;
  // A mark after the name: a channel's megaphone, a business's tick.
  badge?: ReactNode;
  avatar: { name: string; hue: number; photo?: string; online: boolean };
  ring: "new" | "seen" | null;
  ringPieces: string;
  presence: PortraitPresence;
  activity: { kind: TypingKind; text: string } | null;
  // "Connecting…" or "Waiting for network" on a phone, in place of how they are.
  linkLine: string | null;
  still: boolean;
  // Back to the chats. Hidden where the list is on screen beside the chat.
  back?: () => void;
  onOpen?: (from: { avatar: HTMLElement | null; name: HTMLElement | null; onPicture: boolean }) => void;
  call?: { voice: () => void; video: () => void } | null;
  groupCall?: ReactNode;
  extra?: ReactNode;
  onMore?: (at: DOMRect) => void;
}) {
  const { t } = useI18n();
  const avatarRef = useRef<HTMLSpanElement>(null);
  // The morph into the info (screen-morph.ts) comes with this header, ready before its picture can be tapped.
  useEffect(() => void loadMorph(), []);
  const nameRef = useRef<HTMLSpanElement>(null);
  const line = linkLine ? "link" : activity ? activity.kind : presence.kind;
  const hasLine = !!(linkLine || activity || presence.text);
  return (
    <div className="pointer-events-none relative grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-5 md:pt-3 [&_button]:pointer-events-auto" data-portrait-head>
      <div className="flex min-w-0 justify-start">
        {back && (
          <button
            type="button"
            onClick={back}
            aria-label={t("chats.backToChats")}
            title={t("chats.backToChats")}
            className={cn(GLASS_KEY, "split:hidden")}
          >
            <ArrowLeft size={21} strokeWidth={2} className="rtl:-scale-x-100" aria-hidden />
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-col items-center">
        <button
          type="button"
          data-chat-header
          onClick={(e) => onOpen?.({ avatar: avatarRef.current, name: nameRef.current, onPicture: !!(e.target as HTMLElement).closest("[data-portrait-avatar]") })}
          className="group flex min-w-0 max-w-[min(64vw,340px)] flex-col items-center rounded-[22px] outline-offset-4"
        >
          <span ref={avatarRef} data-portrait-avatar={chatId} data-chat-open-avatar={chatId} className="relative block rounded-full transition-transform duration-base group-active:scale-[0.96]">
            <span className="block rounded-full shadow-[0_14px_34px_-14px_rgb(0_0_0/0.55)] ring-[3px] ring-[color-mix(in_oklab,var(--background)_78%,transparent)]">
              <StatusHalo ring={ring} segments={[...ringPieces].map((c) => c === "1")}>
                <Avatar name={avatar.name} hue={avatar.hue} photo={avatar.photo} size={64} />
              </StatusHalo>
            </span>
            {avatar.online && (
              <motion.span
                aria-hidden
                initial={still ? false : { transform: "scale(0)" }}
                animate={{ transform: "scale(1)" }}
                transition={spring}
                className="absolute end-0.5 bottom-0.5 size-[15px] rounded-full bg-(--live) ring-[3px] ring-background"
              />
            )}
          </span>
          {/* The name tile, under the picture: the name, and how they are on the line below it, both in the one tile. It
              takes the width of the longer of the two, springing to the new one as "typing" comes and goes. */}
          <motion.span
            ref={nameRef}
            data-portrait-name
            layout={!still}
            transition={spring}
            style={{ borderRadius: 18 }}
            className="glass solid-face relative mt-2 flex max-w-full min-w-0 flex-col items-center px-3.5 pt-[6px] pb-[7px] shadow-[0_10px_24px_-16px_rgb(0_0_0/0.55)]"
          >
            <motion.span layout={still ? false : "position"} transition={spring} className="flex max-w-full min-w-0 items-center gap-1.5">
              <span data-portrait-title className="min-w-0 truncate text-[15px] leading-[19px] font-semibold tracking-[-0.01em]" dir="auto">{title}</span>
              {badge}
            </motion.span>
            {/* How they are: online with its dot, last seen, or the dots and "typing" sliding in over it. The clip that keeps the
                slide inside reaches a little past the words (padding, taken back by margins), so the online dot's pulse has
                room: it was cut off at its edge. */}
            {hasLine && (
              <motion.span layout={still ? false : "position"} transition={spring} className="relative -mx-2 -mt-[3px] -mb-1 flex h-6 max-w-[calc(100%+1rem)] min-w-0 items-center justify-center overflow-hidden px-2 py-1 text-[12px] leading-4">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={line}
                    initial={{ opacity: 0, transform: "translateY(8px)" }}
                    animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                    exit={{ opacity: 0, transform: "translateY(-8px)" }}
                    transition={spring}
                    data-portrait-presence={line}
                    data-activity={linkLine ? undefined : activity?.kind}
                    className={cn(
                      "flex min-w-0 items-center gap-1.5 whitespace-nowrap",
                      linkLine ? "text-muted-foreground" : activity || presence.kind === "online" ? "font-medium text-(--live-ink)" : "text-muted-foreground",
                    )}
                  >
                    {linkLine ? (
                      <>
                        <Spinner size={11} className="shrink-0" />
                        <span className="truncate">{linkLine}</span>
                      </>
                    ) : activity ? (
                      <>
                        {activity.kind === "typing" ? <TypingDots tone="green" className="shrink-0" /> : <ActivityMark kind={activity.kind} className="shrink-0" />}
                        <span suppressHydrationWarning className="truncate">{activity.text}</span>
                      </>
                    ) : presence.kind === "online" ? (
                      <>
                        {presence.lead && <span className="min-w-0 truncate font-normal text-muted-foreground">{`${presence.lead} · `}</span>}
                        <span aria-hidden className={cn("size-[7px] shrink-0 rounded-full bg-(--live)", !still && "portrait-online")} />
                        <span className="shrink-0">{presence.text}</span>
                      </>
                    ) : (
                      <RevealLine text={presence.text} still={still} />
                    )}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </motion.span>
        </button>
      </div>

      <div className="flex min-w-0 items-start justify-end gap-2">
        {extra}
        {groupCall}
        {call && <CallUnfold voice={call.voice} video={call.video} />}
        {onMore && (
          <button
            type="button"
            aria-label={t("thread.moreOptions")}
            title={t("thread.moreOptions")}
            onClick={(e) => onMore(e.currentTarget.getBoundingClientRect())}
            className={GLASS_KEY}
          >
            <Ellipsis size={20} strokeWidth={1.9} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

// The call key. Pressed, it grows downward into a short column of two keys: the first is where the key was (a voice call)
// and the second, under it, a video call. The column comes out of the key's own circle, so the key is seen to open rather
// than a menu to appear, and it stays as narrow as the key, clear of the name in the middle. A tap anywhere outside it,
// Escape, or a call chosen folds it back into the one key.
export function CallUnfold({ voice, video }: { voice: () => void; video: () => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    // A press outside the column folds it. On the header's other keys (the … key) the press goes on as well, so its menu
    // opens as the column folds; anywhere else it is taken in the capture phase, so the tap that folds it does nothing else.
    const down = (e: PointerEvent) => {
      const at = e.target as Element | null;
      if (wrap.current?.contains(at)) return;
      setOpen(false);
      if (at?.closest?.("[data-portrait-head] button")) return;
      e.preventDefault();
      e.stopPropagation();
      const swallow = (c: MouseEvent) => {
        c.preventDefault();
        c.stopPropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 400);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      keyRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [open]);

  const choose = (go: () => void) => {
    setOpen(false);
    go();
  };
  // The column's keys: the glyph lifts a touch under a pointer, and sinks under a press; no grey disc (it read as a halo).
  const key = "hit-area relative z-30 grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-base focus-visible:bg-foreground/[0.06] active:scale-[0.92] [&>svg]:transition-transform [&>svg]:duration-base hover:[&>svg]:scale-110";
  // One piece of glass under both keys: at rest it is the call key's own disc, and opening it grows down into the column (and
  // back), so the key never leaves the header and comes back. Before, the column was a second disc laid over the key and
  // swapped for it when it had folded, which showed as the key blinking (a "refresh") each time it closed.
  return (
    <div ref={wrap} data-call-unfold data-open={open || undefined} className="relative size-11 shrink-0">
      <motion.div
        aria-hidden
        data-call-pill
        initial={false}
        animate={{ height: open ? KEY * 2 + 4 : KEY }}
        transition={reduce ? { duration: 0 } : open ? UNFOLD : FOLD}
        className="glass solid-face pointer-events-none absolute start-0 top-0 z-20 w-11 rounded-[22px]"
      />
      <button
        ref={keyRef}
        type="button"
        data-portrait-call
        aria-label={t(open ? "thread.call.voice" : "calls.start.call")}
        aria-expanded={open}
        title={t(open ? "thread.call.voice" : "calls.start.call")}
        onClick={() => (open ? choose(voice) : setOpen(true))}
        className={key}
      >
        <Phone size={20} strokeWidth={1.8} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.button
            key="video"
            type="button"
            data-opens-call
            aria-label={t("thread.call.video")}
            title={t("thread.call.video")}
            onClick={() => choose(video)}
            className={cn(key, "absolute start-0 top-12")}
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-12px) scale(0.84)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transition: reduce ? { duration: 0.12 } : { ...UNFOLD, delay: 0.03 } }}
            exit={reduce ? { opacity: 0, transition: { duration: 0.1 } } : { opacity: 0, transform: "translateY(-12px) scale(0.84)", transition: { type: "spring", visualDuration: 0.18, bounce: 0 } }}
          >
            <VideoGlyph size={23} aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
