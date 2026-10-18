"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Clock, MessageSquare, Phone, Search, Settings, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { SIGN_IN_HREF } from "./content";
import { Tilt } from "./motion-kit";

// The labels are the app's own translations (lib/i18n), copied here for the preview. Chat messages are never translated,
// so the sample messages stay in English on purpose: that is what the preview shows.
const LANGUAGES = [
  {
    code: "en",
    name: "English",
    native: "English",
    dir: "ltr",
    labels: { chats: "Chats", updates: "Updates", calls: "Calls", settings: "Settings", search: "Search", newChat: "New chat", starred: "Starred messages", privacy: "Privacy" },
  },
  {
    code: "hi",
    name: "Hindi",
    native: "हिन्दी",
    dir: "ltr",
    labels: { chats: "चैट", updates: "अपडेट", calls: "कॉल", settings: "सेटिंग्स", search: "खोजें", newChat: "नई चैट", starred: "स्टार किए गए मैसेज", privacy: "प्राइवेसी" },
  },
  {
    code: "es",
    name: "Spanish",
    native: "Español",
    dir: "ltr",
    labels: { chats: "Chats", updates: "Novedades", calls: "Llamadas", settings: "Ajustes", search: "Buscar", newChat: "Nuevo chat", starred: "Mensajes destacados", privacy: "Privacidad" },
  },
  {
    code: "fr",
    name: "French",
    native: "Français",
    dir: "ltr",
    labels: { chats: "Discussions", updates: "Actualités", calls: "Appels", settings: "Paramètres", search: "Rechercher", newChat: "Nouvelle discussion", starred: "Messages favoris", privacy: "Confidentialité" },
  },
  {
    code: "pt",
    name: "Portuguese (Brazil)",
    native: "Português (Brasil)",
    dir: "ltr",
    labels: { chats: "Conversas", updates: "Atualizações", calls: "Ligações", settings: "Configurações", search: "Pesquisar", newChat: "Nova conversa", starred: "Mensagens favoritas", privacy: "Privacidade" },
  },
  {
    code: "ar",
    name: "Arabic",
    native: "العربية",
    dir: "rtl",
    labels: { chats: "الدردشات", updates: "التحديثات", calls: "المكالمات", settings: "الإعدادات", search: "بحث", newChat: "دردشة جديدة", starred: "الرسائل المميزة بنجمة", privacy: "الخصوصية" },
  },
] as const;

type Language = (typeof LANGUAGES)[number];

const CHATS = [
  { name: "Family", text: "Dinner at mum’s on Sunday?", time: "18:04" },
  { name: "Book club", text: "Moved to the 19th", time: "17:51" },
  { name: "Ben", text: "Sent you the draft", time: "Mon" },
] as const;

// The app's navigation, search and settings heading, drawn in one language. It mirrors when the language reads right to left.
function AppMock({ language }: { language: Language }) {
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
                <p className="truncate text-[14.5px] font-semibold">{chat.name}</p>
                <p className="truncate text-[13px] text-muted-foreground">{chat.text}</p>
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

// One preview, one list of languages. On a wide screen the languages are a column of large names and the preview sits
// beside it. On a phone they are a row of pills above the preview.
export function LanguagesPage() {
  const [index, setIndex] = useState(0);
  const language = LANGUAGES[index];
  return (
    <>
      <section aria-labelledby="languages-title" className="px-5 pt-20 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1
            id="languages-title"
            className="max-w-[16ch] text-[clamp(2.7rem,11vw,3.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:text-[clamp(3.6rem,6vw,5.8rem)]"
          >
            Six languages. One runs right to left.
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[18px]">
            The menus and labels come in six languages. Messages are never translated, so each person reads what was written.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-12 max-w-[1180px] px-5 lg:mt-20 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-20">
        <div role="group" aria-label="Choose a language" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {LANGUAGES.map((item, i) => (
            <button
              key={item.code}
              type="button"
              lang={item.code}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "flex h-11 shrink-0 items-center gap-3 rounded-full border border-[var(--glass-line)] bg-[var(--card)] px-4 text-[16px] font-semibold text-foreground transition-colors duration-300 hover:bg-[var(--muted)]",
                "lg:h-auto lg:w-full lg:justify-between lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:bg-transparent lg:px-0 lg:py-5 lg:text-[clamp(1.8rem,2.7vw,2.6rem)] lg:tracking-[-0.03em] lg:text-muted-foreground lg:hover:bg-transparent lg:hover:text-foreground lg:first:border-t",
                i === index && "metal border-transparent text-[var(--metal-text)] lg:border-transparent lg:bg-none lg:bg-transparent lg:text-[var(--foreground)] lg:shadow-none lg:hover:text-[var(--foreground)]",
              )}
            >
              <span className="flex items-center gap-4">
                <span aria-hidden className={cn("hidden size-2.5 shrink-0 rounded-full border border-[var(--foreground)] lg:block", i === index && "bg-[var(--foreground)]")} />
                <span>{item.native}</span>
              </span>
              <span className="hidden text-[14px] font-medium tracking-normal text-muted-foreground lg:inline">{item.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 lg:mt-0">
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
