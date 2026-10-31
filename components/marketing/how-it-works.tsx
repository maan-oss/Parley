"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowRight, EyeOff, Lock, Server } from "lucide-react";
import { cn } from "@/lib/cn";
import { PRIVACY_NOT_YET, SIGN_IN_HREF } from "./content";
import { useMedia } from "./motion-kit";

// One message, followed from the phone that wrote it to the phone that opens it. Every line is a claim the app makes
// elsewhere on the site (see content.ts); nothing is added here.
const STEPS = [
  {
    title: "Your text waits on your phone",
    body: "A message that hasn't been sent stays on your device, even across a reload. Nothing leaves it yet.",
  },
  {
    title: "Sealed for every device in the chat",
    body: "Each message is sealed separately for every device in the chat, your own devices included. Photos, videos, voice notes and documents get a key of their own.",
  },
  {
    title: "The server carries it, and can't read it",
    body: "It knows who is in the chat, when the message was sent and how large each file is. It never receives the words of a text, or a photo's bytes.",
  },
  {
    title: "Only the devices in the chat can open it",
    body: "Each device opens its own copy. A view-once photo or video opens once, then reads Opened.",
  },
] as const;

const PLACES = ["Your phone", "Server", "Their phone"] as const;
// The card's turn for each step: it shows the front, then the back (the server's view), then the front again.
const TURN = [0, 0, 180, 360] as const;
const SEAL = "4fQ9·Lk2m·7Zr3·Vb8w";
const ease = [0.22, 1, 0.36, 1] as const;

function stepAt(progress: number) {
  return progress < 0.25 ? 0 : progress < 0.5 ? 1 : progress < 0.75 ? 2 : 3;
}

function placeOf(step: number) {
  return [0, 0, 1, 2][step];
}

// The three places a message passes through, lit up as the story reaches each one.
function Route({ active }: { active: number }) {
  return (
    <ol aria-label="Where the message is" className="flex items-center gap-1.5 lg:gap-2">
      {PLACES.map((place, i) => (
        <li key={place} className="flex items-center gap-1.5 lg:gap-2">
          <span
            aria-current={i === active ? "step" : undefined}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-[background-color,color] duration-500 lg:px-3.5 lg:text-[13.5px]",
              i <= active ? "metal text-[var(--metal-text)]" : "glass text-muted-foreground",
            )}
          >
            {place}
          </span>
          {i < PLACES.length - 1 ? <span aria-hidden className={cn("h-px w-3 transition-colors duration-500 lg:w-5", i < active ? "bg-[var(--foreground)]" : "bg-[var(--glass-line)]")} /> : null}
        </li>
      ))}
    </ol>
  );
}

function FrontFace({ step, large }: { step: number; large: boolean }) {
  const theirs = step === 3;
  const sealed = step === 1 || step === 2;
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-semibold text-[var(--foreground)]" style={{ background: "linear-gradient(160deg,#e4e4ea,#b9b9c3)" }}>
          BC
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-semibold">Book club</p>
          <p className="truncate text-[12px] text-muted-foreground">{theirs ? "Maya’s phone" : sealed ? "Sealed on your phone" : "Your phone"}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-2.5">
        <div className="flex justify-start">
          <p className={cn("max-w-[88%] rounded-[20px] rounded-bl-[6px] bg-[var(--bubble-in)] px-4 py-2.5 leading-snug text-[var(--foreground)]", large ? "text-[14.5px]" : "text-[13px]")}>
            Who’s bringing the cake?
          </p>
        </div>
        <div className={cn("flex", theirs ? "justify-start" : "justify-end")}>
          <div
            className={cn(
              "max-w-[88%] rounded-[20px] px-4 py-3 leading-snug",
              large ? "text-[15.5px]" : "text-[13.5px]",
              theirs ? "rounded-bl-[6px] bg-[var(--bubble-in)] text-[var(--foreground)]" : "rounded-br-[6px] bg-[var(--bubble-out)] text-[var(--bubble-out-text)]",
            )}
          >
            {sealed ? (
              <span className="flex items-center gap-2">
                <Lock className="size-4 shrink-0" aria-hidden />
                <span className="font-semibold tracking-[0.02em]">{SEAL}</span>
              </span>
            ) : (
              <span>Are we still on for Saturday? I’ll bring the lemon cake.</span>
            )}
            <span className={cn("mt-1.5 block text-right text-[11px]", theirs ? "text-muted-foreground" : "text-[var(--bubble-out-text)]/60")}>17:03{theirs ? "" : " ✓✓"}</span>
          </div>
        </div>
      </div>
    </>
  );
}

function BackFace({ large }: { large: boolean }) {
  const rows: [string, string, boolean][] = [
    ["Chat", "Book club · 6 members", false],
    ["Sent", "Saturday, 17:03", false],
    ["Body", "Sealed for each device", false],
    ["Words", "Never received", true],
  ];
  return (
    <>
      <div className="flex items-center gap-2.5 text-[14px] font-semibold">
        <Server className="size-4" aria-hidden />
        On the server
      </div>
      <dl className="mt-3 divide-y divide-[var(--glass-line)]">
        {rows.map(([label, value, hidden]) => (
          <div key={label} className={cn("flex items-center justify-between gap-4", large ? "py-3.5" : "py-2.5")}>
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className={cn("flex items-center gap-1.5 font-semibold", large ? "text-[14.5px]" : "text-[13px]")}>
              {hidden ? <EyeOff className="size-3.5" aria-hidden /> : null}
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className={cn("mt-auto leading-relaxed text-muted-foreground", large ? "text-[13px]" : "text-[12px]")}>It knows who is in the chat, when it was sent and how large each file is.</p>
    </>
  );
}

// The message card. Its front and back are two faces of one object, turned by `rotate`.
function JourneyCard({ rotate, step, large }: { rotate: MotionValue<number>; step: number; large: boolean }) {
  const face = "absolute inset-0 flex flex-col rounded-[30px] border border-[var(--glass-line)] shadow-[inset_0_1px_0_var(--glass-edge),0_30px_60px_-30px_rgb(31_29_26/0.45)] [backface-visibility:hidden]";
  return (
    <div className={cn("relative mx-auto [perspective:1600px]", large ? "h-[25rem] w-[min(420px,100%)]" : "h-[15.5rem] w-[min(300px,80vw)]")}>
      <motion.div style={{ rotateY: rotate, transformStyle: "preserve-3d" }} className="relative h-full w-full">
        <div className={cn(face, "gap-4 bg-[var(--card)]", large ? "p-6" : "p-4")}>
          <FrontFace step={step} large={large} />
        </div>
        <div className={cn(face, "gap-3 bg-[var(--muted)] [transform:rotateY(180deg)]", large ? "p-6" : "p-4")}>
          <BackFace large={large} />
        </div>
      </motion.div>
    </div>
  );
}

function Caption({ step, large }: { step: number; large: boolean }) {
  const current = STEPS[step];
  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }}>
          <h2 className={cn("font-bold tracking-[-0.045em] text-balance", large ? "text-[clamp(2.3rem,3.6vw,3.5rem)] leading-[1.02]" : "text-[26px] leading-[1.08]")}>{current.title}</h2>
          <p className={cn("text-muted-foreground", large ? "mt-6 max-w-[30rem] text-[17.5px] leading-[1.65]" : "mt-3 text-[15.5px] leading-relaxed")}>{current.body}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// The scroll story. The page is tall; the stage inside it sticks to the top while the reader scrolls through.
function Story() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => setStep(stepAt(value)));
  // The turn happens at the seam between steps, so the card is edge-on at the moment the words change.
  const turn = useTransform(scrollYProgress, [0, 0.4, 0.6, 0.7, 0.9, 1], [0, 0, 180, 180, 360, 360]);
  const rotate = useSpring(turn, { stiffness: 120, damping: 26, mass: 0.8 });

  return (
    <div ref={ref} className="relative h-[330svh] lg:h-[380svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto hidden w-full max-w-[1180px] grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-center gap-16 px-6 lg:grid">
          <div>
            <Caption step={step} large />
            <div className="mt-12">
              <Route active={placeOf(step)} />
            </div>
          </div>
          <JourneyCard rotate={rotate} step={step} large />
        </div>

        <div className="flex h-full flex-col items-center justify-center gap-6 px-5 pt-20 pb-8 lg:hidden">
          <Route active={placeOf(step)} />
          <JourneyCard rotate={rotate} step={step} large={false} />
          <div className="w-full max-w-[400px]">
            <Caption step={step} large={false} />
            <div className="mt-6 grid grid-cols-4 gap-1.5" aria-hidden>
              {STEPS.map((_, i) => (
                <span key={i} className={cn("h-1 rounded-full transition-colors duration-500", i <= step ? "bg-[var(--foreground)]" : "bg-[var(--muted)]")} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The same four steps for readers who turn motion off: no pinning and no turning, each step laid out in order.
function StaticStep({ index }: { index: number }) {
  const rotate = useMotionValue<number>(TURN[index]);
  const step = STEPS[index];
  return (
    <article className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
      <div>
        <h2 className="text-[clamp(2.1rem,3.4vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">{step.title}</h2>
        <p className="mt-5 max-w-[30rem] text-[17px] leading-[1.65] text-muted-foreground">{step.body}</p>
        <div className="mt-8">
          <Route active={placeOf(index)} />
        </div>
      </div>
      <div>
        <JourneyCard rotate={rotate} step={index} large={false} />
      </div>
    </article>
  );
}

function StaticSteps() {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-24 px-5">
      {STEPS.map((_, i) => (
        <StaticStep key={i} index={i} />
      ))}
    </div>
  );
}

export function HowItWorks() {
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  return (
    <>
      <section aria-labelledby="how-title" className="px-5 pt-20 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1
            id="how-title"
            className="max-w-[15ch] text-[clamp(2.7rem,11vw,3.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:text-[clamp(3.6rem,6vw,5.8rem)]"
          >
            How a message travels.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[18px]">
            Parley seals your text and files on your phone before they leave it. Scroll to follow one message from the phone that wrote it to the phone that opens it.
          </p>
        </div>
      </section>

      <section aria-label="One message, step by step" className="pt-16 lg:pt-24">
        {reduce ? <StaticSteps /> : <Story />}
      </section>

      <section aria-labelledby="gaps-title" className="px-5 pt-28 md:pt-40">
        <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <h2 id="gaps-title" className="text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">
              What isn’t covered yet.
            </h2>
            <p className="mt-5 max-w-[28rem] text-[17px] leading-relaxed text-muted-foreground">
              These parts aren’t end-to-end encrypted yet, so the server can read them.
            </p>
          </div>
          <ul className="divide-y divide-[var(--glass-line)] border-y border-[var(--glass-line)]">
            {PRIVACY_NOT_YET.map((item) => (
              <li key={item} className="py-5 text-[17px] leading-snug font-medium lg:text-[18px]">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="recovery-title" className="px-5 pt-20 md:pt-28">
        <div className="mx-auto max-w-[1180px] rounded-[32px] bg-[var(--muted)] px-7 py-12 md:px-14 md:py-16 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <h2 id="recovery-title" className="text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.04] font-bold tracking-[-0.045em] text-balance">
            Forgot your password?
          </h2>
          <div className="mt-6 lg:mt-0">
            <p className="text-[17px] leading-relaxed">
              Use the recovery code shown when you made the account. Using it sets a new password and signs out every other device.
            </p>
            <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">Without the password and the code, the account can’t be recovered.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={SIGN_IN_HREF}
                className="metal inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-[16px] font-semibold transition-[transform,filter] duration-200 hover:brightness-110 active:scale-[0.98]"
              >
                Get started
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/privacy" className="glass inline-flex h-13 items-center justify-center rounded-full px-6 text-[16px] font-semibold">
                Privacy details
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
