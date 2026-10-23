"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowRight, Bookmark, Copy, Plus, Search, Settings } from "lucide-react";
import { cn } from "@/lib/cn";
import { SIGN_IN_HREF } from "./content";
import { Tilt } from "./motion-kit";

// Each device has its own steps. They are the steps the platform notes on the home page describe, nothing more.
const DEVICES = [
  {
    id: "iphone",
    label: "iPhone",
    hint: "Home Screen app",
    steps: [
      "Open Parley in Safari.",
      "Tap the Share button, then Add to Home Screen.",
      "Open Parley from your Home Screen and sign in.",
    ],
    note: "Alerts work once Parley is on the Home Screen. iPhone alerts need iOS 16.4 or later.",
  },
  {
    id: "android",
    label: "Android",
    hint: "Browser or Home Screen",
    steps: [
      "Open Parley in Chrome or another Android browser.",
      "Open the browser menu and choose Add to Home screen.",
      "Open Parley from your Home Screen, and allow alerts when it asks.",
    ],
    note: "The Android app is the same code in its own window. It isn’t in a store yet, so the browser route is the one to use.",
  },
  {
    id: "computer",
    label: "Computer",
    hint: "Any modern browser",
    steps: [
      "Open Parley in Chrome, Edge, Firefox or Safari.",
      "Create an account, or sign in. Keep the recovery code somewhere safe.",
      "Allow alerts when Parley asks. They work with Parley closed in Chrome, Edge and Firefox.",
    ],
    note: "Nothing to install to start. Your chats are the same on every device you sign in on.",
  },
] as const;

type DeviceId = (typeof DEVICES)[number]["id"];
const ease = [0.22, 1, 0.36, 1] as const;

// A phone with the one menu row the steps point at lit up. The menus are drawn, not copied from any system.
function PhoneMock({ variant }: { variant: "iphone" | "android" }) {
  return (
    <div aria-hidden className="metal relative mx-auto w-[min(270px,72vw)] rounded-[44px] p-[9px]">
      <div className="relative flex h-[500px] flex-col overflow-hidden rounded-[36px] bg-[var(--background)]">
        <div className="flex items-center gap-2.5 border-b border-[var(--glass-line)] px-4 pt-9 pb-3">
          <span className="grid size-9 place-items-center rounded-[11px] text-[12px] font-bold text-[var(--metal-text)] metal">P</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold">Parley</p>
            <p className="truncate text-[11.5px] text-muted-foreground">Opened in your browser</p>
          </div>
        </div>
        <div className="flex flex-1 flex-col justify-end">
          {variant === "iphone" ? (
            <div className="rounded-t-[26px] border-t border-[var(--glass-line)] bg-[var(--card)] px-4 pt-3 pb-6 shadow-[0_-18px_40px_-20px_rgb(0_0_0/0.25)]">
              <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-[var(--glass-line)]" />
              <div className="flex flex-col gap-1 text-[14px]">
                <span className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-muted-foreground">
                  <Copy className="size-4" /> Copy
                </span>
                <span className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-muted-foreground">
                  <Search className="size-4" /> Find on Page
                </span>
                <span className="flex items-center gap-3 rounded-xl bg-[var(--foreground)] px-2.5 py-2.5 font-semibold text-[var(--background)]">
                  <Plus className="size-4" /> Add to Home Screen
                </span>
              </div>
            </div>
          ) : (
            <div className="px-3 pb-5">
              <div className="ml-auto w-[78%] rounded-2xl border border-[var(--glass-line)] bg-[var(--card)] p-1.5 text-[13.5px] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.3)]">
                <span className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-muted-foreground">
                  <Plus className="size-4" /> New tab
                </span>
                <span className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-muted-foreground">
                  <Bookmark className="size-4" /> Bookmarks
                </span>
                <span className="flex items-center gap-2.5 rounded-xl bg-[var(--muted)] px-2.5 py-2 font-semibold">
                  <Plus className="size-4" /> Add to Home screen
                </span>
                <span className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-muted-foreground">
                  <Settings className="size-4" /> Settings
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// A browser window with Parley's front page in it, for the computer steps.
function BrowserMock() {
  return (
    <div aria-hidden className="w-[min(480px,80vw)] overflow-hidden rounded-[22px] border border-[var(--glass-line)] bg-[var(--card)] shadow-[0_40px_80px_-40px_rgb(31_29_26/0.5)]">
      <div className="flex items-center gap-3 border-b border-[var(--glass-line)] bg-[var(--muted)] px-4 py-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#c9c9d1]" />
          <span className="size-2.5 rounded-full bg-[#c9c9d1]" />
          <span className="size-2.5 rounded-full bg-[#c9c9d1]" />
        </span>
        <span className="flex h-7 flex-1 items-center gap-2 rounded-full bg-[var(--card)] px-3 text-[12.5px] text-muted-foreground">
          <Search className="size-3.5" /> Parley
        </span>
      </div>
      <div className="flex flex-col gap-5 p-7">
        <p className="text-[24px] leading-tight font-bold tracking-[-0.03em]">Say it to your friends.</p>
        <p className="text-[14px] leading-relaxed text-muted-foreground">Chats, groups, calls and statuses in one messenger.</p>
        <div className="flex gap-2">
          <span className="metal inline-flex h-10 items-center rounded-full px-5 text-[14px] font-semibold text-[var(--metal-text)]">Get started</span>
          <span className="glass inline-flex h-10 items-center rounded-full px-5 text-[14px] font-semibold">Sign in</span>
        </div>
      </div>
    </div>
  );
}

function Stage({ id }: { id: DeviceId }) {
  return (
    <div className="grid min-h-[30rem] place-items-center rounded-[40px] bg-[var(--muted)] p-8 lg:min-h-[38rem] [perspective:1600px]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={id}
          initial={{ opacity: 0, rotateY: -24, y: 16 }}
          animate={{ opacity: 1, rotateY: 0, y: 0 }}
          exit={{ opacity: 0, rotateY: 22, y: -10 }}
          transition={{ duration: 0.6, ease }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {id === "computer" ? <BrowserMock /> : <PhoneMock variant={id} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// One set of content, two arrangements. On a wide screen the devices are a list on the left, the steps sit under them,
// and the device turns beside them. On a phone the devices are a control across the top, the device follows, then the
// steps.
export function GetPage() {
  const [index, setIndex] = useState(0);
  const device = DEVICES[index];
  return (
    <>
      <section aria-labelledby="get-title" className="px-5 pt-20 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1
            id="get-title"
            className="max-w-[16ch] text-[clamp(2.7rem,11vw,3.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:text-[clamp(3.6rem,6vw,5.8rem)]"
          >
            Get Parley on the device you use.
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[18px]">
            There is no store app to download. Parley runs in a browser, and it can live on your Home Screen like one.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-12 grid max-w-[1180px] gap-10 px-5 lg:mt-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-x-20 lg:gap-y-12">
        <div role="group" aria-label="Choose a device" className="grid grid-cols-3 gap-2 lg:col-start-1 lg:row-start-1 lg:grid-cols-1 lg:gap-3">
          {DEVICES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "flex flex-col items-start rounded-[22px] px-4 py-4 text-left transition-[background-color,color,box-shadow] duration-300 lg:px-6 lg:py-6",
                i === index ? "metal text-[var(--metal-text)]" : "glass text-foreground hover:bg-[var(--muted)]",
              )}
            >
              <span className="text-[16px] font-semibold lg:text-[22px] lg:tracking-[-0.02em]">{item.label}</span>
              <span className={cn("mt-1 hidden text-[14.5px] lg:block", i === index ? "text-[var(--metal-text)]/70" : "text-muted-foreground")}>{item.hint}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <Tilt max={4}>
            <Stage id={device.id} />
          </Tilt>
        </div>

        <div className="lg:col-start-1 lg:row-start-2" aria-live="polite">
          <ol className="flex flex-col gap-5">
            {device.steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="glass grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-semibold">{i + 1}</span>
                <p className="pt-1.5 text-[17px] leading-relaxed lg:text-[18px]">{step}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-[22px] bg-[var(--muted)] p-5 text-[15px] leading-relaxed text-muted-foreground">{device.note}</p>
        </div>
      </div>

      <section aria-labelledby="browsers-title" className="px-5 pt-24 md:pt-36">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <h2 id="browsers-title" className="text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">
              Any browser works.
            </h2>
            <p className="mt-5 max-w-[28rem] text-[17px] leading-relaxed text-muted-foreground">
              There is nothing to install to start. Alerts when Parley is closed depend on the browser, and the notes above say which ones.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-x-8 divide-y divide-[var(--glass-line)] border-y border-[var(--glass-line)] sm:grid-cols-2">
            {["Chrome", "Edge", "Firefox", "Safari", "Android browsers"].map((name) => (
              <li key={name} className="py-5 text-[18px] font-semibold tracking-[-0.02em]">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Next steps" className="px-5 pt-24 md:pt-32">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 sm:flex-row sm:items-center">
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
      </section>
    </>
  );
}
