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

// The apps a link is most often sent through, as their own marks, in their own colours.
function WhatsAppMark() {
  return (
    <svg viewBox="2 2 20 20" width="32" height="32" aria-hidden>
      <path fill="#25D366" d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" />
      <path fill="#fff" d="M16.3 15c-.2.5-1 1-1.5 1-.4.1-.9.1-1.4-.1a12 12 0 0 1-5.4-4.4c-.5-.7-.9-1.6-.9-2.4 0-.9.5-1.3.7-1.5.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4c.1.1.1.3 0 .4l-.2.4-.3.3c-.1.1-.2.3-.1.5.2.3.7 1.1 1.4 1.7.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z" />
    </svg>
  );
}
function InstagramMark() {
  return (
    <svg viewBox="2.6 2.6 18.8 18.8" width="29" height="29" aria-hidden fill="none" stroke="url(#invite-ig)" strokeWidth="2">
      <defs>
        <linearGradient id="invite-ig" x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f9a825" />
          <stop offset="0.55" stopColor="#e91e63" />
          <stop offset="1" stopColor="#9c34b8" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.8" cy="7.2" r="0.4" />
    </svg>
  );
}
function TelegramMark() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
      <circle cx="12" cy="12" r="12" fill="#2AABEE" />
      <path fill="#fff" d="m5.2 11.6 11.6-4.5c.5-.2 1 .1.8 1l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.3-.2-.1-.4-.4-.2l-6.9 4.4-3-.9c-.6-.2-.7-.6.1-.9Z" />
    </svg>
  );
}

// iMessage: a bubble in the green of a phone's messages, lighter at the top, its tail curling out of the lower left.
function MessagesMark() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden>
      <defs>
        <linearGradient id="invite-im" x1="16" y1="3" x2="16" y2="28.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#67F07A" />
          <stop offset="1" stopColor="#0BBF2C" />
        </linearGradient>
      </defs>
      <path fill="url(#invite-im)" d="M16 3.2C8.400 3.200 2.200 8.200 2.200 14.500c0 3.700 2.200 7 5.600 9.100.5.300.7.800.5 1.300-.4 1.100-1.200 2.100-2.200 2.800-.4.300-.2.900.3.900 2.300 0 4.400-.8 6-2.200.4-.4 1-.6 1.600-.5.700.1 1.300.1 2 .1 7.600 0 13.800-5.100 13.800-11.500S23.600 3.200 16 3.200Z" />
    </svg>
  );
}
// What the device is never changes while the page is open; the server's copy assumes neither.
const never = () => () => {};
const onApple = () => typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

export type ShareTarget = { key: string; label: string; mark: React.ReactNode; run: (text: string, url: string) => void };

// The link as a small card, the whole of it a button that copies it, and under it the apps to send it with: wide keys, two to a
// row (three on a wider screen). WhatsApp, Instagram, Telegram, iMessage on an Apple device, and the phone's own share sheet.
// `lead` puts one of Parley's own first (Send in a chat, for a call link), in place of Instagram. `message` is what goes with
// the link. `who` heads the card with the person whose link it is.
export function ShareLinkPanel({ url, message, lead, who, className }: { url: string | null; message: (url: string) => string; lead?: ShareTarget; who?: { name: string; hue: number; photo: string; line: string }; className?: string }) {
  const { toast } = useApp();
  const { t } = useI18n();
  const [canShare] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");
  const [copied, setCopied] = useState(0);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(0), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const copyThen = async (u: string, note: string) => {
    const ok = await copyToClipboard(u);
    toast(ok ? note : t("common.copyFailed"));
    return ok;
  };
  const whatsapp: ShareTarget = { key: "whatsapp", label: "WhatsApp", mark: <WhatsAppMark />, run: (m) => open(`https://wa.me/?text=${encodeURIComponent(m)}`) };
  const instagram: ShareTarget = {
    key: "instagram",
    label: "Instagram",
    mark: <InstagramMark />,
    // Instagram takes no message from a link: the message is copied, and its inbox opens to paste it in.
    run: (m) => void copyThen(m, t("settings.invite.pasteHint")).then((ok) => ok && open("https://www.instagram.com/direct/inbox/")),
  };
  const telegram: ShareTarget = { key: "telegram", label: "Telegram", mark: <TelegramMark />, run: (m, u) => open(`https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(m.replace(u, "").trim())}`) };
  const imessage: ShareTarget = { key: "imessage", label: "iMessage", mark: <MessagesMark />, run: (m) => window.location.assign(`sms:&body=${encodeURIComponent(m)}`) };
  const more: ShareTarget = { key: "more", label: t("common.more"), mark: <Share2 size={25} strokeWidth={1.8} />, run: (m, u) => void navigator.share({ text: m.replace(u, "").trim(), url: u }).catch(() => {}) };
  const apple = useSyncExternalStore(never, onApple, () => false);
  // A computer has the apps alone; its own share sheet is only the same few again.
  const phone = useSyncExternalStore(never, () => window.matchMedia("(pointer: coarse)").matches, () => false);
  const targets = [...(lead ? [lead, whatsapp, telegram] : [whatsapp, instagram, telegram]), ...(apple ? [imessage] : []), ...(canShare && phone ? [more] : [])];
  // The address in two weights: where it is, quietly, and the part that is this link's own.
  const shown = url?.replace(/^https?:\/\//, "") ?? "";
  const cut = shown.lastIndexOf("/") + 1;
  const own = shown.slice(cut);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <button
        type="button"
        disabled={!url}
        onClick={() => {
          if (!url) return;
          void copyToClipboard(url).then((ok) => (ok ? setCopied((n) => n + 1) : toast(t("common.copyFailed"))));
        }}
        data-share-card
        className="metal relative flex w-full flex-col overflow-hidden rounded-[24px] py-3 ps-5 pe-3 text-start transition-transform duration-200 active:scale-[0.98] disabled:opacity-70"
      >
        {who && (
          <span className="mb-3 flex items-center gap-3 pt-1.5">
            <Avatar name={who.name} hue={who.hue} photo={who.photo} size={40} />
            <span className="min-w-0 flex-1">
              <span dir="auto" className="block truncate text-[16px] leading-tight font-semibold">{who.name}</span>
              <span dir="ltr" className="block truncate text-[13.5px] opacity-65">{who.line}</span>
            </span>
          </span>
        )}
        <span className="flex w-full items-center gap-3">
          <span dir="ltr" data-share-url={url ?? undefined} className="flex min-w-0 flex-1 text-[15px]">
            {/* Short of room, it is where the link is that gives way, not the link's own letters. */}
            {url ? <><span className="min-w-0 truncate opacity-60">{shown.slice(0, cut)}</span><span className={cn("font-semibold", own.length > 24 ? "min-w-0 truncate" : "shrink-0")}>{own}</span></> : t("common.loading")}
          </span>
          <span className="done-fill relative flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-current/[0.12] px-3.5 text-[14px] font-semibold" data-done={copied ? "" : undefined}>
            <SwapMark on={!!copied} from={<Copy size={16} strokeWidth={2} />} to={<Check size={17} strokeWidth={2.4} />} />
            <span aria-live="polite" className="relative"><MorphText text={t(copied ? "common.copied" : "common.copy")} /></span>
          </span>
        </span>
      </button>
      {/* Where to send it: each opens that app with the message ready (or copies it, for Instagram). */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {targets.map((x) => (
          <button
            key={x.key}
            type="button"
            disabled={!url}
            onClick={() => url && x.run(message(url), url)}
            className="flex h-[68px] min-w-0 last:odd:col-span-2 sm:last:odd:col-span-1 items-center gap-3 rounded-[24px] glass-tile ps-4 pe-3 text-start transition-[background-color,transform] duration-200 hover:bg-foreground/[0.09] active:scale-[0.96] disabled:opacity-40"
          >
            <span className="grid size-8 shrink-0 place-items-center">{x.mark}</span>
            {/* Up to two lines, so a longer name ("Send in a chat") reads whole rather than cut off. */}
            <span className="line-clamp-2 min-w-0 flex-1 text-[16px] leading-[1.2] font-semibold break-words">{x.label}</span>
          </button>
        ))}
      </div>
    </div>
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
