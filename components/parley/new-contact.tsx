"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ContactRound, ScanQrCode } from "lucide-react";
import { openDirect } from "@/app/actions";
import { cleanCard, newOutsideId } from "@/lib/contact-cards";
import { answered } from "@/lib/i18n/errors";
import { goBack } from "./app-nav";
import { ContactFields, ContactPicture, FormBar, FormRow, useContactDraft } from "./contact-form";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { lazyPart } from "./lazy";
import { useMounted } from "./ui";

// New contact, as WhatsApp's on an iPhone (NewContact.kt; contact-form.tsx has the fields it shares with Edit contact). Someone on
// Parley is found by their username or number and kept with a chat; someone who isn't is kept by name and number, and waits in New
// chat with an Invite. A page of New chat's own sheet, so New chat stays behind it.

const QrCodeSheet = lazyPart(() => import("./qr-code").then((m) => m.QrCodeSheet));

type ContactsApi = { select: (properties: string[], options: { multiple: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
export function contactsApi(): ContactsApi | null {
  if (typeof window === "undefined" || !("ContactsManager" in window)) return null;
  return (navigator as Navigator & { contacts?: ContactsApi }).contacts ?? null;
}

export function NewContact() {
  const { state, act, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const d = useContactDraft(undefined, "", null);
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState(false);
  const canPick = useMounted() && contactsApi() !== null;
  const back = () => goBack(router, "/new/chat");

  const save = async () => {
    if (!d.valid || busy) return;
    const who = d.who;
    const next = { ...(state.settings.contactCards ?? {}) };
    if (who) {
      setBusy(true);
      const res = await answered(() => openDirect(who.id));
      if (!res.ok) {
        setBusy(false);
        return toast(errorText(res));
      }
      const card = cleanCard(d.card(who.profileName ?? who.name));
      if (card) next[who.id] = card;
      else delete next[who.id];
    } else {
      const card = cleanCard(d.card(""));
      if (!card) return;
      next[newOutsideId()] = card;
    }
    act({ type: "settings", patch: { contactCards: next } });
    if (who) {
      if ((state.removedContacts ?? []).includes(who.id)) act({ type: "removeContact", userId: who.id, value: false });
      await sync();
      setBusy(false);
    }
    toast(t("info.contact.saved"));
    back();
  };

  // One contact picked from the phone's own list (where the browser offers it) fills the form. Only the one picked is read.
  const pick = async () => {
    let one: { name?: string[]; tel?: string[] } | undefined;
    try {
      [one] = (await contactsApi()?.select(["name", "tel"], { multiple: false })) ?? [];
    } catch {
      return; // Cancelled, or the browser refused the picker.
    }
    if (!one) return;
    if (!one.tel?.[0]) return toast(t("chats.new.noNumbers"));
    d.fill(one.name?.[0], one.tel[0]);
  };

  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <header className="shrink-0 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2.5">
        <FormBar title={t("chats.newContact.title")} onClose={back} onDone={d.valid && !busy ? () => void save() : null} />
      </header>
      <div data-new-contact className="edge-top min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-6">
        <ContactFields d={d} username picture={<ContactPicture d={d} name={d.name || d.who?.name || ""} hue={d.who?.hue} photo={d.who?.photo} />}>
          <FormRow icon={ScanQrCode} label={t("chats.new.scanQr")} onClick={() => setScan(true)} />
          {canPick && <FormRow icon={ContactRound} label={t("chats.new.fromContacts")} onClick={() => void pick()} />}
        </ContactFields>
      </div>
      <button type="submit" hidden />
      {scan && <QrCodeSheet open={scan} onClose={() => setScan(false)} tab="scan" />}
    </form>
  );
}
