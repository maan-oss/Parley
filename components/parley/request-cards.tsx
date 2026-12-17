"use client";

import { useState } from "react";
import * as motion from "motion/react-m";
import { Building2, CalendarDays, Check, Flag, LogOut, MessageCircleOff, ShieldAlert, ShieldQuestion, Trash2, UserRoundPlus, UserX, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { answered } from "@/lib/i18n/errors";
import type { Chat } from "@/lib/types";
import { decideChatScreen } from "@/app/actions";
import { useAppRouter } from "./app-nav";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Spinner, spring } from "./ui";
import { nameList } from "./activity";
import { groupsInCommon, partnerOf, type RequestActions } from "./requests";
import { useSenderFlags } from "./sender-flags";

// The cards an open chat shows while it waits to be decided (README: Message requests): a message request's card over the
// message box, and the safety card a group from a stranger opens on. Kept apart from the actions (requests.tsx), which the
// chat list needs at once, so these load with the chat.

const DAY = 86_400_000;

// The card over the message box in a message request: who this is (their picture, not a contact, the groups you share,
// and what Parley has seen them do when it is worth saying: blocked or reported by several people they wrote to, or writing
// to many people who mostly don't answer), and Block, Report, Delete and Accept in one row under it. Replying accepts too,
// so the box stays.
// The actions and their sheets belong to the screen around it (useRequestActions), since blocking takes the card away
// while the report sheet is still open.
//
// It rises in on a spring with a little give, and drops away when it's decided. On a phone
// the three smaller actions are tiles, icon over word, beside a tall Accept; with more room (beside a contact's info on a
// computer, or a wide chat) they sit in a line, icon beside word, with Accept at the end.
const CARD_IN = { type: "spring", visualDuration: 0.42, bounce: 0.18 } as const;

export function RequestPanel({ chat, actions }: { chat: Chat; actions: RequestActions }) {
  const { state } = useApp();
  const { t } = useI18n();
  const other = partnerOf(chat, state.me.id) ?? "";
  const person = state.users[other];
  const first = (person?.name ?? chat.name).split(" ")[0];
  const shared = groupsInCommon(state, other);
  // Someone writing from your link without an account (a guest chat, lib/server/guests.ts) is said to be just that.
  const together = person?.guest
    ? t("chats.requests.guest")
    : shared.length === 0 ? t("chats.requests.noGroups") : shared.length === 1 ? t("chats.requests.oneGroup", { name: shared[0].name }) : t("chats.requests.groups", { count: shared.length });
  const busy = actions.busy === chat.id;
  const flags = useSenderFlags(chat);
  // Blocks and reports are a warning; writing to many who don't answer is said plainly, since schools and clubs do it too.
  const facts: { key: string; icon: typeof Flag; text: string; warn: boolean }[] = [
    ...(flags?.flagged ? [{ key: "flagged", icon: Flag, text: t("chats.requests.flagged", { count: flags.flagged }), warn: true }] : []),
    ...(flags?.reached ? [{ key: "reached", icon: MessageCircleOff, text: t("chats.requests.reached", { count: flags.reached }), warn: false }] : []),
  ];
  const warned = facts.some((f) => f.warn);
  const quiet: { key: string; label: string; icon: typeof UserX; tone: "danger" | "plain"; run: () => void }[] = [
    { key: "block", label: t("chats.requests.block"), icon: UserX, tone: "danger", run: () => actions.block(chat) },
    { key: "report", label: t("chats.requests.report"), icon: Flag, tone: "danger", run: () => actions.report(chat) },
    { key: "delete", label: t("chats.requests.delete"), icon: Trash2, tone: "plain", run: () => actions.remove(chat) },
  ];
  return (
    <motion.section
      key="request"
      layout
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: CARD_IN }}
      exit={{ opacity: 0, y: 18, scale: 0.97, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
      aria-label={t("chats.requests.panel")}
      data-request-panel
      className="menu-surface pointer-events-auto @container/req mx-auto mb-2 w-[calc(100%-24px)] max-w-[720px] origin-bottom overflow-hidden rounded-[26px]"
    >
      <div className="flex items-center gap-3 px-4 pt-4">
        {/* Their picture, marked as someone you haven't added. */}
        <span className="relative shrink-0">
          <Avatar name={person?.name ?? chat.name} hue={chat.hue} photo={chat.photo} size={42} />
          <span aria-hidden className="absolute -end-1 -bottom-1 grid size-[19px] place-items-center rounded-full bg-(--surface) text-muted-foreground ring-[1.5px] ring-(--surface)">
            <ShieldQuestion size={13} strokeWidth={2.1} />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] leading-snug font-semibold tracking-[-0.005em]" dir="auto">
            {t("chats.requests.notContact", { name: first })}
          </h2>
          <p className="mt-px truncate text-[13px] leading-snug text-muted-foreground" dir="auto">
            {together}
          </p>
        </div>
      </div>
      {/* What Parley has seen them do (lib/server/outreach.ts): facts with a number, never a guess from who they are. */}
      {facts.length > 0 && (
        <ul role="list" data-sender-flags className={cn("mx-3 mt-3 flex flex-col gap-1.5 rounded-[14px] px-3 py-2.5 text-[13px] leading-snug", warned ? "bg-(--danger)/[0.08]" : "bg-foreground/[0.05]")}>
          {facts.map((f) => (
            <li key={f.key} data-sender-flag={f.key} className="flex items-start gap-2" dir="auto">
              <f.icon size={14} strokeWidth={2.1} aria-hidden className={cn("mt-[2px] shrink-0", f.warn ? "text-(--danger)" : "text-muted-foreground")} />
              <span className="min-w-0">{f.text}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.75fr)] gap-1.5 p-3 pt-3.5 @md/req:flex @md/req:items-center @md/req:gap-1"
      >
        {quiet.map((a) => (
          <button
            key={a.key}
            type="button"
            title={a.label}
            data-request-action={a.key}
            data-haptic={a.tone === "danger" ? "warning" : undefined}
            onClick={a.run}
            className={cn(
              "flex h-[54px] min-w-0 flex-col items-center justify-center gap-1 rounded-[16px] bg-foreground/[0.045] px-1 text-[12px] leading-none font-semibold transition-[background-color,transform] duration-150 select-none hover:bg-foreground/[0.08] active:scale-[0.92]",
              "@md/req:h-10 @md/req:flex-row @md/req:gap-1.5 @md/req:rounded-full @md/req:bg-transparent @md/req:px-3.5 @md/req:text-[14px] @md/req:font-medium",
              a.tone === "danger" ? "text-(--danger) @md/req:hover:bg-(--danger)/[0.08]" : "text-foreground/75 @md/req:hover:bg-foreground/[0.06]",
            )}
          >
            <a.icon size={17} strokeWidth={1.9} aria-hidden className="shrink-0" />
            <span className="max-w-full truncate">{a.label}</span>
          </button>
        ))}
        <Button className="h-[54px] min-w-0 rounded-[16px] px-3 text-[15px] font-semibold @md/req:ms-auto @md/req:h-10 @md/req:min-w-[132px] @md/req:rounded-full @md/req:px-5" disabled={busy} onClick={() => void actions.accept(chat)}>
          {busy ? <Spinner size={16} /> : <Check size={17} strokeWidth={2.4} aria-hidden className="shrink-0" />}
          <span className="truncate">{t("chats.requests.accept")}</span>
        </Button>
      </div>
    </motion.section>
  );
}

// "Made today", "Made 3 days ago", or "Made on" its date when it is older than a month: how long the group has been around.
// A group made in the last day or two is marked, since groups set up for a scam tend to be new.
function madeLine(made: number, now: number, i18n: ReturnType<typeof useI18n>): { text: string; recent: boolean } {
  const days = Math.floor((now - made) / DAY);
  if (days < 30) return { text: i18n.t("groups.safety.made", { when: i18n.format.relative(-Math.max(0, days), "day") }), recent: days < 2 };
  return { text: i18n.t("groups.safety.madeOn", { date: i18n.format.date(made) }), recent: false };
}

// A group someone outside your contacts added you to opens here instead of on its messages: who added you, how many are in
// it, when it was made, whether any of your contacts are in it, and its community. Exit group leaves without showing what
// was said; Stay opens the group. Until then it stays quiet (no sound, no alert, no badge).
export function GroupSafetyCard({ chat }: { chat: Chat }) {
  const { state, act, toast, sync, chat: chatById } = useApp();
  const i18n = useI18n();
  const { t, locale, errorText } = i18n;
  const router = useAppRouter();
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const screen = chat.screen;
  if (!screen) return null;
  const adder = state.users[screen.by];
  const adderName = adder?.name ?? t("common.unknown");
  const count = chat.memberIds.length;
  const contacts = (screen.contacts ?? []).map((id) => state.users[id]?.name.split(" ")[0]).filter((n): n is string => !!n);
  const made = madeLine(screen.made ?? screen.at, now, i18n);

  const stay = async () => {
    if (busy) return;
    setBusy(true);
    const res = await answered(() => decideChatScreen(chat.id, "group"));
    setBusy(false);
    if (!res.ok) return toast(errorText(res));
    if (chatById(chat.id)?.screen) await sync();
  };
  const exit = () => {
    act({ type: "exit", chatId: chat.id, userId: state.me.id, message: null });
    act({ type: "remove", chatId: chat.id });
    toast(t("groups.safety.left"));
    router.replace("/chats");
  };

  const rows: { icon: typeof Users; title: string; text?: string; tone?: "warn" }[] = [
    { icon: UserRoundPlus, title: t("groups.safety.addedBy", { name: adderName }), text: t("groups.safety.notContact") },
    {
      icon: Users,
      title: t("groups.safety.members", { count }),
      text: contacts.length ? t("groups.safety.contactsIn", { count: contacts.length, names: nameList(contacts.slice(0, 3), locale) }) : t("groups.safety.noContacts"),
      tone: contacts.length ? undefined : "warn",
    },
    { icon: CalendarDays, title: made.text, tone: made.recent ? "warn" : undefined },
    ...(screen.community ? [{ icon: Building2, title: t("groups.safety.community", { name: screen.community }) }] : []),
  ];

  return (
    <div data-safety-card className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 [--head-h:inherit] pt-[calc(var(--head-h,64px)+20px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <motion.div initial={{ opacity: 0, transform: "translateY(12px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="mx-auto flex w-full max-w-[440px] flex-col items-center">
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={76} />
        <h2 className="mt-3 max-w-full truncate text-center text-[20px] leading-tight font-bold tracking-[-0.01em]" dir="auto">
          {chat.name}
        </h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{t("groups.safety.subtitle")}</p>

        <ul role="list" aria-label={t("groups.safety.about")} className="glass mt-5 w-full divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
          {rows.map((r) => (
            <li key={r.title} className="flex items-start gap-3.5 px-4 py-3">
              <span className={cn("mt-px grid size-9 shrink-0 place-items-center rounded-[11px]", r.tone === "warn" ? "bg-(--danger)/10 text-(--danger)" : "bg-foreground/[0.07]")} aria-hidden>
                <r.icon size={18} strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-medium" dir="auto">{r.title}</span>
                {r.text && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{r.text}</span>}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-foreground/[0.04] px-3.5 py-3 text-[12.5px] leading-relaxed text-muted-foreground">
          <ShieldAlert size={15} className="mt-0.5 shrink-0" aria-hidden />
          {t("groups.safety.warning")}
        </p>

        <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
          <Button variant="destructive" onClick={exit} disabled={busy}>
            <LogOut size={16} aria-hidden className="rtl:-scale-x-100" /> {t("groups.safety.exit")}
          </Button>
          <Button variant="glass" onClick={() => void stay()} disabled={busy}>
            {busy ? <Spinner size={16} /> : <Check size={16} strokeWidth={2.4} aria-hidden />} {t("groups.safety.stay")}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
