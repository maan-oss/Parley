"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Globe, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";
import { ALERTS_NOTE, PLATFORMS } from "./content";

const icons = [Globe, Smartphone, Download];
const labels = ["Browser", "Home screen", "Android app"];

const iphoneSteps = [
  "Open Parley in Safari.",
  "Tap Share, then Add to Home Screen.",
  "Open Parley from its new icon, then turn on alerts in Settings.",
];

function IphoneSteps() {
  return (
    <ol className="mt-5 flex flex-col gap-3">
      {iphoneSteps.map((step, i) => (
        <li key={step} className="flex gap-4 text-[15.5px] leading-relaxed">
          <span className="grid size-7 shrink-0 place-items-center rounded-full metal text-[13px] font-semibold text-[var(--metal-text)]">{i + 1}</span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  );
}

// Where Parley runs. The Android app is built from the same code and isn't in a store yet.
export function Platforms() {
  const [tab, setTab] = useState(0);
  const card = PLATFORMS[tab];
  const Icon = icons[tab];

  return (
    <section id="platforms" aria-labelledby="platforms-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="platforms-title" className="max-w-[18ch] text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
          Use it wherever you are.
        </h2>
        <Link href="/get" className="mt-6 inline-flex items-center gap-2 text-[15.5px] font-semibold underline-offset-4 hover:underline">
          Steps for each device
          <ArrowRight className="size-4" aria-hidden />
        </Link>

        {/* Wide screens: all three at once, with the iPhone steps and a photo beside them. */}
        <div className="mt-12 hidden lg:block">
          <div className="grid grid-cols-3 gap-4">
            {PLATFORMS.map((p, i) => {
              const PlatformIcon = icons[i];
              return (
                <article key={p.title} className="glass flex flex-col rounded-[30px] p-8">
                  <PlatformIcon className="size-6" aria-hidden />
                  <h3 className="mt-10 text-[23px] font-semibold tracking-[-0.02em]">{p.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">{p.body}</p>
                </article>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-[1.1fr_0.9fr] gap-4">
            <div className="rounded-[30px] border border-[var(--glass-line)] p-8">
              <p className="text-[18px] font-semibold tracking-[-0.01em]">iPhone, step by step</p>
              <IphoneSteps />
            </div>
            <figure className="relative m-0 min-h-[20rem] overflow-hidden rounded-[30px] border border-[var(--glass-line)]">
              <Image
                src="/marketing/people/man-desk-phone.jpg"
                alt="A man in a patterned shirt smiling at his phone"
                fill
                sizes="50vw"
                className="object-cover object-[50%_30%]"
              />
            </figure>
          </div>
        </div>

        {/* Phones: one platform at a time, picked with tabs. */}
        <div className="mt-10 lg:hidden">
          <div role="tablist" aria-label="Platforms" className="glass grid grid-cols-3 gap-1 rounded-full p-1">
            {labels.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                id={`platform-tab-${i}`}
                aria-selected={tab === i}
                aria-controls="platform-panel"
                onClick={() => setTab(i)}
                className={cn(
                  "h-11 rounded-full text-[14px] font-semibold transition-[background-color,color] duration-300",
                  tab === i ? "metal text-[var(--metal-text)]" : "text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div id="platform-panel" role="tabpanel" aria-labelledby={`platform-tab-${tab}`} className="glass mt-4 rounded-[28px] p-6">
            <Icon className="size-6" aria-hidden />
            <h3 className="mt-8 text-[23px] font-semibold tracking-[-0.02em]">{card.title}</h3>
            <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">{card.body}</p>
            {tab === 1 ? (
              <div className="mt-7 border-t border-[var(--glass-line)] pt-6">
                <p className="text-[17px] font-semibold tracking-[-0.01em]">iPhone, step by step</p>
                <IphoneSteps />
              </div>
            ) : null}
          </div>
        </div>

        <div className="glass mt-4 flex flex-col gap-2 rounded-[28px] p-6 md:flex-row md:items-center md:gap-10 lg:mt-4 lg:p-8">
          <p className="shrink-0 text-[17px] font-semibold tracking-[-0.01em]">Alerts when Parley is closed</p>
          <p className="text-[15.5px] leading-relaxed text-muted-foreground">{ALERTS_NOTE}</p>
        </div>
      </div>
    </section>
  );
}
