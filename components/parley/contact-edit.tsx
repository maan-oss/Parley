"use client";

import { useState } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { openDirect } from "@/app/actions";
import { cleanCard, isOutside, type ContactCard } from "@/lib/contact-cards";
import { answered } from "@/lib/i18n/errors";
import type { Id, User } from "@/lib/types";
import { ContactFields, ContactPicture, FormBar, FormRow, useContactDraft } from "./contact-form";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { ConfirmSheet, Group, Sheet } from "./ui";

// Edit contact, the form New contact has (contact-form.tsx): a name of the person's own for someone, and a number, an email
// address, a home address and a note. Only their own devices read it (lib/contact-cards.ts): it is sealed before it leaves, and
// the server keeps the sealed copy. Their own name stays on their profile, shown under their picture. `id` alone is someone kept
// who isn't on Parley: found here once they are, and their card moves over to them.
export function ContactEditSheet({ user, id, open, onClose }: { user?: User; id?: Id; open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("info.contact.edit")} bare>
      {open && <ContactEditForm user={user ?? null} id={user?.id ?? id ?? ""} onClose={onClose} />}
    </Sheet>
  );
}

function ContactEditForm({ user, id, onClose }: { user: User | null; id: Id; onClose: () => void }) {
  const { state, act, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const outside = isOutside(id);
  const cards = state.settings.contactCards ?? {};
  // As it was when the form opened: another device saving meanwhile doesn't change what is being typed over.
  const [was] = useState<ContactCard>(() => cards[id] ?? {});
  const own = user ? (user.profileName ?? user.name) : "";
  const d = useContactDraft(was, was.nickname ?? own, outside ? null : id);
  const [busy, setBusy] = useState(false);
  const removed = !outside && (state.removedContacts ?? []).includes(id);
  const [asking, setAsking] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);

  const save = async () => {
    if (!d.valid || busy) return;
    const now = d.who;
    const next: Record<Id, ContactCard> = { ...cards };
    if (now) {
      setBusy(true);
      const res = await answered(() => openDirect(now.id));
      setBusy(false);
      if (!res.ok) return toast(errorText(res));
      delete next[id];
    }
    const to = now?.id ?? id;
    const card = cleanCard(d.card(now ? now.name : own));
    if (card) next[to] = card;
    else delete next[to];
    act({ type: "settings", patch: { contactCards: next } });
    if (now) void sync();
    toast(t("info.contact.saved"));
    onClose();
  };
  const called = own || was.nickname || "";

  return (
    <form
      data-contact-edit={id}
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="sticky top-0 z-10 px-3 pt-3 pb-2.5">
        <FormBar title={t("info.contact.edit")} onClose={onClose} onDone={d.valid && !busy ? () => void save() : null} />
      </div>
      <div className="px-4 pb-7">
        <ContactFields
          d={d}
          username={outside}
          outside={outside}
          picture={
            <div className="flex min-w-0 flex-col items-center gap-2">
              <ContactPicture d={d} name={d.name || own} hue={user?.hue ?? d.who?.hue} photo={user ? (user.profilePhoto ?? user.photo) : d.who?.photo} />
              {/* Who they are on Parley, whatever they are called here. */}
              {user && <p className="max-w-full truncate text-[14px] text-muted-foreground">{own !== d.name && <span className="me-2">{own}</span>}@{user.handle}</p>}
            </div>
          }
        >
          {removed ? (
            <FormRow
              icon={UserPlus}
              label={t("info.contact.add")}
              onClick={() => {
                act({ type: "removeContact", userId: id, value: false });
                toast(t("info.contact.added", { name: own.split(" ")[0] }));
              }}
            />
          ) : (
            // Last and in red, as the contacts app ends its edit page: asked first, and a chat stays.
            <FormRow
              icon={UserMinus}
              label={t("info.contact.delete")}
              danger
              onClick={() =>
                setAsking({
                  title: t("info.contact.deleteTitle", { name: called }),
                  body: outside ? "" : t("info.contact.deleteBody"),
                  label: t("common.delete"),
                  danger: true,
                  run: () => {
                    if (outside) {
                      const next = { ...cards };
                      delete next[id];
                      act({ type: "settings", patch: { contactCards: next } });
                    } else act({ type: "removeContact", userId: id, value: true });
                    toast(t("info.contact.deleted", { name: called.split(" ")[0] }));
                    onClose();
                  },
                })
              }
            />
          )}
        </ContactFields>
      </div>
      <button type="submit" hidden />
      <ConfirmSheet state={asking} onClose={() => setAsking(null)} />
    </form>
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
