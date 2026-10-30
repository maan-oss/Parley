"use client";

import { useRouter } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { isLive, storyPeople } from "@/lib/status";
import type { Status } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import { useApp } from "./provider";
import { Avatar, useNow } from "./ui";
import { usePendingStatuses } from "./status-pending";
import { useI18n } from "./i18n";

// The story strip at the top of the chat list: your own story first (with a + to add), then the people with updates you
// haven't seen, then the ones you have. Each picture sits in a ring: the green gradient for an update still to see, a thin
// grey ring once seen. Tapping a person opens their stories on the Updates screen (?story=), your own with ?story=mine, and
// the + with no update of your own starts a new text update (?compose=text).

const GREY = "color-mix(in oklab, var(--foreground) 22%, transparent)";
const LIVE = "linear-gradient(135deg, var(--fresh) 0%, var(--fresh-ink) 100%)";

// What an update is, in a word or a few: the text, or the kind of picture or sound it is. Used for labels.
export function describeStatus(s: Status, t: Translate): string {
  if (s.meta?.undecryptable) return t("thread.waiting");
  if (s.kind === "photo") return s.meta?.collage ? t("status.tile.collage") : t("status.tile.photo");
  if (s.kind === "video") return t("status.tile.video");
  if (s.kind === "voice") return t("status.tile.voice");
  const sticker = s.meta?.sticker;
  return s.body || (sticker?.kind === "question" ? sticker.prompt : sticker?.kind === "poll" ? sticker.question : "");
}

export type RingTone = "live" | "seen" | "none" | "sending" | "failed";

// A picture in its ring. The rings are layers that fade into each other, so a person's ring turns grey as it is seen.
export function StoryRing({ tone, progress = 0, children }: { tone: RingTone; progress?: number; children: ReactNode }) {
  const layer = (on: boolean, background: string) => <span aria-hidden className="absolute inset-0 rounded-full transition-opacity duration-500" style={{ background, opacity: on ? 1 : 0 }} />;
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full p-[2.5px]">
      {layer(tone === "live", LIVE)}
      {layer(tone === "seen", GREY)}
      {layer(tone === "failed", "var(--danger)")}
      {layer(tone === "sending", `conic-gradient(var(--fresh) ${Math.max(0.04, progress) * 360}deg, ${GREY} 0)`)}
      <span className="relative grid place-items-center rounded-full bg-background p-[2.5px]">{children}</span>
    </span>
  );
}

export function StoryStrip() {
  const { state } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const now = useNow(30_000);
  const pending = usePendingStatuses();
  const meId = state.me.id;
  const muted = useMemo(() => new Set(state.mutedUpdates ?? []), [state.mutedUpdates]);
  const live = useMemo(() => (now === null ? state.statuses : state.statuses.filter((s) => isLive(s, now))), [state.statuses, now]);
  const mine = useMemo(() => live.filter((s) => s.userId === meId).sort((a, b) => a.createdAt - b.createdAt), [live, meId]);
  const people = useMemo(() => storyPeople(live, meId, (id) => !!state.users[id] && !muted.has(id)), [live, meId, state.users, muted]);
  const failed = pending.find((p) => p.error);
  const going = pending.find((p) => !p.error);
  const mineTone: RingTone = failed ? "failed" : going ? "sending" : mine.length ? "live" : "none";
  const mineLabel = failed ? t("status.mine.retryLabel") : mine.length ? t("status.mine.label", { count: mine.length }) : t("status.mine.add");

  return (
    <div
      role="group"
      aria-label={t("chats.nav.updates")}
      data-story-strip
      className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain scroll-ps-4 px-4 pt-1 pb-3 md:px-5"
    >
      <div className="relative flex w-[68px] shrink-0 snap-start flex-col items-center gap-1.5">
        <button
          type="button"
          aria-label={mineLabel}
          title={mineLabel}
          onClick={() => {
            if (failed) return router.push("/updates");
            router.push(mine.length ? "/updates?story=mine" : "/updates?compose=text");
          }}
          className="group flex w-full flex-col items-center gap-1.5 rounded-2xl outline-none focus-light"
        >
          <span className="rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95">
            <StoryRing tone={mineTone} progress={going?.progress ?? 0}>
              <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={54} />
            </StoryRing>
          </span>
          <span className="w-full truncate text-center text-[12px] font-medium">{t("status.strip.yourStory")}</span>
        </button>
        <button
          type="button"
          aria-label={t("status.mine.addMore")}
          title={t("status.mine.addMore")}
          onClick={() => router.push("/updates?compose=text")}
          className="metal hit-area absolute start-[46px] top-[38px] grid size-[22px] place-items-center rounded-full ring-[2.5px] ring-background transition-transform duration-150 active:scale-90"
        >
          <Plus size={13} strokeWidth={2.6} />
        </button>
      </div>

      {people.map((p) => {
        const u = state.users[p.userId];
        if (!u) return null;
        const seen = p.unseen === 0;
        const what = describeStatus(p.latest, t);
        const label = p.items.length > 1 ? t("status.tile.labelMany", { name: u.name, what, count: p.items.length }) : t("status.tile.label", { name: u.name, what });
        return (
          <button
            key={p.userId}
            type="button"
            aria-label={label}
            title={label}
            onClick={() => router.push(`/updates?story=${encodeURIComponent(p.userId)}`)}
            className="group flex w-[68px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-2xl outline-none focus-light"
          >
            <span className="rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95">
              <StoryRing tone={seen ? "seen" : "live"}>
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={54} />
              </StoryRing>
            </span>
            <span className={cn("w-full truncate text-center text-[12px] font-medium transition-colors", seen && "text-muted-foreground")}>{u.name.split(" ")[0]}</span>
          </button>
        );
      })}
    </div>
  );
}
