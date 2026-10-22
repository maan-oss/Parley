"use client";

import { useState } from "react";
import { Check, Minus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { PRIVACY_ENCRYPTED, PRIVACY_NOT_YET, PRIVACY_SERVER_KNOWS } from "./content";

type Side = "in" | "out";
type Choice = "Everyone" | "My contacts" | "Nobody";

const CHOICES: Choice[] = ["Everyone", "My contacts", "Nobody"];

// The words for a choice, as they read in a sentence.
function who(choice: Choice) {
  return choice === "Everyone" ? "Everyone" : choice === "My contacts" ? "Only your contacts" : "Nobody";
}

function Segmented({ label, value, onChange }: { label: string; value: Choice; onChange: (c: Choice) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1 rounded-full bg-[var(--muted)] p-1">
      {CHOICES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          onClick={() => onChange(c)}
          className={cn(
            "h-10 rounded-full text-[13.5px] font-medium transition-[background-color,color,transform] duration-300 active:scale-[0.97]",
            value === c ? "metal text-[var(--metal-text)]" : "text-muted-foreground hover:text-[var(--foreground)]",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300",
        on ? "bg-[var(--foreground)]" : "border border-[var(--glass-line)] bg-[var(--muted)]",
      )}
    >
      <span
        aria-hidden
        className={cn("absolute top-0.5 left-0.5 size-6 rounded-full bg-[var(--background)] shadow-sm transition-transform duration-300", on && "translate-x-5")}
      />
    </button>
  );
}

// Settings you can change here. What is said below them changes with them, so the reader sees what a setting means.
function Settings() {
  const [lastSeen, setLastSeen] = useState<Choice>("My contacts");
  const [photo, setPhoto] = useState<Choice>("Everyone");
  const [silence, setSilence] = useState(true);
  const [locked, setLocked] = useState(false);

  return (
    <div className="rounded-[28px] border border-[var(--glass-line)] bg-[var(--background)] p-6 md:p-8">
      <p className="text-[18px] font-semibold tracking-[-0.01em]">Try the settings</p>
      <p className="mt-1 text-[14.5px] text-muted-foreground">Change one, and read what it means below.</p>

      <div className="mt-6 flex flex-col gap-6">
        <div>
          <p className="mb-2.5 text-[15px] font-semibold">Last seen and online</p>
          <Segmented label="Last seen and online" value={lastSeen} onChange={setLastSeen} />
        </div>
        <div>
          <p className="mb-2.5 text-[15px] font-semibold">Profile photo and about</p>
          <Segmented label="Profile photo and about" value={photo} onChange={setPhoto} />
        </div>
        <div className="flex items-center justify-between gap-5">
          <div>
            <p className="text-[15px] font-semibold">Silence unknown callers</p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-muted-foreground">Calls from people who aren&apos;t in your contacts ring nothing.</p>
          </div>
          <Toggle label="Silence unknown callers" on={silence} onChange={setSilence} />
        </div>
        <div className="flex items-center justify-between gap-5">
          <div>
            <p className="text-[15px] font-semibold">Advanced chat privacy</p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-muted-foreground">No forwarding, export or saved media in this chat.</p>
          </div>
          <Toggle label="Advanced chat privacy" on={locked} onChange={setLocked} />
        </div>
      </div>

      <div aria-live="polite" className="mt-7 flex flex-col gap-2.5 rounded-2xl bg-[var(--muted)] p-5 text-[14.5px] leading-relaxed">
        <p>
          {who(lastSeen)} can see when you were last online{lastSeen === "Nobody" ? ". You can't see theirs either." : "."}
        </p>
        <p>{who(photo)} can see your profile photo.</p>
        <p>{silence ? "Calls from people who aren’t contacts are logged as missed." : "Calls from people who aren’t contacts ring."}</p>
        {locked ? <p>Forwarding, export and saving media are off in this chat.</p> : null}
      </div>
    </div>
  );
}

// What is and isn't end to end encrypted, what the server can still see, and the settings that decide who sees what.
// Wide screens: the two lists and the settings side by side. Phones: one list at a time, picked with a control.
export function Privacy() {
  const [side, setSide] = useState<Side>("in");

  return (
    <section id="privacy" aria-labelledby="privacy-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto max-w-[1180px]">
        <h2 id="privacy-title" className="max-w-[20ch] text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
          What stays private, and what doesn&apos;t yet.
        </h2>

        <div className="mt-12 hidden gap-6 lg:grid lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <div className="flex flex-col gap-4">
            <div className="rounded-[28px] border border-[var(--glass-line)] p-8">
              <p className="flex items-center gap-2.5 text-[18px] font-semibold">
                <ShieldCheck className="size-5" aria-hidden /> Encrypted end to end
              </p>
              <ul className="mt-6 flex flex-col gap-4">
                {PRIVACY_ENCRYPTED.map((item) => (
                  <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                    <Check className="mt-1 size-4 shrink-0" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] bg-[var(--muted)] p-8">
              <p className="flex items-center gap-2.5 text-[18px] font-semibold">
                <Minus className="size-5" aria-hidden /> Not encrypted yet
              </p>
              <ul className="mt-6 flex flex-col gap-4">
                {PRIVACY_NOT_YET.map((item) => (
                  <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                    <Minus className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-7 border-t border-[var(--glass-line)] pt-5 text-[15px] leading-relaxed text-muted-foreground">{PRIVACY_SERVER_KNOWS}</p>
            </div>
          </div>
          <Settings />
        </div>

        <div className="mt-8 lg:hidden">
          <div role="tablist" aria-label="Encryption status" className="glass grid grid-cols-2 gap-1 rounded-full p-1">
            {(
              [
                { id: "in", label: "Encrypted" },
                { id: "out", label: "Not yet" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`privacy-tab-${tab.id}`}
                aria-selected={side === tab.id}
                aria-controls={`privacy-panel-${tab.id}`}
                onClick={() => setSide(tab.id)}
                className={cn(
                  "h-12 rounded-full text-[15px] font-semibold transition-[background-color,color] duration-300",
                  side === tab.id ? "metal text-[var(--metal-text)]" : "text-muted-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            id="privacy-panel-in"
            role="tabpanel"
            aria-labelledby="privacy-tab-in"
            className={cn("glass mt-4 rounded-[28px] p-6", side === "in" ? "block" : "hidden")}
          >
            <p className="flex items-center gap-2.5 text-[18px] font-semibold">
              <ShieldCheck className="size-5" aria-hidden /> Encrypted end to end
            </p>
            <ul className="mt-6 flex flex-col gap-4">
              {PRIVACY_ENCRYPTED.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                  <Check className="mt-1 size-4 shrink-0" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            id="privacy-panel-out"
            role="tabpanel"
            aria-labelledby="privacy-tab-out"
            className={cn("mt-4 rounded-[28px] bg-[var(--muted)] p-6", side === "out" ? "block" : "hidden")}
          >
            <p className="flex items-center gap-2.5 text-[18px] font-semibold">
              <Minus className="size-5" aria-hidden /> Not encrypted yet
            </p>
            <ul className="mt-6 flex flex-col gap-4">
              {PRIVACY_NOT_YET.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                  <Minus className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-7 border-t border-[var(--glass-line)] pt-5 text-[15px] leading-relaxed text-muted-foreground">{PRIVACY_SERVER_KNOWS}</p>
          </div>

          <div className="mt-4 lg:hidden">
            <Settings />
          </div>
        </div>
      </div>
    </section>
  );
}
