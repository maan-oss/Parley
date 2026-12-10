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
import { loadMorph } from "./chat-morph";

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
  const nameRef = useRef<HTMLSpanElement>(null);
  // The flight into the info (portrait-morph.ts) loads once this header is drawn, ready for the first tap.
  useEffect(() => {
    void loadMorph();
  }, []);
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
            {/* How they are: online with its dot, last seen, or the dots and "typing" sliding in over it. */}
            {hasLine && (
              <motion.span layout={still ? false : "position"} transition={spring} className="relative mt-px flex h-4 max-w-full min-w-0 items-center justify-center overflow-hidden text-[12px] leading-4">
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
        {groupCall && <div className="glass solid-face pointer-events-auto flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-0.5 shadow-[0_8px_22px_-14px_rgb(0_0_0/0.5)]">{groupCall}</div>}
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
function CallUnfold({ voice, video }: { voice: () => void; video: () => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  // Folding back: the key stays hidden until the column has closed onto it, so the two are never drawn over each other (two
  // discs of glass and two shadows read as a dark ring round the key).
  const [folding, setFolding] = useState(false);
  const shut = () => {
    setOpen(false);
    setFolding(true);
  };
  const panel = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    // Outside the column, a press folds it. It is taken in the capture phase, so the tap that folds it does nothing else.
    const down = (e: PointerEvent) => {
      if (panel.current?.contains(e.target as Node)) return;
      e.preventDefault();
      e.stopPropagation();
      shut();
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
      shut();
      keyRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    const first = requestAnimationFrame(() => panel.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(first);
      document.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [open]);

  // Folded, the column is clipped to the key's own circle at its top; open, it shows whole.
  const rest = `inset(0px 0px calc(100% - ${KEY}px) 0px round ${KEY / 2}px)`;
  const full = `inset(-2px -2px -2px -2px round ${KEY / 2 + 2}px)`;
  const choose = (go: () => void) => {
    shut();
    go();
  };
  // No grey disc under the pointer (it read as a halo over the key just opened): the glyph lifts a touch instead.
  const key = "hit-area relative grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-base focus-visible:bg-foreground/[0.06] active:scale-[0.92] [&>svg]:transition-transform [&>svg]:duration-base hover:[&>svg]:scale-110";
  return (
    <div className="relative size-11 shrink-0">
      <button
        ref={keyRef}
        type="button"
        data-portrait-call
        aria-label={t("calls.start.call")}
        aria-expanded={open}
        aria-haspopup="menu"
        title={t("calls.start.call")}
        onClick={() => setOpen(true)}
        className={cn(GLASS_KEY, (open || folding) && "opacity-0")}
      >
        <Phone size={20} strokeWidth={1.8} aria-hidden />
      </button>
      <AnimatePresence onExitComplete={() => setFolding(false)}>
        {open && (
          <motion.div
            ref={panel}
            key="calls"
            role="menu"
            aria-label={t("calls.start.call")}
            data-portrait-calls
            initial={reduce ? { opacity: 0 } : { clipPath: rest }}
            animate={reduce ? { opacity: 1 } : { clipPath: full }}
            exit={reduce ? { opacity: 0 } : { clipPath: rest, transition: FOLD }}
            transition={reduce ? { duration: 0.12 } : UNFOLD}
            className="glass solid-face absolute start-0 top-0 z-30 flex w-11 flex-col items-center gap-1 rounded-full shadow-[0_18px_34px_-16px_rgb(0_0_0/0.55)]"
          >
            <button type="button" role="menuitem" data-opens-call aria-label={t("thread.call.voice")} title={t("thread.call.voice")} onClick={() => choose(voice)} className={key}>
              <Phone size={20} strokeWidth={1.8} aria-hidden />
            </button>
            <motion.button
              type="button"
              role="menuitem"
              data-opens-call
              aria-label={t("thread.call.video")}
              title={t("thread.call.video")}
              onClick={() => choose(video)}
              className={key}
              initial={reduce ? false : { opacity: 0, transform: "translateY(-10px) scale(0.86)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }}
              transition={{ ...UNFOLD, delay: reduce ? 0 : 0.04 }}
            >
              <VideoGlyph size={23} aria-hidden />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
