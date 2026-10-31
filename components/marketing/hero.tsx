"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { ArrowRight, Eye, KeyRound, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import Grainient from "./vendor/react-bits/Grainient";
import GradientText from "./vendor/react-bits/GradientText";
import { HERO_ROTATE, SIGN_IN_HREF } from "./content";
import { ChatCard, ChatWindow } from "./conversation";
import { Tilt, useMedia } from "./motion-kit";

export { useMedia };

// The field behind the hero. On a wide screen with motion allowed it is the WebGL grain in white. Everywhere else it
// is a still gradient, which costs nothing to draw.
function HeroField() {
  const wide = useMedia("(min-width: 1024px)");
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      {wide && !reduce ? (
        <Grainient
          colors={["#ffffff", "#f1f1f3", "#e4e4e8", "#d6d6dc"]}
          type="radial"
          speed={0.28}
          flow={0.55}
          scale={1.1}
          softness={0.9}
          grainAmount={0.05}
          grainSize={1.1}
          contrast={1.05}
          saturation={0}
          interactive={false}
          intro
          lightMode
          className="absolute inset-0"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_78%_18%,#f1f1f3_0%,transparent_60%),radial-gradient(70%_60%_at_12%_90%,#e4e4e8_0%,transparent_65%),var(--background)]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--background)]" />
    </div>
  );
}

const WORD_TONES = ["#3a3a40", "#0b0b0c", "#8c8c93", "#55555c", "#1d1d21"];

// Each word sits in the same grid cell, so the headline never changes height as the word turns over.
function RotatingWord() {
  const [index, setIndex] = useState(0);
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % HERO_ROTATE.length), 2800);
    return () => window.clearInterval(timer);
  }, [reduce]);
  return (
    <span className="relative grid">
      {HERO_ROTATE.map((word, i) => (
        <span
          key={word}
          aria-hidden={i !== index}
          className={cn(
            "col-start-1 row-start-1 transition-[opacity,transform,filter] duration-700 ease-out",
            i === index ? "translate-y-0 opacity-100 blur-0" : "pointer-events-none translate-y-[0.3em] opacity-0 blur-[3px]",
          )}
        >
          <GradientText colors={WORD_TONES} animationSpeed={7}>{word}</GradientText>
        </span>
      ))}
    </span>
  );
}

const ease = [0.22, 1, 0.36, 1] as const;

// The words and the call to action. The same text on both layouts; the sizes and the stacking change.
function Words({ id }: { id: string }) {
  return (
    <div>
      <p className="glass inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-3 text-[13px] font-medium lg:text-[13.5px]">
        <Lock className="size-3.5 shrink-0" aria-hidden />
        Messages, files and calls are end-to-end encrypted
      </p>
      <h1
        id={id}
        className="mt-6 text-[clamp(2.9rem,12vw,3.6rem)] leading-[0.96] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:mt-8 lg:text-[clamp(3.4rem,5.2vw,5.6rem)]"
      >
        <span className="block">Say it to</span>
        <RotatingWord />
      </h1>
      <p className="mt-6 max-w-[34rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[clamp(1.05rem,1.4vw,1.25rem)]">
        Chats, groups, calls and statuses in one messenger. It runs in any modern browser, on your phone or your computer.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-10">
        <Link
          href={SIGN_IN_HREF}
          className="metal inline-flex h-14 items-center justify-center gap-2 rounded-full px-7 text-[16px] font-semibold transition-[transform,filter] duration-200 hover:brightness-110 active:scale-[0.98]"
        >
          Get started
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <a href="#features" className="glass inline-flex h-14 items-center justify-center rounded-full px-6 text-[16px] font-semibold transition-transform duration-200 active:scale-[0.98]">
          See what&apos;s inside
        </a>
      </div>
      <p className="mt-5 max-w-[30rem] text-[14px] leading-relaxed text-muted-foreground">
        Sign-up asks for a name, a username and a password. It also gives you a recovery code to keep.
      </p>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // A soft light follows the pointer across the hero, on a mouse only. It writes CSS variables, so it never re-renders.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
      el.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
      el.style.setProperty("--spot-o", "1");
    };
    const leave = () => el.style.setProperty("--spot-o", "0");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section ref={ref} id="top" className="relative isolate overflow-hidden">
      <HeroField />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-[5] opacity-[var(--spot-o,0)] transition-opacity duration-500"
        style={{ background: "radial-gradient(520px circle at var(--spot-x,50%) var(--spot-y,40%), rgb(255 255 255 / 0.55), transparent 60%)" }}
      />

      {/* Wide screens: the words on the left, and the web app on the right, ready to use. */}
      <div className="mx-auto hidden max-w-[1280px] grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] items-center gap-14 px-6 pt-36 pb-28 lg:grid">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <Words id="hero-title" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease }} className="relative">
          <Tilt max={4}>
            <ChatWindow />
          </Tilt>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease }}
            aria-hidden
            className="glass absolute -top-14 right-10 flex items-center gap-2.5 rounded-2xl py-2.5 pr-4 pl-3 text-[13.5px] font-semibold"
          >
            <KeyRound className="size-4" aria-hidden />
            Signed in with a passkey
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease }}
            aria-hidden
            className="glass absolute -left-10 bottom-24 flex items-center gap-2.5 rounded-2xl py-2.5 pr-4 pl-3 text-[13.5px] font-semibold"
          >
            <Eye className="size-4" aria-hidden />
            Opened · view once
          </motion.div>
        </motion.div>
      </div>

      {/* Phones and tablets: the words, then one chat to try straight away. */}
      <div className="px-5 pt-28 pb-16 lg:hidden">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <Words id="hero-title-phone" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }} className="mt-14">
          <ChatCard />
        </motion.div>
      </div>
    </section>
  );
}
