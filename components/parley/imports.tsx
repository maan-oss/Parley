"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import * as motion from "motion/react-m";
import { FileText, FileUp, FileX, ImageOff, Lock, MessageCircle, MoreHorizontal, Trash2, UserPlus, Users } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { hueFor } from "@/lib/hues";
import { chatDetails, listChats, loadMessages, mediaUrl, subscribeImports, type ChatDetails, type ImportSource, type StoredMessage } from "@/lib/import/store";
import { clearImportedMedia, linkImportedChat, removeImportedChat } from "@/lib/import/vault";
import { newGroup, openDirect } from "@/app/actions";
import { answered, failure } from "@/lib/i18n/errors";
import { onHandedOver, takeHandedOver } from "@/lib/import/handover";
import { discardSharedFile, sharedFileOf, type SharedFileInfo } from "@/lib/native/files";
import { ActionMenu, Avatar, BackChevron, Empty, Group, IconButton, Row, Sheet, Button, SheetActions, Spinner, SUB_HEADER, SUB_TITLE, spring, useIsSplit, usePrefersReducedMotion, Skeleton } from "./ui";
import { useApp } from "./provider";
import { ContactSheet } from "./pickers";
import { InviteSheet, ShareLinkPanel } from "./invite";
import { inviteLinkOf, rememberGroupKey, sealNewGroup } from "@/lib/e2e/group";
import { Tail } from "./bubble-tail";
import { useChatLook } from "./chat-look";
import { ScrollPage } from "./shell";
import { HowToExport, IMPORT_ACCEPT, ImportPanel, SOURCES, SourceMark, useChatImport } from "./import-chats";
import { ContactsFilePanel } from "./contacts-file";
import { useNumbersProved } from "./numbers";
import { useI18n, useT } from "./i18n";
import { goBack } from "./app-nav";

// The chats brought in from other apps, kept on this device. The list opens one chat at a time; a chat reads
// as it was in the export, and nothing in it is sent anywhere.

const SOURCE: Record<ImportSource, string> = { whatsapp: "WhatsApp", telegram: "Telegram", messenger: "Messenger", instagram: "Instagram", imessage: "iMessage", parley: "Parley" };

function back(router: ReturnType<typeof useRouter>, parent: string | string[] = "/imports") {
  goBack(router, parent);
}

// An imported chat as last read: its details and messages, kept while the app is open so it opens again at once, and read
// ahead when its row is pointed at or touched.
type Opened = { chat: ChatDetails | null; messages: StoredMessage[] };
const opened = new Map<string, Opened>();
const reading = new Map<string, Promise<Opened>>();

function readChat(id: string): Promise<Opened> {
  const running = reading.get(id);
  if (running) return running;
  const job = Promise.all([chatDetails(id), loadMessages(id)])
    .then(([chat, messages]) => {
      const got = { chat: chat ?? null, messages };
      opened.set(id, got);
      // A few chats are kept, the last opened.
      while (opened.size > 4) opened.delete(opened.keys().next().value as string);
      return got;
    })
    .finally(() => reading.delete(id));
  reading.set(id, job);
  return job;
}

// The last thing said in a chat, for its row: a person's own words, or the name of a file.
type Last = { from: string; text: string; media: boolean };
const lastLines = new Map<string, Last | null>();
function lastOf(messages: StoredMessage[]): Last | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.kind === "system") continue;
    const text = (m.text ?? "").replace(/\s+/g, " ").trim();
    if (text || m.kind === "media") return { from: m.from, text: text || m.media || "", media: m.kind === "media" && !text };
  }
  return null;
}

// A file dropped for import, from the pane beside the list to the list's import (ImportsScreen).
const IMPORT_DROP = "parley:import-file";
export function dropForImport(file: File) {
  window.dispatchEvent(new CustomEvent(IMPORT_DROP, { detail: file }));
}

// Beside the imported chats on a computer, with none of them open: a place to drop an export (or choose one), and how to get
// each app's, rather than an empty pane.
export function ImportGuidePane() {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const marks: ImportSource[] = ["whatsapp", "telegram", "messenger", "instagram", "imessage"];
  return (
    <div className="hidden min-h-0 flex-1 overflow-y-auto split:block">
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6 px-8 py-[8vh]">
        <input
          ref={input}
          type="file"
          accept={IMPORT_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) dropForImport(file);
          }}
        />
        <div
          onDragEnter={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            depth.current += 1;
            setOver(true);
          }}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDragLeave={() => {
            depth.current = Math.max(0, depth.current - 1);
            if (!depth.current) setOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            depth.current = 0;
            setOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) dropForImport(file);
          }}
          className={cn(
            "flex flex-col items-center rounded-[28px] px-8 py-10 text-center transition-[background-color,box-shadow,scale] duration-200 ease-out",
            over ? "scale-[1.015] bg-foreground/[0.06] shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_22%,transparent)]" : "bg-foreground/[0.03]",
          )}
        >
          <div aria-hidden className="flex -space-x-3">
            {marks.map((m, i) => (
              <motion.span key={m} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: over ? -6 : 0 }} transition={{ ...spring, delay: reduce ? 0 : i * 0.05 }} style={{ zIndex: marks.length - i }} className="rounded-[22px] ring-4 ring-background">
                <SourceMark source={m} />
              </motion.span>
            ))}
          </div>
          <h2 className="mt-6 text-[20px] font-semibold tracking-[-0.01em]">{t("settings.import.drop")}</h2>
          <p className="mt-1.5 text-[14px] text-muted-foreground">{marks.map((m) => SOURCES[m].name).join(" · ")}</p>
          <Button variant="glass" className="mt-5" onClick={() => input.current?.click()}>
            <FileUp size={17} strokeWidth={1.9} aria-hidden />
            {t("settings.import.choose")}
          </Button>
        </div>
        <section aria-labelledby="import-how">
          <h3 id="import-how" className="px-4 pb-2 text-[13px] font-semibold text-muted-foreground">
            {t("settings.import.how.title")}
          </h3>
          <HowToExport open />
        </section>
      </div>
    </div>
  );
}

// The files a share brought (public/sw-core.js, takeShare), as files, taken out of the service worker's keeping.
async function takeWebShare(id: string): Promise<File[]> {
  try {
    const cache = await caches.open("parley-share");
    const out: File[] = [];
    for (const req of await cache.keys()) {
      if (!new URL(req.url).pathname.startsWith(`/share-target/${id}/`)) continue;
      const res = await cache.match(req);
      await cache.delete(req);
      if (!res) continue;
      const blob = await res.blob();
      out.push(new File([blob], decodeURIComponent(res.headers.get("x-name") ?? "shared"), { type: blob.type }));
    }
    return out;
  } catch {
    return [];
  }
}

export function ImportsScreen() {
  const router = useRouter();
  // On a computer one imported chat opens beside this list (ChatsFrame), and its row stays lit.
  const openId = /^\/imports\/([^/]+)/.exec(usePathname())?.[1];
  const t = useT();
  const flow = useChatImport();
  const [chats, setChats] = useState<ChatDetails[] | null>(null);
  // A contacts file that was shared to Parley, read by the contacts panel.
  const [sharedContacts, setSharedContacts] = useState<SharedFileInfo | null>(null);
  // The file on the device that this screen is importing (shared to Parley). It is discarded once imported, or when the
  // screen is left before that, so it doesn't come back on the next start.
  const sharedRef = useRef<SharedFileInfo | null>(null);
  const phaseRef = useRef(flow.phase);
  const pickRef = useRef(flow.pick);
  // The handover listener below is set up once for this screen, so it reads the latest phase and picker from these.
  useEffect(() => {
    phaseRef.current = flow.phase;
    pickRef.current = flow.pick;
  });

  const dropShared = () => {
    const old = sharedRef.current;
    sharedRef.current = null;
    if (old) void discardSharedFile(old.id);
  };
  // Takes each file handed over: a contacts file to the contacts panel, anything else to the import.
  useEffect(() => {
    const takeNext = () => {
      const next = takeHandedOver();
      if (!next || phaseRef.current === "saving") return;
      dropShared();
      sharedRef.current = next;
      if (next.name.toLowerCase().endsWith(".vcf")) setSharedContacts(next);
      // A file shared to Parley is imported straight away, all of its chats, and sent to the other devices.
      else void pickRef.current(sharedFileOf(next));
    };
    takeNext();
    const stop = onHandedOver(takeNext);
    return () => {
      stop();
      if (phaseRef.current !== "saving") dropShared();
    };
  }, []);
  // A finished import's file is no longer needed.
  useEffect(() => {
    if (flow.phase === "done") dropShared();
  }, [flow.phase]);
  // A contacts file shared or dropped here, for the contacts panel to read.
  const [sharedBlob, setSharedBlob] = useState<Blob | null>(null);
  // A file dropped on the pane beside the list (ImportGuidePane) or on the list itself comes in as one picked would.
  useEffect(() => {
    const take = (e: Event) => {
      const file = (e as CustomEvent<File>).detail;
      if (!(file instanceof File) || phaseRef.current === "saving") return;
      if (/\.vcf$/i.test(file.name) || /vcard/i.test(file.type)) setSharedBlob(file);
      else void pickRef.current(file);
    };
    window.addEventListener(IMPORT_DROP, take);
    return () => window.removeEventListener(IMPORT_DROP, take);
  }, []);
  // Files shared to Parley on a phone where it's on the Home Screen (the manifest's share_target, kept by the service worker
  // under /share-target): a chat comes straight in, a contacts file goes to the contacts panel. Taken once, then forgotten.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("shared");
    if (!id || !/^[a-z0-9]{6,32}$/.test(id)) return;
    window.history.replaceState(window.history.state, "", "/imports");
    void takeWebShare(id).then((files) => {
      for (const file of files) {
        if (/\.vcf$/i.test(file.name) || /vcard/i.test(file.type)) setSharedBlob(file);
        else void pickRef.current(file);
      }
    });
  }, []);

  const numbersProved = useNumbersProved();
  // The last line of each chat, read after the list is drawn, a chat at a time.
  const [lasts, setLasts] = useState<Record<string, Last | null>>(() => Object.fromEntries(lastLines));
  const refresh = () =>
    listChats()
      .then((all) => {
        const sorted = [...all].sort((a, b) => b.lastAt - a.lastAt);
        setChats(sorted);
        void (async () => {
          for (const c of sorted.slice(0, 40)) {
            const kept = opened.get(c.id);
            const msgs = kept ? kept.messages : await loadMessages(c.id).catch(() => []);
            const last = lastOf(msgs);
            lastLines.set(c.id, last);
            setLasts((was) => (was[c.id] === last ? was : { ...was, [c.id]: last }));
          }
        })();
      })
      .catch(() => setChats([]));

  useEffect(() => {
    void refresh();
  }, []);
  // A save that just finished shows up in the list without a reload, and so does a chat that arrives from another device.
  useEffect(() => {
    if (flow.phase === "done") void refresh();
  }, [flow.phase]);
  useEffect(() => subscribeImports(() => void refresh()), []);

  return (
    <>
      <header className={SUB_HEADER}>
        {/* Opened from Settings' storage or from the chats' menu: back goes to whichever it was, and to the chats otherwise. */}
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={() => back(router, ["/settings/storage", "/settings", "/chats"])} />
        <div className="min-w-0 flex-1">
          <h1 className={SUB_TITLE}>{t("settings.import.title")}</h1>
        </div>
      </header>
      <ScrollPage>
        {chats === null ? (
          <Skeleton kind="rows" count={4} className="py-4" />
        ) : chats.length === 0 ? (
          // Small, so what the page is for (bringing chats in, just below) is in view without scrolling.
          <Empty icon={FileUp} art="imports" title={t("settings.import.empty.title")} compact />
        ) : (
          <>
            {chats.some((c) => c.pending) && (
              <p role="status" className="px-5 pt-1 pb-3 text-[13px] text-muted-foreground md:px-6">
                {t("settings.import.syncing")}
              </p>
            )}
          <Group className="px-4 md:px-6">
            {chats.map((c) => (
              <ImportedRow key={c.id} chat={c} last={lasts[c.id]} active={!!openId && decodeURIComponent(openId) === c.id} />
            ))}
          </Group>
          </>
        )}
        {/* The sources are cards of their own, so they sit on the page rather than in a card around them. */}
        <section className="px-4 pt-4 md:px-6" aria-label={t("settings.import.row.title")}>
          <ImportPanel flow={flow} />
        </section>
        {(numbersProved || sharedContacts || sharedBlob) && <section className="px-4 pt-6 pb-2 md:px-6" aria-label={t("settings.import.contacts.title")}>
          <div className="glass rounded-[22px] p-4">
            <ContactsFilePanel
              incoming={sharedContacts}
              incomingBlob={sharedBlob}
              onReadBlob={() => setSharedBlob(null)}
              onRead={(id) => {
                void discardSharedFile(id);
                setSharedContacts(null);
              }}
            />
          </div>
        </section>}
      </ScrollPage>
    </>
  );
}

// A chat in the list, as a chat row: its picture (the initials of its name), its name, its last line and when that was.
function ImportedRow({ chat, last, active }: { chat: ChatDetails; last: Last | null | undefined; active: boolean }) {
  const split = useIsSplit();
  const t = useT();
  const { format: f } = useI18n();
  const who = last && chat.senders.length > 1 && last.from ? (chat.me !== "" && last.from === chat.me ? t("common.you") : last.from.split(/\s+/)[0]) : "";
  const line = last ? (who ? `${who}: ${last.text}` : last.text) : "";
  const warm = () => void readChat(chat.id).catch(() => undefined);
  return (
    <div onPointerEnter={warm} onTouchStart={warm} onFocus={warm}>
      <Row
        leading={<Avatar name={chat.title} hue={hueFor(chat.title)} size={48} lead />}
        // Where it came from sits by the name, so the last line has the row's whole width (two lines of it).
        title={
          <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span dir="auto">{chat.title}</span>
            <span className="shrink-0 rounded-full bg-foreground/[0.06] px-1.5 py-px text-[11px] font-semibold text-foreground/60">{SOURCE[chat.source]}</span>
          </span>
        }
        subtitle={<span dir="auto">{line || t("settings.import.count", { count: chat.messageCount })}</span>}
        subtitleLines={2}
        value={<span className="text-[12.5px]">{f.listTime(chat.lastAt)}</span>}
        href={`/imports/${encodeURIComponent(chat.id)}`}
        // Beside the list (a computer) a chat opens in the list's place in the history, as switching chats does, so the list's
        // back arrow leaves the imported chats in one step rather than first closing the chat.
        replace={split}
        active={active}
        chevron={false}
      />
    </div>
  );
}

// The imported chat the address names (/imports/<id>), drawn from the address alone, so it opens in place.
export function ImportedChatFromAddress() {
  const id = /^\/imports\/([^/]+)/.exec(usePathname())?.[1];
  return id ? <ImportedChatScreen key={id} id={decodeURIComponent(id)} /> : null;
}

// A long chat is drawn from its end, a few hundred messages at a time: more come in above as it is scrolled up.
const STEP = 300;

export function ImportedChatScreen({ id }: { id: string }) {
  const router = useRouter();
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const kept = opened.get(id);
  // undefined while loading, null when there is no such chat on this device.
  const [chat, setChat] = useState<ChatDetails | null | undefined>(kept ? kept.chat : undefined);
  const [messages, setMessages] = useState<StoredMessage[]>(kept?.messages ?? []);
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [askingClear, setAskingClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [count, setCount] = useState(STEP);
  // The spinner shows only for a chat that takes a moment to read, so a quick one doesn't flash it.
  const [slow, setSlow] = useState(false);
  const look = useChatLook(null);
  const scroller = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLLIElement>(null);
  const placed = useRef(false);
  const grown = useRef<number | null>(null);

  // Reads the chat and its messages again: when they change here, and when the vault brings a change from another device.
  useEffect(() => {
    let alive = true;
    const read = () =>
      readChat(id)
        .then((got) => {
          if (!alive) return;
          setChat(got.chat);
          setMessages(got.messages);
        })
        .catch(() => {
          if (alive) setChat(null);
        });
    void read();
    const off = subscribeImports(() => {
      opened.delete(id);
      void read();
    });
    const wait = window.setTimeout(() => alive && setSlow(true), 300);
    return () => {
      alive = false;
      window.clearTimeout(wait);
      off();
    };
  }, [id]);

  // A chat opens at its end, where its last messages are, as a chat does.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !chat || placed.current) return;
    placed.current = true;
    el.scrollTop = el.scrollHeight;
  }, [chat, messages]);
  // Earlier messages drawn in above keep the ones on screen where they were.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || grown.current === null) return;
    el.scrollTop += el.scrollHeight - grown.current;
    grown.current = null;
  }, [count]);
  useEffect(() => {
    const el = top.current;
    const root = scroller.current;
    if (!el || !root || count >= messages.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        grown.current = root.scrollHeight;
        setCount((n) => n + STEP);
      },
      { root, rootMargin: "600px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count, messages.length, chat]);

  // Removes the chat's files from this device and from the account's other devices, and keeps its messages.
  const clearMedia = async () => {
    setClearing(true);
    await clearImportedMedia(id).finally(() => {
      setClearing(false);
      setAskingClear(false);
    });
  };

  // Removes the chat here and on the account's other devices.
  const remove = async () => {
    setRemoving(true);
    try {
      await removeImportedChat(id);
      opened.delete(id);
      router.replace("/imports");
    } catch {
      setRemoving(false);
      setAsking(false);
    }
  };

  const hasMedia = messages.some((m) => m.mediaKey || m.vault);
  const shown = messages.length > count ? messages.slice(messages.length - count) : messages;
  const offset = messages.length - shown.length;
  // The messages a day at a time, so each day's date stays at the top while its messages pass under it.
  const days: { at: number; from: number; to: number }[] = [];
  shown.forEach((m, i) => {
    const day = days[days.length - 1];
    if (!day || new Date(shown[day.from].at).toDateString() !== new Date(m.at).toDateString()) days.push({ at: m.at, from: i, to: i + 1 });
    else day.to = i + 1;
  });

  return (
    <motion.div
      className="flex min-h-0 min-w-0 flex-1 flex-col"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className={SUB_HEADER}>
        {/* Beside its list on a computer, the list is the way back. */}
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" className="split:hidden" onClick={() => back(router)} />
        {chat && <Avatar name={chat.title} hue={hueFor(chat.title)} size={38} className="ms-0.5 split:ms-1" />}
        <div className="min-w-0 flex-1 ps-1">
          <h1 dir="auto" className={cn(SUB_TITLE, "text-[17px]")}>
            {chat ? chat.title : t("settings.import.title")}
          </h1>
          {chat && (
            <p className="truncate text-[12.5px] text-muted-foreground tabular-nums">
              {[SOURCE[chat.source], t("settings.import.count", { count: chat.messageCount })].join(" · ")}
            </p>
          )}
        </div>
        {chat && (
          <IconButton
            tone="bar"
            icon={MoreHorizontal}
            label={t("common.more")}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: document.documentElement.dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
          />
        )}
      </header>
      <div {...look.scope} className="relative flex min-h-0 flex-1 flex-col">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: look.wallpaper }} />
        <div ref={scroller} data-scroll-page className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {chat === undefined && slow && <Skeleton kind="bubbles" />}
          {chat === null && <Empty icon={FileX} art="imports" title={t("settings.import.empty.title")} />}
          {chat && (
            <ol role="list" className="mx-auto flex w-full max-w-[860px] flex-col px-3 pt-3 pb-8 md:px-6">
              <li ref={top} className="flex justify-center pb-3">
                <p className="glass flex max-w-[min(92%,420px)] items-start gap-2 rounded-[14px] px-3 py-2 text-[12.5px] leading-snug text-muted-foreground">
                  <Lock size={13} className="mt-[2px] shrink-0" aria-hidden />
                  {t("settings.import.viewer.note")}
                </p>
              </li>
              {days.map((day) => (
                <li key={`${day.at}-${offset + day.from}`}>
                  <section>
                    <div className="sticky top-2 z-10 flex justify-center py-2">
                      <DayPill at={day.at} />
                    </div>
                    <ol role="list">
                      {shown.slice(day.from, day.to).map((m, i) => {
                        const at = day.from + i;
                        return <ImportedLine key={offset + at} m={m} chat={chat} prev={at > day.from ? shown[at - 1] : undefined} next={at + 1 < day.to ? shown[at + 1] : undefined} />;
                      })}
                    </ol>
                  </section>
                </li>
              ))}
            </ol>
          )}
        </div>
        {chat && <ContinueBar chat={chat} />}
        {chat && <GroupMoveBar chat={chat} />}
      </div>
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu}
        items={[
          ...(hasMedia ? [{ key: "media", label: t("settings.import.media.clear"), icon: ImageOff, onSelect: () => setAskingClear(true) }] : []),
          { key: "remove", label: t("settings.import.remove"), icon: Trash2, danger: true, onSelect: () => setAsking(true) },
        ]}
      />
      <Sheet open={askingClear} onClose={() => setAskingClear(false)} title={t("settings.import.media.clearTitle")}>
        <div className="flex flex-col gap-4 px-5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.import.media.clearText")}</p>
          <SheetActions>
            <Button variant="glass" onClick={() => setAskingClear(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => void clearMedia()} disabled={clearing}>
              {t("settings.import.media.clearConfirm")}
            </Button>
          </SheetActions>
        </div>
      </Sheet>
      <Sheet open={asking} onClose={() => setAsking(false)} title={t("settings.import.remove.title")}>
        <div className="flex flex-col gap-4 px-5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.import.remove.text")}</p>
          <SheetActions>
            <Button variant="glass" onClick={() => setAsking(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="destructive" onClick={() => void remove()} disabled={removing}>
              {t("settings.import.remove.confirm")}
            </Button>
          </SheetActions>
        </div>
      </Sheet>
    </motion.div>
  );
}

// Under an imported chat with one person: the way to carry on with them here. The first time, the importer says who they are
// on Parley; after that it opens their chat, where this history also shows at the top (imported-earlier.tsx). A chat with
// several people in it was a group, which no one person stands for, so it has none.
function ContinueBar({ chat }: { chat: ChatDetails }) {
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [busy, setBusy] = useState(false);
  const others = chat.senders.filter((s) => s !== "" && s !== chat.me);
  if (chat.me === "" || others.length !== 1) return null;
  const peer = chat.peer ? state.users[chat.peer] : undefined;
  const open = async (userId: string) => {
    setBusy(true);
    const res = await answered(() => openDirect(userId));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    await sync();
    router.push(`/chats/${res.chatId}`);
  };
  return (
    <div className="relative border-t border-foreground/[0.07] bg-surface/80 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[560px] items-center gap-2">
        {peer ? (
          <Button className="min-w-0 flex-1" disabled={busy} onClick={() => void open(peer.id)}>
            {busy ? <Spinner size={16} /> : <Avatar name={peer.name} hue={peer.hue} photo={peer.photo} size={24} />}
            <span className="truncate">{t("settings.import.link.message", { name: peer.name.split(" ")[0] })}</span>
          </Button>
        ) : (
          <>
            <Button className="min-w-0 flex-1" disabled={busy} onClick={() => setPicking(true)}>
              {busy ? <Spinner size={16} /> : <MessageCircle size={17} strokeWidth={2} aria-hidden />}
              <span className="truncate">{t("settings.import.link.continue")}</span>
            </Button>
            {/* Not on Parley yet: send them your link through the app this chat came from. */}
            <Button variant="glass" className="min-w-0 shrink-0" onClick={() => setInviting(true)}>
              <UserPlus size={17} strokeWidth={2} aria-hidden />
              <span className="truncate">{t("settings.invite.short")}</span>
            </Button>
          </>
        )}
      </div>
      <InviteSheet
        open={inviting}
        onClose={() => setInviting(false)}
        title={t("settings.import.link.invite", { name: others[0] })}
        text={(url) => t("settings.invite.forName", { name: others[0].split(/\s+/)[0], url })}
      />
      <ContactSheet
        open={picking}
        onClose={() => setPicking(false)}
        title={t("settings.import.link.pick", { name: others[0] })}
        onPick={(id) => {
          setPicking(false);
          void linkImportedChat(chat.id, id);
          void open(id);
        }}
      />
    </div>
  );
}

// Under an imported group chat: the kit for moving the group itself to Parley. Move makes a Parley group of the same name, with
// this person in it, and the chat from before at its top (imported-earlier.tsx); then the invite, worded to paste back into the
// group where it came from, and how many of the people in it are here so far. The group's link does the rest: whoever opens it
// joins. Once moved, the bar opens the group and invites again.
function GroupMoveBar({ chat }: { chat: ChatDetails }) {
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  // The group just made: its invite opens as soon as the group is here (the sync after making it brings it in).
  const [moved, setMoved] = useState<string | null>(null);
  const others = chat.senders.filter((s) => s !== "" && s !== chat.me);
  const group = chat.peer ? state.chats.find((c) => c.id === chat.peer && c.kind === "group") : undefined;
  const fresh = moved ? state.chats.find((c) => c.id === moved) : undefined;
  const invite = async (g: NonNullable<typeof group>) => {
    setInviting(true);
    const res = await inviteLinkOf(g, false);
    if (!res.ok) {
      setInviting(false);
      return toast(errorText(res));
    }
    setUrl(res.url);
  };
  const inviteFresh = useEffectEvent((g: NonNullable<typeof group>) => {
    setMoved(null);
    void invite(g);
  });
  useEffect(() => {
    if (!fresh) return;
    // From a timer, as the group arrives (an effect doesn't set state as it runs).
    const id = window.setTimeout(() => inviteFresh(fresh), 0);
    return () => window.clearTimeout(id);
  }, [fresh]);
  if (others.length < 2) return null;
  const here = group ? group.memberIds.filter((id) => id !== state.me.id).length : 0;
  const move = async () => {
    setBusy(true);
    const name = chat.title.trim().slice(0, 100) || t("settings.import.move.untitled");
    const sealed = await sealNewGroup(name, "", [state.me.id]).catch(() => null);
    if (!sealed) {
      setBusy(false);
      return toast(errorText(failure("e2e.badKeys")));
    }
    const res = await answered(() => newGroup({ name: "", description: "", memberIds: [], communityId: null, hue: hueFor(crypto.randomUUID()), nameCipher: sealed.nameCipher, descriptionCipher: sealed.descriptionCipher, keyEnvelope: sealed.keyEnvelope }));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    await rememberGroupKey(res.chatId, sealed.key);
    await linkImportedChat(chat.id, res.chatId);
    setMoved(res.chatId);
    await sync();
    setBusy(false);
  };
  return (
    <div data-group-move className="relative border-t border-foreground/[0.07] bg-surface/80 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[560px] flex-col gap-2.5">
        {group && (
          <p data-group-move-count className="flex items-center gap-2 text-[13.5px] text-muted-foreground">
            <Users size={15} strokeWidth={2} aria-hidden className="shrink-0" />
            <span>{t("settings.import.move.here", { count: here, total: others.length })}</span>
          </p>
        )}
        <div className="flex items-center gap-2">
          {group ? (
            <>
              <Button className="min-w-0 flex-1" onClick={() => router.push(`/chats/${group.id}`)}>
                <MessageCircle size={17} strokeWidth={2} aria-hidden />
                <span className="truncate">{t("settings.import.move.open")}</span>
              </Button>
              <Button variant="glass" className="min-w-0 shrink-0" onClick={() => void invite(group)}>
                <UserPlus size={17} strokeWidth={2} aria-hidden />
                <span className="truncate">{t("settings.invite.short")}</span>
              </Button>
            </>
          ) : (
            <Button className="min-w-0 flex-1" disabled={busy} onClick={() => void move()}>
              {busy ? <Spinner size={16} /> : <Users size={17} strokeWidth={2} aria-hidden />}
              <span className="truncate">{busy ? t("settings.import.move.moving") : t("settings.import.move.action")}</span>
            </Button>
          )}
        </div>
      </div>
      <Sheet open={inviting} onClose={() => setInviting(false)} title={t("settings.import.move.inviteTitle")}>
        <div className="px-5 pt-1 pb-6">
          <p className="mb-4 text-[14px] leading-relaxed text-muted-foreground">{t("settings.import.move.inviteText", { source: SOURCE[chat.source] })}</p>
          <ShareLinkPanel url={url} message={(u) => t("settings.import.move.message", { name: chat.title.trim(), url: u })} />
        </div>
      </Sheet>
    </div>
  );
}

function DayPill({ at }: { at: number }) {
  const { format: f } = useI18n();
  return <span className="glass rounded-full px-3 py-1 text-[12px] font-medium text-muted-foreground shadow-[0_2px_8px_-4px_rgb(0_0_0/0.25)]">{f.dayLabel(at)}</span>;
}

// Messages from one person a few minutes apart sit together, as in Parley's own chats: the first of the run has the tail.
const RUN_MS = 6 * 60_000;
const sameRun = (a: StoredMessage | undefined, b: StoredMessage) => !!a && a.kind !== "system" && b.kind !== "system" && a.from === b.from && Math.abs(b.at - a.at) < RUN_MS;

// One line of the chat: a note from WhatsApp or Telegram, or a message bubble. A message from the person who imported it
// sits on the end side, in the colour of Parley's own sent messages.
function ImportedLine({ m, chat, prev, next }: { m: StoredMessage; chat: ChatDetails; prev: StoredMessage | undefined; next: StoredMessage | undefined }) {
  const { format: f } = useI18n();
  if (m.kind === "system") {
    return (
      <li className="flex justify-center py-1.5">
        <p dir="auto" className="glass max-w-[85%] rounded-[12px] px-3 py-1.5 text-center text-[12.5px] leading-snug text-muted-foreground">
          {m.text}
        </p>
      </li>
    );
  }
  const mine = chat.me !== "" && m.from === chat.me;
  const first = !sameRun(prev, m);
  const lastInRun = !next || !sameRun(m, next);
  const showName = first && !mine && m.from !== "" && chat.senders.length > 2;
  const hue = hueFor(m.from || chat.title);
  const media = m.kind === "media";
  const time = <time className="text-[11px] leading-none tabular-nums opacity-60">{f.clock(m.at)}</time>;
  return (
    <li className={cn("flex", mine ? "justify-end ps-10" : "justify-start pe-10", first ? "pt-2" : "pt-[3px]", lastInRun && "pb-0.5")}>
      <div
        className={cn(
          "relative flow-root max-w-[min(100%,520px)] min-w-[64px] rounded-(--bubble-radius) [backdrop-filter:var(--bubble-backdrop)]",
          mine ? "bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)] rounded-se-(--tail-corner)" : "bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)] rounded-ss-(--tail-corner)",
          media && "p-1",
        )}
        style={{ "--tail-corner": first ? "var(--bubble-corner)" : "var(--bubble-radius)" } as CSSProperties}
      >
        {first && <Tail mine={mine} />}
        {showName && (
          <p dir="auto" style={{ "--name-hue": hue } as CSSProperties} className={cn("truncate text-[12.5px] font-semibold text-[hsl(var(--name-hue)_52%_40%)] dark:text-[hsl(var(--name-hue)_70%_72%)]", media ? "px-2 pt-1 pb-1" : "px-3 pt-1.5")}>
            {m.from}
          </p>
        )}
        {media && <ImportedMedia m={m} />}
        {m.text ? (
          <p className={cn("relative px-3 pb-1.5 text-[15.5px] leading-[1.38]", showName ? "pt-0.5" : "pt-1.5", media && "px-2 pt-1.5")}>
            <span dir="auto" className="break-words whitespace-pre-wrap">
              {m.text}
            </span>
            {/* Room at the end of the last line for the time, which sits in the bubble's corner: an unseen copy of it, so a
                longer time (or another language's) never runs into the words. */}
            <span aria-hidden className="invisible ms-2 inline-block text-[11px] leading-none tabular-nums">
              {f.clock(m.at)}
            </span>
            <span className="absolute end-2.5 bottom-[7px]">{time}</span>
          </p>
        ) : (
          <div className="flex justify-end px-2 pt-1 pb-0.5">{time}</div>
        )}
      </div>
    </li>
  );
}

// A file from the export. Pictures, video and sound play where they are; other files open or download. A file the
// export doesn't contain says so. Files load when they scroll near the screen, so a long chat stays light.
function ImportedMedia({ m }: { m: StoredMessage }) {
  const t = useT();
  const { format: f } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const url = useMediaUrl(visible && m.mediaKey ? m.mediaKey : null);
  const name = m.media ?? "";
  const mime = m.mime ?? "";

  let body: ReactNode;
  if (m.cleared) {
    body = (
      <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-current/25 px-3 py-2.5 text-[13px] opacity-80">
        <ImageOff size={16} strokeWidth={1.8} aria-hidden />
        {t("settings.import.media.cleared")}
      </div>
    );
  } else if (!m.mediaKey && m.vault && !m.missing) {
    // A file the account has, which this device is still fetching.
    body = <div aria-hidden className="h-40 w-[260px] max-w-full animate-pulse rounded-[12px] bg-current/10" />;
  } else if (!m.mediaKey || m.missing) {
    body = (
      <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-current/25 px-3 py-2.5 text-[13px] opacity-80">
        <FileX size={16} strokeWidth={1.8} aria-hidden />
        {t("settings.import.media.missing")}
      </div>
    );
  } else if (!url) {
    body = <div aria-hidden className="h-40 w-[260px] max-w-full animate-pulse rounded-[12px] bg-current/10" />;
  } else if (mime.startsWith("image/")) {
    // The picture's own name is what a screen reader hears; the export doesn't describe the picture. It's a blob URL on
    // this device, which the image optimiser can't serve, so a plain <img> is right here.
    // eslint-disable-next-line @next/next/no-img-element
    body = <img src={url} alt={name} className="max-h-[360px] w-[260px] max-w-full rounded-[12px] object-cover" />;
  } else if (mime.startsWith("video/")) {
    body = <video src={url} controls preload="metadata" aria-label={name} className="w-[260px] max-w-full rounded-[12px]" />;
  } else if (mime.startsWith("audio/")) {
    body = <audio src={url} controls preload="metadata" aria-label={name} className="w-[260px] max-w-full" />;
  } else {
    body = (
      <a href={url} download={name} className="flex items-center gap-3 rounded-[12px] bg-current/[0.06] p-2.5 hover:bg-current/[0.1]">
        <FileText size={20} strokeWidth={1.8} aria-hidden />
        <span dir="auto" className="min-w-0 flex-1 truncate text-[14px]">
          {name}
        </span>
        <span className="shrink-0 text-[12px] opacity-70 tabular-nums">{f.bytes(m.size ?? 0)}</span>
        <span className="sr-only">{t("settings.import.media.open")}</span>
      </a>
    );
  }

  return (
    <div ref={ref} className="max-w-full">
      {body}
    </div>
  );
}

// Whether an element has come near the screen. Once it has, it stays so.
function useVisible(ref: RefObject<HTMLElement | null>) {
  // Without an observer (very old browsers), everything counts as visible at once.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, visible]);
  return visible;
}

// A link to a file's bytes, made when it's needed and released when the file leaves the screen.
function useMediaUrl(key: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    let made: string | null = null;
    void mediaUrl(key)
      .then((u) => {
        if (!u) return;
        if (alive) {
          made = u;
          setUrl(u);
        } else {
          URL.revokeObjectURL(u);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [key]);
  return url;
}

