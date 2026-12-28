"use client";

// GIPHY's tabs of the Stickers panel (sticker-panel.tsx): what is trending, and one for each of the panel's topics
// (lib/gifs.ts STICKER_TOPICS), four across, the next page coming as the list nears its end. Every picture comes from Parley
// (/api/gifs/...), never from GIPHY. One picked or saved is kept on this device first (lib/sticker-store.ts), as one from a
// chat is, so it is sent the way any picture sticker is and is there again under Recent.

import { useEffect, useRef, useState } from "react";
import { STICKER_TOPICS, type GifItem, type GifPage } from "@/lib/gifs";
import { keepPicture } from "@/lib/sticker-store";
import { useI18n } from "./i18n";

export const TREND_TABS = ["trending", ...STICKER_TOPICS.map(([k]) => k)];
const wordsOf = (tab: string) => STICKER_TOPICS.find(([k]) => k === tab)?.[1] ?? "";

// What has been fetched this visit, so coming back to a tab finds it there.
const fetched = new Map<string, GifPage>();
const MOST = 240;

async function ask(tab: string, offset: number): Promise<GifPage | null> {
  try {
    const res = await fetch("/api/gifs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ list: "stickers", q: wordsOf(tab), offset }), credentials: "same-origin", cache: "no-store" });
    return res.ok ? ((await res.json()) as GifPage) : null;
  } catch {
    return null;
  }
}

// The picture kept under a stable id; null where it couldn't be read.
export async function keepGiphySticker(g: GifItem): Promise<string | null> {
  const id = `g-${g.id}`;
  try {
    const res = await fetch(g.send.src, { credentials: "same-origin" });
    if (!res.ok) return null;
    await keepPicture(id, await res.blob());
    return id;
  } catch {
    return null;
  }
}

export function StickerTrends({ tab, onPick, onScroll, still }: { tab: string; onPick: (g: GifItem) => void; onScroll?: (list: HTMLElement, at: number) => void; still: boolean }) {
  const { t, dir } = useI18n();
  const [, draw] = useState(0);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const page = fetched.get(tab);
  const more = async (offset: number) => {
    if (busy.current) return;
    busy.current = true;
    setFailed(false);
    const got = await ask(tab, offset);
    busy.current = false;
    if (!got) return setFailed(offset === 0);
    const had = offset ? (fetched.get(tab)?.gifs ?? []) : [];
    const seen = new Set(had.map((g) => g.id));
    fetched.set(tab, { gifs: [...had, ...got.gifs.filter((g) => !seen.has(g.id))], next: got.next });
    draw((n) => n + 1);
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!fetched.has(tab)) void more(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  return (
    <div
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pt-1.5"
      dir={dir}
      onScroll={(e) => {
        const el = e.currentTarget;
        onScroll?.(el, e.timeStamp);
        const now = fetched.get(tab);
        if (now?.next && now.gifs.length < MOST && el.scrollTop + el.clientHeight > el.scrollHeight - 300) void more(now.next);
      }}
    >
      {/* GIPHY's terms ask for its name wherever its stickers are shown. */}
      {page && <p className="px-1.5 pt-1 pb-1.5 text-[11.5px] font-semibold text-muted-foreground">{t("thread.gif.powered")}</p>}
      {page ? (
        <div className="grid grid-cols-4 gap-1 md:grid-cols-5">
          {page.gifs.map((g) => (
            <button
              key={g.id}
              type="button"
              data-giphy-sticker={g.id}
              data-flight-tile
              aria-label={g.title ? t("thread.sticker.sendNamed", { name: g.title }) : t("thread.sticker.sendPicture")}
              onClick={() => onPick(g)}
              className="grid aspect-square min-w-0 touch-manipulation place-items-center rounded-[18px] p-[8%] transition-[background-color,transform] duration-150 select-none [-webkit-touch-callout:none] hover:bg-foreground/[0.05] active:scale-[0.92]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={still ? g.still : g.preview} alt="" loading="lazy" decoding="async" draggable={false} className="size-full object-contain" />
            </button>
          ))}
        </div>
      ) : failed ? (
        <div className="flex h-full items-center justify-center">
          <button type="button" onClick={() => void more(0)} className="glass-tile h-9 rounded-full px-4 text-[13.5px] font-semibold">{t("thread.gif.tryAgain")}</button>
        </div>
      ) : null}
    </div>
  );
}
