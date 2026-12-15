"use client";

import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { AlignLeft, Check, Clock, Eye, Globe, ImagePlus, LayoutGrid, Mail, MapPin, MessageSquareText, MoonStar, Plus, ShoppingBag, Store, Tags, Timer, Trash2, X, Zap } from "lucide-react";
import { TimeField } from "./time-field";
import { SelectField } from "./select-field";
import { cn } from "@/lib/cn";
import { answered, type Failure } from "@/lib/i18n/errors";
import { deviceZone } from "@/lib/events";
import { browserRegion } from "@/lib/region";
import { drawScaled, encodePhoto } from "@/lib/media/image";
import {
  ADDRESS_MAX,
  BUSINESS_CATEGORIES,
  CURRENCIES,
  DEFAULT_LABELS,
  DESCRIPTION_MAX,
  ITEM_DESCRIPTION_MAX,
  ITEM_NAME_MAX,
  ITEM_PHOTOS,
  LINK_MAX,
  MAX_ITEMS,
  MAX_QUICK_REPLIES,
  NOTE_MAX,
  NOT_SHORTCUT,
  QUICK_SHORTCUT,
  QUICK_SHORTCUT_MAX,
  QUICK_TEXT_MAX,
  WEBSITE_MAX,
  EMAIL_MAX,
  cleanEmail,
  cleanUrl,
  currencyForRegion,
  parsePrice,
  priceText,
  type BusinessCard,
  type BusinessCategory,
  type BusinessHours,
  type BusinessPatch,
  type BusinessProfile,
  type CatalogueItem,
  type ChatLabel,
  type DayHours,
  type QuickReply,
} from "@/lib/business";
import { myBusiness, removeCatalogueItem, saveBusinessProfile, saveCatalogueItem, setBusinessAccount } from "@/app/business-actions";
import { uid, useApp } from "./provider";
import { useI18n } from "./i18n";
import { mediaIdFor, uploadBlob } from "./upload";
import { useFileInput } from "./file-input";
import { AutoHeight, Avatar, Button, ConfirmSheet, Group, Reveal, Row, Sheet, Spinner, Switch, spring, useNow, PickMark, Skeleton } from "./ui";
import { SHEET_CARD } from "./settings";
import { BusinessDetails, BusinessPill, CatalogueGrid, ItemPicture, categoryName, dayHoursText, hoursLine, weekOrder, weekdayName } from "./business-view";
import { LabelDot, useLabels } from "./labels";
import { LabelSheet } from "./label-sheets";
import { EmptyArt } from "./empty-art";

// Settings → Business tools: the business account switch, then the public profile, opening hours, the greeting and away notes,
// quick replies, labels and the catalogue (lib/business.ts has the rules). Everything is free and nothing here is sent into a
// chat: the profile and catalogue are public, like an about line, and each customer's own app shows the notes.

type Confirm = null | { title: string; body: string; label: string; danger?: boolean; run: () => void };
type Field = "description" | "address" | "website" | "email" | "greeting" | "away";
type SheetName = null | "category" | Field | "hours" | "quick" | "labels" | "catalogue" | "preview";

// The profile as a customer's app would show it, made from the copy on this screen so a change shows in the preview at once.
function cardOf(p: BusinessProfile, items: number): BusinessCard {
  return { category: p.category, description: p.description, address: p.address, website: p.website, email: p.email, hours: p.hours, greeting: p.greetingOn ? p.greeting : "", away: p.awayOn ? p.away : "", awayNow: p.awayNow, items };
}

export function BusinessSettings() {
  const { state, act, toast } = useApp();
  const { t, locale, errorText } = useI18n();
  const [data, setData] = useState<{ profile: BusinessProfile | null; items: CatalogueItem[] } | null>(null);
  const [failed, setFailed] = useState<Failure | null>(null);
  const [tries, setTries] = useState(0);
  const [sheet, setSheet] = useState<SheetName>(null);
  const [busy, setBusy] = useState(false);
  const now = useNow(60_000);
  useEffect(() => {
    let live = true;
    void answered(() => myBusiness()).then((res) => {
      if (!live) return;
      if (res.ok) setData({ profile: res.profile, items: res.items });
      else setFailed(res);
    });
    return () => {
      live = false;
    };
  }, [tries]);

  const profile = data?.profile ?? null;
  // The switch moves the moment it's pressed, and goes back if the server refuses.
  const [wanted, setWanted] = useState<boolean | null>(null);
  const on = wanted ?? !!profile?.on;

  // A change to the profile shows at once, and goes back if the server refuses it.
  const save = async (patch: BusinessPatch, done?: string): Promise<boolean> => {
    if (!data?.profile) return false;
    const before = data;
    setData({ ...data, profile: { ...data.profile, ...patch } });
    const res = await answered(() => saveBusinessProfile(patch));
    if (!res.ok) {
      setData(before);
      toast(errorText(res));
      return false;
    }
    setData((d) => (d ? { ...d, profile: res.profile } : d));
    if (done) toast(done);
    return true;
  };

  // The first time Business tools go on, the account gets WhatsApp Business's usual labels and one quick reply, in the person's
  // own language, so the tools have something in them to start from. Turning off and on again leaves what is there.
  const turn = async (value: boolean) => {
    if (busy) return;
    setBusy(true);
    setWanted(value);
    const first = profile === null;
    const res = await answered(() => setBusinessAccount(value));
    setBusy(false);
    setWanted(null);
    if (!res.ok) return toast(errorText(res));
    setData((d) => ({ profile: res.profile, items: d?.items ?? [] }));
    if (value && first) {
      if (!(state.labels ?? []).length) act({ type: "labels", labels: DEFAULT_LABELS.map((l) => ({ id: uid(), name: t(`settings.business.labels.default.${l.key}`), color: l.color, chatIds: [] })) });
      // The shortcut is one word in any language; a translation that isn't falls back to "thanks", so the server takes it.
      const shortcut = t("settings.business.quick.defaultShortcut").replace(NOT_SHORTCUT, "").slice(0, QUICK_SHORTCUT_MAX) || "thanks";
      if (!(state.settings.quickReplies ?? []).length) act({ type: "settings", patch: { quickReplies: [{ id: uid(), shortcut, text: t("settings.business.quick.defaultThanks") }] } });
    }
    toast(value ? t("settings.business.turnedOn") : t("settings.business.turnedOff"));
  };

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
        {failed ? (
          <>
            <p className="max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground">{t("settings.business.cantLoad")}</p>
            <Button variant="glass" size="sm" onClick={() => { setFailed(null); setTries((n) => n + 1); }}>{t("common.tryAgain")}</Button>
          </>
        ) : (
          <Skeleton kind="rows" count={3} />
        )}
      </div>
    );
  }

  const card = profile ? cardOf(profile, data.items.length) : null;
  const hours = card && now !== null ? hoursLine(card, now, t, locale) : null;
  const quick = state.settings.quickReplies ?? [];
  const labels = state.labels ?? [];
  const notSet = <span className="text-muted-foreground/80">{t("settings.business.notSet")}</span>;
  const line = (text: string) => (text ? <span dir="auto" className="line-clamp-2 whitespace-pre-line">{text}</span> : notSet);

  return (
    <div className="px-4 md:px-6" data-business-settings>
      {/* One card that stays, its shadow with it: it eases to the height of what is in it as the account turns on or off,
          and the intro and the profile card cross inside it. Two cards crossing (and a block clipped while it moved) left
          the shadow behind, to arrive once everything had settled. */}
      <AutoHeight eased className="glass relative mb-6 rounded-[24px]">
        <AnimatePresence initial={false} mode="popLayout">
          {on && card ? (
            // Who customers see: your picture and name with the Business mark and your category. A tap shows the whole profile.
            <motion.button
              key="card"
              type="button"
              initial={{ opacity: 0, filter: "blur(6px)", transform: "scale(0.97)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transform: "scale(1)", transitionEnd: { transform: "none", filter: "none" } }}
              exit={{ opacity: 0, filter: "blur(6px)", transform: "scale(0.97)", transition: { duration: 0.18 } }}
              transition={spring}
              onClick={() => setSheet("preview")}
              className="flex w-full items-center gap-4 rounded-[24px] p-4 text-start transition-[scale] duration-150 active:scale-[0.98] md:p-5"
            >
              <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={60} />
              <span className="flex min-w-0 flex-1 flex-col items-start">
                <span className="max-w-full truncate text-[17px] leading-tight font-semibold"><bdi>{state.me.name}</bdi></span>
                <BusinessPill card={card} />
              </span>
            </motion.button>
          ) : (
            <motion.section
              key="intro"
              initial={{ opacity: 0, filter: "blur(6px)", transform: "scale(0.97)" }}
              animate={{ opacity: 1, filter: "blur(0px)", transform: "scale(1)", transitionEnd: { transform: "none", filter: "none" } }}
              exit={{ opacity: 0, filter: "blur(6px)", transform: "scale(0.97)", transition: { duration: 0.18 } }}
              transition={spring}
              className="flex w-full flex-col items-center gap-3 px-6 py-7 text-center"
            >
              <EmptyArt variant="business" className="mb-1" />
              <p className="text-[18px] font-semibold tracking-tight">{t("settings.business.introTitle")}</p>
              <p className="max-w-[340px] text-[14px] leading-relaxed text-muted-foreground">{t("settings.business.introText")}</p>
            </motion.section>
          )}
        </AnimatePresence>
      </AutoHeight>

      <Group>
        <Row
          icon={Store}
          title={t("settings.business.account")}
          chevron={false}
          trailing={<Switch checked={on} disabled={busy} onChange={(v) => void turn(v)} label={t("settings.business.account")} />}
        />
      </Group>

      <AnimatePresence initial={false}>
        {on && profile && card && (
          <Reveal key="tools">
            <Group title={t("settings.business.profileTitle")} note={t("settings.business.profileNote")}>
              <Row icon={LayoutGrid} title={t("settings.business.category")} subtitle={categoryName(t, profile.category)} onClick={() => setSheet("category")} />
              <Row icon={AlignLeft} title={t("settings.business.description")} subtitle={line(profile.description)} onClick={() => setSheet("description")} />
              <Row icon={MapPin} title={t("settings.business.address")} subtitle={line(profile.address)} onClick={() => setSheet("address")} />
              <Row icon={Globe} title={t("settings.business.website")} subtitle={profile.website ? <bdi dir="ltr">{profile.website}</bdi> : notSet} onClick={() => setSheet("website")} />
              <Row icon={Mail} title={t("settings.business.email")} subtitle={profile.email ? <bdi dir="ltr">{profile.email}</bdi> : notSet} onClick={() => setSheet("email")} />
            </Group>

            <Group title={t("settings.business.hoursTitle")}>
              <Row
                icon={Clock}
                title={t("settings.business.hoursRow")}
                subtitle={profile.hours ? (hours ? (hours.sub ? t("settings.business.hoursSummary", { state: hours.title, when: hours.sub }) : hours.title) : "") : t("settings.business.notSet")}
                onClick={() => setSheet("hours")}
              />
            </Group>

            <Group title={t("settings.business.notesTitle")}>
              <Row
                icon={MessageSquareText}
                title={t("settings.business.greeting")}
                subtitle={profile.greetingOn && profile.greeting ? line(profile.greeting) : undefined}
                onClick={() => setSheet("greeting")}
                trailing={
                  <Switch
                    checked={profile.greetingOn && !!profile.greeting}
                    label={t("settings.business.greeting")}
                    onChange={(v) => (v && !profile.greeting ? setSheet("greeting") : void save({ greetingOn: v }))}
                  />
                }
              />
              <Row
                icon={MoonStar}
                title={t("settings.business.away")}
                subtitle={profile.awayOn && profile.away ? line(profile.away) : undefined}
                onClick={() => setSheet("away")}
                trailing={<Switch checked={profile.awayOn && !!profile.away} label={t("settings.business.away")} onChange={(v) => (v && !profile.away ? setSheet("away") : void save({ awayOn: v }))} />}
              />
              <Row
                icon={Timer}
                title={t("settings.business.awayNow")}
                chevron={false}
                trailing={
                  <Switch
                    checked={profile.awayNow}
                    label={t("settings.business.awayNow")}
                    onChange={(v) => {
                      // Away now shows the away note, so it needs one that is on.
                      if (v && !(profile.awayOn && profile.away)) {
                        toast(t("settings.business.awayNowNeedsNote"));
                        return setSheet("away");
                      }
                      void save({ awayNow: v });
                    }}
                  />
                }
              />
            </Group>

            <Group title={t("settings.business.toolsTitle")}>
              <Row icon={Zap} title={t("settings.business.quickReplies")} value={quick.length ? quick.length : undefined} onClick={() => setSheet("quick")} />
              <Row icon={Tags} title={t("settings.business.labels")} value={labels.length ? labels.length : undefined} onClick={() => setSheet("labels")} />
              <Row icon={ShoppingBag} title={t("settings.business.catalogue")} value={data.items.length ? data.items.length : undefined} onClick={() => setSheet("catalogue")} />
            </Group>

            <Group>
              <Row icon={Eye} title={t("settings.business.preview")} onClick={() => setSheet("preview")} />
            </Group>
          </Reveal>
        )}
      </AnimatePresence>

      {profile && (
        <>
          <CategorySheet open={sheet === "category"} value={profile.category} onClose={() => setSheet(null)} onPick={(category) => void save({ category })} />
          <FieldSheet
            open={sheet === "description"}
            onClose={() => setSheet(null)}
            title={t("settings.business.description")}
            initial={profile.description}
            max={DESCRIPTION_MAX}
            multiline
            placeholder={t("settings.business.descriptionHint")}
            onSave={(description) => save({ description }, t("settings.business.saved"))}
          />
          <FieldSheet
            open={sheet === "address"}
            onClose={() => setSheet(null)}
            title={t("settings.business.address")}
            initial={profile.address}
            max={ADDRESS_MAX}
            multiline
            placeholder={t("settings.business.addressHint")}
            onSave={(address) => save({ address }, t("settings.business.saved"))}
          />
          <FieldSheet
            open={sheet === "website"}
            onClose={() => setSheet(null)}
            title={t("settings.business.website")}
            initial={profile.website}
            max={WEBSITE_MAX}
            type="url"
            placeholder={t("settings.business.websiteHint")}
            check={(v) => (cleanUrl(v, WEBSITE_MAX) === null ? t("errors.business.websiteInvalid") : null)}
            onSave={(website) => save({ website: cleanUrl(website, WEBSITE_MAX) ?? "" }, t("settings.business.saved"))}
          />
          <FieldSheet
            open={sheet === "email"}
            onClose={() => setSheet(null)}
            title={t("settings.business.email")}
            initial={profile.email}
            max={EMAIL_MAX}
            type="email"
            placeholder={t("settings.business.emailHint")}
            check={(v) => (cleanEmail(v) === null ? t("errors.business.emailInvalid") : null)}
            onSave={(email) => save({ email }, t("settings.business.saved"))}
          />
          <FieldSheet
            open={sheet === "greeting"}
            onClose={() => setSheet(null)}
            title={t("settings.business.greeting")}
            initial={profile.greeting}
            max={NOTE_MAX}
            multiline
            placeholder={t("settings.business.greetingPlaceholder")}
            // Saving words turns the greeting on; clearing them turns it off.
            onSave={(greeting) => save({ greeting, greetingOn: !!greeting }, t("settings.business.saved"))}
          />
          <FieldSheet
            open={sheet === "away"}
            onClose={() => setSheet(null)}
            title={t("settings.business.away")}
            initial={profile.away}
            max={NOTE_MAX}
            multiline
            placeholder={t("settings.business.awayPlaceholder")}
            onSave={(away) => save(away ? { away, awayOn: true } : { away, awayOn: false, awayNow: false }, t("settings.business.saved"))}
          />
          <HoursSheet open={sheet === "hours"} hours={profile.hours} onClose={() => setSheet(null)} onSave={(h) => save({ hours: h }, h ? t("settings.business.hoursSaved") : t("settings.business.hoursCleared"))} />
          <QuickRepliesSheet open={sheet === "quick"} onClose={() => setSheet(null)} />
          <LabelsSheet open={sheet === "labels"} onClose={() => setSheet(null)} />
          <CatalogueSheet open={sheet === "catalogue"} items={data.items} onClose={() => setSheet(null)} onItems={(items) => setData((d) => (d ? { ...d, items } : d))} />
          <Sheet open={sheet === "preview"} onClose={() => setSheet(null)} title={t("settings.business.previewTitle")}>
            {sheet === "preview" && card && (
              <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
                <div className="flex flex-col items-center gap-1 text-center">
                  <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={72} />
                  <p className="mt-2 text-[20px] leading-tight font-bold tracking-[-0.02em]"><bdi>{state.me.name}</bdi></p>
                  <BusinessPill card={card} />
                </div>
                <BusinessDetails user={{ ...state.me, isMe: false, business: card }} preview />
              </div>
            )}
          </Sheet>
        </>
      )}
    </div>
  );
}

// ----- One field of the profile -----

function FieldSheet({
  open,
  onClose,
  title,
  hint,
  initial,
  max,
  multiline = false,
  type = "text",
  placeholder,
  check,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  hint?: string;
  initial: string;
  max: number;
  multiline?: boolean;
  type?: "text" | "url" | "email";
  placeholder?: string;
  // What is wrong with the words, said under the field, or null when they can be saved.
  check?: (value: string) => string | null;
  onSave: (value: string) => Promise<boolean>;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {open && <FieldForm label={title} hint={hint} initial={initial} max={max} multiline={multiline} type={type} placeholder={placeholder} check={check} onCancel={onClose} onSave={onSave} />}
    </Sheet>
  );
}

function FieldForm({ label, hint, initial, max, multiline, type, placeholder, check, onCancel, onSave }: { label: string; hint?: string; initial: string; max: number; multiline: boolean; type: "text" | "url" | "email"; placeholder?: string; check?: (value: string) => string | null; onCancel: () => void; onSave: (value: string) => Promise<boolean> }) {
  const { format: f, t } = useI18n();
  const [value, setValue] = useState(initial);
  const [shown, setShown] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const clean = multiline ? value.trim() : value.replace(/\s+/g, " ").trim();
  const changed = clean !== initial.trim();
  const save = async () => {
    if (saving) return;
    if (!changed) return onCancel();
    const problem = check?.(clean) ?? null;
    setShown(problem);
    if (problem) return;
    setSaving(true);
    const ok = await onSave(clean);
    setSaving(false);
    if (ok) onCancel();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      void save();
    }
  };
  const field = "w-full bg-transparent text-[16px] leading-snug outline-none placeholder:text-muted-foreground";
  return (
    <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
      <label data-invalid={shown ? true : undefined} className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
        <span className="flex items-center justify-between text-[12.5px] font-medium text-muted-foreground">
          {label}
          <span dir="ltr" className={cn("tabular-nums", value.length >= max && "font-semibold text-foreground")} aria-hidden>
            {f.number(value.length)}/{f.number(max)}
          </span>
        </span>
        {multiline ? (
          <textarea autoFocus value={value} placeholder={placeholder} onChange={(e) => setValue(e.target.value.slice(0, max))} onKeyDown={onKey} rows={4} maxLength={max} aria-label={label} dir="auto" className={cn(field, "resize-none")} />
        ) : (
          <input
            autoFocus
            type={type}
            inputMode={type === "url" ? "url" : type === "email" ? "email" : undefined}
            autoCapitalize={type === "text" ? undefined : "off"}
            autoCorrect={type === "text" ? undefined : "off"}
            spellCheck={type === "text"}
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              setValue(e.target.value.slice(0, max));
              setShown(null);
            }}
            onKeyDown={onKey}
            maxLength={max}
            aria-label={label}
            dir={type === "text" ? "auto" : "ltr"}
            className={field}
          />
        )}
      </label>
      {hint && !shown && <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{hint}</p>}
      {shown && <p role="alert" className="px-1 text-[13px] text-(--danger)">{shown}</p>}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button disabled={!changed || saving} onClick={() => void save()}>
          {saving ? <Spinner size={15} /> : <Check size={16} strokeWidth={2.2} aria-hidden />} {t("common.save")}
        </Button>
      </div>
    </div>
  );
}

function CategorySheet({ open, value, onClose, onPick }: { open: boolean; value: BusinessCategory; onClose: () => void; onPick: (c: BusinessCategory) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.business.category")}>
      <div className="px-5 pt-1 pb-6">
        <div role="radiogroup" aria-label={t("settings.business.category")} className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
          {BUSINESS_CATEGORIES.map((c) => {
            const on = c === value;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (!on) onPick(c);
                  onClose();
                }}
                className="focus-inset flex min-h-[52px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors focus-visible:bg-foreground/[0.05] active:bg-foreground/[0.1]"
              >
                <PickMark on={on} />
                <span className="min-w-0 flex-1 text-[15.5px] leading-snug font-medium">{categoryName(t, c)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// ----- Opening hours -----

// A new week of hours: Monday to Saturday, nine to six, closed on Sunday, on this device's clock.
const STARTER: (DayHours | null)[] = [null, ...Array.from({ length: 6 }, () => ({ open: 9 * 60, close: 18 * 60 }))];

function timeZones(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    return [];
  }
}

function HoursSheet({ open, hours, onClose, onSave }: { open: boolean; hours: BusinessHours | null; onClose: () => void; onSave: (hours: BusinessHours | null) => Promise<boolean> }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("settings.business.hoursTitle")}>
      {open && <HoursForm hours={hours} onClose={onClose} onSave={onSave} />}
    </Sheet>
  );
}

function HoursForm({ hours, onClose, onSave }: { hours: BusinessHours | null; onClose: () => void; onSave: (hours: BusinessHours | null) => Promise<boolean> }) {
  const { t, locale } = useI18n();
  const [tz, setTz] = useState(hours?.tz ?? deviceZone() ?? "UTC");
  const [days, setDays] = useState<(DayHours | null)[]>(hours?.days ?? STARTER);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const order = useMemo(() => weekOrder(locale), [locale]);
  const zones = useMemo(() => {
    const list = timeZones();
    return list.includes(tz) ? list : [tz, ...list];
  }, [tz]);
  const setDay = (d: number, value: DayHours | null) => {
    setProblem(null);
    setDays((list) => list.map((x, i) => (i === d ? value : x)));
  };
  const save = async () => {
    if (saving) return;
    if (!days.some(Boolean)) return setProblem(t("settings.business.hoursNoneOpen"));
    if (days.some((d) => d && d.open === d.close % 1440 && !(d.open === 0 && d.close === 1440))) return setProblem(t("errors.business.hoursInvalid"));
    setSaving(true);
    const ok = await onSave({ tz, days });
    setSaving(false);
    if (ok) onClose();
  };
  const remove = async () => {
    setSaving(true);
    const ok = await onSave(null);
    setSaving(false);
    if (ok) onClose();
  };
  const timeField = "h-11 rounded-xl px-3 text-[15px]";
  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-hours-form>
      <div className={SHEET_CARD}>
        {order.map((d) => {
          const day = days[d];
          const name = weekdayName(locale, d);
          const allDay = !!day && day.open === 0 && day.close === 1440;
          return (
            <div key={d} data-hours-day={d} className="border-b border-foreground/[0.07] px-4 py-3 last:border-b-0">
              <div className="flex min-h-9 items-center justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{name}</span>
                  {!day && <span className="block text-[12.5px] text-muted-foreground">{t("settings.business.hoursClosed")}</span>}
                  {day && allDay && <span className="block text-[12.5px] text-muted-foreground">{dayHoursText(t, locale, day)}</span>}
                </span>
                <Switch checked={!!day} label={t("settings.business.hoursDay", { day: name })} onChange={(v) => setDay(d, v ? (days[(d + 6) % 7] ?? { open: 9 * 60, close: 18 * 60 }) : null)} />
              </div>
              <AnimatePresence initial={false}>
                {day && (
                  <Reveal key="times">
                    <div className="flex flex-col gap-2 pt-2.5">
                      {!allDay && (
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="flex flex-col gap-1">
                            <span className="px-1 text-[12px] font-medium text-muted-foreground">{t("settings.business.hoursOpen")}</span>
                            <TimeField minutes={day.open} label={t("settings.business.hoursOpenOn", { day: name })} onChange={(m) => setDay(d, { ...day, open: m % 1440 })} className={timeField} />
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="px-1 text-[12px] font-medium text-muted-foreground">{t("settings.business.hoursClose")}</span>
                            {/* Midnight as a closing time is the end of the day. */}
                            <TimeField minutes={day.close % 1440} label={t("settings.business.hoursCloseOn", { day: name })} onChange={(m) => setDay(d, { ...day, close: m === 0 ? 1440 : m })} className={timeField} />
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          aria-pressed={allDay}
                          onClick={() => setDay(d, allDay ? { open: 9 * 60, close: 18 * 60 } : { open: 0, close: 1440 })}
                          className={cn(
                            "hit-area relative rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-[background-color,color,transform] duration-base active:scale-[0.96]",
                            allDay ? "metal" : "glass text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {t("settings.business.hoursAllDay")}
                        </button>
                        {!allDay && day.close % 1440 !== 0 && day.close <= day.open && <span className="text-[12.5px] text-muted-foreground">{t("settings.business.hoursPastMidnight")}</span>}
                      </div>
                    </div>
                  </Reveal>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="px-1 text-[12.5px] font-semibold text-muted-foreground">{t("settings.business.hoursZone")}</span>
        <SelectField
          value={tz}
          onChange={setTz}
          label={t("settings.business.hoursZone")}
          display={tz.replace(/_/g, " ")}
          options={zones.map((z) => {
            const parts = z.split("/");
            return { value: z, label: (parts.pop() ?? z).replace(/_/g, " "), sub: parts.join(" / ").replace(/_/g, " ") || undefined };
          })}
        />
      </div>
      {problem && <p role="alert" className="px-1 text-[13px] text-(--danger)">{problem}</p>}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
        <Button disabled={saving} onClick={() => void save()}>
          {saving ? <Spinner size={15} /> : <Check size={16} strokeWidth={2.2} aria-hidden />} {t("common.save")}
        </Button>
      </div>
      {hours && (
        <Button variant="danger" className="w-full" disabled={saving} onClick={() => void remove()}>
          <Trash2 size={16} aria-hidden /> {t("settings.business.hoursRemove")}
        </Button>
      )}
    </div>
  );
}

// ----- Quick replies -----

function QuickRepliesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, act, toast } = useApp();
  const { t } = useI18n();
  const replies = state.settings.quickReplies ?? [];
  const [editing, setEditing] = useState<{ reply: QuickReply | null } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const full = replies.length >= MAX_QUICK_REPLIES;
  const remove = (reply: QuickReply) => {
    setEditing(null);
    setConfirm({
      title: t("settings.business.quick.delete"),
      body: `/${reply.shortcut}`,
      label: t("common.delete"),
      danger: true,
      run: () => {
        act({ type: "settings", patch: { quickReplies: replies.filter((r) => r.id !== reply.id) } });
        toast(t("settings.business.quick.deleted"));
      },
    });
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.business.quick.title")}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-quick-replies>
          {replies.length > 0 && (
            <ul role="list" className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
              {replies.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => setEditing({ reply: r })} className="focus-inset flex w-full flex-col gap-0.5 px-4 py-3 text-start transition-colors active:bg-foreground/[0.1] md:hover:bg-foreground/[0.065]">
                    <span dir="ltr" className="self-start font-mono text-[13.5px] font-semibold">/{r.shortcut}</span>
                    <span dir="auto" className="line-clamp-2 text-[14px] leading-snug text-muted-foreground">{r.text}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {full && <p className="px-1 text-[13px] text-muted-foreground">{t("settings.business.quick.limit", { max: MAX_QUICK_REPLIES })}</p>}
          <Button variant="glass" disabled={full} onClick={() => setEditing({ reply: null })}>
            <Plus size={16} aria-hidden /> {t("settings.business.quick.add")}
          </Button>
        </div>
      </Sheet>
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.reply ? t("settings.business.quick.edit") : t("settings.business.quick.add")} layer="z-[60]">
        {editing && <QuickReplyForm reply={editing.reply} onClose={() => setEditing(null)} onDelete={remove} />}
      </Sheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

function QuickReplyForm({ reply, onClose, onDelete }: { reply: QuickReply | null; onClose: () => void; onDelete: (reply: QuickReply) => void }) {
  const { state, act, toast } = useApp();
  const { t, format: f } = useI18n();
  const replies = state.settings.quickReplies ?? [];
  const [shortcut, setShortcut] = useState(reply?.shortcut ?? "");
  const [text, setText] = useState(reply?.text ?? "");
  const taken = replies.some((r) => r.id !== reply?.id && r.shortcut.toLowerCase() === shortcut.toLowerCase());
  const valid = QUICK_SHORTCUT.test(shortcut) && !taken && text.trim().length > 0;
  const save = () => {
    if (!valid) return;
    const next: QuickReply = { id: reply?.id ?? uid(), shortcut, text: text.trim() };
    act({ type: "settings", patch: { quickReplies: reply ? replies.map((r) => (r.id === reply.id ? next : r)) : [...replies, next] } });
    toast(t("settings.business.quick.saved"));
    onClose();
  };
  return (
    <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
      <label data-invalid={taken || undefined} className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
        <span className="text-[12.5px] font-medium text-muted-foreground">{t("settings.business.quick.shortcut")}</span>
        <span dir="ltr" className="flex items-center gap-0.5 text-[16px]">
          <span aria-hidden className="font-mono text-muted-foreground">/</span>
          <input
            autoFocus={!reply}
            value={shortcut}
            onChange={(e) => setShortcut(e.target.value.replace(/^\//, "").replace(NOT_SHORTCUT, "").slice(0, QUICK_SHORTCUT_MAX))}
            maxLength={QUICK_SHORTCUT_MAX}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={t("settings.business.quick.shortcut")}
            placeholder={t("settings.business.quick.defaultShortcut")}
            className="min-w-0 flex-1 bg-transparent font-mono leading-snug outline-none placeholder:text-muted-foreground/60"
          />
        </span>
      </label>
      {taken && <p role="alert" className="px-1 text-[13px] text-(--danger)">{t("settings.business.quick.taken")}</p>}
      <label className="field flex flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
        <span className="flex items-center justify-between text-[12.5px] font-medium text-muted-foreground">
          {t("settings.business.quick.text")}
          <span dir="ltr" className="tabular-nums" aria-hidden>{f.number(text.length)}/{f.number(QUICK_TEXT_MAX)}</span>
        </span>
        <textarea autoFocus={!!reply} value={text} onChange={(e) => setText(e.target.value.slice(0, QUICK_TEXT_MAX))} rows={4} maxLength={QUICK_TEXT_MAX} dir="auto" aria-label={t("settings.business.quick.text")} placeholder={t("settings.business.quick.defaultThanks")} className="w-full resize-none bg-transparent text-[16px] leading-snug outline-none placeholder:text-muted-foreground/60" />
      </label>
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
        <Button disabled={!valid} onClick={save}>{t("common.save")}</Button>
      </div>
      {reply && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(reply)}>
          <Trash2 size={16} aria-hidden /> {t("settings.business.quick.delete")}
        </Button>
      )}
    </div>
  );
}

// ----- Labels -----

function LabelsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { act } = useApp();
  const { t } = useI18n();
  const labels = useLabels();
  const [editing, setEditing] = useState<{ label: ChatLabel | null } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const remove = (label: ChatLabel) => {
    setEditing(null);
    setConfirm({
      title: t("settings.business.labels.deleteTitle"),
      body: t("settings.business.labels.deleteBody"),
      label: t("common.delete"),
      danger: true,
      run: () => act({ type: "labels", labels: labels.filter((l) => l.id !== label.id) }),
    });
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.business.labels.title")}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-labels-sheet>
          {labels.length === 0 ? (
            <p className="px-1 text-[14px] text-muted-foreground">{t("settings.business.labels.empty")}</p>
          ) : (
            <ul role="list" className={cn(SHEET_CARD, "divide-y divide-foreground/[0.07]")}>
              {labels.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => setEditing({ label: l })} className="focus-inset flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-start transition-colors active:bg-foreground/[0.1] md:hover:bg-foreground/[0.065]">
                    <LabelDot color={l.color} size={12} />
                    <span dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-medium">{l.name}</span>
                    <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{t("settings.business.labels.chats", { count: l.chatIds.length })}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button variant="glass" onClick={() => setEditing({ label: null })}>
            <Plus size={16} aria-hidden /> {t("settings.business.labels.add")}
          </Button>
        </div>
      </Sheet>
      <LabelSheet open={!!editing} onClose={() => setEditing(null)} label={editing?.label ?? null} layer="z-[60]" onDelete={remove} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

// ----- The catalogue -----

function CatalogueSheet({ open, items, onClose, onItems }: { open: boolean; items: CatalogueItem[]; onClose: () => void; onItems: (items: CatalogueItem[]) => void }) {
  const { state, toast } = useApp();
  const { t, errorText } = useI18n();
  const [editing, setEditing] = useState<{ item: CatalogueItem | null } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const full = items.length >= MAX_ITEMS;
  const remove = (item: CatalogueItem) => {
    setEditing(null);
    setConfirm({
      title: t("settings.business.items.deleteTitle"),
      body: t("settings.business.items.deleteBody"),
      label: t("common.delete"),
      danger: true,
      run: () => {
        onItems(items.filter((i) => i.id !== item.id));
        void answered(() => removeCatalogueItem(item.id)).then((res) => {
          if (!res.ok) {
            toast(errorText(res));
            onItems(items);
          } else toast(t("settings.business.items.removed"));
        });
      },
    });
  };
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("settings.business.items.title")}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6" data-catalogue-sheet>
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="glass grid size-16 place-items-center rounded-[22px] text-muted-foreground"><ShoppingBag size={28} strokeWidth={1.5} aria-hidden /></span>
            </div>
          ) : (
            <>
              <p className="px-1 text-[12.5px] font-semibold text-muted-foreground tabular-nums">{t("settings.business.items.count", { count: items.length, max: MAX_ITEMS })}</p>
              <CatalogueGrid items={items} seller={state.me.id} onOpen={(shown) => setEditing({ item: items.find((i) => i.id === shown.id) ?? null })} />
            </>
          )}
          {full && <p className="px-1 text-[13px] text-muted-foreground">{t("settings.business.items.full", { max: MAX_ITEMS })}</p>}
          <Button disabled={full} onClick={() => setEditing({ item: null })}>
            <Plus size={16} aria-hidden /> {t("settings.business.items.add")}
          </Button>
        </div>
      </Sheet>
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing?.item ? t("settings.business.items.edit") : t("settings.business.items.add")} layer="z-[60]">
        {editing && (
          <ItemForm
            item={editing.item}
            onClose={() => setEditing(null)}
            onDelete={remove}
            onSaved={(saved) => onItems(editing.item ? items.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...items])}
          />
        )}
      </Sheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

// A photo for the catalogue: at most 1280 pixels on its longer side, as WebP or JPEG, uploaded as a plain picture (the
// catalogue is public, as a profile photo is).
async function uploadItemPhoto(file: File): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(file);
    let blob: Blob;
    try {
      blob = await encodePhoto(drawScaled(bmp, 1280).canvas, "standard");
    } finally {
      bmp.close();
    }
    const id = mediaIdFor(blob);
    const res = await uploadBlob(id, blob);
    return res.ok ? `/media/${id}` : null;
  } catch {
    return null;
  }
}

// Each currency's name in the reader's language, from the browser ("Indian rupee", "रुपया"), or its code where it has none.
function currencyNamer(locale: string): (code: string) => string {
  try {
    const dn = new Intl.DisplayNames([locale], { type: "currency" });
    return (code) => dn.of(code) ?? code;
  } catch {
    return (code) => code;
  }
}

function ItemForm({ item, onClose, onDelete, onSaved }: { item: CatalogueItem | null; onClose: () => void; onDelete: (item: CatalogueItem) => void; onSaved: (item: CatalogueItem) => void }) {
  const { toast } = useApp();
  const { t, format: f, errorText, locale } = useI18n();
  const [name, setName] = useState(item?.name ?? "");
  const [currency, setCurrency] = useState(item?.currency ?? currencyForRegion(browserRegion()));
  const [price, setPrice] = useState(item ? priceText(item.price, item.currency) : "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [link, setLink] = useState(item?.link ?? "");
  const [photos, setPhotos] = useState<string[]>(item?.photos ?? []);
  const [uploading, setUploading] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const names = useMemo(() => currencyNamer(locale), [locale]);
  const picker = useFileInput("image/*", true, (files) => {
    const room = ITEM_PHOTOS - photos.length - uploading;
    const picked = [...files].filter((file) => file.type.startsWith("image/")).slice(0, Math.max(0, room));
    if (!picked.length) return;
    setUploading((n) => n + picked.length);
    for (const file of picked) {
      void uploadItemPhoto(file).then((src) => {
        setUploading((n) => n - 1);
        if (src) setPhotos((list) => (list.length < ITEM_PHOTOS && !list.includes(src) ? [...list, src] : list));
        else toast(t("settings.business.items.photoFailed"));
      });
    }
  });
  const cleanName = name.replace(/\s+/g, " ").trim();
  const save = async () => {
    if (saving || uploading) return;
    if (!cleanName) return setProblem(t("errors.business.itemName"));
    const minor = parsePrice(price, currency);
    if (Number.isNaN(minor)) return setProblem(t("errors.business.priceInvalid"));
    const url = cleanUrl(link, LINK_MAX);
    if (url === null) return setProblem(t("errors.business.linkInvalid"));
    setProblem(null);
    setSaving(true);
    const res = await answered(() => saveCatalogueItem({ ...(item ? { id: item.id } : {}), name: cleanName, price: minor, currency, description: description.trim(), photos, link: url }));
    setSaving(false);
    if (!res.ok) return setProblem(errorText(res));
    onSaved(res.item);
    toast(t("settings.business.items.saved"));
    onClose();
  };
  const field = "w-full bg-transparent text-[16px] leading-snug outline-none placeholder:text-muted-foreground/70";
  return (
    <div className="flex flex-col gap-3 px-5 pt-1 pb-6" data-item-form>
      {picker.input}
      <div className="flex flex-col gap-2">
        <p className="px-1 text-[12.5px] font-semibold text-muted-foreground">{t("settings.business.items.photos")}</p>
        <div className="flex gap-2.5">
          {photos.map((src, i) => (
            <div key={src} className="relative size-[88px] shrink-0">
              <ItemPicture src={src} className="size-full rounded-[16px] shadow-[inset_0_0_0_1px_var(--glass-line)]" />
              <button
                type="button"
                aria-label={t("settings.business.items.removePhoto")}
                onClick={() => setPhotos((list) => list.filter((x) => x !== src))}
                className="hit-area absolute -end-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-foreground text-background shadow-[0_2px_6px_rgb(0_0_0/0.25)] transition-transform active:scale-[0.92]"
              >
                <X size={13} strokeWidth={2.4} />
              </button>
              {i === 0 && photos.length > 1 && <span aria-hidden className="absolute inset-x-1.5 bottom-1.5 h-1 rounded-full bg-white/80" />}
            </div>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <div key={`up-${i}`} role="status" aria-label={t("settings.business.items.uploading")} className="grid size-[88px] shrink-0 place-items-center rounded-[16px] bg-foreground/[0.05]">
              <Spinner />
            </div>
          ))}
          {photos.length + uploading < ITEM_PHOTOS && (
            <button
              type="button"
              onClick={picker.open}
              className="glass grid size-[88px] shrink-0 place-items-center rounded-[16px] text-muted-foreground transition-[transform,color] duration-150 hover:text-foreground active:scale-[0.96]"
              aria-label={t("settings.business.items.addPhoto")}
            >
              <span className="flex flex-col items-center gap-1">
                <ImagePlus size={22} strokeWidth={1.7} aria-hidden />
                <span className="text-[11.5px] font-medium">{t("settings.business.items.addPhoto")}</span>
              </span>
            </button>
          )}
        </div>
      </div>
      <Labelled label={t("settings.business.items.name")} count={`${f.number(name.length)}/${f.number(ITEM_NAME_MAX)}`}>
        <input value={name} onChange={(e) => setName(e.target.value.slice(0, ITEM_NAME_MAX))} maxLength={ITEM_NAME_MAX} dir="auto" aria-label={t("settings.business.items.name")} className={field} />
      </Labelled>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
        <Labelled label={t("settings.business.items.price")}>
          <input value={price} onChange={(e) => setPrice(e.target.value.slice(0, 20))} inputMode="decimal" dir="ltr" aria-label={t("settings.business.items.price")} placeholder={t("settings.business.items.priceHint")} className={cn(field, "tabular-nums")} />
        </Labelled>
        <Labelled label={t("settings.business.items.currency")}>
          <SelectField
            bare
            className="w-[6.5rem]"
            value={currency}
            onChange={setCurrency}
            label={t("settings.business.items.currency")}
            display={currency}
            options={CURRENCIES.map((c) => ({ value: c, label: c, sub: names(c) }))}
          />
        </Labelled>
      </div>
      <Labelled label={t("settings.business.items.description")} count={`${f.number(description.length)}/${f.number(ITEM_DESCRIPTION_MAX)}`}>
        <textarea value={description} onChange={(e) => setDescription(e.target.value.slice(0, ITEM_DESCRIPTION_MAX))} rows={3} maxLength={ITEM_DESCRIPTION_MAX} dir="auto" aria-label={t("settings.business.items.description")} className={cn(field, "resize-none")} />
      </Labelled>
      <Labelled label={t("settings.business.items.link")}>
        <input value={link} onChange={(e) => setLink(e.target.value.slice(0, LINK_MAX))} type="url" inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck={false} dir="ltr" aria-label={t("settings.business.items.link")} placeholder={t("settings.business.items.linkHint")} className={field} />
      </Labelled>
      {problem && <p role="alert" className="px-1 text-[13px] text-(--danger)">{problem}</p>}
      <div className="mt-1 grid grid-cols-2 gap-2.5">
        <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
        <Button disabled={saving || uploading > 0 || !cleanName} onClick={() => void save()}>
          {saving ? <Spinner size={15} /> : <Check size={16} strokeWidth={2.2} aria-hidden />} {t("common.save")}
        </Button>
      </div>
      {item && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(item)}>
          <Trash2 size={16} aria-hidden /> {t("settings.business.items.delete")}
        </Button>
      )}
    </div>
  );
}

function Labelled({ label, count, children }: { label: string; count?: string; children: ReactNode }) {
  return (
    <label className="field flex min-w-0 flex-col gap-1.5 rounded-[20px] px-4 pt-3 pb-2.5">
      <span className="flex items-center justify-between gap-2 text-[12.5px] font-medium text-muted-foreground">
        <span className="truncate">{label}</span>
        {count && <span dir="ltr" className="shrink-0 tabular-nums" aria-hidden>{count}</span>}
      </span>
      {children}
    </label>
  );
}
