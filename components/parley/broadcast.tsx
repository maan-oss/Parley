"use client";

import { serverNow } from "@/lib/clock";
import Link from "next/link";
import { goBack, startedChat, useAppRouter } from "./app-nav";
import { copyToClipboard } from "@/lib/clipboard";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, CheckCheck, Copy, Ellipsis, Info, Megaphone, MessageCircle, Pencil, RotateCw, Trash2, UserPlus, Users, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { sameDay } from "@/lib/format";
import { BROADCAST_KINDS, BROADCAST_MAX, BROADCAST_NAME_MAX, broadcastTicks } from "@/lib/groups";
import type { Translate } from "@/lib/i18n";
import type { BroadcastList, Chat, Id, Message, State, User } from "@/lib/types";
import { broadcastContacts, openDirect } from "@/app/actions";
import { useApp, uid, type SendInput, type UploadJob } from "./provider";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { Unfold, BackChevron, ActionMenu, Avatar, Button, CloseX, Empty, Group, IconButton, Row, Sheet, spring, useIsDesktop, type MenuItem, ConfirmSheet, SUB_HEADER, SUB_TITLE, PickMark, Skeleton } from "./ui";
import { SearchField } from "./pickers";
import { titleMorph } from "./shell";
import { Composer } from "./composer";
import { MessageRow, previewBody } from "./messages";
import { PhotoViewer, type ViewerItem } from "./viewer";
import { GroupTextSheet } from "./group-admin";
import { BroadcastAvatar, recipientsLabel } from "./broadcast-list";
import { useI18n, useT } from "./i18n";

// Broadcast lists. One message goes to each recipient as a normal message in their own one-to-one chat with
// you, so nobody on the list sees who else got it, and replies come back to that chat. The list and its
// thread are yours alone. The server does the sending (commitBroadcastMessage in lib/server/engine.ts).

const FIVE_MIN = 5 * 60_000;

// A translated sentence with markup where its {placeholder} is, so the words around it can be in any order.
function fill(text: string, parts: Record<string, ReactNode>): ReactNode {
  return text.split(/(\{\w+\})/g).map((piece, i) => {
    const name = /^\{(\w+)\}$/.exec(piece)?.[1];
    return name && name in parts ? <Fragment key={i}>{parts[name]}</Fragment> : piece;
  });
}

function namesOf(list: BroadcastList, state: State, t: Translate, max = 4): string {
  const names = list.recipients.map((id) => state.users[id]?.name.split(" ")[0]).filter(Boolean) as string[];
  if (names.length === 0) return recipientsLabel(list, t);
  const sep = t("groups.broadcast.separator");
  return names.length > max ? t("groups.broadcast.namesMore", { names: names.slice(0, max).join(sep), count: names.length - max }) : names.join(sep);
}

// ----- Picking people -----

// The people who can go on a list (your contacts, from the server), plus anyone already on it.
function useCandidates(keep: Id[]): { people: User[] | null } {
  const { state } = useApp();
  const [loaded, setLoaded] = useState<User[] | null>(null);
  useEffect(() => {
    let alive = true;
    void broadcastContacts().then((list) => alive && setLoaded(list));
    return () => {
      alive = false;
    };
  }, []);
  const people = useMemo(() => {
    if (!loaded) return null;
    const ids = new Set(loaded.map((u) => u.id));
    const extra = keep.filter((id) => !ids.has(id)).map((id) => state.users[id]).filter((u): u is User => !!u);
    // The server's list carries no pictures (a profile photo is sealed): each person is drawn as this device knows them.
    return [...loaded.map((u) => (state.users[u.id] ? { ...u, ...state.users[u.id] } : u)), ...extra].sort((a, b) => a.name.localeCompare(b.name));
  }, [loaded, keep, state.users]);
  return { people };
}

function PersonPick({ u, on, disabled, onToggle }: { u: User; on: boolean; disabled?: boolean; onToggle: () => void }) {
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={on}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && onToggle()}
        className={cn("focus-inset flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.05]", disabled && "opacity-45")}
      >
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{u.about || <bdi dir="ltr">@{u.handle}</bdi>}</span>
        </span>
        <PickMark on={on} size={24} />
      </button>
    </li>
  );
}

// Search, the chosen people as removable chips, and everyone else to tick. Shared by New broadcast list and
// Edit recipients.
function RecipientPicker({ people, picked, onChange }: { people: User[] | null; picked: Id[]; onChange: (ids: Id[]) => void }) {
  const { state } = useApp();
  const t = useT();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const full = picked.length >= BROADCAST_MAX;
  const shown = (people ?? []).filter((u) => !needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle));
  const toggle = (id: Id) => onChange(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const pickedUsers = picked.map((id) => state.users[id] ?? people?.find((u) => u.id === id)).filter((u): u is User => !!u);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AnimatePresence initial={false}>
        {pickedUsers.length > 0 && (
          <Unfold as="ul"
            key="chips"
            aria-label={t("groups.broadcast.chosen")}
            className="no-scrollbar flex shrink-0 gap-3 overflow-x-auto px-1 pt-1 pb-3"
          >
            {pickedUsers.map((u) => (
              <motion.li key={u.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="w-[58px] shrink-0">
                <button type="button" onClick={() => toggle(u.id)} aria-label={t("groups.broadcast.remove", { name: u.name })} className="group flex w-full flex-col items-center gap-1">
                  <span className="relative">
                    <Avatar name={u.name} hue={u.hue} photo={u.photo} size={48} />
                    <span className="absolute -end-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-foreground text-background ring-2 ring-background transition-transform group-active:scale-[0.92]">
                      <X size={11} strokeWidth={3} />
                    </span>
                  </span>
                  <span className="w-full truncate text-center text-[11.5px] font-medium">{u.name.split(" ")[0]}</span>
                </button>
              </motion.li>
            ))}
          </Unfold>
        )}
      </AnimatePresence>
      <SearchField value={q} onChange={setQ} placeholder={t("groups.broadcast.search")} />
      <ul role="list" className="scroll-edge mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-2" data-recipient-list>
        {people === null && (
          <li>
            <Skeleton kind="rows" count={4} label={t("groups.broadcast.loading")} />
          </li>
        )}
        {people !== null && shown.map((u) => <PersonPick key={u.id} u={u} on={picked.includes(u.id)} disabled={full && !picked.includes(u.id)} onToggle={() => toggle(u.id)} />)}
        {people !== null && people.length > 0 && shown.length === 0 && <li className="px-2 py-6 text-center text-[14px] text-muted-foreground">{t("groups.broadcast.noMatch", { query: q.trim() })}</li>}
      </ul>
    </div>
  );
}

// ----- New broadcast list -----

export function NewBroadcast() {
  const { state, act } = useApp();
  const t = useT();
  const router = useAppRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [picked, setPicked] = useState<Id[]>([]);
  const [name, setName] = useState("");
  const { people } = useCandidates([]);
  // Picking people: the name big beside the back arrow at the top, small in the middle once the list scrolls (titleMorph),
  // as New group's. The line under it (how many are picked) goes with it.
  const pickWrap = useRef<HTMLDivElement>(null);
  const listShown = people !== null && people.length > 0;
  useLayoutEffect(() => {
    const head = pickWrap.current?.querySelector<HTMLElement>(".sub-header");
    // With no one to pick yet (no contacts), nothing scrolls under it and it stays big.
    const list = pickWrap.current?.querySelector<HTMLElement>("[data-recipient-list]") ?? pickWrap.current;
    if (step !== 1 || !head || !list) return;
    return titleMorph(head, list);
  }, [step, listShown]);
  const back = (
    <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={() => (step === 2 ? setStep(1) : goBack(router, "/chats"))} />
  );
  const headerFor = (sub: string) => (
    <header className={SUB_HEADER}>
      {back}
      <div className="min-w-0 flex-1">
        <h1 className={SUB_TITLE}>{t("chats.menu.newBroadcast")}</h1>
        <p className="text-[12.5px] text-muted-foreground tabular-nums" aria-live="polite">{sub}</p>
      </div>
    </header>
  );

  const create = () => {
    const clean = name.replace(/\s+/g, " ").trim();
    if (!clean || picked.length === 0) return;
    const now = Date.now();
    const id = `bl_${uid()}`;
    act({ type: "broadcastList", list: { id, name: clean, recipients: picked, createdAt: now, lastAt: now } });
    // In place of the form, so back from the new list goes to where the form was opened from, not into the form again.
    startedChat(router, `/chats/${id}`);
  };

  if (step === 1) {
    return (
      <div ref={pickWrap} className="flex min-h-0 flex-1 flex-col">
        {headerFor(t("groups.broadcast.pickedOf", { count: picked.length, max: BROADCAST_MAX }))}
        {people !== null && people.length === 0 ? (
          // The room between the header and the foot, so Next stays at the foot.
          <div className="flex min-h-0 flex-1 flex-col justify-center">
            <Empty
              compact
              icon={Users}
              art="contacts"
              title={t("groups.broadcast.noContacts")}
              action={<Button onClick={() => router.push("/new/chat")}>{t("chats.empty.action")}</Button>}
            />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-3 md:px-5">
            <p className="mb-3 flex items-start gap-2.5 rounded-2xl glass-tile px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
              <Megaphone size={14} className="mt-0.5 shrink-0" />
              {t("groups.broadcast.intro")}
            </p>
            <RecipientPicker people={people} picked={picked} onChange={setPicked} />
          </div>
        )}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-foreground/[0.08] bg-background/85 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur-xl md:px-7 md:pb-4">
          <span className="text-[14px] text-muted-foreground">{picked.length ? t("chats.selected", { count: picked.length }) : t("chats.group.choose")}</span>
          <Button disabled={picked.length === 0} onClick={() => setStep(2)}>
            {t("common.next")} <ArrowRight size={16} className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    );
  }

  const chosen = picked.map((id) => state.users[id] ?? people?.find((u) => u.id === id)).filter((u): u is User => !!u);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {headerFor(recipientsLabel({ recipients: picked }, t))}
      <form
        className="flex flex-col gap-5 px-5 md:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <div className="flex items-center gap-4">
          <BroadcastAvatar size={72} />
          <label className="glass flex h-14 min-w-0 flex-1 items-center rounded-2xl px-4 focus-within:shadow-[0_0_0_2px_var(--ring)]">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("groups.broadcast.listName")} aria-label={t("groups.broadcast.listName")} maxLength={BROADCAST_NAME_MAX} autoFocus dir="auto" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" />
          </label>
        </div>
        <div>
          <p className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("groups.broadcast.recipientsHeading", { count: chosen.length })}</p>
          <div className="glass no-scrollbar flex max-h-[40dvh] flex-wrap gap-2 overflow-y-auto rounded-[22px] p-3">
            {chosen.map((u) => (
              <span key={u.id} className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-[13px]">
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={24} />
                {u.name.split(" ")[0]}
              </span>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={!name.trim()}>
          {t("groups.broadcast.create")}
        </Button>
      </form>
    </div>
  );
}

// ----- Edit recipients -----

function RecipientsSheet({ open, onClose, list }: { open: boolean; onClose: () => void; list: BroadcastList }) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t("groups.broadcast.editRecipients")} className="md:h-[min(720px,82vh)]" bodyClassName="flex flex-col">
      <RecipientsForm list={list} onDone={onClose} />
    </Sheet>
  );
}

function RecipientsForm({ list, onDone }: { list: BroadcastList; onDone: () => void }) {
  const { act, toast } = useApp();
  const t = useT();
  const [picked, setPicked] = useState<Id[]>(list.recipients);
  const { people } = useCandidates(list.recipients);
  const changed = picked.length !== list.recipients.length || picked.some((id) => !list.recipients.includes(id));
  return (
    <>
      <div className="flex min-h-[50dvh] flex-1 flex-col px-4 md:min-h-0">
        <RecipientPicker people={people} picked={picked} onChange={setPicked} />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-foreground/[0.08] px-5 py-3">
        <span className="text-[13.5px] text-muted-foreground tabular-nums">{t("groups.broadcast.countOf", { count: picked.length, max: BROADCAST_MAX })}</span>
        <Button
          disabled={!changed || picked.length === 0}
          onClick={() => {
            act({ type: "broadcastList", list: { ...list, recipients: picked } });
            toast(t("groups.broadcast.updated"));
            onDone();
          }}
        >
          {t("common.save")}
        </Button>
      </div>
    </>
  );
}

// ----- The list's thread -----

function useListActions(list: BroadcastList | undefined) {
  const { act, toast } = useApp();
  const t = useT();
  const router = useAppRouter();
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [editing, setEditing] = useState<null | "name" | "recipients">(null);
  const remove = () => {
    if (!list) return;
    setConfirm({
      title: t("groups.broadcast.deleteTitle", { name: list.name }),
      body: t("groups.broadcast.deleteBody"),
      label: t("groups.broadcast.deleteList"),
      danger: true,
      run: () => {
        act({ type: "removeBroadcast", id: list.id });
        toast(t("groups.broadcast.deleted"));
        router.replace("/chats");
      },
    });
  };
  const sheets = list ? (
    <>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      <GroupTextSheet
        open={editing === "name"}
        onClose={() => setEditing(null)}
        title={t("groups.broadcast.listName")}
        label={t("groups.broadcast.listName")}
        initial={list.name}
        max={BROADCAST_NAME_MAX}
        required
        onSave={(name) => act({ type: "broadcastList", list: { ...list, name } })}
      />
      <RecipientsSheet open={editing === "recipients"} onClose={() => setEditing(null)} list={list} />
    </>
  ) : null;
  return { remove, editName: () => setEditing("name"), editRecipients: () => setEditing("recipients"), sheets };
}

// Photos and voice messages on their way to a list: shown in its thread at once, with the upload's progress on
// the bubble (and Cancel, Retry or Delete), as in a chat. Each goes to the list once its file is up, even if the
// thread has been left by then.
function useListUploads(listId: Id) {
  const { state, act, toast } = useApp();
  const t = useT();
  const [pending, setPending] = useState<Record<Id, { message: Message; progress: number | null; error: Failure | null }>>({});
  const jobs = useRef(new Map<Id, { input: SendInput; job: UploadJob; cleanup?: () => void; abort: AbortController | null }>());

  const patch = (id: Id, change: Partial<{ progress: number | null; error: Failure | null }>) =>
    setPending((p) => (p[id] ? { ...p, [id]: { ...p[id], ...change } } : p));
  const drop = (id: Id) =>
    setPending((p) => {
      if (!p[id]) return p;
      const next = { ...p };
      delete next[id];
      return next;
    });

  const retry = (id: Id) => {
    const job = jobs.current.get(id);
    if (!job) return;
    job.abort?.abort();
    const abort = new AbortController();
    job.abort = abort;
    patch(id, { progress: 0, error: null });
    const report = (fraction: number) => setPending((p) => (p[id] && p[id].progress !== null ? { ...p, [id]: { ...p[id], progress: Math.max(p[id].progress ?? 0, fraction) } } : p));
    void job.job(report, abort.signal).then((out) => {
      if (job.abort !== abort) return;
      job.abort = null;
      if (abort.signal.aborted) return patch(id, { progress: null, error: failure("media.uploadCancelled") });
      if (!out.ok) return patch(id, { progress: null, error: out });
      jobs.current.delete(id);
      drop(id);
      // The previews stay a little longer, while the pictures switch over to the server's copies.
      if (job.cleanup) window.setTimeout(job.cleanup, 60_000);
      const message: Message = {
        id, chatId: listId, senderId: state.me.id, kind: out.kind ?? job.input.kind, body: job.input.body ?? "", meta: out.meta, replyToId: null, forwarded: false,
        createdAt: serverNow(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {},
      };
      act({ type: "broadcastMessage", listId, message });
    });
  };

  const upload = (input: SendInput, job: UploadJob, cleanup?: () => void) => {
    if (!BROADCAST_KINDS.includes(input.kind) || input.meta?.viewOnce) {
      cleanup?.();
      return toast(input.meta?.viewOnce ? t("groups.broadcast.noViewOnce") : t("groups.broadcast.kinds"));
    }
    const message: Message = {
      id: uid(), chatId: listId, senderId: state.me.id, kind: input.kind, body: input.body ?? "", meta: input.meta ?? {}, replyToId: null, forwarded: false,
      createdAt: serverNow(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {},
    };
    jobs.current.set(message.id, { input, job, cleanup, abort: null });
    setPending((p) => ({ ...p, [message.id]: { message, progress: 0, error: null } }));
    retry(message.id);
  };

  const cancel = (id: Id) => jobs.current.get(id)?.abort?.abort();
  const discard = (id: Id) => {
    const job = jobs.current.get(id);
    job?.abort?.abort();
    job?.cleanup?.();
    jobs.current.delete(id);
    drop(id);
  };

  return { pending, upload, retry, cancel, discard };
}

export function BroadcastThread({ listId, className }: { listId: Id; className?: string }) {
  const { state, act, toast, sync } = useApp();
  const { t, format: f, dir, errorText } = useI18n();
  const router = useAppRouter();
  const desktop = useIsDesktop();
  const list = state.broadcasts.find((b) => b.id === listId);
  const messages = useMemo(() => state.messages[listId] ?? [], [state.messages, listId]);
  const [nowAtMount] = useState(() => Date.now());
  const [focus, setFocus] = useState<{ message: Message; x: number; y: number } | null>(null);
  const [infoMsg, setInfoMsg] = useState<Message | null>(null);
  const [viewer, setViewer] = useState<{ items: ViewerItem[]; start: number } | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const actions = useListActions(list);
  // A contact card or a mention in a message sent to the list opens a chat with that person, as it does in any chat.
  const openChatWith = async (id: Id) => {
    const direct = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(id) && c.memberIds.length === 2);
    if (direct) return router.push(`/chats/${direct.id}`);
    const res = await answered(() => openDirect(id));
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.push(`/chats/${res.chatId}`);
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const uploads = useListUploads(listId);
  const pending = uploads.pending;
  const pendingList = useMemo(() => Object.values(pending).sort((a, b) => a.message.createdAt - b.message.createdAt), [pending]);
  const shownMessages = useMemo(() => (pendingList.length ? [...messages, ...pendingList.map((p) => p.message)] : messages), [messages, pendingList]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: shownMessages.length && el.scrollTop > 0 ? "smooth" : "auto" });
  }, [shownMessages.length]);

  if (!list) {
    return (
      <div className="grid flex-1 place-items-center p-8 text-center text-muted-foreground">
        <div>
          <p className="text-[17px] font-semibold text-foreground">{t("groups.broadcast.gone")}</p>
          <Link scroll={false} href="/chats" className="mt-3 inline-block text-[14px] underline underline-offset-4">{t("chats.backToChats")}</Link>
        </div>
      </div>
    );
  }

  // The composer writes to the list through its own path, with no drafts, typing or mentions.
  const pseudo: Chat = {
    id: list.id, kind: "direct", name: list.name, hue: 0, photo: "", description: "", memberIds: [state.me.id], admins: [], communityId: null,
    pinned: false, archived: false, mutedUntil: 0, locked: false, unread: 0, draft: "", lastAt: list.lastAt, wallpaper: "default", disappearing: "off", exited: false,
  };
  const sendToList = (input: SendInput) => {
    if (!BROADCAST_KINDS.includes(input.kind)) return toast(t("groups.broadcast.kinds"));
    if (input.meta?.viewOnce) return toast(t("groups.broadcast.noViewOnce"));
    const message: Message = {
      id: uid(), chatId: list.id, senderId: state.me.id, kind: input.kind, body: input.body ?? "", meta: input.meta ?? {}, replyToId: null, forwarded: false,
      createdAt: serverNow(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {},
    };
    act({ type: "broadcastMessage", listId: list.id, message });
  };

  const messageItems = (m: Message): MenuItem[] => {
    const items: MenuItem[] = [];
    // Still uploading, or not sent: only what can be done with it here.
    const out = pending[m.id];
    if (out) {
      if (out.progress !== null) items.push({ key: "cancel", label: t("thread.send.cancel"), icon: X, onSelect: () => uploads.cancel(m.id) });
      else items.push({ key: "retry", label: t("thread.send.retry"), icon: RotateCw, onSelect: () => uploads.retry(m.id) });
      items.push({ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: () => uploads.discard(m.id) });
      return items;
    }
    if (m.kind === "text" && !m.deleted) items.push({ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(m.body).then((ok) => toast(t(ok ? "common.copied" : "common.copyFailed"))) });
    if (!m.deleted) items.push({ key: "info", label: t("thread.msg.info"), icon: Info, onSelect: () => setInfoMsg(m) });
    items.push({ key: "del", label: t("thread.msg.deleteForMe"), icon: Trash2, danger: true, divider: items.length > 0, onSelect: () => act({ type: "delete", messageId: m.id, forEveryone: false }) });
    return items;
  };

  const headerItems: MenuItem[] = [
    { key: "info", label: t("groups.broadcast.info"), icon: Info, onSelect: () => router.push(`/chats/${list.id}/info`) },
    { key: "recipients", label: t("groups.broadcast.editRecipients"), icon: UserPlus, onSelect: actions.editRecipients },
    { key: "name", label: t("groups.broadcast.rename"), icon: Pencil, onSelect: actions.editName },
    { key: "delete", label: t("groups.broadcast.delete"), icon: Trash2, danger: true, divider: true, onSelect: actions.remove },
  ];

  return (
    <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)} aria-label={t("groups.broadcast.label", { name: list.name })}>
      <header className="glass-strong relative z-20 flex items-center gap-2 border-b border-foreground/[0.06] px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:gap-3 md:px-4 md:py-2.5 md:pt-2.5">
        <IconButton label={t("chats.backToChats")} icon={BackChevron} mirror tone="ghost" className="split:hidden" onClick={() => goBack(router, "/chats")} />
        <button onClick={() => router.push(`/chats/${list.id}/info`)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-1.5 py-1 text-start transition-colors hover:bg-foreground/[0.065]" aria-label={t("groups.broadcast.info")}>
          <BroadcastAvatar size={desktop ? 40 : 38} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15.5px] font-semibold tracking-[-0.01em]" dir="auto">{list.name}</span>
            <span className="block truncate text-[12.5px] text-muted-foreground">{namesOf(list, state, t)}</span>
          </span>
        </button>
        <IconButton
          label={t("thread.moreOptions")}
          icon={Ellipsis}
          tone="bar"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenu({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 });
          }}
        />
      </header>

      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 md:px-[6%]">
        <div className="mx-auto flex max-w-[860px] flex-col">
          <div className="mb-4 flex justify-center">
            <span className="glass max-w-[92%] rounded-2xl px-4 py-2 text-center text-[12.5px] leading-relaxed text-muted-foreground">
              <Megaphone size={13} className="me-1.5 -mt-0.5 inline" />
              {fill(t("groups.broadcast.sendingTo"), { recipients: <span className="font-medium text-foreground">{recipientsLabel(list, t)}</span> })}
            </span>
          </div>

          {shownMessages.length === 0 && (
            <Empty icon={Megaphone} art="broadcast" className="mt-[4vh]" title={t("groups.broadcast.emptyTitle")} text={t("groups.broadcast.emptyText")} />
          )}

          {shownMessages.map((m, i) => {
            const prev = shownMessages[i - 1];
            const next = shownMessages[i + 1];
            const out = pending[m.id];
            const newDay = !prev || !sameDay(prev.createdAt, m.createdAt);
            const groupPrev = !!prev && !newDay && prev.createdAt > m.createdAt - FIVE_MIN;
            const groupNext = !!next && sameDay(next.createdAt, m.createdAt) && next.createdAt - m.createdAt < FIVE_MIN;
            const shown = out ? m : { ...m, ticks: broadcastTicks(m, state.messages) };
            return (
              <Fragment key={m.id}>
                {newDay && (
                  <div className="my-3 flex justify-center">
                    <span suppressHydrationWarning className="glass rounded-full px-3 py-1 text-[12px] font-medium text-muted-foreground">{f.dayLabel(m.createdAt)}</span>
                  </div>
                )}
                <MessageRow
                  message={shown}
                  state={state}
                  isGroup={false}
                  groupPrev={groupPrev}
                  groupNext={groupNext}
                  desktop={desktop}
                  flash={false}
                  fresh={m.createdAt > nowAtMount}
                  onReply={() => {}}
                  replyable={false}
                  onFocus={(x, y) => setFocus({ message: m, x, y })}
                  onJump={() => {}}
                  onOpenMedia={(items, index) => setViewer({ items, start: index })}
                  onOpenContact={(id) => void openChatWith(id)}
                  quoted={null}
                  picking={false}
                  picked={false}
                  onPick={() => {}}
                  outgoing={
                    out
                      ? { progress: out.progress, error: out.error, onRetry: () => uploads.retry(m.id), onCancel: () => uploads.cancel(m.id), onDiscard: () => uploads.discard(m.id) }
                      : undefined
                  }
                />
              </Fragment>
            );
          })}
        </div>
      </div>

      <Composer key={list.id} chat={pseudo} replyTo={null} onCancelReply={() => {}} editing={null} onCancelEdit={() => {}} broadcast={{ send: sendToList, upload: uploads.upload }} />

      <ActionMenu open={!!focus} onClose={() => setFocus(null)} items={focus ? messageItems(focus.message) : []} anchor={focus ? { x: focus.x, y: focus.y } : null} />
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={headerItems} anchor={menu} />
      <BroadcastInfoSheet message={infoMsg} list={list} onClose={() => setInfoMsg(null)} />
      <AnimatePresence>
        {viewer && <PhotoViewer key={viewer.items[viewer.start]?.key} items={viewer.items} start={viewer.start} onClose={() => setViewer(null)} />}
      </AnimatePresence>
      {actions.sheets}
    </section>
  );
}

// "Message info" for a broadcast: who has read it, who has it, and who it hasn't reached yet, each from
// their own copy.
function BroadcastInfoSheet({ message, list, onClose }: { message: Message | null; list: BroadcastList; onClose: () => void }) {
  const { state } = useApp();
  const { t, format: f } = useI18n();
  const rows = (message?.meta.copies ?? []).map((c) => {
    const copy = state.messages[c.chatId]?.find((m) => m.id === c.messageId);
    return { user: state.users[c.userId], copy };
  });
  const read = rows.filter((r) => r.copy?.ticks === "read");
  const delivered = rows.filter((r) => r.copy?.ticks === "delivered");
  const waiting = rows.filter((r) => r.copy && (r.copy.ticks === "sent" || r.copy.ticks === "sending"));
  const groups = [
    { key: "read", title: t("groups.broadcast.readBy"), icon: CheckCheck, tone: "read" as const, list: read, at: (m?: Message) => m?.ticksAt?.read },
    { key: "delivered", title: t("groups.broadcast.deliveredTo"), icon: CheckCheck, tone: undefined, list: delivered, at: (m?: Message) => m?.ticksAt?.delivered },
    { key: "sent", title: t("groups.broadcast.notDelivered"), icon: Check, tone: undefined, list: waiting, at: () => undefined },
  ].filter((g) => g.list.length > 0);
  return (
    <Sheet open={!!message} onClose={onClose} title={t("thread.msg.info")}>
      {message && (
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <div className="glass max-h-[4.5em] overflow-hidden rounded-[18px] rounded-se-[4px] px-3.5 py-2.5 text-[14.5px] leading-snug text-foreground/90" dir="auto">
            <span className="line-clamp-3 break-words">{previewBody(message, t)}</span>
          </div>
          {message.ticks === "sending" || !message.meta.copies ? (
            <p className="text-[14px] text-muted-foreground">{t("groups.broadcast.sendingToList", { recipients: recipientsLabel(list, t) })}</p>
          ) : (
            groups.map((g) => (
              <section key={g.key}>
                <h3 className="mb-1 flex items-center gap-2 px-1 text-[12.5px] font-semibold text-muted-foreground">
                  <g.icon size={14} className={cn(g.tone === "read" && "text-(--read)")} /> {t("groups.broadcast.groupCount", { title: g.title, count: g.list.length })}
                </h3>
                <ul role="list" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px]">
                  {g.list.map(({ user, copy }) => {
                    const at = g.at(copy);
                    return (
                      <li key={copy?.id ?? user?.id} className="flex items-center gap-3 px-3.5 py-2.5">
                        <Avatar name={user?.name ?? "?"} hue={user?.hue ?? 0} photo={user?.photo} size={34} />
                        <span className="min-w-0 flex-1 truncate text-[14.5px] font-medium">{user?.name ?? t("common.someone")}</span>
                        {at ? <span suppressHydrationWarning className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{t("groups.broadcast.at", { day: f.dayLabel(at), time: f.clock(at) })}</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </Sheet>
  );
}

// ----- The list's info -----

export function BroadcastInfo({ listId, className }: { listId: Id; className?: string }) {
  const { state, toast, sync } = useApp();
  const { t, format: f, errorText } = useI18n();
  const router = useAppRouter();
  const list = state.broadcasts.find((b) => b.id === listId);
  const actions = useListActions(list);
  const [scrolled, setScrolled] = useState(false);
  if (!list) return <div className={cn("p-8 text-muted-foreground", className)}>{t("groups.broadcast.goneText")}</div>;
  const people = list.recipients.map((id) => state.users[id]).filter((u): u is User => !!u).sort((a, b) => a.name.localeCompare(b.name));
  const message = async (id: Id) => {
    const direct = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(id) && c.memberIds.length === 2);
    if (direct) return router.push(`/chats/${direct.id}`);
    const res = await answered(() => openDirect(id));
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.push(`/chats/${res.chatId}`);
  };
  return (
    <section
      onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 6)}
      className={cn("flex min-h-0 flex-col overflow-y-auto overscroll-contain bg-background/60 pb-[calc(env(safe-area-inset-bottom)+40px)] md:bg-transparent md:pb-10", className)}
      aria-label={t("groups.broadcast.info")}
    >
      <header
        className={cn(
          // As tall as the list's thread header beside it, with its line carrying on that header's line, as a contact's info is.
          "sticky top-0 z-20 flex shrink-0 items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-2 transition-[background-color,box-shadow] duration-200 md:h-[68px] md:gap-2 md:ps-2.5 md:pe-2 md:py-0",
          scrolled ? "bg-(--surface) shadow-[0_1px_0_var(--glass-line)]" : "bg-transparent trio:bg-(--surface) trio:shadow-[0_1px_0_var(--glass-line)]",
        )}
      >
        {/* As a chat's info: an arrow where it stands in for the list's thread, a close mark where it sits beside it. */}
        <IconButton label={t("groups.broadcast.backToList")} icon={BackChevron} mirror tone="ghost" className="trio:hidden" onClick={() => goBack(router, `/chats/${list.id}`)} />
        <CloseX label={t("groups.broadcast.backToList")} className="hidden size-10 trio:inline-flex" onClick={() => goBack(router, `/chats/${list.id}`)} />
        <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-tight">{t("groups.broadcast.info")}</h1>
      </header>

      <div className="flex flex-col items-center gap-2 px-6 pt-3 pb-6 text-center">
        <BroadcastAvatar size={112} />
        <div className="mt-3 flex max-w-full items-center gap-1 ps-8">
          <h2 className="min-w-0 truncate text-[24px] leading-tight font-bold tracking-[-0.02em]" dir="auto">{list.name}</h2>
          <IconButton label={t("groups.broadcast.rename")} icon={Pencil} tone="ghost" size="sm" iconSize={15} className="text-muted-foreground" onClick={actions.editName} />
        </div>
        <p className="text-[14.5px] text-muted-foreground">{t("groups.broadcast.subtitle", { recipients: recipientsLabel(list, t) })}</p>
        <p suppressHydrationWarning className="-mt-1 text-[12.5px] text-muted-foreground">{t("groups.broadcast.created", { when: f.listTime(list.createdAt) })}</p>
      </div>

      <div className="flex flex-col gap-5 px-4 md:px-5">
        <Group title={recipientsLabel(list, t)} className="mb-0">
          <Row icon={UserPlus} title={t("groups.broadcast.editRecipients")} onClick={actions.editRecipients} />
          {people.map((u) => (
            <button key={u.id} type="button" onClick={() => void message(u.id)} aria-label={t("info.member.message", { name: u.name })} className="focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.1]">
              <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} online={u.online} mode={u.mode} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-medium"><bdi>{u.name}</bdi></span>
                <span className="block truncate text-[13px] text-muted-foreground">{u.about ? <bdi>{u.about}</bdi> : <bdi dir="ltr">@{u.handle}</bdi>}</span>
              </span>
              <MessageCircle size={17} aria-hidden className="shrink-0 text-muted-foreground" />
            </button>
          ))}
        </Group>

        <Group className="mb-0">
          <Row icon={Trash2} title={t("groups.broadcast.delete")} danger chevron={false} onClick={actions.remove} />
        </Group>
      </div>
      {actions.sheets}
    </section>
  );
}
