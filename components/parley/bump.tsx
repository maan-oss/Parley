"use client";

// Bump to share: touch two phones together with Parley open on both, and each gets the other's contact card. Each phone feels
// the knock (bump-motion.ts), silently, the server pairs them (lib/server/bump.ts), and this sheet shows each step. Saving
// the card puts them in the chat list too.
//
// The motion follows iPhone's NameDrop between two phones touching top to top: light where they met, a wave of it down the
// screen, and the other person's card growing out of it (Match, below).
//
// The screens take the whole phone and say as little as they can: a moving picture, one line, and one or two buttons.
import { Fragment, useEffect, useRef, type ReactNode } from "react";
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
import { Avatar, Button, EASE, settleSpring, sheetSpring, useIsComputer, useLayer, useMounted } from "./ui";
import { posterTone } from "./banner-tone";
import { RainbowEdge } from "./rainbow-edge";
import { cn } from "@/lib/cn";

// A picture or a screen settling into place.
const glide: Transition = { type: "spring", stiffness: 180, damping: 28, mass: 1 };

// The button on the account page, on a phone or a tablet: bump to share is not offered on a computer. The sheet opens over
// whatever screen is showing (on a tablet, a card in the middle of the screen).
export function BumpButton() {
  const { t } = useI18n();
  const desktop = useIsComputer();
  if (desktop) return null;
  return (
    <Button variant="glass" className="w-full" onClick={() => void startBump()}>
      {t("settings.bump.open")}
    </Button>
  );
}

// The sheet. Mounted once, so a match reaches the phone wherever it is. Never shown on a computer; a tablet is shown it.
export function BumpSheet() {
  const p = usePhase();
  const { state } = useApp();
  const { t, errorText } = useI18n();
  const mounted = useMounted();
  const desktop = useIsComputer();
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

  // A window grown to a computer's width (on a computer) while a phone listens stops listening (the microphone and the tone with it).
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

// The match, as two iPhones touching top to top show it with NameDrop. Where the phones met, at the top, light blooms; the
// edge of the screen lights from there down both sides; a wave of it runs down the screen, lifting what it passes over,
// while this phone's own picture sinks back out of focus. Out of the light at the top the other person's card grows down,
// soft and bright at first and coming sharp as it reaches its size, with a ring of colour round its edge that fades once it
// has landed (rainbow-edge.tsx): their poster, their picture large, their name big over two lines, their username. Then the
// two choices rise under it. Reduced motion shows the card as it ends.
function splitName(name: string): string[] {
  const space = name.indexOf(" ");
  return space > 0 ? [name.slice(0, space), name.slice(space + 1)] : [name];
}

function ContactCard({ person, badge, still = false }: { person: User; badge?: ReactNode; still?: boolean }) {
  const lines = splitName(person.name);
  const ground = person.banner ? `linear-gradient(to bottom, rgb(0 0 0 / 0.22), transparent 32%, rgb(0 0 0 / 0.12) 52%, rgb(0 0 0 / 0.62)), url(${JSON.stringify(person.banner)}) center / cover` : posterTone(person.hue);
  return (
    <div className={cn("bump-card-stage relative flex min-h-0 flex-1", still && "bump-still")}>
      <RainbowEdge kind="bump" />
      <div className="bump-card relative isolate flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-[44px] px-6 text-center text-white" style={{ background: ground }}>
        <div className="bump-in relative rounded-full shadow-[0_22px_46px_-18px_rgb(0_0_0/0.5)] ring-[5px] ring-white/35" style={{ animationDelay: "330ms" }}>
          <Avatar name={person.name} hue={person.hue} photo={person.photo} size={148} />
          {badge}
        </div>
        <p dir="auto" className="bump-in mt-6 max-w-full text-[38px] leading-[1.04] font-extrabold tracking-[-0.03em] [text-shadow:0_2px_18px_rgb(0_0_0/0.18)]" style={{ animationDelay: "400ms" }}>
          {/* Two lines on screen, one name to a screen reader (and to a copy): the space between them is kept. */}
          {lines.map((line, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="block truncate">{line}</span>
            </Fragment>
          ))}
        </p>
        <p className="bump-in mt-2.5 text-[16px] font-medium text-white/80" style={{ animationDelay: "450ms" }}>
          <bdi dir="ltr">@{person.handle}</bdi>
        </p>
        {person.about && (
          <p dir="auto" className="bump-in mx-auto mt-3 line-clamp-2 max-w-[28ch] text-[15px] leading-snug text-white/85" style={{ animationDelay: "500ms" }}>
            {person.about}
          </p>
        )}
      </div>
    </div>
  );
}

function Match({ me, them, onSave, onLater }: { me: User; them: User; onSave: () => void; onLater: () => void }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  // The knock is felt as the light comes, and again, lightly, as the card lands.
  useEffect(() => {
    if (reduce) return;
    haptic("rigid");
    const id = window.setTimeout(() => haptic("light"), 640);
    return () => window.clearTimeout(id);
  }, [reduce]);
  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden px-3 pt-3 pb-4 [container-type:size]", reduce && "bump-still")}>
      {/* This phone's own picture, where it waited: it sinks back out of focus under the light. */}
      <div aria-hidden className="bump-behind pointer-events-none absolute inset-0 grid place-items-center">
        <div className="rounded-full ring-[6px] ring-background">
          <Avatar name={me.name} hue={me.hue} photo={me.photo} size={112} />
        </div>
      </div>
      <span aria-hidden className="bump-edge pointer-events-none absolute inset-0 z-20" />
      <span aria-hidden className="bump-bloom pointer-events-none absolute start-1/2 -top-[22cqw] z-20 h-[60cqw] w-[110cqw] -translate-x-1/2 rtl:translate-x-1/2" />
      <span aria-hidden className="bump-wave pointer-events-none absolute inset-x-0 top-0 z-20 h-[30cqh]" />
      <ContactCard person={them} />
      <div className="bump-in relative z-10 mt-3 flex flex-col items-center gap-1 px-1" style={{ animationDelay: "560ms" }}>
        <button type="button" onClick={onSave} className="focus-light h-[54px] w-full rounded-full bg-white text-[16.5px] font-semibold text-[#1d1b18] shadow-[0_12px_28px_-14px_rgb(0_0_0/0.45)] transition-transform duration-150 active:scale-[0.97] dark:bg-[#f4efe6]">
          {t("settings.bump.save")}
        </button>
        <button type="button" onClick={onLater} className="focus-inset h-11 w-full rounded-[22px] text-[15px] font-medium text-foreground/80 transition-colors hover:text-foreground">
          {t("settings.bump.notNow")}
        </button>
      </div>
    </div>
  );
}

// Saved: the same card where it stood, a tick drawn on its picture, and the words under it. The sheet closes by itself.
function Saved({ person }: { person: User }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  useEffect(() => {
    haptic("success");
  }, []);
  const badge = (
    <motion.span
      aria-hidden
      className="metal absolute -right-1 -bottom-1 grid size-12 place-items-center rounded-full ring-[4px] ring-white/80"
      initial={reduce ? false : { transform: "scale(0)" }}
      animate={{ transform: "scale(1)" }}
      transition={{ type: "spring", stiffness: 600, damping: 22, mass: 0.6, delay: 0.12 }}
    >
      <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 12.5 9.5 17 19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: EASE, delay: 0.26 }} />
      </svg>
    </motion.span>
  );
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-3 pt-3 pb-4">
      <ContactCard person={person} badge={badge} still />
      <Rise delay={0.18} className="relative z-10 flex h-[98px] items-center justify-center">
        <p role="status" className="text-[22px] font-semibold tracking-[-0.02em]">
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
