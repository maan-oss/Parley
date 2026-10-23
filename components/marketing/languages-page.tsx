"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowRight, Clock, MessageSquare, Phone, Search, Settings, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { SIGN_IN_HREF } from "./content";
import { Tilt } from "./motion-kit";

// One language as the preview draws it. The labels are the app's own translations (read by app/languages/page.tsx).
// Chat messages are never translated, so the sample messages stay in English on purpose: that is what the preview
// shows.
export interface LanguagePreview {
  code: string;
  name: string;
  native: string;
  dir: "ltr" | "rtl";
  labels: { chats: string; updates: string; calls: string; settings: string; search: string; newChat: string; starred: string; privacy: string };
}

const RTL_WORDS: Record<number, string> = { 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six" };

const CHATS = [
  { name: "Family", text: "Dinner at mum’s on Sunday?", time: "18:04" },
  { name: "Book club", text: "Moved to the 19th", time: "17:51" },
  { name: "Ben", text: "Sent you the draft", time: "Mon" },
] as const;

// The app's navigation, search and settings heading, drawn in one language. It mirrors when the language reads right to left.
function AppMock({ language }: { language: LanguagePreview }) {
  const L = language.labels;
  const tabs = [
    { label: L.chats, icon: MessageSquare, on: true },
    { label: L.updates, icon: Clock, on: false },
    { label: L.calls, icon: Phone, on: false },
    { label: L.settings, icon: Settings, on: false },
  ];
  return (
    <div
      dir={language.dir}
      lang={language.code}
      aria-label={`${language.name} preview of the app`}
      className="overflow-hidden rounded-[32px] border border-[var(--glass-line)] bg-[var(--card)] text-start shadow-[inset_0_1px_0_var(--glass-edge),0_40px_80px_-44px_rgb(31_29_26/0.5)]"
    >
      <div className="grid grid-cols-4 gap-1 border-b border-[var(--glass-line)] p-2">
        {tabs.map((tab) => (
          <span
            key={tab.label}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center text-[12px] font-semibold leading-tight sm:text-[13px]",
              tab.on ? "bg-[var(--muted)] text-[var(--foreground)]" : "text-muted-foreground",
            )}
          >
            <tab.icon className="size-4" aria-hidden />
            {tab.label}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-2.5 rounded-full bg-[var(--muted)] px-4 py-2.5 text-[14px] text-muted-foreground">
          <Search className="size-4 shrink-0" aria-hidden />
          <span>{L.search}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="metal inline-flex h-9 items-center rounded-full px-4 text-[13.5px] font-semibold text-[var(--metal-text)]">{L.newChat}</span>
          <span className="glass inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium">
            <Star className="size-3.5" aria-hidden />
            {L.starred}
          </span>
        </div>

        <ul className="divide-y divide-[var(--glass-line)]">
          {CHATS.map((chat) => (
            <li key={chat.name} className="flex items-center gap-3 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-[var(--foreground)]" style={{ background: "linear-gradient(160deg,#e4e4ea,#b9b9c3)" }}>
                {chat.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                {/* Messages keep their own direction, as in the app: English stays left to right in an Arabic screen. */}
                <p className="truncate text-[14.5px] font-semibold">
                  <bdi>{chat.name}</bdi>
                </p>
                <p className="truncate text-[13px] text-muted-foreground">
                  <bdi>{chat.text}</bdi>
                </p>
              </div>
              <span className="shrink-0 text-[12px] text-muted-foreground">{chat.time}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-[22px] bg-[var(--muted)] p-4">
          <p className="text-[15px] font-semibold">{L.settings}</p>
          <p className="mt-1 text-[12.5px] font-medium tracking-[0.01em] text-muted-foreground">{L.privacy}</p>
          <div className="mt-3 flex flex-col gap-2.5" aria-hidden>
            <span className="h-2.5 w-[80%] rounded-full bg-[var(--card)]" />
            <span className="h-2.5 w-[55%] rounded-full bg-[var(--card)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

// One preview, one list of languages. On a wide screen the list is a two-column directory that scrolls on its own,
// with the preview held beside it. On a phone the list is a row of pills above the preview. Typing in Find a
// language narrows either.
export function LanguagesPage({ languages }: { languages: LanguagePreview[] }) {
  const [code, setCode] = useState("en");
  const [query, setQuery] = useState("");
  const language = languages.find((l) => l.code === code) ?? languages[0];
  const rtl = languages.filter((l) => l.dir === "rtl").length;
  const q = query.trim().toLocaleLowerCase();
  const shown = q ? languages.filter((l) => l.name.toLocaleLowerCase().includes(q) || l.native.toLocaleLowerCase().includes(q)) : languages;
  return (
    <>
      <section aria-labelledby="languages-title" className="px-5 pt-20 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1
            id="languages-title"
            className="max-w-[16ch] text-[clamp(2.7rem,11vw,3.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:text-[clamp(3.6rem,6vw,5.8rem)]"
          >
            {languages.length} languages. {RTL_WORDS[rtl] ?? rtl} read right to left.
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[18px]">
            Menus, labels and alerts come in {languages.length} languages, from Afrikaans to Zulu. Messages stay as they were written, and anyone can translate
            one when they need to.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-12 max-w-[1180px] px-5 lg:mt-20 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
        <div>
          <label className="glass flex h-11 items-center gap-2.5 rounded-full px-4 text-[15px] lg:max-w-[22rem]">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">Find a language</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a language"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </label>
          <div
            role="group"
            aria-label="Choose a language"
            className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-6 lg:grid lg:max-h-[600px] lg:grid-cols-2 lg:gap-x-6 lg:gap-y-0 lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:pb-6 lg:[mask-image:linear-gradient(to_bottom,#000_calc(100%-48px),transparent)] [&::-webkit-scrollbar]:hidden"
          >
            {shown.map((item) => {
              const on = item.code === language.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCode(item.code)}
                  className={cn(
                    "flex h-11 shrink-0 items-center rounded-full border border-[var(--glass-line)] bg-[var(--card)] px-4 text-[15.5px] font-semibold text-foreground transition-colors duration-300 hover:bg-[var(--muted)]",
                    "lg:h-auto lg:flex-col lg:items-start lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:bg-transparent lg:px-0 lg:py-3 lg:text-start lg:hover:bg-transparent",
                    on && "metal border-transparent text-[var(--metal-text)] lg:bg-none lg:bg-transparent lg:text-[var(--foreground)] lg:shadow-none",
                  )}
                >
                  <span lang={item.code} dir={item.dir} className="lg:text-[19px] lg:tracking-[-0.01em]">
                    {item.native}
                  </span>
                  <span className={cn("hidden text-[13px] font-medium text-muted-foreground lg:block", on && "lg:text-[var(--foreground)]")}>
                    {item.name}
                    {item.dir === "rtl" ? ", right to left" : ""}
                  </span>
                </button>
              );
            })}
            {shown.length === 0 && <p className="py-3 text-[15px] text-muted-foreground lg:col-span-2">No language by that name yet.</p>}
          </div>
        </div>

        <div className="mt-8 lg:sticky lg:top-28 lg:mt-0">
          <Tilt max={3}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={language.code} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                <AppMock language={language} />
              </motion.div>
            </AnimatePresence>
          </Tilt>
          <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
            The menus change. The messages stay as they were written. Translations are machine-assisted, so check anything important.
          </p>
        </div>
      </div>

      <section aria-labelledby="choose-title" className="px-5 pt-24 md:pt-36">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <h2 id="choose-title" className="text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">
            Choose it before you sign in.
          </h2>
          <p className="max-w-[32rem] text-[17px] leading-relaxed text-muted-foreground lg:pt-3 lg:text-[18px]">
            Before you sign in there is no account to hold the choice, so the language stays on this device. Once you sign in, your account keeps it.
          </p>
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
          <Link href="/faq" className="glass inline-flex h-13 items-center justify-center rounded-full px-6 text-[16px] font-semibold">
            Read the questions
          </Link>
        </div>
      </section>
    </>
  );
}
