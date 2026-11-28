"use client";

// Bump to share: touch two phones together with Parley open on both, and each gets the other's contact card. Each phone feels
// the knock (bump-motion.ts), silently, the server pairs them (lib/server/bump.ts), and this sheet shows each step. Saving
// the card puts them in the chat list too.
//
// The motion follows iPhone's NameDrop. The two cards come in on springs from either edge and meet with a quick give,
// a tap of haptic and a ripple at the seam. Then the other person's card glides down under its banner while the name
// settles in out of a soft blur. Every move is a damped spring, so nothing wobbles except the give at contact.
//
// The screens take the whole phone and say as little as they can: a moving picture, one line, and one or two buttons.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { haptic } from "@/lib/haptics";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion, type Transition } from "motion/react";
import * as motion from "motion/react-m";
import { Smartphone } from "lucide-react";
import type { Key } from "@/lib/i18n";
import type { User } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { cancelBump, notNow, saveMatch, set, startBump, usePhase } from "./bump-store";
import { Avatar, Button, EASE, settleSpring, sheetSpring, useIsDesktop, useLayer, useMounted } from "./ui";
import { PosterReveal } from "./bump-poster";

// The size of a card in the match, and the moments of the bump in milliseconds from the match: the contact, the
// merge into one card, and the reveal.
const AVATAR = 120;
// On the contact poster the photo is 148px, a little larger than in the meeting.
const POSTER_SCALE = 148 / 120;
const IMPACT_MS = 540;
const MERGE_MS = 780;
const REVEAL_MS = 1280;

// The springs. A card flies in, gives a little at contact and glides into its place. The merge is a plain ease.
const fly: Transition = { type: "spring", stiffness: 240, damping: 30, mass: 1 };
const give: Transition = { type: "spring", stiffness: 700, damping: 24, mass: 0.6 };
const glide: Transition = { type: "spring", stiffness: 180, damping: 28, mass: 1 };
const merge: Transition = { duration: 0.34, ease: EASE };

// The button on the account page, on a phone only: bump to share is not offered on a computer. The sheet opens over whatever
// screen is showing.
export function BumpButton() {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  if (desktop) return null;
  return (
    <Button variant="glass" className="w-full" onClick={() => void startBump()}>
      {t("settings.bump.open")}
    </Button>
  );
}

// The sheet. Mounted once, so a match reaches the phone wherever it is. Never shown on a computer.
export function BumpSheet() {
  const p = usePhase();
  const { state } = useApp();
  const { t, errorText } = useI18n();
  const mounted = useMounted();
  const desktop = useIsDesktop();
  const panel = useRef<HTMLDivElement>(null);
  const open = p.kind !== "off" && !desktop;
  const close = () => (p.kind === "matched" ? notNow() : cancelBump());

  useLayer(open, close, panel);

  // A saved card closes on its own once it has been shown for a moment.
  useEffect(() => {
    if (p.kind !== "saved") return;
    const id = window.setTimeout(() => set({ kind: "off" }), 1600);
    return () => window.clearTimeout(id);
  }, [p]);

  // A window grown to a computer's width while a phone listens stops listening (the microphone and the tone with it).
  useEffect(() => {
    if (desktop && p.kind !== "off") cancelBump();
  }, [desktop, p.kind]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="bump"
          className="fixed inset-0 z-[85] flex items-stretch justify-center md:items-center md:bg-black/45 md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={t("settings.bump.title")}
            tabIndex={-1}
            className="app-canvas relative flex h-dvh w-full flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] outline-none md:h-[min(780px,calc(100dvh-48px))] md:max-w-[420px] md:rounded-[30px] md:pt-0 md:pb-0"
            initial={{ transform: "translateY(100%)" }}
            animate={{ transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ transform: "translateY(100%)", transition: settleSpring }}
            transition={sheetSpring}
          >
            {/* The screens cross-fade on top of each other, so a match starts the moment the phones meet, with nothing blank. */}
            <AnimatePresence>
              <motion.div
                key={p.kind}
                className="absolute inset-0 flex flex-col"
                initial={p.kind === "matched" ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {p.kind === "listening" && <Listening me={state.me} knocks={p.knocks} />}
                {p.kind === "matched" && <Match me={state.me} them={p.person} onSave={() => void saveMatch()} onLater={notNow} />}
                {p.kind === "saved" && <Saved person={p.person} />}
                {p.kind === "timeout" && <Stopped line={t("settings.bump.timeout")} action={<Button onClick={() => void startBump()}>{t("settings.bump.again")}</Button>} />}
                {p.kind === "error" && (
                  <Stopped
                    line={p.reason === "failed" ? errorText({ error: "", code: p.code }) : t(errorKey(p.reason))}
                    action={
                      <Button variant="glass" onClick={cancelBump}>
                        {t("common.done")}
                      </Button>
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function errorKey(reason: "noSound" | "micOff" | "motionOff"): Key {
  if (reason === "noSound") return "settings.bump.noSound";
  if (reason === "motionOff") return "settings.bump.motionOff";
  return "settings.bump.micOff";
}

// Text that rises softly into place, the way a name settles in. Only its place and its opacity move (no blur, which a phone
// has to paint again every frame), so it stays smooth while the cards move. It is simply there under reduced motion.
function Rise({ delay = 0, className, children }: { delay?: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, transform: "translateY(12px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

// Rings that drift out from the middle of the phone, one after another, while it waits. Still under reduced motion.
function Rings({ reduce }: { reduce: boolean | null }) {
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute top-1/2 left-1/2 size-[140cqmax] rounded-full border border-foreground/25"
          style={{ marginLeft: "-70cqmax", marginTop: "-70cqmax" }}
          initial={{ transform: "scale(0.05)", opacity: 0 }}
          animate={{ transform: ["scale(0.05)", "scale(1)"], opacity: [0.7, 0] }}
          transition={{ duration: 3.6, delay: i * 1.2, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

// Waiting: the rings drift out from the photo in the middle, one line, and Cancel. Each knock the phone feels is answered at
// once: the photo gives under it and springs back, and a ring goes out from it, so a bump that found no other phone yet is
// still seen to have been felt.
function Listening({ me, knocks }: { me: User; knocks: number }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const photo = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!knocks || reduce) return;
    photo.current?.animate([{ transform: "scale(1)" }, { transform: "scale(0.9)", offset: 0.22 }, { transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    ring.current?.animate([{ transform: "scale(1)", opacity: 0.8 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [knocks, reduce]);
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-between overflow-hidden px-6 py-12 text-center [container-type:size]">
      <Rings reduce={reduce} />
      <Rise className="relative z-10">
        <h2 className="max-w-[18ch] text-[28px] leading-[1.15] font-bold tracking-[-0.02em]">{t("settings.bump.listenTitle")}</h2>
      </Rise>
      <motion.div className="relative z-10" initial={reduce ? false : { opacity: 0, transform: "scale(0.86)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={glide}>
        <span ref={ring} aria-hidden className="pointer-events-none absolute inset-0 rounded-full border-2 border-foreground/40 opacity-0" />
        <div ref={photo}>
          <motion.div
            className="rounded-full ring-[6px] ring-background"
            animate={reduce ? undefined : { transform: ["scale(1)", "scale(1.035)", "scale(1)"] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <Avatar name={me.name} hue={me.hue} photo={me.photo} size={112} />
          </motion.div>
        </div>
      </motion.div>
      <Button variant="glass" className="relative z-10 w-full max-w-[280px]" onClick={cancelBump}>
        {t("common.cancel")}
      </Button>
    </div>
  );
}

// The size of a stage in CSS pixels. It follows the stage when the window changes size (a PC) or the phone turns, so the
// cards stay where they belong. Measured before the first paint, so nothing is drawn at the wrong size.
const PHONE = { w: 390, h: 844 };
function useStageSize(ref: RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState(PHONE);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setSize((cur) => (cur.w === w && cur.h === h ? cur : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// The match, in four beats. The two cards fly in from either edge and meet in the middle. The meeting gives a little,
// throws a soft flash and rings out from the seam. The other person's card then glides down under its banner, the
// banner drops in from the top, and the name and the choice to save settle in. Reduced motion goes straight to the end.
type Beat = "meet" | "impact" | "merge" | "reveal";

function Match({ me, them, onSave, onLater }: { me: User; them: User; onSave: () => void; onLater: () => void }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [timed, setTimed] = useState<Beat>("meet");
  // Under reduced motion the match is shown at its last beat straight away.
  const beat: Beat = reduce ? "reveal" : timed;
  // The cards travel across the stage, so they need its size, and it follows the window.
  const stage = useRef<HTMLDivElement>(null);
  const box = useStageSize(stage);

  useEffect(() => {
    if (reduce) return;
    const timers = [
      window.setTimeout(() => {
        setTimed("impact");
        haptic("rigid");
      }, IMPACT_MS),
      window.setTimeout(() => setTimed("merge"), MERGE_MS),
      window.setTimeout(() => setTimed("reveal"), REVEAL_MS),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [reduce]);

  const half = AVATAR / 2;
  // Off the edge of the phone, where each card starts.
  const start = box.w / 2 + AVATAR;
  // On the poster the photo sits at 40% of the phone; the other person's card glides up to it and grows a little.
  const posterY = box.h * 0.4;
  const drop = posterY - box.h / 2;
  const posterSize = AVATAR * POSTER_SCALE;
  const revealed = beat === "reveal";

  // Mine comes in from the left, stops at the seam, gives, then dissolves into the other card.
  // Each card's whole move is one transform, so the browser runs it on the compositor: smooth even while the poster below
  // is being drawn.
  const at = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;
  const mine =
    beat === "meet"
      ? { transform: at(-half, 0, 1), opacity: 1 }
      : beat === "impact"
        ? { transform: at(-half, 0, 0.92), opacity: 1 }
        : { transform: at(0, 0, 0.7), opacity: 0 };
  const mineMove = beat === "meet" ? fly : beat === "impact" ? give : merge;
  // The other person's card comes in from the right and stays: it is the one that gets saved and then glides down.
  const theirs =
    beat === "meet"
      ? { transform: at(half, 0, 1), opacity: 1 }
      : beat === "impact"
        ? { transform: at(half, 0, 0.92), opacity: 1 }
        : beat === "merge"
          ? { transform: at(0, 0, 1), opacity: 1 }
          : { transform: at(0, drop, POSTER_SCALE), opacity: 1 };
  const theirsMove = beat === "meet" ? fly : beat === "impact" ? give : beat === "merge" ? merge : glide;

  return (
    <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden [container-type:size]">
      {/* The other person's contact poster breaks into tiles behind everything else, and settles into place. */}
      <PosterReveal person={them} w={box.w} h={box.h} open={revealed} reduce={reduce} />

      {/* The ripples that go out from the seam when the cards touch. */}
      {!reduce &&
        beat !== "meet" &&
        [0, 1].map((i) => (
          <motion.span
            key={i}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-[140cqmax] rounded-full border-2 border-foreground/35"
            style={{ marginLeft: "-70cqmax", marginTop: "-70cqmax" }}
            initial={{ transform: "scale(0.15)", opacity: 0.9 }}
            animate={{ transform: "scale(1.05)", opacity: 0 }}
            transition={{ duration: 1.1, delay: i * 0.14, ease: EASE }}
          />
        ))}

      {/* The soft flash at the moment of contact, which then fades away. */}
      {!reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-[90cqmax] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255),rgb(255_255_255/0))] dark:bg-[radial-gradient(closest-side,rgb(255_255_255/0.4),rgb(255_255_255/0))]"
          style={{ marginLeft: "-45cqmax", marginTop: "-45cqmax" }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={beat === "impact" ? { opacity: 0.85, scale: 1 } : { opacity: 0, scale: 1.25 }}
          transition={beat === "impact" ? { duration: 0.14, ease: "easeOut" } : { duration: 0.7, ease: EASE }}
        />
      )}

      <motion.div
        aria-hidden
        className="absolute top-1/2 left-1/2 rounded-full ring-[6px] ring-background"
        style={{ marginLeft: -half, marginTop: -half }}
        initial={reduce ? false : { transform: at(-start, 0, 0.8), opacity: 0 }}
        animate={mine}
        transition={mineMove}
      >
        <Avatar name={me.name} hue={me.hue} photo={me.photo} size={AVATAR} />
      </motion.div>
      <motion.div
        aria-hidden
        className="absolute top-1/2 left-1/2 rounded-full ring-[5px] ring-white/80 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)]"
        style={{ marginLeft: -half, marginTop: -half }}
        initial={reduce ? false : { transform: at(start, 0, 0.8), opacity: 0 }}
        animate={theirs}
        transition={theirsMove}
      >
        <Avatar name={them.name} hue={them.hue} photo={them.photo} size={AVATAR} />
      </motion.div>

      {revealed && (
        <div className="absolute inset-x-6 text-center text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.4)]" style={{ top: posterY + posterSize / 2 + 20 }}>
          <Rise>
            <p dir="auto" className="text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] break-words">
              {them.name}
            </p>
          </Rise>
          <Rise delay={0.08}>
            <p dir="ltr" className="mt-1.5 text-[16px] text-white/80">
              @{them.handle}
            </p>
          </Rise>
          {them.about && (
            <Rise delay={0.14}>
              <p dir="auto" className="mx-auto mt-3 line-clamp-2 max-w-[28ch] text-[15px] leading-snug text-white/85">
                {them.about}
              </p>
            </Rise>
          )}
        </div>
      )}
      {revealed && (
        <motion.div
          className="glass absolute inset-x-4 bottom-4 flex flex-col items-center gap-1 rounded-[30px] p-2.5"
          initial={reduce ? false : { transform: "translateY(110px)", opacity: 0 }}
          animate={{ transform: "translateY(0px)", opacity: 1, transitionEnd: { transform: "none" } }}
          transition={{ ...glide, delay: 0.28 }}
        >
          <Button className="h-[52px] w-full" onClick={onSave}>
            {t("settings.bump.save")}
          </Button>
          <button type="button" onClick={onLater} className="focus-inset h-11 w-full rounded-[22px] text-[15px] font-medium text-foreground/85 transition-colors hover:text-foreground">
            {t("settings.bump.notNow")}
          </button>
        </motion.div>
      )}
    </div>
  );
}

// Saved: the other person's poster, their photo with a tick drawn on it and one ripple out from it. The sheet closes by itself.
function Saved({ person }: { person: User }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const box = useStageSize(stage);
  useEffect(() => {
    haptic("success");
  }, []);
  return (
    <div ref={stage} className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-6 pb-[24%] text-center text-white [text-shadow:0_2px_18px_rgb(0_0_0/0.4)]">
      <PosterReveal person={person} w={box.w} h={box.h} open instant reduce={reduce} />
      <motion.div
        className="relative z-10 rounded-full ring-[5px] ring-white/80 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)]"
        initial={reduce ? false : { transform: "scale(0.86)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={glide}
      >
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/70"
            initial={{ transform: "scale(1)", opacity: 0.9 }}
            animate={{ transform: "scale(2.6)", opacity: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.05 }}
          />
        )}
        <Avatar name={person.name} hue={person.hue} photo={person.photo} size={132} />
        <motion.span
          aria-hidden
          className="metal absolute right-0 bottom-0 grid size-11 place-items-center rounded-full ring-[4px] ring-background"
          initial={reduce ? false : { transform: "scale(0)" }}
          animate={{ transform: "scale(1)" }}
          transition={{ type: "spring", stiffness: 600, damping: 22, mass: 0.6, delay: 0.22 }}
        >
          <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5 9.5 17 19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.36 }} />
          </svg>
        </motion.span>
      </motion.div>
      <Rise delay={0.3} className="relative z-10 mt-7">
        <p role="status" className="text-[26px] font-semibold tracking-[-0.02em]">
          {t("settings.bump.saved")}
        </p>
      </Rise>
    </div>
  );
}

// The last screens (no match, or something went wrong): a phone, one line, and one button.
function Stopped({ line, action }: { line: string; action: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <motion.span
        aria-hidden
        initial={reduce ? false : { transform: "scale(0.7)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={glide}
        className="glass grid size-[104px] place-items-center rounded-full text-muted-foreground"
      >
        <Smartphone size={34} strokeWidth={1.5} />
      </motion.span>
      <Rise delay={0.08}>
        <p role="status" className="max-w-[22ch] text-[24px] leading-snug font-bold tracking-[-0.02em]">
          {line}
        </p>
      </Rise>
      <Rise delay={0.16}>{action}</Rise>
    </div>
  );
}
