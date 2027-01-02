"use client";

import { MorphText, SwapMark } from "./morph-text";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { myContactLink } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Sheet } from "./ui";

// Bringing people over. Parley has no phone numbers, so nobody is found by being in someone's address book: you send your
// own link (/add/<token>, the same one as your QR code) through the app you already talk to them on, and opening it starts a
// chat with you, with a way to make an account first if they need one (contact-link.tsx).

// The link, read once per tab per account and kept, so the panel shows it at once when it opens again.
const known = new Map<string, string>();

export function useMyLink(): string | null {
  const { state } = useApp();
  const me = state.me.id;
  const [token, setToken] = useState<string | null>(() => known.get(me) ?? null);
  useEffect(() => {
    if (known.has(me)) return;
    let live = true;
    void answered(() => myContactLink(false)).then((res) => {
      if (!live || !res.ok) return;
      known.set(me, res.token);
      setToken(res.token);
    });
    return () => {
      live = false;
    };
  }, [me]);
  return token && typeof window !== "undefined" ? `${window.location.origin}/add/${token}` : null;
}

// The apps a link is most often sent through: their own marks, in the app's ink.
function WhatsAppMark() {
  return (
    <svg viewBox="2 2 20 20" width="32" height="32" aria-hidden>
      <path fill="currentColor" d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" />
      <path fill="var(--card)" d="M16.3 15c-.2.5-1 1-1.5 1-.4.1-.9.1-1.4-.1a12 12 0 0 1-5.4-4.4c-.5-.7-.9-1.6-.9-2.4 0-.9.5-1.3.7-1.5.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4c.1.1.1.3 0 .4l-.2.4-.3.3c-.1.1-.2.3-.1.5.2.3.7 1.1 1.4 1.7.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z" />
    </svg>
  );
}
function TelegramMark() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path fill="var(--card)" d="m5.2 11.6 11.6-4.5c.5-.2 1 .1.8 1l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.3-.2-.1-.4-.4-.2l-6.9 4.4-3-.9c-.6-.2-.7-.6.1-.9Z" />
    </svg>
  );
}

// iMessage: a bubble, its tail curling out of the lower left.
function MessagesMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden>
      <path fill="currentColor" d="M16 3.2C8.400 3.200 2.200 8.200 2.200 14.500c0 3.700 2.200 7 5.600 9.100.5.300.7.800.5 1.300-.4 1.100-1.200 2.100-2.200 2.800-.4.300-.2.900.3.900 2.300 0 4.400-.8 6-2.200.4-.4 1-.6 1.600-.5.700.1 1.300.1 2 .1 7.600 0 13.800-5.100 13.800-11.500S23.600 3.200 16 3.200Z" />
    </svg>
  );
}
// What the device is never changes while the page is open; the server's copy assumes neither.
const never = () => () => {};
const onApple = () => typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

export type ShareTarget = { key: string; label: string; mark: React.ReactNode; run: (text: string, url: string) => void };

// A link to send: whose it is (`who`), the link small with its copy key, and one row of rounds for the apps to send it with.
// `lead` puts one of Parley's own first (Send in a chat, for a call link). `message` is what goes with the link.
export function ShareLinkPanel({ url, message, lead, who, className }: { url: string | null; message: (url: string) => string; lead?: ShareTarget; who?: { name: string; hue: number; photo: string; line: string }; className?: string }) {
  const { t } = useI18n();
  const [canShare] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const whatsapp: ShareTarget = { key: "whatsapp", label: "WhatsApp", mark: <WhatsAppMark />, run: (m) => open(`https://wa.me/?text=${encodeURIComponent(m)}`) };
  const telegram: ShareTarget = { key: "telegram", label: "Telegram", mark: <TelegramMark />, run: (m, u) => open(`https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(m.replace(u, "").trim())}`) };
  const imessage: ShareTarget = { key: "imessage", label: "iMessage", mark: <MessagesMark />, run: (m) => window.location.assign(`sms:&body=${encodeURIComponent(m)}`) };
  const more: ShareTarget = { key: "more", label: t("common.more"), mark: <Share2 size={25} strokeWidth={1.8} />, run: (m, u) => void navigator.share({ text: m.replace(u, "").trim(), url: u }).catch(() => {}) };
  const apple = useSyncExternalStore(never, onApple, () => false);
  // A computer has the apps alone; its own share sheet is only the same few again.
  const phone = useSyncExternalStore(never, () => window.matchMedia("(pointer: coarse)").matches, () => false);
  const targets = [...(lead ? [lead] : []), whatsapp, telegram, ...(apple && !(lead && phone) ? [imessage] : []), ...(canShare && phone ? [more] : [])];
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {who && (
        <div className="flex flex-col items-center gap-1 pt-1 text-center">
          <Avatar name={who.name} hue={who.hue} photo={who.photo} size={76} />
          <span dir="auto" className="mt-1.5 block max-w-full truncate text-[19px] leading-tight font-bold tracking-[-0.015em]">{who.name}</span>
          <span dir="ltr" className="block max-w-full truncate text-[14px] text-muted-foreground">{who.line}</span>
        </div>
      )}
      <LinkPill url={url} />
      {/* Where to send it: each opens that app with the message ready. */}
      <div className="flex justify-center gap-1.5">
        {targets.map((x) => (
          <ShareRound key={x.key} label={x.label} icon={x.mark} disabled={!url} onClick={() => url && x.run(message(url), url)} />
        ))}
      </div>
    </div>
  );
}

// A link to copy: only where it is, as the rest of it is for a browser to read, and a key that turns into "Copied". All of it is
// the button.
export function LinkPill({ url, className }: { url: string | null; className?: string }) {
  const { toast } = useApp();
  const { t } = useI18n();
  const [copied, flash] = useCopied();
  return (
    <button
      type="button"
      disabled={!url}
      onClick={() => url && void copyToClipboard(url).then((ok) => (ok ? flash() : toast(t("common.copyFailed"))))}
      data-share-card
      className={cn("glass mx-auto flex h-12 max-w-full items-center gap-3 rounded-full ps-5 pe-1.5 transition-transform duration-200 active:scale-[0.97] disabled:opacity-70", className)}
    >
      <span dir="ltr" data-share-url={url ?? undefined} className="min-w-0 truncate text-[15px] text-muted-foreground">{url ? new URL(url).host : t("common.loading")}</span>
      <span className="done-fill relative flex h-9 shrink-0 items-center gap-1.5 rounded-full metal px-3.5 text-[14px] font-semibold" data-done={copied ? "" : undefined}>
        <SwapMark on={copied} from={<Copy size={15} strokeWidth={2} />} to={<Check size={16} strokeWidth={2.4} />} />
        <span aria-live="polite" className="relative"><MorphText text={t(copied ? "common.copied" : "common.copy")} /></span>
      </span>
    </button>
  );
}

// Whether something was copied just now: the key that did it says so for a moment.
export function useCopied(): [boolean, () => void] {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!n) return;
    const id = window.setTimeout(() => setN(0), 1800);
    return () => window.clearTimeout(id);
  }, [n]);
  return [n > 0, () => setN((x) => x + 1)];
}

// One way to send something on: a round of glass with its name under it. One that copies turns into its tick (`copies`).
export function ShareRound({ label, icon, onClick, copies, disabled, ...rest }: { label: string; icon: React.ReactNode; onClick?: () => void; copies?: () => Promise<boolean>; disabled?: boolean } & Record<`data-${string}`, string | boolean | undefined>) {
  const { t } = useI18n();
  const [copied, flash] = useCopied();
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (copies ? void copies().then((ok) => ok && flash()) : onClick?.())}
      className="group flex w-[86px] min-w-0 flex-col items-center gap-2 transition-transform duration-200 active:scale-[0.94] disabled:opacity-40"
      {...rest}
    >
      <span className="done-fill relative grid size-[58px] place-items-center rounded-full glass-tile" data-done={copied ? "" : undefined}>
        {copies ? <SwapMark on={copied} from={icon} to={<Check size={24} strokeWidth={2.4} />} /> : icon}
      </span>
      <span aria-live={copies ? "polite" : undefined} className="line-clamp-2 max-w-full text-[13px] leading-[1.2] font-medium break-words">{copies ? <MorphText text={copied ? t("common.copied") : label} /> : label}</span>
    </button>
  );
}

// Your own link (/add/<token>), and the ways to send it. `text` is the message that goes with it.
export function InvitePanel({ className, text: textOf }: { className?: string; text?: (url: string) => string }) {
  const { state } = useApp();
  const { t } = useI18n();
  const url = useMyLink();
  const me = state.me;
  return <ShareLinkPanel url={url} className={className} who={{ name: me.name, hue: me.hue, photo: me.photo, line: `@${me.handle}` }} message={(u) => (textOf ? textOf(u) : t("settings.invite.text", { url: u }))} />;
}

// The same, as a sheet: from the new chat screen, and for someone in an imported chat who isn't on Parley yet.
export function InviteSheet({ open, onClose, title, text }: { open: boolean; onClose: () => void; title?: string; text?: (url: string) => string }) {
  const { t } = useI18n();
  return (
    // The title says it: no paragraph under it.
    <Sheet open={open} onClose={onClose} title={title ?? t("settings.invite.title")}>
      <div className="px-5 pt-1 pb-6">
        <InvitePanel text={text} />
      </div>
    </Sheet>
  );
}
