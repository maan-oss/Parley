"use client";

// Parley Plus's colour to stand on (the Plus page and the welcome), and the welcome itself: as WhatsApp's, a sheet rising over
// the colour, its first page a picture of what Plus brings gathered round the app's own icon, then a page for each of the
// biggest things it adds, the same live cards as the Plus page's stack. Next goes on through them (or a swipe), Done on the
// last closes it, as does the cross.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import * as motion from "motion/react-m";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n, useT } from "./i18n";
import { useApp } from "./provider";
import { Button, IconButton, usePrefersReducedMotion } from "./ui";
import { playAppSound } from "./tones";
import { PERKS, iconSrc, type PerkKey } from "./plus-perks";
import { DeckCard } from "./plus-deck";
import { PlusStickerArt } from "./plus-sticker-art";
import { ArtSprite } from "./sticker-sprite";
import { PERK_ART } from "./plus-art";
import { CoverTile } from "./cover-tile";

// How many backdrops are on the page: the page's top is marked dark for the phone's own clock while any one is.
let backdrops = 0;

// The colour Plus stands on: the app's metal, deep at the foot and lit from above, two soft lights drifting over it
// (globals.css, data-plus-stage). Its words' colour says whether it is dark, for the phone's own bars (native-bars.tsx).
export function PlusBackdrop({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    backdrops += 1;
    // Scrolled (the Plus page's floating header, shell.tsx ScrollPage), the colour has faded to the page's own (globals.css).
    const stage = el.parentElement;
    const read = () => {
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(el).color);
      const inkLight = m ? (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255 > 0.55 : true;
      root.toggleAttribute("data-dark-top", inkLight && !stage?.hasAttribute("data-scrolled"));
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["class", "data-plus-theme", "data-plus-look"] });
    if (stage) watch.observe(stage, { attributes: true, attributeFilter: ["data-scrolled"] });
    return () => {
      watch.disconnect();
      backdrops -= 1;
      if (backdrops === 0) root.removeAttribute("data-dark-top");
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className={cn("plus-backdrop pointer-events-none absolute inset-0 -z-[1] overflow-hidden", className)}>
      <span className="plus-light plus-light-a" />
      <span className="plus-light plus-light-b" />
    </div>
  );
}

// The pages after the first: the biggest things Plus adds, each shown working.
const PAGES: PerkKey[] = ["stickers", "colours", "looks", "bubbles"];

const RISE = { type: "spring", visualDuration: 0.5, bounce: 0.12 } as const;
const POP = { type: "spring", visualDuration: 0.55, bounce: 0.32 } as const;

export function PlusWelcome({ onDone }: { onDone: () => void }) {
  const t = useT();
  const { dir } = useI18n();
  const reduce = usePrefersReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const count = PAGES.length + 1;
  const last = at === count - 1;
  // Focus goes to the welcome itself, so the keys and a screen reader start in it, with no ring on a button not yet reached.
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    playAppSound("success");
    dialog.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const onScroll = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      if (el?.clientWidth) setAt(Math.max(0, Math.min(count - 1, Math.round(Math.abs(el.scrollLeft) / el.clientWidth))));
    });
  };
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: (dir === "rtl" ? -1 : 1) * i * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setAt(i);
  };
  if (typeof document === "undefined") return null;
  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plus-welcome"
      data-plus-stage
      data-plus-welcome
      tabIndex={-1}
      ref={dialog}
      className="fixed inset-0 z-[70] isolate flex flex-col outline-none md:items-center md:justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.28 } }}
      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.08 } }}
    >
      <PlusBackdrop />
      <motion.div
        className="relative mt-auto flex h-[min(93dvh,880px)] w-full flex-col overflow-hidden rounded-t-[34px] bg-background shadow-[0_-24px_60px_-28px_rgb(0_0_0/0.7)] md:mt-0 md:h-[min(86dvh,760px)] md:w-[430px] md:rounded-[34px]"
        initial={reduce ? false : { transform: "translateY(100%)" }}
        animate={{ transform: "translateY(0%)", transitionEnd: { transform: "none" } }}
        exit={reduce ? undefined : { transform: "translateY(100%)", transition: { type: "spring", visualDuration: 0.34, bounce: 0 } }}
        transition={RISE}
      >
        <div className="absolute start-3 top-3 z-10">
          <IconButton label={t("common.close")} icon={X} tone="bar" size="sm" className="crisp-face" onClick={onDone} />
        </div>
        <div
          ref={track}
          onScroll={onScroll}
          className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Page index={0} at={at} title={t("settings.plus.celebrateTitle")} body={t("settings.plus.celebrateBody")} headingId="plus-welcome">
            <Gathering play={at === 0} reduce={reduce} />
          </Page>
          {PAGES.map((perk, i) => (
            <Page key={perk} index={i + 1} at={at} title={t(PERKS[perk].row)} body={t(PERKS[perk].text)}>
              <span className="relative block aspect-[5/6] h-[min(100%,360px)] overflow-hidden rounded-[30px] shadow-[0_26px_50px_-26px_rgb(15_12_30/0.6),0_0_0_1px_rgb(255_255_255/0.07)_inset]">
                <DeckCard perk={perk} on={at === i + 1 && !reduce} near={Math.abs(at - (i + 1)) <= 1} />
              </span>
            </Page>
          ))}
        </div>
        <div className="flex flex-col items-center gap-5 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+18px)]">
          <div className="flex items-center gap-1" aria-hidden>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={cn("block h-[6px] rounded-full bg-foreground transition-[width,opacity] duration-300 ease-out", i === at ? "w-5 opacity-80" : "w-[6px] opacity-20")} />
            ))}
          </div>
          <Button className="h-[52px] w-full max-w-[420px] text-[16px]" onClick={() => (last ? onDone() : go(at + 1))} data-plus-welcome-next>
            {last ? t("settings.plus.done") : t("common.next")}
          </Button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// One page: its picture, then its name and a line under it, the words rising in as the page comes to the front.
function Page({ index, at, title, body, headingId, children }: { index: number; at: number; title: string; body: string; headingId?: string; children: React.ReactNode }) {
  const front = index === at;
  return (
    <section aria-hidden={!front || undefined} className="flex h-full w-full shrink-0 snap-center snap-always flex-col items-center px-7 pt-14 text-center">
      <div className="grid min-h-0 w-full flex-1 place-items-center">{children}</div>
      <div className={cn("flex min-h-[8.5rem] max-w-[360px] flex-col justify-start gap-2 pt-6 pb-2 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", front ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}>
        <h2 id={headingId} className="text-[26px] leading-tight font-bold tracking-[-0.024em] text-balance">
          {title}
        </h2>
        <p className="text-[15.5px] leading-snug text-pretty text-muted-foreground">{body}</p>
      </div>
    </section>
  );
}

// The welcome's picture: the app's own icon in the middle, in a ring of light, and round it what Plus brings (a sticker from
// two of the sets, the colours, a ringtone's cover, a pair of bubbles), each springing out from behind the icon and then
// floating, with a few stars twinkling between them.
type Piece = { x: number; y: number; r: number; size: number; delay: number; float: number; node: React.ReactNode };
function Gathering({ play, reduce }: { play: boolean; reduce: boolean }) {
  const { state } = useApp();
  const icon = state.settings.appIcon && state.settings.appIcon !== "default" ? iconSrc(state.settings.appIcon).replace("-192.png", "-512.png") : "/icon-512.png";
  const pieces: Piece[] = [
    { x: 18, y: 20, r: -10, size: 100, delay: 0.32, float: 0, node: <PlusStickerArt id="plus-hi" playing={play && !reduce} /> },
    { x: 84, y: 18, r: 9, size: 88, delay: 0.4, float: 1.1, node: <ArtSprite art={PERK_ART.colours} playing={false} className="size-full" /> },
    { x: 16, y: 80, r: -8, size: 70, delay: 0.48, float: 2.2, node: <span className="block size-full overflow-hidden rounded-[26%] shadow-[0_12px_22px_-12px_rgb(0_0_0/0.55)]"><CoverTile id="lantern" playing={false} /></span> },
    { x: 83, y: 80, r: 8, size: 100, delay: 0.56, float: 0.6, node: <PlusStickerArt id="plus-kiko-inLove" playing={play && !reduce} /> },
    { x: 50, y: 6, r: -5, size: 76, delay: 0.62, float: 1.7, node: <ArtSprite art={PERK_ART.bubbles} playing={false} className="size-full" /> },
  ];
  const stars = [
    { x: 32, y: 9, s: 18, d: 0 },
    { x: 52, y: 95, s: 15, d: 0.9 },
    { x: 96, y: 50, s: 12, d: 1.6 },
    { x: 4, y: 50, s: 15, d: 0.5 },
    { x: 68, y: 30, s: 10, d: 2.1 },
    { x: 30, y: 66, s: 9, d: 1.2 },
  ];
  return (
    <div className="relative aspect-square w-[min(100%,400px)] [container-type:inline-size]" aria-hidden>
      {/* The light the icon stands in, and a ring drawn round it. */}
      <motion.span
        className="absolute top-1/2 left-1/2 size-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--metal-top)_30%,transparent),transparent)]"
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <svg viewBox="0 0 100 100" className="absolute top-1/2 left-1/2 size-[52%] -translate-x-1/2 -translate-y-1/2 -rotate-90">
        <motion.circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="color-mix(in oklab, var(--metal-mid) 35%, transparent)"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block"
          // Sized by the picture's own width (cqw), so the whole of it grows and shrinks together with the screen.
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.size / 3.6}cqw`, height: `${p.size / 3.6}cqw`, marginLeft: `${-p.size / 7.2}cqw`, marginTop: `${-p.size / 7.2}cqw` }}
          initial={reduce ? false : { opacity: 0, transform: `translate(${(50 - p.x) * 2.4}px, ${(50 - p.y) * 2}px) scale(0.3) rotate(0deg)` }}
          animate={{ opacity: 1, transform: `translate(0px, 0px) scale(1) rotate(${p.r}deg)` }}
          transition={{ ...POP, delay: reduce ? 0 : p.delay, opacity: { duration: 0.2, delay: reduce ? 0 : p.delay } }}
        >
          <span className="welcome-float block size-full" style={{ "--float-delay": `${-p.float}s` } as CSSProperties}>
            {p.node}
          </span>
        </motion.span>
      ))}
      {/* The icon, landing last, with a light passing across it. */}
      <motion.span
        className="absolute top-1/2 left-1/2 block size-[34%] -translate-x-1/2 -translate-y-1/2"
        initial={reduce ? false : { opacity: 0, scale: 0.55 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...POP, delay: reduce ? 0 : 0.12 }}
      >
        <span className="relative block size-full overflow-hidden rounded-[24%] shadow-[0_22px_40px_-18px_rgb(0_0_0/0.6),0_0_0_1px_rgb(255_255_255/0.08)_inset]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} alt="" draggable={false} className="block size-full" />
          {!reduce && <span className="welcome-shine absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/50 to-transparent" />}
        </span>
      </motion.span>
      {stars.map((s, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          className="welcome-twinkle absolute text-(--metal-mid)"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.s / 3.6}cqw`, height: `${s.s / 3.6}cqw`, marginLeft: `${-s.s / 7.2}cqw`, marginTop: `${-s.s / 7.2}cqw`, "--twinkle-delay": `${s.d}s` } as CSSProperties}
          initial={reduce ? false : { opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...POP, delay: reduce ? 0 : 0.7 + i * 0.07 }}
        >
          <path d="M12 1.5c.6 5.2 2.3 8.4 10.5 10.5-8.2 2.1-9.9 5.3-10.5 10.5C11.4 17.3 9.7 14.1 1.5 12 9.7 9.9 11.4 6.7 12 1.5z" fill="currentColor" />
        </motion.svg>
      ))}
    </div>
  );
}
