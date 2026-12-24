"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ContactRound, Ellipsis, UserRound } from "lucide-react";
import { findByNumbers, openDirect } from "@/app/actions";
import { CARD_LIMITS, cleanCard, emailOk, phoneOk } from "@/lib/contact-cards";
import { answered } from "@/lib/i18n/errors";
import { browserRegion } from "@/lib/region";
import type { User } from "@/lib/types";
import { goBack } from "./app-nav";
import { useDirectory } from "./pickers";
import { useNumbersProved } from "./numbers";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { TitledPage } from "./shell";
import { ActionMenu, Avatar, BackChevron, Button, Folding, IconButton, NotchedField, SUB_HEADER, SUB_TITLE, useMounted } from "./ui";

// New contact (NewContact.kt in the Android app): a picture that takes the name's initials as it is typed, the name to show them by,
// and one field for how to find them, their username or their number, with the person found shown under it. An email and a note
// wait behind Add more; the phone's own contacts behind ⋯. What is kept about someone stays on the person's own devices
// (lib/contact-cards.ts). A page of New chat's own sheet, so New chat stays behind it.

type ContactsApi = { select: (properties: string[], options: { multiple: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
export function contactsApi(): ContactsApi | null {
  if (typeof window === "undefined" || !("ContactsManager" in window)) return null;
  return (navigator as Navigator & { contacts?: ContactsApi }).contacts ?? null;
}

export function NewContact() {
  const { state, act, sync, toast } = useApp();
  const { t, errorText, locale, lang, dir } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  // A username, or a number: whichever it reads as.
  const [reach, setReach] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [more, setMore] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const digits = reach.replace(/\D/g, "").length;
  const numbers = useNumbersProved();
  const isPhone = numbers && digits >= 4 && /^[+\d\s().-]+$/.test(reach);
  const handle = isPhone ? "" : reach.trim().toLowerCase().replace(/^@/, "");
  const typed = handle.length >= 3;
  const { results, searching } = useDirectory(typed ? `@${handle}` : "");
  const byHandle = (typed ? results.find((u) => u.handle.toLowerCase() === handle && !u.isMe) : null) ?? null;
  // A number is looked up once it stops changing, and dropped once it has been checked.
  const [byPhone, setByPhone] = useState<{ number: string; user: User | null } | null>(null);
  const number = isPhone && digits >= 7 && phoneOk(reach) ? reach.trim() : "";
  useEffect(() => {
    if (!number) return;
    let live = true;
    const wait = window.setTimeout(async () => {
      const res = await answered(() => findByNumbers([number], browserRegion() ?? undefined));
      if (live) setByPhone({ number, user: res.ok ? (res.people.find((p) => !p.isMe) ?? null) : null });
    }, 500);
    return () => {
      live = false;
      window.clearTimeout(wait);
    };
  }, [number]);
  const checked = !!number && byPhone?.number === number;
  // The one found by username is kept while the results for the same letters come in again.
  const [who, setWho] = useState<User | null>(null);
  const found = checked ? (byPhone?.user ?? null) : byHandle;
  const stale = !!who && !found && !(typed && who.handle.toLowerCase() === handle);
  if (found && found !== who) setWho(found);
  else if (stale) setWho(null);
  const looking = (typed && searching) || (!!number && !checked);
  const nobody = !who && !looking && (typed || checked);
  const badEmail = !emailOk(email);
  const valid = !!who && !badEmail;
  const canPick = useMounted() && numbers && contactsApi() !== null;

  const back = () => goBack(router, "/new/chat");

  const save = async () => {
    if (!who || !valid || busy) return;
    setBusy(true);
    const res = await answered(() => openDirect(who.id));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    const card = cleanCard({ nickname: name.trim() === (who.profileName ?? who.name) ? "" : name, phone: number, email, address: "", note, at: Date.now() });
    const next = { ...(state.settings.contactCards ?? {}) };
    if (card) next[who.id] = card;
    else delete next[who.id];
    act({ type: "settings", patch: { contactCards: next } });
    if ((state.removedContacts ?? []).includes(who.id)) act({ type: "removeContact", userId: who.id, value: false });
    await sync();
    setBusy(false);
    toast(t("info.contact.saved"));
    back();
  };

  // One contact picked from the phone's own list (where the browser offers it) fills the two fields. Only the one picked is read.
  const pick = async () => {
    const api = contactsApi();
    if (!api) return;
    let one: { name?: string[]; tel?: string[] } | undefined;
    try {
      [one] = await api.select(["name", "tel"], { multiple: false });
    } catch {
      return; // Cancelled, or the browser refused the picker.
    }
    if (!one) return;
    if (one.name?.[0] && !name) setName(one.name[0].slice(0, CARD_LIMITS.nickname));
    if (!one.tel?.[0]) return toast(t("chats.new.noNumbers"));
    setReach(one.tel[0].slice(0, CARD_LIMITS.phone));
  };
  // "Username or phone number", put together by the language's own rule for "or".
  const phoneWord = t("settings.phone.title");
  const reachLabel = !numbers ? t("auth.field.username") : new Intl.ListFormat(locale, { type: "disjunction" }).format([t("auth.field.username"), lang === "en" ? phoneWord.toLowerCase() : phoneWord]);

  const shown = name.trim() || who?.name || "";
  return (
    <TitledPage>
      <header className={SUB_HEADER}>
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={back} />
        <h1 className={SUB_TITLE}>{t("chats.newContact.title")}</h1>
        {canPick && (
          <IconButton
            label={t("common.more")}
            icon={Ellipsis}
            tone="bar"
            aria-haspopup="menu"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
            }}
          />
        )}
      </header>
      <div data-new-contact data-title-scroll className="edge-top min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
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
          </div>
          <NotchedField id="new-contact-name" label={t("settings.account.name")} value={name} onChange={(v) => setName(v.slice(0, CARD_LIMITS.nickname))} maxLength={CARD_LIMITS.nickname} dir="auto" autoComplete="off" />
          <div className="flex flex-col gap-2">
            <NotchedField id="new-contact-reach" label={reachLabel} value={reach} onChange={(v) => setReach(v.slice(0, CARD_LIMITS.phone))} autoComplete="off" autoCapitalize="none" dir="auto" />
            {/* Who that is, or that there is nobody there. */}
            {who ? (
              <div data-new-contact-found className="glass flex items-center gap-3 rounded-[18px] p-3">
                <Avatar name={who.name} hue={who.hue} photo={who.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-semibold">{who.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">@{who.handle}</span>
                </span>
              </div>
            ) : (
              (looking || nobody) && (
                <p role="status" className={nobody ? "px-1 text-[13px] text-(--danger)" : "px-1 text-[13px] text-muted-foreground"}>
                  {looking ? t("chats.newContact.looking") : typed ? t("chats.newContact.none") : t("chats.new.importNone")}
                </p>
              )
            )}
          </div>
          <Folding show={more} id="new-contact-more">
            <div className="flex flex-col gap-4">
              <NotchedField id="new-contact-email" label={t("info.business.email")} value={email} onChange={(v) => setEmail(v.slice(0, CARD_LIMITS.email))} invalid={badEmail} inputMode="email" autoComplete="off" dir="ltr" />
              <NotchedField id="new-contact-note" label={t("calls.schedule.note")} value={note} onChange={(v) => setNote(v.slice(0, CARD_LIMITS.note))} multiline rows={2} autoComplete="off" dir="auto" />
            </div>
          </Folding>
          {!more && (
            <button type="button" data-add-more onClick={() => setMore(true)} className="self-start rounded-full px-1 py-1 text-[14.5px] font-medium text-muted-foreground transition-colors active:text-foreground">
              {t("chats.plan.photosMore")}
            </button>
          )}
          <Button type="submit" disabled={!valid || busy} className="mt-1 w-full">
            {t("common.save")}
          </Button>
        </form>
      </div>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} anchor={menu} items={[{ key: "phone", label: t("chats.new.fromContacts"), icon: ContactRound, onSelect: () => void pick() }]} />
    </TitledPage>
  );
}
