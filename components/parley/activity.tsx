"use client";

// What people in a chat are doing (typing, recording) as the chat list and a chat's header show it, and the few small
// helpers both share. Kept apart from messages.tsx so the chat list doesn't load the whole message view to say "typing…".
import * as motion from "motion/react-m";
import { Mic } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { Translate } from "@/lib/i18n";
import type { TypingKind } from "@/lib/protocol";
import { useReduceMotion } from "./ui";

// The words for where a location points. Parley's own default labels travel with the message, so they
// show in the reader's language; a place someone named shows as they wrote it.
export function placeLabel(place: string | undefined, t: Translate): string {
  if (!place) return t("thread.preview.location");
  if (place === "My current location") return t("thread.location.current");
  if (place === "Live location") return t("thread.preview.live");
  return place;
}

// "Ada, Ben, You" in the language's own way of listing names.
export function nameList(names: string[], locale: string): string {
  return new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(names);
}

// Three dots that rise in turn. Used for "is typing" everywhere it shows.
export function TypingDots({ className, tone = "muted" }: { className?: string; tone?: "muted" | "green" }) {
  // Under reduced motion the dots stand still: the words beside them say what's happening.
  const still = useReduceMotion();
  return (
    <span className={cn("inline-flex items-center gap-[3px]", className)} aria-hidden>
      {/* A CSS animation (app/globals.css, typing-dot), run by the compositor: the dots keep their beat while the chat
          around them is busy drawing, and cost nothing to the page's own work. */}
      {[0, 1, 2].map((d) => (
        <span
          key={d}
          className={cn("size-[5px] rounded-full", tone === "green" ? "bg-(--fresh)" : "bg-foreground/55", still ? "opacity-70" : "typing-dot")}
          style={still ? undefined : { animationDelay: `${d * 160}ms` }}
        />
      ))}
    </span>
  );
}

// What the people in a chat are doing, as one line for a header or the chat list: "typing", "recording audio",
// "recording video", or with names in a group ("Ada is recording audio"). Someone recording is named before anyone
// typing, as it's the rarer and more telling of the two, and a video before a voice message. `place` picks the chat
// list's shorter wording.
const ACTIVITY_ORDER: TypingKind[] = ["recordingVideo", "recording", "typing"];
export function activityLine(
  typers: { name: string; kind: TypingKind }[],
  direct: boolean,
  place: "list" | "header",
  t: Translate,
  locale: string,
): { kind: TypingKind; text: string } | null {
  if (!typers.length) return null;
  const kind = ACTIVITY_ORDER.find((k) => typers.some((x) => x.kind === k)) ?? "typing";
  const who = typers.filter((x) => x.kind === kind).map((x) => x.name);
  if (direct && who.length === 1) return { kind, text: t(kind === "recordingVideo" ? "chats.recordingVideo" : kind === "recording" ? "chats.recording" : "chats.typing") };
  const names = nameList(who, locale);
  const count = who.length;
  if (place === "list") {
    const key = kind === "recordingVideo" ? "chats.recordingVideoNames" : kind === "recording" ? "chats.recordingNames" : "chats.typingNames";
    return { kind, text: t(key, { names, count }) };
  }
  const key = kind === "recordingVideo" ? "thread.recordingVideoNames" : kind === "recording" ? "thread.recordingNames" : "thread.typingNames";
  return { kind, text: t(key, { names, count }) };
}

// The mark beside that line: the rising dots for typing, a small microphone (or camera, for a video message) that
// breathes for recording.
export function ActivityMark({ kind, className }: { kind: TypingKind; className?: string }) {
  const still = useReduceMotion();
  if (kind === "typing") return <TypingDots tone="green" className={className} />;
  return (
    <motion.span
      aria-hidden
      data-recording-mark
      className={cn("inline-grid place-items-center text-(--fresh)", className)}
      animate={still ? undefined : { opacity: [0.45, 1, 0.45], transform: ["scale(0.92)", "scale(1.05)", "scale(0.92)"] }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {kind === "recordingVideo" ? <Video size={14} strokeWidth={2.3} /> : <Mic size={13} strokeWidth={2.4} />}
    </motion.span>
  );
}
