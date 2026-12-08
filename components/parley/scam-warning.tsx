"use client";

import { cn } from "@/lib/cn";
import { useState, useSyncExternalStore } from "react";
import * as motion from "motion/react-m";
import { ShieldAlert, UserX } from "lucide-react";
import type { Chat, Id } from "@/lib/types";
import type { ScamReason } from "@/lib/scam";
import { openDirect } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { useApp } from "./provider";
import { useT } from "./i18n";
import { ReportSheet } from "./chat-controls";
import { spring } from "./ui";
import { spaced } from "@/lib/account-space";
import { useAppRouter } from "./app-nav";

// "Trust this chat" is kept on this device only: a convenience, not part of the account. The warning comes back
// on another browser, which is the safer way round. Each account on this browser keeps its own (lib/account-space.ts).
// A warning about a contact's new safety number is trusted for that change only: the next change warns again.
const trustKey = (chatId: string, since?: number) => spaced(`parley:trusted:${chatId}${since ? `:${since}` : ""}`);

function trustedHere(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

// Tells the band on this page that the choice changed (storage events only reach other tabs).
const TRUST_CHANGED = "parley:trust-changed";

function subscribeTrust(onChange: () => void): () => void {
  window.addEventListener(TRUST_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(TRUST_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function rememberTrust(key: string): void {
  try {
    localStorage.setItem(key, "1");
  } catch {
    // Storage can be blocked. The warning then stays until the chat is reloaded and trusted again.
    return;
  }
  window.dispatchEvent(new Event(TRUST_CHANGED));
}

// What a chat's band warns about (decided in thread.tsx, from lib/scam.ts and lib/identity-guard.ts):
// - scam: someone outside your contacts started the chat, and their messages did what scams do. `reasons` are what they did,
//   most serious first, and the band says each one ("newNumber", the "Hi Mum, this is my new number" kind, has words of its own);
// - copy: someone outside your contacts uses the name of someone you know (`real`), the first step of an impersonation;
// - takeover: a contact whose safety number changed in the last few days (`since`) now asks for money or a code, as someone
//   who has taken over their account would.
export type ChatRisk =
  | { kind: "scam"; from: Id; reasons: ScamReason[] }
  | { kind: "copy"; from: Id; real: { id: Id; name: string } }
  | { kind: "takeover"; from: Id; since: number };

// The way out that fits best (the real contact, a call to them) is the filled one, across the card; the rest share the row
// under it in equal halves, every button with a solid face, so the card is laid out the same whatever the words' lengths.
const PRIMARY = "col-span-2 min-h-10 rounded-full bg-foreground px-4 py-1.5 text-[13.5px] font-semibold text-background transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97]";
const BUTTON = "min-h-10 rounded-full bg-(--field) px-4 py-1.5 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--glass-line)] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.08] active:scale-[0.97]";
// Each reason as the band says it (lib/scam.ts, ScamReason). "newNumber" has a title and words of its own.
const REASON = {
  secret: "thread.scam.reason.secret",
  app: "thread.scam.reason.app",
  pay: "thread.scam.reason.pay",
  hiddenLink: "thread.scam.reason.hiddenLink",
  official: "thread.scam.reason.official",
  prize: "thread.scam.reason.prize",
  job: "thread.scam.reason.job",
  investment: "thread.scam.reason.investment",
} as const satisfies Record<Exclude<ScamReason, "newNumber">, string>;

const QUIET = "min-h-10 rounded-full px-3 py-1.5 text-[13.5px] font-medium text-muted-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.065] active:scale-[0.97]";

// The band shown above a chat's messages when it carries a risk. It offers what fits the risk (block and report a stranger,
// open the real contact's chat, call the contact or check their safety number) and never sends anything itself.
export function ScamWarning({ chat, risk, name, onCheckNumber }: { chat: Chat; risk: ChatRisk; name: string; onCheckNumber?: () => void }) {
  const { state, act, toast } = useApp();
  const t = useT();
  const router = useAppRouter();
  const key = trustKey(chat.id, risk.kind === "takeover" ? risk.since : undefined);
  // Read from this browser's storage as the page draws. The server draws the band as not trusted.
  const trusted = useSyncExternalStore(subscribeTrust, () => trustedHere(key), () => false);
  const [reporting, setReporting] = useState(false);
  const first = name.split(" ")[0] || name;

  // Trusted on this device: the card goes. Someone with a contact's name can be trusted too (two of the person's own
  // accounts, a namesake they do know); before, Block and Report were the only ways to be rid of the card.
  if (trusted) return null;

  // The real contact's chat: the one-to-one chat with them if there is one, or a new one.
  const openReal = async (id: Id) => {
    const existing = state.chats.find((c) => c.kind === "direct" && c.memberIds.length === 2 && c.memberIds.includes(id) && c.memberIds.includes(state.me.id));
    if (existing) return router.push(`/chats/${existing.id}`);
    const res = await answered(() => openDirect(id));
    if (!res.ok) return void toast(t("errors.sync.offline"));
    router.push(`/chats/${res.chatId}`);
  };

  const newNumber = risk.kind === "scam" && risk.reasons.includes("newNumber");
  // What they did, said as it was: up to three, most serious first.
  const reasons = risk.kind === "scam" ? risk.reasons.filter((r): r is keyof typeof REASON => r !== "newNumber").slice(0, 3) : [];
  const title =
    risk.kind === "copy"
      ? t("thread.scam.copyTitle", { name: risk.real.name })
      : risk.kind === "takeover"
        ? t("thread.scam.takeoverTitle", { name: first })
        : newNumber
          ? t("thread.scam.newNumberTitle")
          : t("thread.scam.title");
  const body =
    risk.kind === "copy"
      ? t("thread.scam.copyBody", { name: risk.real.name })
      : risk.kind === "takeover"
        ? t("thread.scam.takeoverBody")
        : newNumber
          ? t("thread.scam.newNumberBody")
          : t("thread.scam.tip");
  const Icon = risk.kind === "copy" ? UserX : ShieldAlert;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }}
        exit={{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }}
        transition={spring}
        // A card of its own under the header, solid, so the chat scrolling up under it never shows through its words or
        // its buttons (it was a see-through band, and the chat's first note sat half under its buttons).
        className="w-full px-3 pt-2 pb-1 md:px-[calc(6%/0.88)]"
        role="note"
        aria-label={title}
        data-chat-risk={risk.kind}
      >
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3 rounded-[22px] bg-(--surface) p-3.5 shadow-[0_0_0_1px_var(--glass-line),0_10px_30px_-16px_var(--glass-shadow)]">
          <div className="flex items-start gap-3">
            <span className="metal grid size-9 shrink-0 place-items-center rounded-full">
              <Icon size={16} />
            </span>
            <span className="min-w-0 flex-1 pt-px text-[14px] leading-snug">
              <span className="block font-semibold">{title}</span>
              {reasons.length > 0 && (
                <ul role="list" aria-label={t("thread.scam.why")} className="mt-1 flex flex-col gap-0.5 text-[13.5px]">
                  {reasons.map((r) => (
                    <li key={r} data-scam-reason={r} className="flex items-start gap-2">
                      <span aria-hidden className="mt-[0.5em] size-[5px] shrink-0 rounded-full bg-(--danger)" />
                      <span className="min-w-0">{t(REASON[r])}</span>
                    </li>
                  ))}
                </ul>
              )}
              <span className="mt-1 block text-[13.5px] text-muted-foreground">{body}</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {risk.kind === "copy" && (
              <button type="button" onClick={() => void openReal(risk.real.id)} className={PRIMARY}>
                {t("thread.scam.copyOpen", { name: risk.real.name.split(" ")[0] || risk.real.name })}
              </button>
            )}
            {risk.kind === "takeover" ? (
              <>
                <button type="button" onClick={() => router.push(`/call/${risk.from}?media=voice&dir=out`)} className={PRIMARY}>
                  {t("thread.scam.call", { name: first })}
                </button>
                {onCheckNumber && (
                  <button type="button" onClick={onCheckNumber} className={BUTTON}>
                    {t("thread.scam.checkNumber")}
                  </button>
                )}
                <button type="button" onClick={() => rememberTrust(key)} className={QUIET}>
                  {t("thread.scam.itsThem")}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => act({ type: "block", userId: risk.from, value: true })} className={BUTTON}>
                  {t("thread.scam.block")}
                </button>
                <button type="button" onClick={() => setReporting(true)} className={BUTTON}>
                  {t("thread.scam.report")}
                </button>
                {(risk.kind === "scam" || risk.kind === "copy") && (
                  <button type="button" onClick={() => rememberTrust(key)} className={cn(QUIET, "col-span-2")}>
                    {t("thread.scam.trust")}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
      {/* Always there, so closing it slides it away rather than cutting it off. */}
      <ReportSheet chat={reporting ? chat : null} then={null} onClose={() => setReporting(false)} onGone={() => setReporting(false)} />
    </>
  );
}
