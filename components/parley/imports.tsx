"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeft, FileText, FileUp, FileX, ImageOff, Lock, Trash2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { chatDetails, listChats, loadMessages, mediaUrl, subscribeImports, type ChatDetails, type ImportSource, type StoredMessage } from "@/lib/import/store";
import { clearImportedMedia, removeImportedChat } from "@/lib/import/vault";
import { onHandedOver, takeHandedOver } from "@/lib/import/handover";
import { discardSharedFile, sharedFileOf, type SharedFileInfo } from "@/lib/native/files";
import { Empty, Group, IconButton, Loading, Row, Sheet, Button } from "./ui";
import { ScrollPage } from "./shell";
import { ImportPanel, useChatImport } from "./import-chats";
import { ContactsFilePanel } from "./contacts-file";
import { useI18n, useT } from "./i18n";
import { goBack } from "./app-nav";

// The chats brought in from other apps, kept on this device. The list opens one chat at a time; a chat reads
// as it was in the export, and nothing in it is sent anywhere.

const SOURCE: Record<ImportSource, string> = { whatsapp: "WhatsApp", telegram: "Telegram", messenger: "Messenger", instagram: "Instagram", imessage: "iMessage" };

function back(router: ReturnType<typeof useRouter>, parent = "/imports") {
  goBack(router, parent);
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

  const refresh = () =>
    listChats()
      .then((all) => setChats([...all].sort((a, b) => b.importedAt - a.importedAt)))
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
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" onClick={() => back(router, "/settings/storage")} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[20px] leading-tight font-bold tracking-[-0.01em]">{t("settings.import.title")}</h1>
        </div>
      </header>
      <ScrollPage>
        {chats === null ? (
          <Loading className="py-12" />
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
          <Group>
            {chats.map((c) => (
              <Row
                key={c.id}
                icon={FileText}
                title={c.title}
                subtitle={[t("settings.import.count", { count: c.messageCount }), SOURCE[c.source]].join(" · ")}
                href={`/imports/${encodeURIComponent(c.id)}`}
                active={!!openId && decodeURIComponent(openId) === c.id}
              />
            ))}
          </Group>
          </>
        )}
        {/* The sources are cards of their own, so they sit on the page rather than in a card around them. */}
        <section className="px-4 pt-4 md:px-6" aria-label={t("settings.import.row.title")}>
          <ImportPanel flow={flow} />
        </section>
        <section className="px-4 pt-6 pb-2 md:px-6" aria-label={t("settings.import.contacts.title")}>
          <div className="glass rounded-[22px] p-4">
            <ContactsFilePanel
              incoming={sharedContacts}
              onRead={(id) => {
                void discardSharedFile(id);
                setSharedContacts(null);
              }}
            />
          </div>
        </section>
      </ScrollPage>
    </>
  );
}

export function ImportedChatScreen({ id }: { id: string }) {
  const router = useRouter();
  const t = useT();
  // undefined while loading, null when there is no such chat on this device.
  const [chat, setChat] = useState<ChatDetails | null | undefined>(undefined);
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [askingClear, setAskingClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Reads the chat and its messages again: when they change here, and when the vault brings a change from another device.
  useEffect(() => {
    let alive = true;
    const read = () =>
      Promise.all([chatDetails(id), loadMessages(id)])
        .then(([details, msgs]) => {
          if (!alive) return;
          setChat(details ?? null);
          setMessages(msgs);
        })
        .catch(() => {
          if (alive) setChat(null);
        });
    void read();
    const off = subscribeImports(() => {
      void read();
    });
    return () => {
      alive = false;
      off();
    };
  }, [id]);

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
      router.replace("/imports");
    } catch {
      setRemoving(false);
      setAsking(false);
    }
  };

  return (
    <>
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-6">
        {/* Beside its list on a computer, the list is the way back. */}
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" className="split:hidden" onClick={() => back(router)} />
        <div className="min-w-0 flex-1">
          <h1 dir="auto" className="truncate text-[20px] leading-tight font-bold tracking-[-0.01em]">
            {chat ? chat.title : t("settings.import.title")}
          </h1>
          {chat && (
            <p className="truncate text-[13px] text-muted-foreground tabular-nums">
              {[t("settings.import.count", { count: chat.messageCount }), SOURCE[chat.source]].join(" · ")}
            </p>
          )}
        </div>
      </header>
      <ScrollPage>
        {chat === undefined && <Loading className="py-12" />}
        {chat === null && <Empty icon={FileX} art="imports" title={t("settings.import.empty.title")} />}
        {chat && (
          <>
            <p className="mx-5 mb-4 flex items-start gap-2.5 rounded-2xl bg-foreground/[0.04] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground md:mx-4">
              <Lock size={14} className="mt-0.5 shrink-0" aria-hidden />
              {t("settings.import.viewer.note")}
            </p>
            <ul role="list" className="flex flex-col px-4 md:px-6">
              {messages.map((m, i) => (
                <ImportedLine key={`${i}`} m={m} chat={chat} prev={messages[i - 1]} />
              ))}
            </ul>
            <div className="px-4 pt-10 md:px-6">
              <Group>
                {messages.some((m) => m.mediaKey || m.vault) && (
                  <Row icon={ImageOff} title={t("settings.import.media.clear")} chevron={false} onClick={() => setAskingClear(true)} />
                )}
                <Row icon={Trash2} title={t("settings.import.remove")} danger chevron={false} onClick={() => setAsking(true)} />
              </Group>
            </div>
            <Sheet open={askingClear} onClose={() => setAskingClear(false)} title={t("settings.import.media.clearTitle")}>
              <div className="flex flex-col gap-4 px-5 pb-6">
                <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.import.media.clearText")}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="glass" onClick={() => setAskingClear(false)}>
                    {t("common.cancel")}
                  </Button>
                  <Button variant="destructive" onClick={() => void clearMedia()} disabled={clearing}>
                    {t("settings.import.media.clearConfirm")}
                  </Button>
                </div>
              </div>
            </Sheet>
            <Sheet open={asking} onClose={() => setAsking(false)} title={t("settings.import.remove.title")}>
              <div className="flex flex-col gap-4 px-5 pb-6">
                <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("settings.import.remove.text")}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="glass" onClick={() => setAsking(false)}>
                    {t("common.cancel")}
                  </Button>
                  <Button variant="destructive" onClick={() => void remove()} disabled={removing}>
                    {t("settings.import.remove.confirm")}
                  </Button>
                </div>
              </div>
            </Sheet>
          </>
        )}
      </ScrollPage>
    </>
  );
}

// One line of the chat: a day divider when the day changes, a note from WhatsApp or Telegram, or a message
// bubble. A message from the person who imported it sits on the right, as in Parley's own chats.
function ImportedLine({ m, chat, prev }: { m: StoredMessage; chat: ChatDetails; prev: StoredMessage | undefined }) {
  const { format: f } = useI18n();
  const dayBreak = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString();
  const divider = dayBreak ? (
    <li className="flex justify-center pt-4 pb-2">
      <span className="glass rounded-full px-3 py-1 text-[12px] font-medium text-muted-foreground">{f.dayLabel(m.at)}</span>
    </li>
  ) : null;

  if (m.kind === "system") {
    return (
      <>
        {divider}
        <li className="flex justify-center py-1.5">
          <p dir="auto" className="max-w-[80%] text-center text-[12.5px] leading-snug text-muted-foreground">
            {m.text}
          </p>
        </li>
      </>
    );
  }

  const mine = chat.me !== "" && m.from === chat.me;
  const showName = !mine && m.from !== "" && (dayBreak || prev?.from !== m.from || prev?.kind === "system") && chat.senders.length > 1;
  return (
    <>
      {divider}
      <li className={cn("flex flex-col py-[3px]", mine ? "items-end" : "items-start")}>
        {showName && (
          <span dir="auto" className="px-2.5 pb-0.5 text-[12px] font-semibold text-muted-foreground">
            {m.from}
          </span>
        )}
        <div
          className={cn(
            "max-w-[84%] overflow-hidden rounded-[18px] px-3 py-2 text-[15px] leading-snug md:max-w-[min(64%,480px)]",
            mine ? "rounded-ee-[5px] bg-(--bubble-out) text-(--bubble-out-text)" : "rounded-es-[5px] bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05)]",
          )}
        >
          {m.kind === "media" && <ImportedMedia m={m} />}
          {m.text && (
            <p dir="auto" className={cn("whitespace-pre-wrap break-words", m.kind === "media" && "mt-1.5")}>
              {m.text}
            </p>
          )}
        </div>
        <span className="px-1.5 pt-0.5 text-[11px] text-muted-foreground tabular-nums">{f.clock(m.at)}</span>
      </li>
    </>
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

