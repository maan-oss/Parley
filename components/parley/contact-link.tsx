"use client";

import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, QrCode } from "lucide-react";
import { openContactLink } from "@/app/actions";
import type { ContactLinkCard as Card } from "@/lib/server/contact-links";
import { answered, type Failure } from "@/lib/i18n/errors";
import { Avatar, Button, Empty, spring } from "./ui";
import { useI18n } from "./i18n";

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
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  const back = `/add/${token}`;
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
    router.push(`/welcome?${create ? "new=1&" : ""}next=${encodeURIComponent(back)}`);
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

  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-5">
      <motion.main
        initial={{ opacity: 0, transform: "translateY(14px) scale(0.98)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        transition={spring}
        data-contact-card
        className="glass-strong flex w-full max-w-[380px] flex-col items-center rounded-[28px] px-7 pt-6 pb-7 text-center"
      >
        <p className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium tracking-wide text-muted-foreground">
          <QrCode size={14} strokeWidth={2} aria-hidden /> {t("settings.qr.contact")}
        </p>
        {card ? (
          <Avatar name={card.user.name} hue={card.user.hue} photo={card.user.photo} size={88} />
        ) : (
          <Avatar name={name} hue={preview?.hue ?? 0} size={88} />
        )}
        <h1 className="mt-5 max-w-full text-[22px] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]" dir="auto">
          {name}
        </h1>
        {card && (
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            <bdi dir="ltr">@{card.user.handle}</bdi>
          </p>
        )}
        {card?.user.about && (
          <p className="mt-3.5 max-w-full text-[14.5px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere]" dir="auto" data-contact-about>
            {card.user.about}
          </p>
        )}

        {signedOut && <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">{t("chats.contactLink.invited", { name: first })}</p>}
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
            <Button className="mt-6 w-full" onClick={() => signInThen(true)}>
              {t("auth.submit.signUp")}
            </Button>
            <Button variant="ghost" className="mt-1.5 w-full" onClick={() => signInThen(false)}>
              {t("auth.submit.signIn")}
            </Button>
          </>
        ) : state === "open" ? (
          <>
            <Button className="mt-6 w-full" disabled={busy} onClick={() => void message()}>
              <MessageCircle size={17} aria-hidden /> {busy ? t("chats.contactLink.opening") : t("chats.contactLink.message")}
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
      </motion.main>
    </div>
  );
}
