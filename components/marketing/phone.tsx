import { Clock, Lock, Mic, Phone, Plus, Video } from "lucide-react";
import { Send } from "@/components/parley/glyphs";
import { cn } from "@/lib/cn";

// A phone showing one conversation, drawn with the app's own tokens. Every name and message here is made up.
// It shows what the app does (a group call, a voice note with its words, a view-once photo, a scheduled send);
// it is not a screenshot of anyone's account.

const bars = [6, 10, 16, 9, 20, 13, 7, 17, 11, 22, 14, 8, 15, 10, 6, 12, 18, 9, 7, 13];

function Bubble({ out = false, children, meta, className }: { out?: boolean; children: React.ReactNode; meta: string; className?: string }) {
  return (
    <div className={cn("flex", out ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[78%] rounded-[18px] px-3 py-2 text-[13.5px] leading-snug shadow-[0_1px_0_rgb(0_0_0/0.04)]",
          out ? "rounded-br-[6px] bg-[var(--bubble-out)] text-[var(--bubble-out-text)]" : "rounded-bl-[6px] bg-[var(--bubble-in)] text-[var(--foreground)]",
          className,
        )}
      >
        {children}
        <span className={cn("mt-0.5 block text-right text-[10.5px]", out ? "text-[var(--bubble-out-text)]/60" : "text-muted-foreground")}>
          {meta}
          {out ? <span className="ml-1 text-[var(--read-on-out)]">✓✓</span> : null}
        </span>
      </div>
    </div>
  );
}

export function PhoneMock({ className }: { className?: string }) {
  return (
    <div className={cn("metal relative mx-auto w-[min(300px,78vw)] rounded-[46px] p-[9px]", className)} aria-hidden>
      <div className="relative flex h-[580px] flex-col overflow-hidden rounded-[38px] bg-[var(--background)] text-[var(--foreground)]">
        <div className="flex h-9 shrink-0 items-center justify-between px-6 pt-1.5 text-[12px] font-semibold">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-3.5 rounded-[2px] border border-current" />
            <span className="size-1.5 rounded-full bg-current" />
          </span>
        </div>

        <div className="flex items-center gap-2.5 border-b border-[var(--glass-line)] px-4 pt-1 pb-3">
          <span className="grid size-9 place-items-center rounded-full text-[13px] font-semibold text-[var(--foreground)]" style={{ background: "linear-gradient(160deg,#e4e4ea,#b9b9c3)" }}>
            BC
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold">Book club</p>
            <p className="truncate text-[11.5px] text-muted-foreground">Ben, Maya, Ada and 2 more</p>
          </div>
          <Phone className="size-[18px] text-muted-foreground" />
          <Video className="size-[18px] text-muted-foreground" />
        </div>

        <div className="flex flex-1 flex-col gap-2.5 overflow-hidden px-3.5 py-3.5">
          <div className="glass flex items-center gap-3 rounded-2xl px-3 py-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--foreground)] text-[var(--background)]">
              <Video className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-semibold">Group call · 4 people</p>
              <p className="text-[11px] text-muted-foreground">Maya is talking</p>
            </div>
            <span className="rounded-full px-3 py-1 text-[12px] font-semibold text-[var(--metal-text)] metal">Join</span>
          </div>

          <Bubble meta="17:02">Still on for Saturday at five?</Bubble>
          <Bubble out meta="17:03">Yes. I&apos;ll bring the lemon cake.</Bubble>

          <div className="flex justify-start">
            <div className="flex max-w-[84%] flex-col gap-1.5 rounded-[18px] rounded-bl-[6px] bg-[var(--bubble-in)] px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--foreground)] text-[var(--background)]">
                  <Mic className="size-3.5" />
                </span>
                <div className="flex h-6 items-center gap-[2px]">
                  {bars.map((h, i) => (
                    <span key={i} className="w-[2px] rounded-full bg-[var(--foreground)]/55" style={{ height: h }} />
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">0:12</span>
              </div>
              <p className="text-[12px] text-muted-foreground italic">“Can we move the book to the 19th?”</p>
              <span className="text-[10.5px] text-muted-foreground">17:04</span>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="flex w-[64%] flex-col gap-2 rounded-[18px] rounded-br-[6px] bg-[var(--bubble-out)] p-2.5 text-[var(--bubble-out-text)]">
              <div className="grid h-24 place-items-center rounded-[12px] bg-[linear-gradient(160deg,#eeeef2,#c2c2cb_60%,#8e8e98)]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--glass)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)] backdrop-blur-md">
                  <Lock className="size-3" /> Photo · View once
                </span>
              </div>
              <span className="text-right text-[10.5px] text-[var(--bubble-out-text)]/60">17:05</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--glass-line)] px-3 pt-2 pb-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-[var(--card)] py-1.5 pr-3 pl-1.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground">
              <Plus className="size-4" />
            </span>
            <span className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted-foreground">
              <Clock className="size-3.5 shrink-0" />
              <span className="truncate">Scheduled for 09:00 · Send now</span>
            </span>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full text-[var(--metal-text)] metal">
            <Send className="size-4" />
          </span>
        </div>
        <div className="h-5 shrink-0" />
      </div>
    </div>
  );
}
