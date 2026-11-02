"use client";

import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarClock, CalendarDays, Download, Link2Off, Lock, LockKeyhole, Phone } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { sameDay } from "@/lib/format";
import { EVENT_LENGTH_MS, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import type { Translate } from "@/lib/i18n";
import type { Failure } from "@/lib/i18n/errors";
import { botCheckSiteKey, joinAsGuest, openCallLink, peekCallLink } from "@/app/actions";
import type { CallLinkPreview, LinkPerson } from "@/lib/server/calls";
import { callBackdrop } from "./call-screen";
import { linkUrl, rememberLink } from "./call-link-store";
import { useI18n } from "./i18n";
import { Avatar, Button, Empty, spring, useNow } from "./ui";
import { loadTurnstile, turnstileApi } from "./auth-screen";


const first = (name: string) => name.split(" ")[0];

function whoIsIn(t: Translate, people: LinkPerson[]) {
  const names = people.map((p) => first(p.name));
  if (names.length === 0) return t("calls.lobby.nobody");
  if (names.length === 1) return t("calls.lobby.one", { name: names[0] });
  if (names.length === 2) return t("calls.lobby.two", { first: names[0], second: names[1] });
  return t("calls.lobby.more", { first: names[0], second: names[1], count: names.length - 2 });
}

// A link's call set for a time, on its page: when it starts, and Add to calendar for whoever opened it. Both calendar choices are
// made here (lib/events.ts), with the link and an alarm a quarter of an hour before, so the calendar reminds them.
function LobbySchedule({ startsAt, now, media, creator, mine, url }: { startsAt: number; now: number; media: "voice" | "video"; creator: string; mine: boolean; url: string }) {
  const { t, format } = useI18n();
  const video = media === "video";
  const title = mine ? t(video ? "calls.link.calendarVideoMine" : "calls.link.calendarVoiceMine") : t(video ? "calls.link.calendarVideo" : "calls.link.calendarVoice", { name: first(creator) });
  const event: CalendarEvent = { id: `call-${startsAt}`, title, startsAt, endsAt: startsAt + EVENT_LENGTH_MS, callUrl: url, note: t("calls.link.calendarNote"), before: 15 };
  const when = sameDay(startsAt, now) ? format.clock(startsAt) : `${format.date(startsAt)} · ${format.clock(startsAt)}`;
  const download = () => {
    const href = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = icsName(title);
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  const chip = "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground/[0.06] px-3 text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.1] sm:h-9";
  return (
    <div data-lobby-scheduled className="mt-4 w-full rounded-[20px] bg-foreground/[0.045] p-3.5 text-start">
      <div className="flex items-center gap-3">
        <span className="metal grid size-10 shrink-0 place-items-center rounded-[13px]" aria-hidden>
          <CalendarClock size={18} strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-medium text-muted-foreground">{t("calls.lobby.startsTitle")}</span>
          <span className="block truncate text-[15.5px] font-semibold" suppressHydrationWarning>
            {when}
          </span>
        </span>
      </div>
      {startsAt > now && <p className="mt-2 text-[12.5px] leading-snug text-muted-foreground">{t("calls.lobby.startsSoon")}</p>}
      <div className="mt-3 flex gap-2">
        <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={chip} data-calendar-google>
          <CalendarDays size={15} aria-hidden /> {t("thread.event.calendar.google")}
        </a>
        <button type="button" onClick={download} className={chip} data-calendar-file>
          <Download size={15} aria-hidden /> {t("thread.event.calendar.file")}
        </button>
      </div>
    </div>
  );
}

// Where a guest's browser keeps the link they came in through, so "Rejoin" can bring them back to it after they leave.
export const GUEST_LINK_KEY = "parley:guest-link";

// The bot check (Cloudflare Turnstile) for joining as a guest, when the server has it on: the same as signing up.
function useBotCheck(on: boolean) {
  // The element the check is drawn into, set by its ref callback.
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const token = useRef<string | undefined>(undefined);
  const widget = useRef<string | undefined>(undefined);
  const [siteKey, setSiteKey] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    botCheckSiteKey().then((key) => { if (live) setSiteKey(key); }).catch(() => {});
    return () => { live = false; };
  }, [on]);
  useEffect(() => {
    if (!siteKey || !box) return;
    let cancelled = false;
    const draw = () => {
      const api = turnstileApi();
      if (cancelled || !api || widget.current) return;
      widget.current = api.render(box, {
        sitekey: siteKey,
        callback: (value: string) => { token.current = value; },
        "expired-callback": () => { token.current = undefined; },
        "error-callback": () => { token.current = undefined; },
      });
    };
    if (turnstileApi()) draw();
    else void loadTurnstile().then(draw);
    return () => {
      cancelled = true;
      const api = turnstileApi();
      if (api && widget.current) api.remove(widget.current);
      widget.current = undefined;
      token.current = undefined;
    };
  }, [siteKey, box]);
  const reset = () => {
    token.current = undefined;
    const api = turnstileApi();
    if (api && widget.current) api.reset(widget.current);
  };
  return { setBox, shown: !!siteKey, token: () => token.current, reset };
}

// The page behind a call link: whose call it is, who's in it now, and a button to join. Someone signed out joins as a
// guest, as WhatsApp's guest calls let anyone: they type a name and ask to join, and the link's maker lets them in. They
// can sign in instead (and come back here).
export function CallLinkLobby({ token, preview, signedOut = false }: { token: string; preview: CallLinkPreview; signedOut?: boolean }) {
  const router = useRouter();
  const { t, format, errorText } = useI18n();
  const [view, setView] = useState(preview);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Failure | null>(null);
  const now = useNow(30_000);
  const guest = view.state === "open" && view.guest === true;
  const [name, setName] = useState("");
  const { setBox: setBotBox, shown: botShown, token: botToken, reset: botReset } = useBotCheck(guest);

  // Who's in the call is kept fresh while the page is open.
  useEffect(() => {
    if (view.state !== "open") return;
    const id = window.setInterval(() => void peekCallLink(token).then(setView), 5000);
    return () => window.clearInterval(id);
  }, [token, view.state]);

  if (view.state !== "open") {
    const who = view.creatorName ? first(view.creatorName) : null;
    const copy =
      view.state === "expired"
        ? { title: t("calls.lobby.expiredTitle"), text: who ? t("calls.lobby.expiredAny", { name: who }) : t("calls.lobby.expiredAnyAnon") }
        : view.state === "ended"
          ? { title: t("calls.lobby.revokedTitle"), text: who ? t("calls.lobby.revokedText", { name: who }) : t("calls.lobby.revokedTextAnon") }
          : { title: t("calls.lobby.invalidTitle"), text: t("calls.lobby.invalidText") };
    return (
      <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
        <div role="alert">
          <Empty icon={Link2Off} title={copy.title} text={copy.text} action={<Button variant="glass" onClick={() => router.push(signedOut ? "/welcome" : "/calls")}>{signedOut ? t("calls.guest.openParley") : t("calls.lobby.goToCalls")}</Button>} />
        </div>
      </div>
    );
  }

  const video = view.media === "video";
  // A call set for a time: shown until a little after it starts.
  const scheduled = !!view.startsAt && !!now && view.startsAt > now - 30 * 60_000;
  const early = !!view.startsAt && !!now && view.startsAt > now;
  const join = async () => {
    setBusy(true);
    setError(null);
    if (guest) {
      const res = await joinAsGuest(token, name, botToken());
      if (!res.ok) {
        setBusy(false);
        setError(res);
        botReset();
        return;
      }
      try {
        window.sessionStorage.setItem(GUEST_LINK_KEY, window.location.href);
      } catch {
        // Without it there's no Rejoin later; the call itself works.
      }
      // A full load, so the page starts with the guest's sign-in.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/guest/${res.linkId}`);
      return;
    }
    const res = await openCallLink(token);
    if (!res.ok) {
      setBusy(false);
      setError(res);
      void peekCallLink(token).then(setView);
      return;
    }
    rememberLink(res.linkId, linkUrl(token));
    router.replace(`/call-room/${res.linkId}`);
  };

  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-4">
      <motion.main
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        aria-labelledby="call-link-title"
        className="glass-strong w-full max-w-[400px] overflow-hidden rounded-[30px]"
      >
        {/* The call's own colours, so the card looks like the call it leads to. */}
        <div className="relative flex h-[184px] flex-col items-center justify-center gap-3 text-white" style={{ background: callBackdrop(view.creator.hue) }}>
          <span className="relative">
            <Avatar name={view.creator.name} hue={view.creator.hue} photo={view.creator.photo} size={88} className="rounded-full ring-4 ring-white/15" />
            <span className="metal absolute -end-1 -bottom-1 grid size-8 place-items-center rounded-full ring-[3px] ring-black/20">
              {video ? <Video size={15} /> : <Phone size={14} />}
            </span>
          </span>
        </div>

        <div className="flex flex-col items-center px-7 pt-6 pb-7 text-center">
          <p className="text-[13px] font-medium text-muted-foreground">{video ? t("calls.link.videoTitle") : t("calls.link.voiceTitle")}</p>
          <h1 id="call-link-title" className="mt-1 text-[22px] leading-tight font-bold tracking-[-0.02em]" dir="auto">
            {view.mine ? t("calls.lobby.yours") : t("calls.lobby.theirs", { name: view.creator.name })}
          </h1>
          {/* A div, not a p: the avatars inside it are divs. */}
          <div className="mt-3 flex items-center gap-2.5 text-[14.5px]" role="status" aria-live="polite">
            {view.inCall.length > 0 && (
              <span className="flex -space-x-2" aria-hidden>
                {view.inCall.slice(0, 4).map((p) => (
                  <Avatar key={p.id} name={p.name} hue={p.hue} photo={p.photo} size={26} className="rounded-full ring-2 ring-(--glass-strong)" />
                ))}
              </span>
            )}
            <span>{view.full ? t("calls.lobby.full", { count: view.max }) : whoIsIn(t, view.inCall)}</span>
          </div>
          {/* A call set for later: when it starts, and a way to put it in a calendar (made on this device, lib/events.ts). */}
          {scheduled && now && <LobbySchedule startsAt={view.startsAt!} now={now} media={view.media} creator={view.creator.name} mine={view.mine} url={linkUrl(token)} />}

          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground" suppressHydrationWarning>
            {now && !sameDay(view.expiresAt, now) && !sameDay(view.expiresAt, now + 86_400_000)
              ? t(video ? "calls.lobby.noteVideoOn" : "calls.lobby.noteVoiceOn", { date: format.date(view.expiresAt), time: format.clock(view.expiresAt) })
              : t(
                  now && !sameDay(view.expiresAt, now)
                    ? video
                      ? "calls.lobby.noteVideoTomorrow"
                      : "calls.lobby.noteVoiceTomorrow"
                    : video
                      ? "calls.lobby.noteVideo"
                      : "calls.lobby.noteVoice",
                  { time: now ? format.clock(view.expiresAt) : "…" },
                )}
          </p>

          {view.approval && !view.mine && !view.locked && <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("calls.lobby.needsApproval", { name: first(view.creator.name) })}</p>}
          {view.locked && (
            <p role="status" data-lobby-locked className="mt-3 flex items-start gap-2 rounded-2xl bg-foreground/[0.05] px-3.5 py-2.5 text-start text-[13.5px] leading-relaxed">
              <LockKeyhole size={15} strokeWidth={2.2} className="mt-[3px] shrink-0" aria-hidden />
              {t("calls.lobby.locked", { name: first(view.creator.name) })}
            </p>
          )}

          {/* Without an account: a name to join with, as WhatsApp's guests type one. */}
          {guest && (
            <form
              className="mt-5 w-full text-start"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim() && !busy && !view.full) void join();
              }}
            >
              <label htmlFor="guest-name" className="text-[13px] font-medium text-muted-foreground">
                {t("calls.guest.nameLabel")}
              </label>
              <input
                id="guest-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                autoComplete="name"
                autoFocus
                placeholder={t("calls.guest.namePlaceholder")}
                className="glass mt-1.5 h-12 w-full rounded-2xl px-4 text-[16px] outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-(--fresh-ink)/40"
              />
              <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                <Lock size={13} strokeWidth={2.4} className="mt-[3px] shrink-0" aria-hidden />
                {t("calls.guest.note")}
              </p>
              {botShown && <div ref={setBotBox} className="mt-3 flex justify-center" />}
            </form>
          )}

          {error && (
            <p role="alert" className="mt-4 text-[13.5px] text-(--danger)">
              {errorText(error)}
            </p>
          )}

          <Button className="mt-6 w-full" disabled={busy || view.full || (guest && !name.trim()) || (!!view.locked && !view.mine)} onClick={() => void join()}>
            {video ? <Video size={17} /> : <Phone size={17} />}{" "}
            {busy ? t("calls.lobby.joining") : (view.approval && !view.mine) || guest ? t("calls.lobby.askToJoin") : early ? t("calls.lobby.joinNow") : t("calls.link.joinCall")}
          </Button>
          {guest ? (
            // A full load: the welcome page starts fresh, without this page kept behind it.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            <Button variant="ghost" className="mt-1.5 w-full" onClick={() => window.location.assign(`/welcome?next=${encodeURIComponent(`/call-link/${token}`)}`)}>
              {t("calls.guest.signIn")}
            </Button>
          ) : (
            <Button variant="ghost" className="mt-1.5 w-full" onClick={() => router.push("/calls")}>
              {t("calls.lobby.notNow")}
            </Button>
          )}
        </div>
      </motion.main>
    </div>
  );
}
