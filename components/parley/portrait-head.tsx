"use client";

// The Plus chat style "Portrait" (Settings, Parley Plus): the chat's header as a portrait over the wallpaper instead of a bar.
// The picture large in the middle, and under it one glass tile with the name and, on the line below it, how they are
// (online, last seen, typing with its dots): the tile is the one thing that says who and how. A round glass back arrow at
// one side; at the other the call key and the chat's … menu, each on its own glass. The call key opens the same picker
// as classic's (group-call-start.tsx, CallPicker). A tap on the picture or the tile opens the
// chat's info, which comes in from the side as any screen does.
// Only the chat screen changes: the chat list, info and everything else look as they always do.

import { useRef, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowLeft, Ellipsis } from "lucide-react";
import { cn } from "@/lib/cn";
import type { TypingKind } from "@/lib/protocol";
import { ActivityMark, TypingDots } from "./activity";
import { useI18n } from "./i18n";
import { RevealLine } from "./reveal-line";
import { StatusHalo } from "./status-strip";
import { Avatar, Spinner, spring } from "./ui";

// A round glass key over the wallpaper.
// `relative`: the 44 px touch area (hit-area) is sized to the key itself; unpositioned, it took the whole header, so a tap meant
// for the picture or the name (or between them) could land on the last key.
export const GLASS_KEY =
  "crisp-face press-quiet hit-area relative grid size-11 shrink-0 place-items-center rounded-full text-foreground shadow-[0_8px_22px_-14px_rgb(0_0_0/0.5)] transition-[transform,box-shadow] duration-base active:scale-[0.92]";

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
  callKey,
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
  callKey?: ReactNode;
  extra?: ReactNode;
  onMore?: (at: DOMRect) => void;
}) {
  const { t } = useI18n();
  const avatarRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const line = linkLine ? "link" : activity ? activity.kind : presence.kind;
  // Online shows as the green dot on the picture alone: the tile under it is just the name.
  const hasLine = !!(linkLine || activity || (presence.text && presence.kind !== "online"));
  return (
    <div className="pointer-events-none relative grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-5 md:pt-3 [&_button]:pointer-events-auto" data-portrait-head>
      <div className="flex min-w-0 justify-start">
        {back && (
          <button
            type="button"
            data-key-morph="back"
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
            <span className="block rounded-full shadow-[0_14px_34px_-14px_rgb(0_0_0/0.55)]">
              <StatusHalo ring={ring} segments={[...ringPieces].map((c) => c === "1")}>
                <Avatar name={avatar.name} hue={avatar.hue} photo={avatar.photo} size={68} />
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
            className="name-tile relative mt-2 flex max-w-full min-w-0 flex-col items-center px-3.5 py-[5px] shadow-[0_10px_24px_-16px_rgb(0_0_0/0.55)]"
          >
            <motion.span layout={still ? false : "position"} transition={spring} className="flex max-w-full min-w-0 items-center gap-1.5">
              <span data-portrait-title className="min-w-0 truncate text-[15px] leading-[17px] font-semibold tracking-[-0.01em]" dir="auto">{title}</span>
              {badge}
            </motion.span>
            {/* How they are: online with its dot, last seen, or the dots and "typing" sliding in over it. The clip that keeps the
                slide inside reaches a little past the words (padding, taken back by margins), so the online dot's pulse has
                room: it was cut off at its edge. */}
            {hasLine && (
              <motion.span layout={still ? false : "position"} transition={spring} className="relative -mx-2 -mt-[5px] -mb-[5px] flex h-6 max-w-[calc(100%+1rem)] min-w-0 items-center justify-center overflow-hidden px-2 py-1 text-[12px] leading-4">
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
        {callKey}
        {onMore && (
          <button
            type="button"
            aria-label={t("thread.moreOptions")}
            title={t("thread.moreOptions")}
            data-key-morph="more"
            onClick={(e) => onMore(e.currentTarget.getBoundingClientRect())}
            className={GLASS_KEY}
          >
            <Ellipsis size={23} strokeWidth={2} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

