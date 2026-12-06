"use client";

import { useEffect, useState } from "react";
import { Copy, Mail, MessageSquareText, Share2 } from "lucide-react";
import { myContactLink } from "@/app/actions";
import { answered } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Sheet } from "./ui";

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

// The apps a link is most often sent through, as their own marks (drawn here, small and flat, in their colours).
function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
      <path fill="#fff" d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" />
      <path fill="#25D366" d="M12 4.6a7.4 7.4 0 0 0-6.3 11.3l.2.3-.7 2.6 2.7-.7.3.2A7.4 7.4 0 1 0 12 4.6Zm4.3 10.4c-.2.5-1 1-1.5 1-.4.1-.9.1-1.4-.1a12 12 0 0 1-5.4-4.4c-.5-.7-.9-1.6-.9-2.4 0-.9.5-1.3.7-1.5.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4c.1.1.1.3 0 .4l-.2.4-.3.3c-.1.1-.2.3-.1.5.2.3.7 1.1 1.4 1.7.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z" />
    </svg>
  );
}
function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden fill="none" stroke="#fff" strokeWidth="1.9">
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.9" cy="7.1" r="0.6" fill="#fff" stroke="none" />
    </svg>
  );
}
function TelegramMark() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden>
      <path fill="#fff" d="m5.2 11.6 11.6-4.5c.5-.2 1 .1.8 1l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.3-.2-.1-.4-.4-.2l-6.9 4.4-3-.9c-.6-.2-.7-.6.1-.9Z" />
    </svg>
  );
}

export type ShareTarget = { key: string; label: string; tile: string; mark: React.ReactNode; run: (text: string, url: string) => void };

// The link, with Copy beside it, and six ways to send it, two rows of three on a phone (one row of six on a wider
// screen): WhatsApp, Instagram, Telegram, Messages, Email, and the device's own share sheet where it has one (Copy the
// whole message where it hasn't). `lead` puts one of Parley's own first (Send in a chat, for a call link), in place of
// Instagram, so there are always six. `message` is what goes with the link.
export function ShareLinkPanel({ url, message, lead, className }: { url: string | null; message: (url: string) => string; lead?: ShareTarget; className?: string }) {
  const { toast } = useApp();
  const { t } = useI18n();
  const [canShare] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const copyThen = async (u: string, note: string) => {
    const ok = await copyToClipboard(u);
    toast(ok ? note : t("common.copyFailed"));
    return ok;
  };
  const whatsapp: ShareTarget = { key: "whatsapp", label: "WhatsApp", tile: "bg-[#25D366]", mark: <WhatsAppMark />, run: (m) => open(`https://wa.me/?text=${encodeURIComponent(m)}`) };
  const instagram: ShareTarget = {
    key: "instagram",
    label: "Instagram",
    tile: "bg-[linear-gradient(45deg,#f9a825,#e91e63_55%,#7b1fa2)]",
    mark: <InstagramMark />,
    // Instagram takes no message from a link: the message is copied, and its inbox opens to paste it in.
    run: (m) => void copyThen(m, t("settings.invite.pasteHint")).then((ok) => ok && open("https://www.instagram.com/direct/inbox/")),
  };
  const telegram: ShareTarget = { key: "telegram", label: "Telegram", tile: "bg-[#2AABEE]", mark: <TelegramMark />, run: (m, u) => open(`https://t.me/share/url?url=${encodeURIComponent(u)}&text=${encodeURIComponent(m.replace(u, "").trim())}`) };
  const sms: ShareTarget = { key: "sms", label: t("settings.invite.sms"), tile: "bg-[#34C759]", mark: <MessageSquareText size={27} strokeWidth={2} className="text-white" />, run: (m) => window.location.assign(`sms:?&body=${encodeURIComponent(m)}`) };
  const email: ShareTarget = { key: "email", label: t("settings.invite.email"), tile: "bg-foreground", mark: <Mail size={27} strokeWidth={2} className="text-background" />, run: (m) => window.location.assign(`mailto:?body=${encodeURIComponent(m)}`) };
  const last: ShareTarget = canShare
    ? { key: "more", label: t("common.more"), tile: "bg-foreground/[0.08]", mark: <Share2 size={25} strokeWidth={2} className="text-foreground" />, run: (m, u) => void navigator.share({ text: m.replace(u, "").trim(), url: u }).catch(() => {}) }
    : { key: "copy", label: t("common.copy"), tile: "bg-foreground/[0.08]", mark: <Copy size={25} strokeWidth={2} className="text-foreground" />, run: (m) => void copyThen(m, t("settings.qr.copied")) };
  const targets = lead ? [lead, whatsapp, telegram, sms, email, last] : [whatsapp, instagram, telegram, sms, email, last];
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {/* The link, with Copy beside it. */}
      <div className="flex items-center gap-2 rounded-[18px] border border-foreground/[0.12] py-1.5 ps-4 pe-1.5">
        <span dir="ltr" data-share-url={url ?? undefined} className={cn("min-w-0 flex-1 truncate text-[15px] tabular-nums", url ? "text-foreground" : "text-muted-foreground")}>
          {url ? url.replace(/^https?:\/\//, "") : t("common.loading")}
        </span>
        <button
          type="button"
          disabled={!url}
          onClick={() => url && void copyThen(url, t("settings.qr.copied"))}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-foreground/[0.06] px-3.5 text-[14px] font-semibold transition-[background-color,transform] duration-150 hover:bg-foreground/[0.1] active:scale-[0.96] disabled:opacity-40"
        >
          <Copy size={15} strokeWidth={2} aria-hidden />
          {t("settings.qr.copyLink")}
        </button>
      </div>
      {/* Where to send it: each opens that app with the message ready (or copies it, for Instagram). Under a pointer the
          tile lifts a little; pressed, it sinks. */}
      <div className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">
        {targets.map((x) => (
          <button
            key={x.key}
            type="button"
            disabled={!url}
            onClick={() => url && x.run(message(url), url)}
            className="group flex min-w-0 flex-col items-center gap-2 outline-none disabled:opacity-40"
          >
            <span
              className={cn(
                "grid size-[62px] place-items-center rounded-[19px] shadow-[0_1px_2px_rgb(0_0_0/0.08)] transition-[transform,box-shadow] duration-200 ease-out group-focus-visible:ring-2 group-focus-visible:ring-foreground/30 group-active:scale-[0.92] [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:shadow-[0_10px_18px_-10px_rgb(0_0_0/0.45)]",
                x.tile,
              )}
            >
              {x.mark}
            </span>
            {/* Up to two lines, so a longer name ("Send in a chat") reads whole rather than cut off. */}
            <span className="line-clamp-2 w-full text-center text-[13px] leading-[1.25] font-medium text-balance break-words">{x.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// What your link looks like where you send it: the card a chat app draws for it (its picture, from
// app/add/[token]/opengraph-image.tsx, its title and line, the address), as it will sit in their chat. The picture comes from
// the server; until it has, your colour holds its place.
function LinkPreview({ url }: { url: string | null }) {
  const { state } = useApp();
  const { t } = useI18n();
  const me = state.me;
  const [shown, setShown] = useState(false);
  const first = me.name.split(" ")[0];
  return (
    <div data-link-preview className="overflow-hidden rounded-[22px] bg-card shadow-[0_18px_40px_-26px_rgb(31_29_26/0.55),0_0_0_1px_rgb(31_29_26/0.07)] dark:shadow-[0_18px_40px_-26px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.08)]">
      <div className="relative aspect-[1200/630] w-full overflow-hidden" style={{ backgroundImage: hueGradient(me.hue) }}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element -- drawn by the server for other apps, shown as they show it
          <img
            src={`${url}/opengraph-image`}
            alt=""
            width={1200}
            height={630}
            decoding="async"
            onLoad={() => setShown(true)}
            className={cn("absolute inset-0 size-full object-cover transition-opacity duration-500 ease-out", shown ? "opacity-100" : "opacity-0")}
          />
        )}
      </div>
      <div className="px-4 pt-3 pb-3.5">
        <p className="truncate text-[15px] leading-snug font-semibold tracking-[-0.01em]" dir="auto">
          {t("chats.contactLink.ogTitle", { name: me.name })}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-muted-foreground" dir="auto">
          {t("chats.contactLink.ogText", { name: first })}
        </p>
        <p dir="ltr" className="mt-1.5 truncate text-[12.5px] text-muted-foreground/80">
          {url ? new URL(url).host : "\u00a0"}
        </p>
      </div>
    </div>
  );
}

// Your own link (/add/<token>), what it looks like where it's sent, and the ways to send it. `text` is the message that goes
// with it.
export function InvitePanel({ className, text: textOf }: { className?: string; text?: (url: string) => string }) {
  const { t } = useI18n();
  const url = useMyLink();
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <LinkPreview url={url} />
      <ShareLinkPanel url={url} message={(u) => (textOf ? textOf(u) : t("settings.invite.text", { url: u }))} />
    </div>
  );
}

// The same, as a sheet: from the new chat screen, and for someone in an imported chat who isn't on Parley yet.
export function InviteSheet({ open, onClose, title, text }: { open: boolean; onClose: () => void; title?: string; text?: (url: string) => string }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={title ?? t("settings.invite.title")} description={t("settings.invite.reason")}>
      <div className="px-5 pt-1 pb-6">
        <InvitePanel text={text} />
      </div>
    </Sheet>
  );
}
