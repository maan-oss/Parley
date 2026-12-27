"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Camera, Check, ImagePlus, Plus, Trash2, UserRound, X, type LucideIcon } from "lucide-react";
import { findByNumbers } from "@/app/actions";
import { CARD_LIMITS, emailOk, type ContactCard } from "@/lib/contact-cards";
import { callingCode, joinNumber, spaced, splitNumber, takeCode, countryOf, type Country } from "@/lib/dial";
import { hueFor } from "@/lib/hues";
import { answered } from "@/lib/i18n/errors";
import { browserRegion } from "@/lib/region";
import type { Id, User } from "@/lib/types";
import { useI18n } from "./i18n";
import { InviteSheet } from "./invite";
import { useNumbersProved } from "./numbers";
import { PhoneField } from "./phone-field";
import { useDirectory } from "./pickers";
import { PhotoCropper, readPicked, type Picked } from "./profile-photo";
import { uid, useApp } from "./provider";
import { ActionMenu, Avatar, Button, Folding, IconButton, NotchedField, PickMark, useIsComputer, type MenuItem } from "./ui";
import { dataUrlToBlob, uploadBlob } from "./upload";

// What New contact and Edit contact are both filled in with (ContactForm.kt), set out as WhatsApp's on an iPhone: the first name
// over the last, the number with its country in front, and who that is on Parley under it as it is typed. `known` is someone
// already on Parley. What is kept stays on the person's own devices (lib/contact-cards.ts).

export function useContactDraft(card: ContactCard | undefined, shownAs: string, known: Id | null) {
  const numbers = useNumbersProved();
  const [first, setFirst] = useState(() => shownAs.trim().split(/\s+/)[0] ?? "");
  const [last, setLast] = useState(() => shownAs.trim().split(/\s+/).slice(1).join(" "));
  const [phone, setPhone] = useState<{ value: string; country: Country | null }>(() => startNumber(card?.phone ?? ""));
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState(card?.email ?? "");
  const [address, setAddress] = useState(card?.address ?? "");
  const [note, setNote] = useState(card?.note ?? "");
  const [photo, setPhoto] = useState(card?.photo ?? "");
  const [more, setMore] = useState(!!(card?.email || card?.address || card?.note));

  const digits = splitNumber(phone.value).rest.replace(/\D/g, "");
  const number = digits ? phone.value.trim().slice(0, CARD_LIMITS.phone) : "";
  const whole = digits.length >= 5 && digits.length <= 15;
  const h = known ? "" : handle.trim().toLowerCase().replace(/^@/, "");
  const typed = h.length >= 3;
  const { results, searching } = useDirectory(typed ? h : "");
  const byHandle = (typed ? results.find((u) => u.handle.toLowerCase() === h && !u.isMe) : null) ?? null;
  // A number is looked up once it stops changing, where numbers are proved, and dropped once it has been checked.
  const [byPhone, setByPhone] = useState<{ number: string; user: User | null } | null>(null);
  const ask = !known && !h && numbers && digits.length >= 7 ? number : "";
  useEffect(() => {
    if (!ask) return;
    let live = true;
    const wait = window.setTimeout(async () => {
      const res = await answered(() => findByNumbers([ask], browserRegion() ?? undefined));
      if (live) setByPhone({ number: ask, user: res.ok ? (res.people.find((p) => !p.isMe) ?? null) : null });
    }, 500);
    return () => {
      live = false;
      window.clearTimeout(wait);
    };
  }, [ask]);
  const checked = !!ask && byPhone?.number === ask;
  // The one found by username is kept while the results for the same letters come in again.
  const [who, setWho] = useState<User | null>(null);
  const found = checked ? (byPhone?.user ?? null) : byHandle;
  if (found && found !== who) setWho(found);
  else if (who && !found && !(typed && who.handle.toLowerCase() === h)) setWho(null);
  const looking = (typed && searching && !who) || (!!ask && !checked);
  const name = `${first.trim()} ${last.trim()}`.trim().slice(0, CARD_LIMITS.nickname);
  const badEmail = !emailOk(email);
  // Someone on Parley can be kept with nothing more; anyone else by a name and a number.
  const valid = !badEmail && !looking && (!digits || whole) && (known ? true : h ? !!who : !!who || (!!name && whole));
  return {
    first, setFirst, last, setLast, phone, setPhone, handle, setHandle, email, setEmail, address, setAddress, note, setNote, more, setMore, photo, setPhoto,
    name, number, who, looking, badEmail, valid,
    nobody: typed && !searching && !who,
    numberFree: checked && !who,
    card: (own: string) => ({ nickname: name === own ? "" : name, phone: number, email, address, note, photo: photo || undefined, at: Date.now() }),
    // One contact picked from the phone's own list fills the form.
    fill: (n: string | undefined, tel: string) => {
      setPhone(startNumber(tel));
      if (n && !name) {
        setFirst(n.trim().split(/\s+/)[0] ?? "");
        setLast(n.trim().split(/\s+/).slice(1).join(" "));
      }
    },
  };
}
export type ContactDraft = ReturnType<typeof useContactDraft>;

// A number as it was kept, taken apart; or none yet, with this browser's own country ready in front.
function startNumber(kept: string): { value: string; country: Country | null } {
  const here = (browserRegion() ?? null) as Country | null;
  const cut = kept.trim().startsWith("+") ? takeCode(kept.replace(/\D/g, "")) : null;
  if (cut) {
    const country = countryOf(cut.code, cut.rest, here);
    return { value: joinNumber(cut.code, spaced(country, cut.rest)), country };
  }
  const code = here ? callingCode(here) : "";
  return { value: joinNumber(code, spaced(here, kept.replace(/\D/g, ""))), country: code ? here : null };
}

// The bar of a form, as an iPhone's (Sheets.kt FormBar): the close, the form's name in the middle, and a tick that keeps it.
export function FormBar({ title, onClose, onDone, id }: { title: string; onClose: () => void; onDone: (() => void) | null; id?: string }) {
  const { t } = useI18n();
  return (
    <div className="grid h-11 grid-cols-[44px_1fr_44px] items-center">
      <IconButton label={t("common.close")} icon={X} tone="bar" onClick={onClose} />
      <h1 id={id} className="truncate px-3 text-center text-[17px] leading-[22px] font-semibold tracking-[-0.02em]">{title}</h1>
      <IconButton label={t("common.save")} icon={Check} tone={onDone ? "metal" : "bar"} disabled={!onDone} onClick={() => onDone?.()} />
    </div>
  );
}

export function ContactFields({ d, picture, username, outside = false, children }: { d: ContactDraft; picture: ReactNode; username: boolean; outside?: boolean; children?: ReactNode }) {
  const { t } = useI18n();
  const invite = !d.who && !d.looking && !d.nobody && (outside || d.numberFree);
  const status = d.looking || d.nobody;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-center pt-0.5 pb-2">{picture}</div>
      <NotchedField id="contact-first" label={t("auth.field.firstName")} value={d.first} onChange={(v) => d.setFirst(v.slice(0, CARD_LIMITS.nickname))} dir="auto" autoComplete="off" />
      <NotchedField id="contact-last" label={t("auth.field.lastName")} value={d.last} onChange={(v) => d.setLast(v.slice(0, CARD_LIMITS.nickname))} dir="auto" autoComplete="off" />
      <div className="pt-2.5">
        <PhoneField id="contact-phone" line value={d.phone.value} country={d.phone.country} onChange={(value, country) => d.setPhone({ value, country })} />
      </div>
      {username && <NotchedField id="contact-username" label={t("auth.field.username")} value={d.handle} onChange={(v) => d.setHandle(v.trimStart().slice(0, 32))} autoComplete="off" autoCapitalize="none" dir="auto" />}
      {/* Who that is, or that there is nobody there; nothing until something has been typed. */}
      {d.who ? (
        <div data-contact-found className="glass flex items-center gap-3 rounded-[26px] p-3">
          <Avatar name={d.who.name} hue={d.who.hue} photo={d.who.photo} size={42} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15.5px] font-semibold">{d.who.name}</span>
            <span className="block truncate text-[13px] text-muted-foreground">@{d.who.handle}</span>
          </span>
          <PickMark on />
        </div>
      ) : status ? (
        <p role="status" className={d.looking ? "px-[22px] text-[13px] text-muted-foreground" : "px-[22px] text-[13px] text-(--danger)"}>
          {d.looking ? t("chats.newContact.looking") : t("chats.newContact.none")}
        </p>
      ) : (
        invite && <InviteLine name={d.name} />
      )}
      <Folding show={d.more} id="contact-more">
        <div className="flex flex-col gap-3 pt-2.5">
          <NotchedField id="contact-email" label={t("info.business.email")} value={d.email} onChange={(v) => d.setEmail(v.slice(0, CARD_LIMITS.email))} invalid={d.badEmail} inputMode="email" autoComplete="off" dir="ltr" />
          {d.badEmail && <p role="alert" className="px-[22px] text-[13px] text-(--danger)">{t("info.contact.invalid")}</p>}
          <NotchedField id="contact-address" label={t("info.business.address")} value={d.address} onChange={(v) => d.setAddress(v.slice(0, CARD_LIMITS.address))} multiline rows={2} autoComplete="off" dir="auto" />
          <NotchedField id="contact-note" label={t("calls.schedule.note")} value={d.note} onChange={(v) => d.setNote(v.slice(0, CARD_LIMITS.note))} multiline rows={2} autoComplete="off" dir="auto" />
        </div>
      </Folding>
      <div className="glass mt-2.5 overflow-hidden rounded-[26px] empty:hidden">
        {!d.more && <FormRow icon={Plus} label={t("chats.plan.photosMore")} onClick={() => d.setMore(true)} />}
        {children}
      </div>
    </div>
  );
}

export function FormRow({ icon: Icon, label, danger, onClick }: { icon: LucideIcon; label: string; danger?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`focus-inset flex min-h-[54px] w-full items-center gap-3.5 px-[18px] text-start text-[16px] font-medium transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.08] ${danger ? "text-(--danger)" : ""}`}>
      <Icon size={21} strokeWidth={1.8} aria-hidden className="shrink-0" />
      <span className="min-w-0 flex-1">{label}</span>
    </button>
  );
}

// Their picture: the one chosen for them here, their own, or their initials as the name is typed. The camera changes it, for the
// person alone: cropped, encrypted and uploaded at once, and kept with the rest when the form is saved.
export function ContactPicture({ d, name, hue, photo }: { d: ContactDraft; name: string; hue?: number; photo?: string | null }) {
  const { t, errorText } = useI18n();
  const { toast } = useApp();
  const desktop = useIsComputer();
  const gallery = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const key = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const shown = d.photo || photo || undefined;
  const items: MenuItem[] = [
    ...(desktop ? [] : [{ key: "camera", label: t("media.photo.take"), icon: Camera, onSelect: () => camera.current?.click() }]),
    { key: "gallery", label: desktop ? t("media.photo.upload") : t("media.photo.gallery"), icon: ImagePlus, onSelect: () => gallery.current?.click() },
    ...(d.photo ? [{ key: "remove", label: t("media.photo.remove"), icon: Trash2, danger: true, onSelect: () => d.setPhoto("") }] : []),
  ];
  const choose = async (file: File | undefined) => {
    if (!file) return;
    const p = file.type.startsWith("image/") ? await readPicked(file) : null;
    if (p) setPicked(p);
    else toast(t("errors.media.photoUnreadableTry"));
  };
  const close = () =>
    setPicked((p) => {
      p?.bmp.close();
      if (p) URL.revokeObjectURL(p.url);
      return null;
    });
  const save = async (dataUrl: string) => {
    const id = uid();
    const res = await uploadBlob(id, await dataUrlToBlob(dataUrl), { encrypt: true, once: true });
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    d.setPhoto(`/media/${id}`);
    return true;
  };
  const input = (ref: RefObject<HTMLInputElement | null>, capture: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={capture ? "environment" : undefined}
      hidden
      data-contact-photo={capture ? "camera" : "gallery"}
      onChange={(e) => {
        void choose(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );
  return (
    <>
      <button
        ref={key}
        type="button"
        data-menu-key
        aria-label={shown ? t("media.photo.changeProfile") : t("media.photo.addProfile")}
        onClick={() => {
          const r = key.current!.getBoundingClientRect();
          setMenu({ x: r.left + r.width / 2, y: r.bottom + 6 });
        }}
        className="relative rounded-full"
      >
        {name || shown ? (
          <Avatar name={name || " "} hue={hue ?? hueFor(name)} photo={shown} size={104} />
        ) : (
          <span aria-hidden className="grid size-[104px] place-items-center rounded-full bg-foreground/[0.07] text-muted-foreground">
            <UserRound size={44} strokeWidth={1.5} />
          </span>
        )}
        <span aria-hidden className="metal absolute -end-0.5 -bottom-0.5 grid size-9 place-items-center rounded-full">
          <Camera size={17} strokeWidth={2} />
        </span>
      </button>
      {input(gallery, false)}
      {input(camera, true)}
      <ActionMenu open={!!menu} anchor={menu} items={items} onClose={() => setMenu(null)} />
      {picked && createPortal(<PhotoCropper picked={picked} title={t("media.photo.profile")} aspect={1} onCancel={close} onSave={save} onDone={close} />, document.body)}
    </>
  );
}

function InviteLine({ name }: { name: string }) {
  const { t } = useI18n();
  return (
    <div data-contact-outside className="flex items-center gap-3 ps-[22px]">
      <span className="min-w-0 flex-1 text-[14px] text-muted-foreground">{t("chats.newContact.notHere")}</span>
      <InviteOne name={name} />
    </div>
  );
}

// An invite to one person kept here who isn't on Parley, with the words to them by name.
export function InviteOne({ name }: { name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="glass" size="sm" onClick={() => setOpen(true)}>{t("settings.invite.short")}</Button>
      <InviteSheet open={open} onClose={() => setOpen(false)} title={t("settings.invite.someone")} text={name ? (url) => t("settings.invite.forName", { name: name.split(/\s+/)[0], url }) : undefined} />
    </>
  );
}
