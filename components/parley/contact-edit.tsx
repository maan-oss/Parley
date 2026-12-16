"use client";

import { useState } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { CARD_LIMITS, cleanCard, emailOk, phoneOk, type ContactCard } from "@/lib/contact-cards";
import type { Id, User } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Button, ConfirmSheet, NotchedField, Row, Group, Sheet } from "./ui";

// Edit contact (WhatsApp's): a name of the person's own for someone, and a number, an email address, a home address and a note.
// Only their own devices read it (lib/contact-cards.ts): it is sealed before it leaves, and the server keeps the sealed copy.
// A card never changes who the other person is: their own name stays on their profile, shown under the field.
export function ContactEditSheet({ user, open, onClose }: { user: User; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("info.contact.edit")}>
      {open && <ContactEditForm user={user} onClose={onClose} />}
    </Sheet>
  );
}

function ContactEditForm({ user, onClose }: { user: User; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const cards = state.settings.contactCards ?? {};
  const was: ContactCard = cards[user.id] ?? {};
  const own = user.profileName ?? user.name;
  const [nickname, setNickname] = useState(was.nickname ?? "");
  const [phone, setPhone] = useState(was.phone ?? "");
  const [email, setEmail] = useState(was.email ?? "");
  const [address, setAddress] = useState(was.address ?? "");
  const [note, setNote] = useState(was.note ?? "");
  const removed = (state.removedContacts ?? []).includes(user.id);
  const [asking, setAsking] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const badPhone = !phoneOk(phone);
  const badEmail = !emailOk(email);
  const valid = !badPhone && !badEmail;

  const save = () => {
    if (!valid) return;
    const card = cleanCard({ nickname: nickname === own ? "" : nickname, phone, email, address, note, at: Date.now() });
    const next: Record<Id, ContactCard> = { ...cards };
    if (card) next[user.id] = card;
    else delete next[user.id];
    act({ type: "settings", patch: { contactCards: next } });
    toast(t("info.contact.saved"));
    onClose();
  };

  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-contact-edit={user.id}>
      <div className="flex flex-col gap-1.5">
        <NotchedField id="contact-nickname" label={t("info.contact.nickname")} value={nickname} onChange={(v) => setNickname(v.slice(0, CARD_LIMITS.nickname))} maxLength={CARD_LIMITS.nickname} dir="auto" autoComplete="off" className="mt-1.5" />
        <p className="px-1 text-[12.5px] text-muted-foreground" dir="auto">{t("info.contact.nicknameHint", { name: own })}</p>
      </div>
      <NotchedField id="contact-phone" label={t("settings.phone.title")} value={phone} onChange={(v) => setPhone(v.slice(0, CARD_LIMITS.phone))} invalid={badPhone} inputMode="tel" autoComplete="off" dir="ltr" />
      <NotchedField id="contact-email" label={t("info.business.email")} value={email} onChange={(v) => setEmail(v.slice(0, CARD_LIMITS.email))} invalid={badEmail} inputMode="email" autoComplete="off" dir="ltr" />
      <NotchedField id="contact-address" label={t("info.business.address")} value={address} onChange={(v) => setAddress(v.slice(0, CARD_LIMITS.address))} multiline rows={2} autoComplete="off" dir="auto" />
      <NotchedField id="contact-note" label={t("calls.schedule.note")} value={note} onChange={(v) => setNote(v.slice(0, CARD_LIMITS.note))} multiline rows={3} autoComplete="off" dir="auto" />
      {!valid && (
        <p role="alert" className="px-1 text-[13px] text-(--danger)">
          {t("info.contact.invalid")}
        </p>
      )}
      {removed && (
        <Group className="mb-0">
          <Row
            icon={UserPlus}
            title={t("info.contact.add")}
            chevron={false}
            onClick={() => {
              act({ type: "removeContact", userId: user.id, value: false });
              toast(t("info.contact.added", { name: own.split(" ")[0] }));
            }}
          />
        </Group>
      )}
      <div className="sheet-foot mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button disabled={!valid} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
      {/* Delete contact, last and in red (as the contacts app ends its edit page): asked first, the chat stays. */}
      {!removed && (
        <Group className="mb-0">
          <Row
            icon={UserMinus}
            title={t("info.contact.delete")}
            danger
            chevron={false}
            onClick={() =>
              setAsking({
                title: t("info.contact.deleteTitle", { name: own }),
                body: t("info.contact.deleteBody"),
                label: t("info.contact.delete"),
                danger: true,
                run: () => {
                  act({ type: "removeContact", userId: user.id, value: true });
                  toast(t("info.contact.deleted", { name: own.split(" ")[0] }));
                  onClose();
                },
              })
            }
          />
        </Group>
      )}
      <ConfirmSheet state={asking} onClose={() => setAsking(null)} />
    </div>
  );
}

// What the person keeps about someone, on their info: each a row, a press copies it (or writes to them, for an email).
export function ContactCardRows({ card }: { card: ContactCard | undefined }) {
  const { t } = useI18n();
  const { toast } = useApp();
  if (!card || !(card.phone || card.email || card.address || card.note)) return null;
  const copy = (v: string) => {
    void navigator.clipboard?.writeText(v).then(() => toast(t("common.copied")), () => {});
  };
  const line = (label: string, value: string, href?: string) => (
    <div key={label} className="flex flex-col px-4 py-3">
      <p className="text-[12.5px] font-medium text-muted-foreground">{label}</p>
      {href ? (
        <a href={href} className="mt-0.5 text-[15px] break-words text-(--fresh-ink)" dir="auto">{value}</a>
      ) : (
        <button type="button" onClick={() => copy(value)} className="mt-0.5 text-start text-[15px] break-words whitespace-pre-wrap" dir="auto">{value}</button>
      )}
    </div>
  );
  return (
    <Group className="mb-0">
      <div data-contact-card className="divide-y divide-foreground/[0.07]">
        {card.phone && line(t("settings.phone.title"), card.phone)}
        {card.email && line(t("info.business.email"), card.email, `mailto:${encodeURIComponent(card.email)}`)}
        {card.address && line(t("info.business.address"), card.address)}
        {card.note && line(t("calls.schedule.note"), card.note)}
      </div>
    </Group>
  );
}
