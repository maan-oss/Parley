"use client";

import { useAppRouter } from "./app-nav";
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { Building2, CalendarDays, Check, Flag, LogOut, ShieldAlert, ShieldQuestion, Trash2, UserRoundPlus, UserX, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { answered } from "@/lib/i18n/errors";
import type { Chat, Id, State } from "@/lib/types";
import { decideChatScreen } from "@/app/actions";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, Button, Sheet, Spinner, spring } from "./ui";
import { ReportSheet } from "./chat-controls";
import { nameList } from "./activity";

// Message requests and the group safety card (README: Message requests). The server keeps which chats these are
// (lib/server/screening.ts); these screens decide them: Accept, Delete, Block or Report a request, and Exit group or Stay
// on a group's card.

const DAY = 86_400_000;

function partnerOf(chat: Chat, meId: Id): Id | undefined {
  return chat.memberIds.find((id) => id !== meId);
}

// The groups you're in with this person (not counting ones still on their own safety card).
function groupsInCommon(state: State, other: Id): Chat[] {
  return state.chats.filter((c) => c.kind === "group" && !c.exited && !c.screen && c.memberIds.includes(other) && c.memberIds.includes(state.me.id));
}

// What can be done with a message request, from its chat or its row in Message requests. Accept goes to the server, which
// tells every tab; Delete takes the chat out of this person's list (it comes back as a request if they write again); Block
// asks first, then blocks and deletes; Report opens the report sheet with Block on, and deletes the chat if they blocked.
export function useRequestActions(onGone?: (chat: Chat) => void) {
  const { state, act, toast, sync, chat: chatById } = useApp();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState<Id | null>(null);
  const [blocking, setBlocking] = useState<Chat | null>(null);
  const [reporting, setReporting] = useState<Chat | null>(null);
  // The newest state, read when the report sheet closes: whether the person ended up blocked.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  const first = (chat: Chat) => (state.users[partnerOf(chat, state.me.id) ?? ""]?.name ?? chat.name).split(" ")[0];

  const accept = async (chat: Chat) => {
    if (busy) return;
    setBusy(chat.id);
    const res = await answered(() => decideChatScreen(chat.id, "request"));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    // The server's change reaches this tab on its stream; a fresh copy is fetched if it hasn't yet.
    if (chatById(chat.id)?.screen) await sync();
    toast(t("chats.requests.accepted", { name: first(chat) }));
  };
  const remove = (chat: Chat) => {
    act({ type: "remove", chatId: chat.id });
    toast(t("chats.requests.deleted"));
    onGone?.(chat);
  };
  const blockNow = (chat: Chat) => {
    const other = partnerOf(chat, state.me.id);
    if (other) act({ type: "block", userId: other, value: true });
    act({ type: "remove", chatId: chat.id });
    toast(t("chats.requests.blocked", { name: first(chat) }));
    onGone?.(chat);
  };
  const reportDone = (chat: Chat) => {
    const other = partnerOf(chat, state.me.id);
    if (other && latest.current.blocked.includes(other) && latest.current.chats.some((c) => c.id === chat.id)) {
      act({ type: "remove", chatId: chat.id });
      onGone?.(chat);
    }
  };

  const sheets = (
    <>
      <Sheet open={!!blocking} onClose={() => setBlocking(null)} title={blocking ? t("chats.requests.blockTitle", { name: first(blocking) }) : undefined}>
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("chats.requests.blockBody")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setBlocking(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const chat = blocking;
                setBlocking(null);
                if (chat) blockNow(chat);
              }}
            >
              {t("chats.requests.block")}
            </Button>
          </div>
        </div>
      </Sheet>
      <ReportSheet
        chat={reporting}
        then="block"
        onClose={() => {
          const chat = reporting;
          setReporting(null);
          // The sheet's block reaches the state a moment after it closes.
          if (chat) window.setTimeout(() => reportDone(chat), 0);
        }}
        onGone={(chat) => remove(chat)}
      />
    </>
  );

  return { accept, remove, block: (chat: Chat) => setBlocking(chat), report: (chat: Chat) => setReporting(chat), busy, sheets };
}

export type RequestActions = ReturnType<typeof useRequestActions>;

// The card over the message box in a message request: who this is (not a contact, the groups you share), what accepting
// does, and Accept, Block, Report and Delete. Replying accepts too, so the box stays. The actions and their sheets belong to
// the screen around it (useRequestActions), since blocking takes the card away while the report sheet is still open.
export function RequestPanel({ chat, actions }: { chat: Chat; actions: RequestActions }) {
  const { state } = useApp();
  const { t } = useI18n();
  const other = partnerOf(chat, state.me.id) ?? "";
  const person = state.users[other];
  const first = (person?.name ?? chat.name).split(" ")[0];
  const shared = groupsInCommon(state, other);
  const together =
    shared.length === 0 ? t("chats.requests.noGroups") : shared.length === 1 ? t("chats.requests.oneGroup", { name: shared[0].name }) : t("chats.requests.groups", { count: shared.length });
  const busy = actions.busy === chat.id;
  return (
    <motion.section
        key="request"
        layout
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={spring}
        aria-label={t("chats.requests.panel")}
        data-request-panel
        className="glass-strong pointer-events-auto mx-auto mb-2 w-[calc(100%-24px)] max-w-[720px] overflow-hidden rounded-[24px] shadow-[0_18px_44px_-24px_rgb(0_0_0/0.45)]"
      >
        <div className="flex items-start gap-3 px-4 pt-3.5 pb-3">
          <span className="metal grid size-9 shrink-0 place-items-center rounded-full" aria-hidden>
            <ShieldQuestion size={17} strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14.5px] leading-snug font-semibold">{t("chats.requests.notContact", { name: first })}</h2>
            <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{together}</p>
            <p className="mt-1 text-[12.5px] leading-snug text-muted-foreground">{t("chats.requests.explain")}</p>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 px-3 pb-3 md:flex-row-reverse md:items-center md:gap-2">
          <Button className="w-full md:w-auto md:min-w-[132px]" disabled={busy} onClick={() => void actions.accept(chat)}>
            {busy ? <Spinner size={16} /> : <Check size={16} strokeWidth={2.4} aria-hidden />} {t("chats.requests.accept")}
          </Button>
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            <Button variant="danger" size="sm" className="px-2" onClick={() => actions.block(chat)}>
              <UserX size={15} aria-hidden className="shrink-0" /> <span className="truncate">{t("chats.requests.block")}</span>
            </Button>
            <Button variant="danger" size="sm" className="px-2" onClick={() => actions.report(chat)}>
              <Flag size={15} aria-hidden className="shrink-0" /> <span className="truncate">{t("chats.requests.report")}</span>
            </Button>
            <Button variant="ghost" size="sm" className="px-2" onClick={() => actions.remove(chat)}>
              <Trash2 size={15} aria-hidden className="shrink-0" /> <span className="truncate">{t("chats.requests.delete")}</span>
            </Button>
          </div>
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
    router.push("/chats");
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
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="mx-auto flex w-full max-w-[440px] flex-col items-center">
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
        <p className="mt-3 text-center text-[12px] leading-relaxed text-muted-foreground">{t("groups.safety.quiet")}</p>
      </motion.div>
    </div>
  );
}
