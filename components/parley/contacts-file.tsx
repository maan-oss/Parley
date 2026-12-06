"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CircleAlert, FileUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { findByNumbers, openDirect } from "@/app/actions";
import { parseVCard, type VCardContact } from "@/lib/import/vcard";
import { answered } from "@/lib/i18n/errors";
import { sharedFileOf, type SharedFileInfo } from "@/lib/native/files";
import { browserRegion } from "@/lib/region";
import type { User } from "@/lib/types";
import { useApp } from "./provider";
import { Avatar, Button } from "./ui";
import { PartLabel } from "./meet-editors";
import { useI18n, useT } from "./i18n";

// Contacts from a .vcf file: a phone's, iCloud's or Google's export. Its numbers are checked against Parley the same way
// the phone's own contacts are: once, and only the people found are shown. Tapping one opens a chat with them. This is
// the route for iPhone, where the browser can't read the phone's contacts itself.

const VCARD_ACCEPT = ".vcf,text/vcard,text/x-vcard";

// `incoming` is a contacts file shared to Parley: it is read as soon as it arrives, then `onRead` lets the screen discard it.
export function ContactsFilePanel({ incoming, onRead, incomingBlob, onReadBlob }: { incoming?: SharedFileInfo | null; onRead?: (id: string) => void; incomingBlob?: Blob | null; onReadBlob?: () => void }) {
  const t = useT();
  const { errorText } = useI18n();
  const { sync, toast } = useApp();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [contacts, setContacts] = useState<VCardContact[] | null>(null);
  const [found, setFound] = useState<User[] | null>(null);
  const [busy, setBusy] = useState<"checking" | "opening" | null>(null);
  const [problem, setProblem] = useState(false);

  // Only the contacts with a number can be checked.
  const withNumbers = contacts?.filter((c) => c.phones.length > 0) ?? [];

  // Reads a contacts file, then shows the contacts that have a number. A file with none shows the error.
  const pick = (file: Blob) =>
    file
      .text()
      .then((text) => parseVCard(text))
      .catch((): VCardContact[] => [])
      .then((parsed) => {
        setProblem(false);
        setFound(null);
        if (parsed.filter((c) => c.phones.length > 0).length === 0) {
          setContacts(null);
          setProblem(true);
          return;
        }
        setContacts(parsed);
      });

  // A shared contacts file is read once, when it arrives.
  const readShared = useEffectEvent((file: NonNullable<typeof incoming>) => {
    void pick(sharedFileOf(file)).finally(() => onRead?.(file.id));
  });
  useEffect(() => {
    if (incoming) readShared(incoming);
  }, [incoming]);
  // The same for one shared to Parley in a browser (the share list, imports.tsx).
  const readBlob = useEffectEvent((file: Blob) => {
    void pick(file).finally(() => onReadBlob?.());
  });
  useEffect(() => {
    if (incomingBlob) readBlob(incomingBlob);
  }, [incomingBlob]);

  const check = async () => {
    const numbers = withNumbers.flatMap((c) => c.phones);
    if (numbers.length === 0 || busy) return;
    setBusy("checking");
    const res = await answered(() => findByNumbers(numbers, browserRegion() ?? undefined));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    setFound(res.people);
  };

  const open = async (userId: string) => {
    if (busy) return;
    setBusy("opening");
    const res = await answered(() => openDirect(userId));
    if (!res.ok) {
      setBusy(null);
      return toast(errorText(res));
    }
    await sync();
    router.push(`/chats/${res.chatId}`);
  };

  return (
    <section aria-labelledby="contacts-file" className="flex flex-col">
      <PartLabel id="contacts-file">{t("settings.import.contacts.title")}</PartLabel>

      {contacts === null ? (
        <>
          <div className="pt-4">
            <Button variant="glass" onClick={() => input.current?.click()} disabled={busy !== null} className="w-full md:w-auto">
              <FileUp size={17} strokeWidth={1.9} aria-hidden />
              {t("settings.import.contacts.choose")}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="pt-3 text-[14.5px] tabular-nums text-muted-foreground">{t("settings.import.contacts.count", { count: withNumbers.length })}</p>
          <div className="flex flex-col gap-2.5 pt-4 md:flex-row md:flex-wrap">
            <Button onClick={() => void check()} disabled={busy !== null} className="w-full md:w-auto">
              {busy === "checking" ? t("chats.new.importing") : t("settings.import.contacts.find")}
            </Button>
            <Button variant="ghost" onClick={() => input.current?.click()} disabled={busy !== null} className="self-start md:self-auto">
              {t("settings.import.another")}
            </Button>
          </div>
        </>
      )}

      {problem && (
        <p role="alert" className="mt-3 flex items-start gap-1.5 text-[13px] leading-snug text-destructive">
          <CircleAlert size={14} className="mt-[2px] shrink-0" aria-hidden />
          {t("settings.import.contacts.error")}
        </p>
      )}

      {found && (
        <div className="pt-5">
          {found.length === 0 ? (
            <p className="text-[14px] text-muted-foreground">{t("chats.new.importNone")}</p>
          ) : (
            <ul role="list" className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-[22px]">
              {found.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => void open(u.id)}
                    disabled={busy !== null}
                    className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-start transition-colors duration-base hover:bg-foreground/[0.065] disabled:opacity-60"
                  >
                    <Avatar name={u.name} hue={u.hue} photo={u.photo} size={40} />
                    <span dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-medium">
                      {u.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <input
        ref={input}
        type="file"
        accept={VCARD_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(file);
        }}
      />
    </section>
  );
}
