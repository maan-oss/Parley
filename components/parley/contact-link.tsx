"use client";

import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, QrCode } from "lucide-react";
import { openContactLink, startGuestChat } from "@/app/actions";
import type { ContactLinkCard as Card } from "@/lib/server/contact-links";
import { answered, type Failure } from "@/lib/i18n/errors";
import { AnimatePresence } from "motion/react";
import { Avatar, Button, Empty, FloatField, Unfold, spring } from "./ui";
import { useBotCheck } from "./bot-check";
import { GUEST_LINK, adoptGuestChat } from "./guest-keep";
import { useI18n } from "./i18n";
import { Logo } from "./logo";
import { hueGradient } from "@/lib/hues";

// The page a contact link or its QR code opens (/add/<token>, Settings → QR code): whose it is, and Message, which opens
// your chat with them. Someone signed out sees only the name, and signs in or makes an account to come back here. A link
// that is wrong or was reset says so. Whether Message is offered is the server's call (lib/server/contact-links.ts), and
// it checks again when Message is pressed.

// The link someone signed in or made an account for, so the chat opens as they come back (per tab).
const OPEN_AFTER = "parley.openAfterSignIn";
export function ContactLinkCard({ token, card, preview, signedOut = false }: { token: string; card?: Card | null; preview?: { name: string; hue: number } | null; signedOut?: boolean }) {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  const back = `/add/${token}`;
  // Writing without an account (a guest chat, lib/server/guests.ts): a name, then the chat with them.
  const [asGuest, setAsGuest] = useState(false);
  const [guestName, setGuestName] = useState("");
  const { on: botOn, asking: botAsking, setBox: setBotBox, token: botToken, reset: resetBot } = useBotCheck(signedOut && asGuest);
  const startAsGuest = async () => {
    if (!guestName.trim() || busy) return;
    setBusy(true);
    setError(null);
    const res = await answered(async () => startGuestChat(token, guestName, await botToken()));
    if (!res.ok) {
      setBusy(false);
      resetBot();
      return setError(res);
    }
    try {
      sessionStorage.setItem(GUEST_LINK, token);
    } catch {
      // Without it, making an account later doesn't reopen the chat by itself.
    }
    // A full load, so the page starts with the guest's sign-in.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/chats/${res.chatId}`);
  };
  // Came back here from signing in or making an account for this link: the chat opens by itself, as the person already
  // asked for it. Only once, and only when Message would be offered.
  const message = async () => {
    setBusy(true);
    setError(null);
    const res = await answered(() => openContactLink(token));
    if (!res.ok) {
      setBusy(false);
      return setError(res);
    }
    // Came here from a guest chat with this person (Make an account, guest-chat.tsx): that chat comes along as this one's history.
    if (card?.user.id) await adoptGuestChat(card.user.id).catch(() => undefined);
    router.replace(`/chats/${res.chatId}`);
  };
  const autoOpened = useRef(false);
  useEffect(() => {
    if (signedOut || card?.state !== "open" || autoOpened.current) return;
    let asked = false;
    try {
      asked = sessionStorage.getItem(OPEN_AFTER) === token;
      if (asked) sessionStorage.removeItem(OPEN_AFTER);
    } catch {
      // Storage is blocked: the card stays, with Message.
    }
    if (!asked) return;
    autoOpened.current = true;
    void message();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arriving (message is remade each render)
  }, [signedOut, card?.state, token]);

  if (signedOut ? !preview : !card) {
    return (
      <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
        <Empty
          icon={QrCode}
          art="qr"
          title={t("chats.contactLink.invalidTitle")}
          action={
            signedOut ? (
              <Button variant="glass" onClick={() => router.push("/welcome")}>{t("chats.contactLink.openParley")}</Button>
            ) : (
              <Button variant="glass" onClick={() => router.push("/chats")}>{t("chats.backToChats")}</Button>
            )
          }
        />
      </div>
    );
  }

  const signInThen = (create: boolean) => {
    try {
      sessionStorage.setItem(OPEN_AFTER, token);
    } catch {
      // Storage is blocked: they come back to the card and press Message.
    }
    // The card steps back first, then the sign-in screen comes in on its own entrance.
    setLeaving(true);
    window.setTimeout(() => router.push(`/welcome?${create ? "new=1&" : ""}next=${encodeURIComponent(back)}`), 200);
  };

  const name = card?.user.name ?? preview?.name ?? "";
  const first = name.split(" ")[0];
  const state = card?.state;
  // Why there is no Message button, in the words the server would refuse with.
  const why =
    state === "self"
      ? t("chats.contactLink.self")
      : state === "youBlocked"
        ? t("errors.contacts.youBlocked")
        : state === "unreachable"
          ? t("errors.contacts.unreachable")
          : state === "refused"
            ? t("errors.contacts.messagesRefused", { name: first })
            : null;

  const hue = card?.user.hue ?? preview?.hue ?? 0;
  return (
    <div className="app-canvas relative flex min-h-dvh flex-col items-center justify-center overflow-hidden p-5">
      {/* Lit by their colour, as the link's preview in other apps is (lib/og-card.tsx): the page is the card that was shared. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-35" style={{ backgroundImage: litBy(hue) }} />
      <motion.main
        initial={{ opacity: 0, transform: "translateY(18px) scale(0.97)" }}
        animate={leaving ? { opacity: 0, transform: "translateY(-10px) scale(0.96)" } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
        transition={leaving ? { duration: 0.22, ease: [0.4, 0, 1, 1] } : spring}
        data-contact-card
        className="relative w-full max-w-[384px] overflow-hidden rounded-[32px] bg-card text-center shadow-[0_1px_0_rgb(255_255_255/0.6)_inset,0_30px_70px_-34px_rgb(31_29_26/0.55),0_0_0_1px_rgb(31_29_26/0.06)] dark:shadow-[0_30px_70px_-34px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.07)]"
      >
        {/* Their colour across the top, with Parley's mark pressed into it, as a calling card. */}
        <div aria-hidden className="relative h-[104px] overflow-hidden" style={{ backgroundImage: hueGradient(hue) }}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_0%,rgb(255_255_255/0.42),transparent_60%)]" />
          <Logo size={88} className="absolute -end-3 -bottom-7 rotate-[-8deg] opacity-[0.16] [--logo:#fff]" />
        </div>
        <div className="flex flex-col items-center px-7 pb-7">
          {/* The card comes in as one movement: their face settles onto the band, then the name, the line and the buttons rise
              in after it, a beat apart. */}
          <span className="-mt-[52px] rounded-full bg-card p-[5px] shadow-[0_14px_28px_-14px_rgb(31_29_26/0.5)] [animation:card-face-in_620ms_cubic-bezier(0.34,1.4,0.64,1)_120ms_both]">
            {card ? <Avatar name={card.user.name} hue={hue} photo={card.user.photo} size={92} /> : <Avatar name={name} hue={hue} size={92} />}
          </span>
          <h1 className="mt-3.5 max-w-full text-[24px] leading-tight font-bold tracking-[-0.022em] [overflow-wrap:anywhere] [animation:auth-rise_560ms_var(--ease-out)_200ms_both]" dir="auto">
            {name}
          </h1>
          {card && (
            <p className="mt-1 text-[14px] text-muted-foreground">
              <bdi dir="ltr">@{card.user.handle}</bdi>
            </p>
          )}
          {card?.user.about && (
            <p className="mt-3 max-w-full text-[14.5px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]" dir="auto" data-contact-about>
              {card.user.about}
            </p>
          )}

          {signedOut && <p className="mt-2 max-w-[30ch] text-[15.5px] leading-relaxed text-pretty text-muted-foreground [animation:auth-rise_560ms_var(--ease-out)_250ms_both]">{t("chats.contactLink.invitedShort", { name: first })}</p>}
          {why && <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{why}</p>}
          {error && (
            <p role="alert" className="mt-4 text-[13.5px] leading-relaxed text-(--danger)">
              {errorText(error)}
            </p>
          )}

          {signedOut ? (
            <>
              {/* Most people opening someone's link are new to Parley, so making an account comes first. The welcome page comes
                  back here once signed in, or once the new account is set up, and the chat then opens by itself. */}
              <Button className="mt-6 h-[52px] w-full text-[16px] [animation:auth-rise_560ms_var(--ease-out)_300ms_both]" onClick={() => signInThen(true)}>
                {t("auth.submit.signUp")}
                <ArrowRight size={18} strokeWidth={2.2} aria-hidden className="rtl:-scale-x-100" />
              </Button>
              <Button variant="ghost" className="mt-1.5 w-full [animation:auth-rise_560ms_var(--ease-out)_340ms_both]" onClick={() => signInThen(false)}>
                {t("auth.submit.signIn")}
              </Button>
              {/* Or just write to them now, as a guest: a name, and the chat opens (it reaches them as a request). */}
              <AnimatePresence initial={false} mode="popLayout">
                {asGuest ? (
                  <Unfold key="guest" className="w-full overflow-hidden">
                    <form
                      data-guest-chat-form
                      className="flex flex-col gap-3 pt-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void startAsGuest();
                      }}
                    >
                      <FloatField id="guest-chat-name" label={t("chats.contactLink.guestName")} value={guestName} onChange={(v) => setGuestName(v.slice(0, 40))} autoComplete="name" />
                      <p className="text-start text-[13px] leading-relaxed text-pretty text-muted-foreground">{t("chats.contactLink.guestText", { name: first })}</p>
                      {botOn && <div ref={setBotBox} className={botAsking ? "" : "h-0 overflow-hidden"} />}
                      <Button type="submit" variant="glass" className="h-12 w-full" disabled={!guestName.trim() || busy}>
                        <MessageCircle size={18} aria-hidden /> {busy ? t("chats.contactLink.guestStarting") : t("chats.contactLink.guestStart")}
                      </Button>
                    </form>
                  </Unfold>
                ) : (
                  <button
                    key="as-guest"
                    type="button"
                    data-guest-chat
                    onClick={() => setAsGuest(true)}
                    className="mt-3 text-[14px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline [animation:auth-rise_560ms_var(--ease-out)_380ms_both]"
                  >
                    {t("chats.contactLink.asGuest")}
                  </button>
                )}
              </AnimatePresence>
            </>
          ) : state === "open" ? (
            <>
              <Button className="mt-6 h-[52px] w-full text-[16px] [animation:auth-rise_560ms_var(--ease-out)_300ms_both]" disabled={busy} onClick={() => void message()}>
                <MessageCircle size={18} aria-hidden /> {busy ? t("chats.contactLink.opening") : t("chats.contactLink.message")}
              </Button>
              <Button variant="ghost" className="mt-1.5 w-full" onClick={() => router.push("/chats")}>
                {t("chats.contactLink.notNow")}
              </Button>
            </>
          ) : (
            <Button variant="glass" className="mt-6 w-full" onClick={() => router.push("/chats")}>
              {t("chats.backToChats")}
            </Button>
          )}
        </div>
      </motion.main>
      {/* Whose page this is: Parley's mark and name under the card. */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.18 }}
        className="relative mt-6 inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-foreground/70"
      >
        <Logo size={18} />
        Parley
      </motion.p>
    </div>
  );
}

// The page's light: two soft pools of the person's colour, high on the right and low on the left.
function litBy(hue: number) {
  return `radial-gradient(circle at 92% 4%, hsl(${hue} 80% 66% / 0.5), transparent 46%), radial-gradient(circle at 4% 100%, hsl(${(hue + 40) % 360} 70% 52% / 0.28), transparent 44%)`;
}
