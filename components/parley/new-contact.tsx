"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { findByNumbers, openDirect } from "@/app/actions";
import { CARD_LIMITS, cleanCard, emailOk, phoneOk } from "@/lib/contact-cards";
import { answered } from "@/lib/i18n/errors";
import { browserRegion } from "@/lib/region";
import type { User } from "@/lib/types";
import { goBack, startedChat } from "./app-nav";
import { useDirectory } from "./pickers";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Avatar, BackChevron, Button, IconButton, NotchedField, SUB_HEADER, SUB_TITLE, useMounted } from "./ui";

// New contact (NewContact.kt in the Android app): a picture that takes the name's initials as it is typed, the name to show them
// by, their username on Parley (looked up as it is typed, the person found shown under it), and a number, an email and a note
// kept only on the person's own devices (lib/contact-cards.ts). A page of New chat's own sheet, so New chat stays behind it.

type ContactsApi = { select: (properties: string[], options: { multiple: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
export function contactsApi(): ContactsApi | null {
  if (typeof window === "undefined" || !("ContactsManager" in window)) return null;
  return (navigator as Navigator & { contacts?: ContactsApi }).contacts ?? null;
}

export function NewContact() {
  const { state, act, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"save" | "message" | null>(null);
  const [matching, setMatching] = useState(false);
  const typed = handle.length >= 3;
  const { results, searching } = useDirectory(typed ? `@${handle}` : "");
  // The account that has exactly this username; kept while the next letters are looked up only if it still has it.
  const [who, setWho] = useState<User | null>(null);
  const found = (typed ? results.find((u) => u.handle.toLowerCase() === handle && !u.isMe) : null) ?? null;
  if (found && found !== who) setWho(found);
  else if (who && who.handle.toLowerCase() !== handle) setWho(null);
  const badPhone = !phoneOk(phone);
  const badEmail = !emailOk(email);
  const valid = !!who && !badPhone && !badEmail;
  const canPick = useMounted() && contactsApi() !== null;
  const list = useRef<HTMLDivElement>(null);

  const back = () => goBack(router, "/new/chat");

  const save = async (then: "save" | "message") => {
    if (!who || !valid || busy) return;
    setBusy(then);
    const res = await answered(() => openDirect(who.id));
    if (!res.ok) {
      setBusy(null);
      return toast(errorText(res));
    }
    const card = cleanCard({ nickname: name.trim() === (who.profileName ?? who.name) ? "" : name, phone, email, address: "", note, at: Date.now() });
    const next = { ...(state.settings.contactCards ?? {}) };
    if (card) next[who.id] = card;
    else delete next[who.id];
    act({ type: "settings", patch: { contactCards: next } });
    if ((state.removedContacts ?? []).includes(who.id)) act({ type: "removeContact", userId: who.id, value: false });
    await sync();
    setBusy(null);
    toast(t("info.contact.saved"));
    if (then === "message") startedChat(router, `/chats/${res.chatId}`);
    else back();
  };

  // One contact picked from the phone's own list fills the form, and finds them on Parley by their number (where the browser
  // offers it). Only the one picked is read, and the number is checked once and dropped.
  const pick = async () => {
    const api = contactsApi();
    if (!api || matching) return;
    let one: { name?: string[]; tel?: string[] } | undefined;
    try {
      [one] = await api.select(["name", "tel"], { multiple: false });
    } catch {
      return; // Cancelled, or the browser refused the picker.
    }
    if (!one) return;
    const tel = one.tel?.[0] ?? "";
    if (one.name?.[0] && !name) setName(one.name[0].slice(0, CARD_LIMITS.nickname));
    if (!tel) return toast(t("chats.new.noNumbers"));
    setPhone(tel.slice(0, CARD_LIMITS.phone));
    setMatching(true);
    const res = await answered(() => findByNumbers(one.tel ?? [], browserRegion() ?? undefined));
    setMatching(false);
    if (!res.ok) return toast(errorText(res));
    const hit = res.people.find((p) => !p.isMe);
    if (hit) setHandle(hit.handle.toLowerCase());
    else toast(t("chats.new.importNone"));
  };

  const shown = name.trim() || who?.name || "";
  return (
    <>
      <header className={SUB_HEADER}>
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={back} />
        <h1 className={SUB_TITLE}>{t("chats.newContact.title")}</h1>
      </header>
      <div ref={list} data-new-contact className="edge-top min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save("save");
          }}
        >
          <div className="flex flex-col items-center gap-3.5 pt-1 pb-1">
            {shown ? (
              <Avatar name={shown} hue={who?.hue ?? 210} photo={who?.photo} size={92} />
            ) : (
              <span aria-hidden className="grid size-[92px] place-items-center rounded-full bg-foreground/[0.07] text-muted-foreground">
                <UserRound size={40} strokeWidth={1.5} />
              </span>
            )}
            {canPick && (
              <Button type="button" variant="glass" size="sm" disabled={matching} onClick={() => void pick()}>
                {matching ? t("chats.new.importing") : t("chats.new.fromContacts")}
              </Button>
            )}
          </div>
          <NotchedField id="new-contact-name" label={t("info.contact.nickname")} value={name} onChange={(v) => setName(v.slice(0, CARD_LIMITS.nickname))} maxLength={CARD_LIMITS.nickname} dir="auto" autoComplete="off" />
          <div className="flex flex-col gap-2">
            <NotchedField
              id="new-contact-handle"
              label={t("auth.field.username")}
              value={handle}
              onChange={(v) => setHandle(v.trim().toLowerCase().replace(/^@/, "").replace(/[^\p{L}\p{N}._]/gu, "").slice(0, 24))}
              autoComplete="off"
              autoCapitalize="none"
              dir="ltr"
            />
            {/* Who that username is, or that there is nobody with it. */}
            {who ? (
              <div data-new-contact-found className="glass flex items-center gap-3 rounded-[18px] p-3">
                <Avatar name={who.name} hue={who.hue} photo={who.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-semibold">{who.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">@{who.handle}</span>
                </span>
              </div>
            ) : (
              <p role="status" className={typed && !searching ? "px-1 text-[13px] text-(--danger)" : "px-1 text-[13px] text-muted-foreground"}>
                {!typed ? t("chats.newContact.find") : searching ? t("chats.newContact.looking") : t("chats.newContact.none")}
              </p>
            )}
          </div>
          <NotchedField id="new-contact-phone" label={t("settings.phone.title")} value={phone} onChange={(v) => setPhone(v.slice(0, CARD_LIMITS.phone))} invalid={badPhone} inputMode="tel" autoComplete="off" dir="ltr" />
          <NotchedField id="new-contact-email" label={t("info.business.email")} value={email} onChange={(v) => setEmail(v.slice(0, CARD_LIMITS.email))} invalid={badEmail} inputMode="email" autoComplete="off" dir="ltr" />
          <NotchedField id="new-contact-note" label={t("calls.schedule.note")} value={note} onChange={(v) => setNote(v.slice(0, CARD_LIMITS.note))} multiline rows={2} autoComplete="off" dir="auto" />
          {(badPhone || badEmail) && (
            <p role="alert" className="px-1 text-[13px] text-(--danger)">
              {t("info.contact.invalid")}
            </p>
          )}
          <div className="mt-1 grid grid-cols-2 gap-2.5">
            <Button type="submit" variant="glass" disabled={!valid || !!busy}>
              {t("common.save")}
            </Button>
            <Button type="button" disabled={!valid || !!busy} onClick={() => void save("message")}>
              {t("chats.contactLink.message")}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
