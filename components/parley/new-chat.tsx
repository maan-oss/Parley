"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import * as motion from "motion/react-m";
import { ArrowRight, ContactRound, Megaphone, NotebookPen, ScanQrCode, UserPlus, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { browserRegion } from "@/lib/region";
import { hueFor } from "@/lib/hues";
import type { Id, State, User } from "@/lib/types";
import { matchesQuery } from "@/lib/search-fold";
import { findByNumbers, newGroup, openDirect } from "@/app/actions";
import { isNativeShell } from "@/lib/native/files";
import { phoneContacts, type PhoneContact } from "@/lib/native/contacts";
import { rememberGroupKey, sealNewGroup } from "@/lib/e2e/group";
import { useApp } from "./provider";
import { BackChevron, Avatar, Button, Empty, IconButton, spring, Tick, useMounted, SUB_HEADER, SUB_TITLE } from "./ui";
import { SearchField, useDirectory } from "./pickers";
import { RefusedSheet, type RefusedResult } from "./group-admin";
import { NewBroadcast } from "./broadcast";
import { PhoneContactsSheet } from "./phone-contacts";
import { QrCodeSheet } from "./qr-code";
import { InviteSheet } from "./invite";
import { useI18n } from "./i18n";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { goBack } from "./app-nav";

function header(title: string, backLabel: string, onBack: () => void, right?: React.ReactNode) {
  return (
    <header className={SUB_HEADER}>
      <IconButton label={backLabel} icon={BackChevron} mirror tone="ghost" onClick={onBack} />
      <h1 className={SUB_TITLE}>{title}</h1>
      {right}
    </header>
  );
}

export function NewChatScreen({ mode }: { mode: "chat" | "group" | "broadcast" }) {
  return mode === "group" ? <NewGroup /> : mode === "broadcast" ? <NewBroadcast /> : <NewChat />;
}

// One of the ways to start something, above the people: its icon in a round metal mark the size of their pictures, so
// the icons, the names and the words all line up down the page.
const ACTION_ROW = "group flex w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.06] md:px-6";
function Action({ icon: Icon, title, subtitle, href, onClick }: { icon: LucideIcon; title: string; subtitle?: string; href?: string; onClick?: () => void }) {
  const body = (
    <>
      <span aria-hidden className="grid size-[46px] shrink-0 place-items-center rounded-full bg-foreground/[0.065] text-foreground transition-[background-color] duration-200 group-hover:bg-foreground/[0.1]">
        <Icon size={20} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15.5px] font-medium">{title}</span>
        {subtitle && <span className="block truncate text-[13px] text-muted-foreground">{subtitle}</span>}
      </span>
    </>
  );
  return href ? (
    <Link scroll={false} href={href} className={ACTION_ROW}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={ACTION_ROW}>
      {body}
    </button>
  );
}

function Person({ u, trailing, onClick, index = 0 }: { u: User; trailing?: React.ReactNode; onClick?: () => void; index?: number }) {
  const body = (
    <>
      <Avatar name={u.name} hue={u.hue} photo={u.photo} size={46} online={u.online} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
        <span className="block truncate text-[13px] text-muted-foreground">{u.about || `@${u.handle}`}</span>
      </span>
      {trailing}
    </>
  );
  return (
    <motion.li initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={{ ...spring, delay: Math.min(index, 10) * 0.03 }}>
      {onClick ? (
        <button onClick={onClick} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.06] md:px-6">
          {body}
        </button>
      ) : (
        <div className="flex w-full items-center gap-3.5 px-4 py-2.5 md:px-6">{body}</div>
      )}
    </motion.li>
  );
}

// The people listed as contacts here: those you have a one-to-one chat with that you said yes to. A message request someone
// sent (chat.screen), someone blocked either way and someone you deleted from your contacts aren't, though a search still
// finds them.
function contactIdsOf(state: Pick<State, "chats" | "blocked" | "removedContacts">): Set<Id> {
  const out = new Set<Id>();
  const removed = new Set(state.removedContacts ?? []);
  for (const c of state.chats) {
    if (c.kind !== "direct" || c.screen) continue;
    for (const id of c.memberIds) if (!removed.has(id) && !state.blocked.includes(id)) out.add(id);
  }
  return out;
}

// The phone's contact list, where the browser offers it (the Contact Picker: Chrome on Android, at present). Nothing is read
// until the person picks contacts, and only the numbers they pick are sent (findByNumbers).
type ContactsApi = { select: (properties: string[], options: { multiple: boolean }) => Promise<{ tel?: string[] }[]> };
function contactsApi(): ContactsApi | null {
  if (typeof window === "undefined" || !("ContactsManager" in window)) return null;
  return (navigator as Navigator & { contacts?: ContactsApi }).contacts ?? null;
}

function NewChat() {
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  // A shared contact link (Share contact in a chat's info) opens here with the person's username already searched.
  const params = useSearchParams();
  const [q, setQ] = useState(() => params.get("q")?.slice(0, 64) ?? "");
  const [opening, setOpening] = useState<string | null>(null);
  const { results, searching } = useDirectory(q);
  const typing = q.trim().length > 0;
  // People found among the numbers picked from the phone's contacts. Kept only while this screen is open.
  const [imported, setImported] = useState<User[] | null>(null);
  const [importing, setImporting] = useState(false);
  // In the Capacitor apps the phone's contacts come from the contacts plugin, and the person ticks who to check.
  const [native, setNative] = useState(false);
  const [phoneList, setPhoneList] = useState<PhoneContact[] | null>(null);
  // Scan QR code: the QR code sheet, open on its camera (Settings → QR code).
  const [scanning, setScanning] = useState(false);
  const [inviting, setInviting] = useState(false);
  useEffect(() => {
    void isNativeShell().then(setNative);
  }, []);
  const canImport = useMounted() && (native || contactsApi() !== null);

  // Checks the numbers once on the server; the people found are listed, and nothing else is kept.
  const checkNumbers = async (numbers: string[]) => {
    if (numbers.length === 0 || importing) return;
    setImporting(true);
    const res = await answered(() => findByNumbers(numbers, browserRegion() ?? undefined));
    setImporting(false);
    if (!res.ok) return toast(errorText(res));
    setImported(res.people);
  };

  const importFromContacts = async () => {
    if (native) {
      if (importing) return;
      let access;
      try {
        access = await phoneContacts();
      } catch {
        return toast(t("chats.new.contactsDenied"));
      }
      if (!access) return;
      if (!access.ok) return toast(t("chats.new.contactsDenied"));
      if (access.contacts.length === 0) return toast(t("chats.new.noNumbers"));
      setPhoneList(access.contacts);
      return;
    }
    const api = contactsApi();
    if (!api || importing) return;
    let picked: { tel?: string[] }[];
    try {
      picked = await api.select(["tel"], { multiple: true });
    } catch {
      return; // Cancelled, or the browser refused the picker.
    }
    await checkNumbers(picked.flatMap((c) => c.tel ?? []));
  };

  const contacts = useMemo(() => {
    const direct = contactIdsOf({ chats: state.chats, blocked: state.blocked, removedContacts: state.removedContacts });
    return Object.values(state.users)
      .filter((u) => !u.isMe && direct.has(u.id) && matchesQuery(q, u.name, u.handle, u.phone))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.users, state.chats, state.blocked, state.removedContacts, q]);

  const contactIds = new Set(contacts.map((u) => u.id));
  const others = results.filter((u) => !contactIds.has(u.id));

  const open = async (userId: string) => {
    setOpening(userId);
    const res = await answered(() => openDirect(userId));
    setOpening(null);
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.replace(`/chats/${res.chatId}`);
  };

  return (
    <>
      {header(t("chats.newChat"), t("common.back"), () => goBack(router, "/chats"))}
      <div className="px-4 pb-3 md:px-6">
        <SearchField value={q} onChange={setQ} placeholder={t("chats.new.search")} />
      </div>
      <div className="edge-top min-h-0 flex-1 overflow-y-auto pb-28 md:pb-10">
        {/* While a name is being typed the ways to start something step aside, so who it finds is at the top. */}
        {!typing && (
          <div className="mb-2">
            <Action icon={NotebookPen} title={t("chats.messageYourself")} onClick={() => open(state.me.id)} />
            <Action icon={Users} title={t("chats.menu.newGroup")} href="/new/group" />
            <Action icon={ScanQrCode} title={t("chats.new.scanQr")} onClick={() => setScanning(true)} />
            <Action icon={Megaphone} title={t("chats.menu.newBroadcast")} href="/new/broadcast" />
            {/* Someone not on Parley yet: your link, sent through the app you talk to them on. */}
            <Action icon={UserPlus} title={t("settings.invite.someone")} onClick={() => setInviting(true)} />
            {canImport && (
              <Action
                icon={ContactRound}
                title={t("chats.new.fromContacts")}
                subtitle={importing ? t("chats.new.importing") : undefined}
                onClick={importFromContacts}
              />
            )}
          </div>
        )}
        {imported && (
          <>
            <h3 className="px-4 pt-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.new.fromContacts")}</h3>
            {imported.length === 0 ? (
              <p className="px-8 pb-4 text-center text-[14px] text-muted-foreground">{t("chats.new.importNone")}</p>
            ) : (
              <ul role="list">
                {imported.map((u, i) => (
                  <Person key={u.id} u={u} index={i} onClick={() => open(u.id)} trailing={opening === u.id ? <span className="text-[13px] text-muted-foreground">{t("chats.new.opening")}</span> : null} />
                ))}
              </ul>
            )}
          </>
        )}
        {contacts.length > 0 && (
          <>
            <h3 className="px-4 pt-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.new.contacts")}</h3>
            <ul role="list">
              {contacts.map((u, i) => (
                <Person key={u.id} u={u} index={i} onClick={() => open(u.id)} trailing={opening === u.id ? <span className="text-[13px] text-muted-foreground">{t("chats.new.opening")}</span> : null} />
              ))}
            </ul>
          </>
        )}
        <QrCodeSheet open={scanning} onClose={() => setScanning(false)} tab="scan" />
        <InviteSheet open={inviting} onClose={() => setInviting(false)} />
        {phoneList && (
          <PhoneContactsSheet
            contacts={phoneList}
            onClose={() => setPhoneList(null)}
            onCheck={(numbers) => {
              setPhoneList(null);
              void checkNumbers(numbers);
            }}
          />
        )}
        {q.trim().length >= 2 || q.replace(/\D/g, "").length >= 4 ? (
          <>
            <h3 className="px-4 pt-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{searching ? t("common.searching") : t("chats.new.onParley")}</h3>
            <ul role="list">
              {others.map((u, i) => (
                <Person key={u.id} u={u} index={i} onClick={() => open(u.id)} trailing={<UserPlus size={18} className="text-muted-foreground" />} />
              ))}
            </ul>
            {!searching && others.length === 0 && contacts.length === 0 && (
              <p className="px-8 py-10 text-center text-[14px] text-muted-foreground">{t("chats.new.noMatch")}</p>
            )}
          </>
        ) : (
          contacts.length === 0 &&
          !typing && (
            <div className="px-8 py-12">
              <Empty compact icon={UserPlus} art="contacts" title={t("chats.empty.action")} text={t("chats.empty.text")} />
            </div>
          )
        )}
      </div>
    </>
  );
}

function NewGroup() {
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const communityId = params.get("community");
  const community = communityId ? state.communities.find((c) => c.id === communityId && c.joined) : undefined;
  const [step, setStep] = useState<1 | 2>(1);
  // "Create group with Ben" (a contact's info screen) starts with that person picked.
  const [picked, setPicked] = useState<Record<string, User>>(() => {
    const start = params.get("with");
    const u = start ? state.users[start] : undefined;
    return u && !u.isMe ? { [u.id]: u } : {};
  });
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  // People the new group couldn't take because of their privacy, shown before going to the group.
  const [refused, setRefused] = useState<RefusedResult | null>(null);
  const { results, searching } = useDirectory(q);

  const contacts = useMemo(() => {
    const direct = contactIdsOf({ chats: state.chats, blocked: state.blocked, removedContacts: state.removedContacts });
    return Object.values(state.users)
      .filter((u) => !u.isMe && direct.has(u.id) && matchesQuery(q, u.name, u.handle, u.phone))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.users, state.chats, state.blocked, state.removedContacts, q]);
  const contactIds = new Set(contacts.map((u) => u.id));
  const others = results.filter((u) => !contactIds.has(u.id) && !picked[u.id]);
  const pickedList = Object.values(picked);

  const toggle = (u: User) =>
    setPicked((p) => {
      const next = { ...p };
      if (next[u.id]) delete next[u.id];
      else next[u.id] = u;
      return next;
    });

  const create = async () => {
    setBusy(true);
    setError(null);
    // The name and description are sealed under a new key, which goes to the members' devices. The server keeps neither in the clear
    // (lib/e2e/group.ts).
    const memberIds = pickedList.map((u) => u.id);
    const sealed = await sealNewGroup(name.trim(), about, [state.me.id, ...memberIds]).catch(() => null);
    if (!sealed) {
      setBusy(false);
      return setError(failure("e2e.badKeys"));
    }
    const res = await answered(() =>
      newGroup({
        name: "",
        description: "",
        memberIds,
        communityId: community?.id ?? null,
        // The colour is not from the name, which the server doesn't know.
        hue: hueFor(crypto.randomUUID()),
        nameCipher: sealed.nameCipher,
        descriptionCipher: sealed.descriptionCipher,
        keyEnvelope: sealed.keyEnvelope,
      }),
    );
    setBusy(false);
    if (!res.ok) return setError(res);
    await rememberGroupKey(res.chatId, sealed.key);
    await sync();
    toast(t("chats.group.created", { name: name.trim() }));
    if (res.refused.length) {
      setRefused({ chatId: res.chatId, chatName: name.trim(), refused: res.refused, canInvite: true });
      return;
    }
    router.replace(`/chats/${res.chatId}`);
  };

  if (step === 1) {
    const unpickedContacts = contacts.filter((u) => !picked[u.id]);
    const unpickedOthers = others.filter((u) => !picked[u.id]);
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {header(t("chats.menu.newGroup"), t("common.back"), () => goBack(router, community ? `/communities/${community.id}` : "/chats"), null)}
        <div className="px-4 pb-3 md:px-6">
          <SearchField value={q} onChange={setQ} placeholder={t("chats.group.search")} />
        </div>
        <ul role="list" className="scroll-edge min-h-0 flex-1 overflow-y-auto pb-4">
          {pickedList.length > 0 && (
            <li className="px-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.group.selected")}</li>
          )}
          {pickedList.map((u) => (
            <Pick key={u.id} u={u} on onToggle={() => toggle(u)} />
          ))}
          {/* A heading only over people to show: everyone matching may already be picked above. */}
          {unpickedContacts.length > 0 && <li className="px-4 pt-3 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.new.contacts")}</li>}
          {unpickedContacts.map((u) => (
            <Pick key={u.id} u={u} on={false} onToggle={() => toggle(u)} />
          ))}
          {(q.trim().length >= 2 || q.replace(/\D/g, "").length >= 4) && (searching || unpickedOthers.length > 0) && (
            <>
              <li className="px-4 pt-3 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{searching ? t("common.searching") : t("chats.new.onParley")}</li>
              {unpickedOthers.map((u) => (
                <Pick key={u.id} u={u} on={false} onToggle={() => toggle(u)} />
              ))}
            </>
          )}
          {contacts.length === 0 && q.trim().length < 2 && pickedList.length === 0 && (
            <li><Empty compact icon={Users} art="contacts" title={t("chats.empty.action")} text={t("chats.empty.text")} /></li>
          )}
        </ul>
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-foreground/[0.08] bg-background/85 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur-xl md:px-7 md:pb-4">
          <span className="text-[14px] text-muted-foreground">{pickedList.length ? t("chats.selected", { count: pickedList.length }) : t("chats.group.choose")}</span>
          <Button disabled={pickedList.length === 0} onClick={() => setStep(2)}>
            {t("common.next")} <ArrowRight size={16} className="rtl:-scale-x-100" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {header(t("chats.menu.newGroup"), t("common.back"), () => setStep(1))}
      <div className="flex flex-col gap-5 px-5 md:px-6">
        <div className="flex items-center gap-4">
          <span className="metal grid size-[72px] shrink-0 place-items-center rounded-full">
            <Users size={28} />
          </span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("chats.group.name")} aria-label={t("chats.group.name")} maxLength={60} autoFocus className="glass h-14 min-w-0 flex-1 rounded-2xl px-4 text-[16px] outline-none placeholder:text-muted-foreground" />
        </div>
        <textarea value={about} onChange={(e) => setAbout(e.target.value)} placeholder={t("chats.group.description")} aria-label={t("chats.group.description")} rows={3} maxLength={300} className="glass resize-none rounded-2xl px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground" />
        {community && <p className="px-1 text-[13px] text-muted-foreground">{t("chats.group.inCommunity", { name: community.name })}</p>}
        <div>
          <p className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("chats.group.members", { count: pickedList.length + 1 })}</p>
          <div className="glass flex flex-wrap gap-2 rounded-[22px] p-3">
            <span className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-[13px]">
              <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={24} />
              {t("common.you")}
            </span>
            {pickedList.map((u) => (
              <span key={u.id} className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-[13px]">
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={24} />
                {u.name.split(" ")[0]}
              </span>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="px-1 text-[13.5px] leading-relaxed text-(--danger)">{errorText(error)}</p>}
        <Button className="w-full" disabled={!name.trim() || busy || !!refused} onClick={create}>
          {busy ? t("chats.group.creating") : t("chats.group.create")}
        </Button>
      </div>
      <RefusedSheet
        result={refused}
        onClose={() => {
          const id = refused?.chatId;
          setRefused(null);
          if (id) router.replace(`/chats/${id}`);
        }}
      />
    </>
  );
}

function Pick({ u, on, onToggle }: { u: User; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button onClick={onToggle} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.04] md:px-6" aria-pressed={on}>
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={46} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{u.about || `@${u.handle}`}</span>
        </span>
        <span className={cn("grid size-6 place-items-center rounded-full border-2 transition-colors duration-200", on ? "metal border-transparent" : "border-foreground/25")}>
          <Tick on={on} size={13} strokeWidth={3} />
        </span>
      </button>
    </li>
  );
}
