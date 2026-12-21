"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { CalendarPlus, Image as ImageIcon, Images, Link2, MapPin, Trash2, MessageCircleQuestion, Plus, ShoppingBasket, Ticket, UsersRound, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_ASKS_MAX, PLAN_ASK_CHARS, PLAN_BRING_MAX, PLAN_ART, PLAN_COVERS, PLAN_FONTS, PLAN_LINKS_MAX, type PlanLink, PLAN_SPOTS_MAX, PLAN_TIMES_MAX, type PlanBody } from "@/lib/plans";
import { deviceZone } from "@/lib/events";
import { useI18n } from "./i18n";
import { Avatar, Button, Spinner, Switch, Unfold } from "./ui";
import { DateTimeCard } from "./schedule";
import { deviceCurrency } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { COVER_SHELVES, CoverSwatch, PlanCover, Stepper, coverTint, planFontClass, usePlanPhoto, whenWords } from "./plan-parts";

// The form a plan is made and changed with (plan-sheet.tsx in the app, plan-page.tsx for its maker on its page): its cover
// with the name on it as it's typed, the time (or a few to choose between), where, what about, and things to bring.
// Changing a plan keeps what people answered pointing where it did: a time or a thing already in it can be changed but not
// taken out (answers name them by their place in the list), and new ones go on the end.

const HOUR = 3_600_000;
// A plan up to a year ahead (the server keeps one a month past its last time, at most about thirteen months).
const AHEAD = 365 * 24 * HOUR;

// A photo of its maker's own chosen for the background, made ready to go (plan-photos.tsx prepare): it is added to the plan
// as one of its photos once the plan is there, and the plan then names it (PlanBody.photo).
export interface PlanPhotoPick {
  full: Uint8Array<ArrayBuffer>;
  thumb: Uint8Array<ArrayBuffer>;
}

export function PlanForm({
  initial,
  seed,
  seedPhoto,
  planRef,
  host,
  submitLabel,
  onSubmit,
}: {
  initial?: PlanBody;
  // A plan to start a new one from (Duplicate): its look, words and questions, with the time still to set.
  seed?: PlanBody;
  // That plan's own photo, opened (a blob: address): the new plan wears a copy of it.
  seedPhoto?: string | null;
  // Who's hosting (their name and colour), for the host tile.
  host?: { name: string; hue: number };
  // The plan being changed (its id and key), so its own photo shows while it is.
  planRef?: { id: string; key: string };
  submitLabel: string;
  onSubmit: (plan: PlanBody, photo: PlanPhotoPick | null) => Promise<boolean>;
}) {
  const { t, locale, format } = useI18n();
  const [opened] = useState(() => Date.now());
  const from = initial ?? seed;
  const [title, setTitle] = useState(from?.title ?? "");
  const [details, setDetails] = useState(from?.details ?? "");
  const [place, setPlace] = useState(from?.place ?? "");
  const [cover, setCover] = useState(from?.cover ?? PLAN_ART);
  // The background: its own photo (kept as it was, or a new one picked here), or one of the covers.
  const [keepPhoto, setKeepPhoto] = useState(!!initial?.photo);
  const [picked, setPicked] = useState<{ pick: PlanPhotoPick; url: string } | null>(null);
  const [readying, setReadying] = useState(false);
  // A new plan wears the first colour background until its maker chooses one, and its time waits to be set (Date and time).
  const [chosen, setChosen] = useState(!!from);
  const [picking, setPicking] = useState(false);
  const [naming, setNaming] = useState(false);
  const [timeSet, setTimeSet] = useState(!!initial);
  const [timing, setTiming] = useState(false);
  const pickPhoto = useRef<HTMLInputElement>(null);
  const keptUrl = usePlanPhoto(planRef?.id ?? "", planRef?.key, keepPhoto ? initial?.photo : undefined).url;
  const photoUrl = picked?.url ?? (keepPhoto ? keptUrl : null);
  useEffect(() => () => {
    if (picked) URL.revokeObjectURL(picked.url);
  }, [picked]);
  const choosePhoto = async (file: File | undefined) => {
    if (!file) return;
    setReadying(true);
    try {
      const { prepare } = await import("./plan-photos");
      const pick = await prepare(file);
      setPicked({ pick, url: URL.createObjectURL(new Blob([pick.full], { type: "image/jpeg" })) });
      setKeepPhoto(false);
      setChosen(true);
      setPicking(false);
    } catch {
      setFailed(true);
    } finally {
      setReadying(false);
    }
  };
  // Duplicate: the plan it starts from had a photo of its maker's own, so this one starts with a copy (once, when it has opened).
  const seeded = useRef(false);
  useEffect(() => {
    if (!seedPhoto || seeded.current) return;
    seeded.current = true;
    void fetch(seedPhoto)
      .then((r) => r.blob())
      .then((b) => choosePhoto(new File([b], "background.jpg", { type: b.type || "image/jpeg" })))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedPhoto]);
  const chooseCover = (i: number) => {
    setCover(i);
    setPicked(null);
    setKeepPhoto(false);
    setChosen(true);
    setPicking(false);
  };
  // Each time with a key of its own, so a card keeps its place in the list as others come and go.
  const nextKey = useRef(0);
  const keyed = (start: number) => ({ key: nextKey.current++, start });
  const [times, setTimes] = useState(() => (initial ? initial.times.map((x) => keyed(x.start)) : [keyed(Math.ceil((opened + HOUR / 2) / HOUR) * HOUR)]));
  const [bring, setBring] = useState<string[]>(from?.bring ?? []);
  const [font, setFont] = useState(from?.font ?? 0);
  const [links, setLinks] = useState<PlanLink[]>(from?.links ?? []);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  // A link as typed, made whole ("open.spotify.com/…" is https://open.spotify.com/…); null when it isn't one.
  const linkOf = (typed: string): string | null => {
    const raw = typed.trim();
    if (!raw || /\s/.test(raw)) return null;
    const url = /^https?:\/\//i.test(raw) ? raw.replace(/^http:/i, "https:") : `https://${raw}`;
    try {
      const u = new URL(url);
      return u.hostname.includes(".") ? u.toString() : null;
    } catch {
      return null;
    }
  };
  const addLink = () => {
    const url = linkOf(linkUrl);
    if (!url || links.length >= PLAN_LINKS_MAX) return;
    const label = linkLabel.trim().replace(/\s+/g, " ").slice(0, 60);
    setLinks((l) => [...l, label ? { url, label } : { url }]);
    setLinkUrl("");
    setLinkLabel("");
  };
  const [item, setItem] = useState("");
  // Who's coming: others brought along (on for a new plan), a limit on spots, and questions for everyone.
  const [party, setParty] = useState(from ? !!from.party : true);
  const [spots, setSpots] = useState<number | null>(from?.spots ?? null);
  const [asks, setAsks] = useState<string[]>(from?.asks ?? []);
  const [ask, setAsk] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const kept = { times: initial?.times.length ?? 0, bring: initial?.bring.length ?? 0, asks: initial?.asks?.length ?? 0 };

  // A time already in the plan stays where it is; one made now must not have passed.
  const past = times.some((x, i) => i >= kept.times && x.start < opened);
  const valid = title.trim().length > 0 && timeSet && !past && !busy && !readying;
  // The page's sheets take the plan's colour (globals.css .invite-sheet); while this one is open, the colour of what is chosen.
  useEffect(() => {
    const root = document.documentElement.style;
    const was = root.getPropertyValue("--plan-sheet");
    root.setProperty("--plan-sheet", coverTint(cover));
    return () => {
      if (was) root.setProperty("--plan-sheet", was);
      else root.removeProperty("--plan-sheet");
    };
  }, [cover]);
  const first = times[0]?.start ?? opened;

  const addItem = () => {
    const words = item.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!words || bring.length >= PLAN_BRING_MAX) return;
    setBring((b) => [...b, words]);
    setItem("");
  };

  const addAsk = () => {
    const words = ask.trim().replace(/\s+/g, " ").slice(0, PLAN_ASK_CHARS);
    if (!words || asks.length >= PLAN_ASKS_MAX) return;
    setAsks((a) => [...a, words]);
    setAsk("");
  };

  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    setFailed(false);
    // The time its maker had picked stays picked while it is still one of the times.
    const was = initial && initial.fixed !== null ? initial.times[initial.fixed]?.start : undefined;
    const at = was === undefined ? -1 : times.findIndex((x) => x.start === was);
    const plan: PlanBody = {
      v: 1,
      title: title.trim(),
      ...(details.trim() ? { details: details.trim() } : {}),
      ...(place.trim() ? { place: place.trim() } : {}),
      ...((initial?.tz ?? deviceZone()) ? { tz: initial?.tz ?? deviceZone() } : {}),
      times: times.map((x) => ({ start: x.start })),
      fixed: times.length === 1 ? 0 : at >= 0 ? at : null,
      bring,
      cover,
      ...(font ? { font } : {}),
      ...(links.length ? { links } : {}),
      ...(party ? { party: true } : {}),
      ...(spots ? { spots } : {}),
      ...(asks.length ? { asks } : {}),
      // Its costs' currency (the device's, for a new plan), and what its maker has told everyone, as they were.
      currency: initial?.currency ?? deviceCurrency(browserRegion()),
      ...(initial?.news?.length ? { news: initial.news } : {}),
      ...(keepPhoto && !picked && initial?.photo ? { photo: initial.photo } : {}),
    };
    const ok = await onSubmit(plan, picked?.pick ?? null);
    setBusy(false);
    if (!ok) setFailed(true);
  };

  const field = "glass h-12 rounded-2xl px-4 text-[15px] outline-none placeholder:text-muted-foreground";
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-4 pb-4 md:px-5">
        {/* The background, and the button that adds or changes it (Apple Invites' Add Background). */}
        <PlanCover cover={cover} photo={photoUrl} className={cn("flex flex-col items-center gap-3 rounded-[26px] transition-[background,height] duration-500", chosen ? "h-[230px] justify-end pb-5" : "h-[190px] justify-center")}>
          {!chosen && (
            <span aria-hidden className="grid size-[62px] place-items-center rounded-full bg-black/16">
              <ImageIcon size={27} strokeWidth={1.8} />
            </span>
          )}
          <button type="button" onClick={() => setPicking((p) => !p)} aria-expanded={picking} className={cn("flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-white backdrop-blur-md transition-[background-color,scale] active:scale-[0.95]", chosen ? "bg-black/34" : "bg-black/16")} data-plan-background>
            {readying && <Spinner size={15} />}
            {t(chosen ? "chats.plan.editBackground" : "chats.plan.addBackground")}
          </button>
        </PlanCover>
        <AnimatePresence initial={false}>
          {picking && (
            <Unfold key="backgrounds" className="flex flex-col gap-6 pt-1">
              {/* Your own first: a white round with the picture inside in colour, named under. */}
              <div className="flex gap-5 px-1">
                <button type="button" onClick={() => pickPhoto.current?.click()} className="flex min-w-[68px] flex-col items-center gap-2 transition-[scale] active:scale-[0.94]" data-plan-own-photo>
                  <span className="grid size-[66px] place-items-center rounded-full bg-white text-[#1e7bf2]">
                    <Images size={28} strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className="text-[15px]">{t("media.attach.photos")}</span>
                </button>
                {photoUrl && (
                  <button type="button" onClick={() => chooseCover(cover)} className="flex min-w-[68px] flex-col items-center gap-2 transition-[scale] active:scale-[0.94]">
                    <span className="grid size-[66px] place-items-center rounded-full bg-foreground/[0.12] text-[#ff6b60]">
                      <Trash2 size={26} strokeWidth={1.9} aria-hidden />
                    </span>
                    <span className="text-[15px]">{t("media.photo.remove")}</span>
                  </button>
                )}
                <input ref={pickPhoto} type="file" accept="image/*" className="hidden" onChange={(e) => { void choosePhoto(e.target.files?.[0]); e.target.value = ""; }} />
              </div>
              {COVER_SHELVES.map((shelf) => (
                <div key={shelf.name} className="flex flex-col gap-2.5">
                  <h3 className="px-1 text-[22px] leading-7 font-bold tracking-[-0.015em]">{t(shelf.name)}</h3>
                  <div role="radiogroup" aria-label={t(shelf.name)} className={cn("-mx-4 grid grid-flow-col gap-2.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] md:-mx-5 md:px-5", shelf.covers.length > 5 ? "grid-rows-2" : "grid-rows-1")} style={{ gridAutoColumns: "max-content" }}>
                    {shelf.covers.map((i) => (
                      <CoverSwatch key={i} cover={i} on={chosen && !photoUrl && cover === i} label={`${t("chats.plan.cover")} ${format.number(i + 1)}`} onPick={() => chooseCover(i)} />
                    ))}
                  </div>
                </div>
              ))}
            </Unfold>
          )}
        </AnimatePresence>

        {/* Its name, when and where: one tile, a fine line between each. */}
        <div className="glass flex flex-col rounded-[28px]">
          <div className={cn("flex flex-col gap-3 px-[18px] pt-[22px]", naming ? "pb-3.5" : "pb-[22px]")}>
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
              onFocus={() => setNaming(true)}
              onBlur={() => setNaming(false)}
              placeholder={t("chats.plan.name")}
              aria-label={t("chats.plan.name")}
              maxLength={120}
              rows={1}
              dir="auto"
              enterKeyHint="done"
              className={cn("w-full resize-none bg-transparent text-center text-[34px] leading-[1.12] outline-none [field-sizing:content] placeholder:text-foreground/50", planFontClass(font))}
            />
            {/* The style the name is set in, there while it is being typed: each choice shows itself. */}
            <AnimatePresence initial={false}>
              {naming && (
                <Unfold key="fonts">
                  <div role="radiogroup" aria-label={t("chats.plan.titleStyle")} className="grid grid-cols-4 gap-2">
                    {Array.from({ length: PLAN_FONTS }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={font === i}
                        aria-label={`${t("chats.plan.titleStyle")} ${format.number(i + 1)}`}
                        // The field keeps the keys up while a style is tried.
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => setFont(i)}
                        className={cn("h-[42px] rounded-[14px] text-[18px] leading-none transition-[background-color,scale] active:scale-95", planFontClass(i), font === i ? "bg-foreground text-background" : "bg-foreground/[0.12]")}
                      >
                        Aa
                      </button>
                    ))}
                  </div>
                </Unfold>
              )}
            </AnimatePresence>
          </div>
          <div className="h-px bg-foreground/[0.09]" />
          <button type="button" onClick={() => { setTiming((v) => !v); setTimeSet(true); }} aria-expanded={timing} className="flex flex-col items-center gap-[5px] px-[18px] py-[15px] text-center transition-[background-color] active:bg-foreground/[0.04]" data-plan-when>
            <CalendarPlus size={20} strokeWidth={1.8} aria-hidden className="text-(--plan-accent,currentColor) opacity-90" />
            <span className={cn("text-[17px] leading-[22px]", timeSet && "font-medium")} suppressHydrationWarning>
              {!timeSet ? t("chats.plan.dateTime") : times.length > 1 ? t("chats.plan.finding") : whenWords({ start: first }, locale, format)}
            </span>
          </button>
          <AnimatePresence initial={false}>
            {timing && (
              <Unfold key="times" className="flex flex-col px-3 pb-3">
                {/* The time, or a few for people to choose between. Each card has room above it for its remove button. */}
                <ul className="flex flex-col gap-0.5">
                  <AnimatePresence initial={false}>
                    {times.map((x, i) => (
                      <Unfold key={x.key} as="li" className="relative pt-1.5" data-fold-slide="">
                        <DateTimeCard
                          value={x.start}
                          min={Math.min(opened, x.start)}
                          max={opened + AHEAD}
                          onChange={(start) => setTimes((all) => all.map((y) => (y.key === x.key ? { ...y, start } : y)))}
                        />
                        {times.length > 1 && i >= kept.times && (
                          <button
                            type="button"
                            aria-label={t("common.delete")}
                            onClick={() => setTimes((all) => all.filter((y) => y.key !== x.key))}
                            className="absolute -end-1.5 top-0 grid size-6 place-items-center rounded-full bg-foreground text-background shadow-[0_2px_6px_rgb(0_0_0/0.25)] transition-transform active:scale-90"
                          >
                            <X size={13} strokeWidth={2.6} aria-hidden />
                          </button>
                        )}
                      </Unfold>
                    ))}
                  </AnimatePresence>
                </ul>
                {times.length < PLAN_TIMES_MAX && (
                  <button
                    type="button"
                    onClick={() => setTimes((all) => (all.length >= PLAN_TIMES_MAX ? all : [...all, keyed((all[all.length - 1]?.start ?? first) + 24 * HOUR)]))}
                    className="mt-2 flex h-[52px] items-center gap-2.5 rounded-[18px] bg-foreground/[0.08] px-4 text-[17px] transition-[background-color] hover:bg-foreground/[0.11]"
                  >
                    <CalendarPlus size={19} strokeWidth={1.9} aria-hidden /> {t("chats.plan.addTime")}
                  </button>
                )}
              </Unfold>
            )}
          </AnimatePresence>
          <div className="h-px bg-foreground/[0.09]" />
          <label className="flex flex-col items-center gap-[5px] px-[18px] py-[15px]">
            <MapPin size={20} strokeWidth={1.8} aria-hidden className="text-(--plan-accent,currentColor) opacity-90" />
            <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t("thread.preview.location")} aria-label={t("thread.preview.location")} maxLength={160} dir="auto" className="w-full bg-transparent text-center text-[17px] leading-[22px] outline-none placeholder:text-foreground/90 focus:placeholder:text-foreground/40" />
          </label>
        </div>

        {/* Who's hosting, and what it's about. */}
        <div className="glass flex flex-col items-center gap-1.5 rounded-[28px] px-[18px] py-[18px] text-center">
          {host && <Avatar name={host.name} hue={host.hue} size={38} />}
          {host && <p className="pt-0.5 text-[17px] leading-[22px] font-semibold" dir="auto">{t("chats.plan.hostedBy", { name: host.name })}</p>}
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={t("chats.plan.addDescription")}
            aria-label={t("chats.plan.addDescription")}
            maxLength={1000}
            rows={1}
            dir="auto"
            className="w-full resize-none bg-transparent text-center text-[17px] leading-[22px] outline-none [field-sizing:content] placeholder:text-foreground/60"
          />
        </div>

        {/* Things to bring: people say which they'll bring on the plan's page. */}
        <div className="glass flex flex-col gap-2.5 rounded-[24px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <ShoppingBasket size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.bring")}
          </p>
          {bring.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {bring.map((b, i) => (
                <li key={`${i}:${b}`} className="flex h-8 max-w-full items-center gap-1 rounded-full bg-foreground/[0.07] ps-3 pe-1 text-[13px] font-medium">
                  <span className="min-w-0 truncate" dir="auto">{b}</span>
                  {i >= kept.bring ? (
                    <button type="button" aria-label={`${t("common.delete")}: ${b}`} onClick={() => setBring((all) => all.filter((_, j) => j !== i))} className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08]">
                      <X size={13} strokeWidth={2.2} aria-hidden />
                    </button>
                  ) : (
                    <span className="w-2" />
                  )}
                </li>
              ))}
            </ul>
          )}
          {bring.length < PLAN_BRING_MAX && (
            <div className="flex items-center gap-2">
              <input
                value={item}
                onChange={(e) => setItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    addItem();
                  }
                }}
                placeholder={t("chats.plan.bringItem")}
                aria-label={t("chats.plan.bringItem")}
                maxLength={60}
                enterKeyHint="done"
                dir="auto"
                className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <button type="button" aria-label={t("chats.plan.bringItem")} disabled={!item.trim()} onClick={addItem} className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/[0.07] transition-[opacity,scale] active:scale-95 disabled:opacity-40">
                <Plus size={18} strokeWidth={2} aria-hidden />
              </button>
            </div>
          )}
        </div>

        {/* Links for everyone going: a playlist, tickets, a registry, where to park. */}
        <div className="glass flex flex-col gap-2.5 rounded-[24px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <Link2 size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.links")}
          </p>
          {links.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {links.map((l, i) => (
                <li key={`${i}:${l.url}`} className="flex min-h-10 items-center gap-2 rounded-xl bg-foreground/[0.05] ps-3 pe-1 text-[13px]">
                  <span className="min-w-0 flex-1 truncate" dir="auto">
                    <span className="font-medium">{l.label ?? new URL(l.url).hostname.replace(/^www\./, "")}</span>
                    {l.label && <span className="ms-1.5 text-muted-foreground">{new URL(l.url).hostname.replace(/^www\./, "")}</span>}
                  </span>
                  <button type="button" aria-label={`${t("common.delete")}: ${l.label ?? l.url}`} onClick={() => setLinks((all) => all.filter((_, j) => j !== i))} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08]">
                    <X size={14} strokeWidth={2.2} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {links.length < PLAN_LINKS_MAX && (
            <div className="flex flex-col gap-2">
              <input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder={t("chats.plan.linkUrl")}
                aria-label={t("chats.plan.linkUrl")}
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={600}
                className="h-10 min-w-0 rounded-xl bg-foreground/[0.05] px-3 text-[15px] outline-none placeholder:text-muted-foreground"
              />
              {!!linkUrl.trim() && (
                <div className="flex items-center gap-2">
                  <input
                    value={linkLabel}
                    onChange={(e) => setLinkLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        addLink();
                      }
                    }}
                    placeholder={t("chats.plan.linkLabel")}
                    aria-label={t("chats.plan.linkLabel")}
                    maxLength={60}
                    enterKeyHint="done"
                    dir="auto"
                    className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[15px] outline-none placeholder:text-muted-foreground"
                  />
                  <button type="button" aria-label={t("chats.plan.addLink")} disabled={!linkOf(linkUrl)} onClick={addLink} className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/[0.07] transition-[opacity,scale] active:scale-95 disabled:opacity-40">
                    <Plus size={18} strokeWidth={2} aria-hidden />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Who's coming: people bringing others along, a limit on spots, and questions everyone answers. */}
        <div className="glass flex flex-col rounded-[24px] px-4 py-1">
          <div className="flex min-h-[52px] items-center gap-3">
            <UsersRound size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[15px]">{t("chats.plan.party")}</span>
            <Switch checked={party} onChange={setParty} label={t("chats.plan.party")} />
          </div>
          <div className="h-px bg-foreground/[0.07]" />
          <div className="flex min-h-[52px] items-center gap-3">
            <Ticket size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-[15px]">{t("chats.plan.spots")}</span>
            <Switch checked={spots !== null} onChange={(on) => setSpots(on ? 10 : null)} label={t("chats.plan.spots")} />
          </div>
          <AnimatePresence initial={false}>
            {spots !== null && (
              <Unfold key="spots" className="flex items-center justify-end pb-3">
                <Stepper value={spots} min={2} max={PLAN_SPOTS_MAX} onChange={setSpots} fewer={t("chats.plan.fewer")} more={t("chats.plan.more")} />
              </Unfold>
            )}
          </AnimatePresence>
        </div>

        <div className="glass flex flex-col gap-2.5 rounded-[24px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <MessageCircleQuestion size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.ask")}
          </p>
          {asks.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {asks.map((a, i) => (
                  <Unfold as="li" key={`${i}:${a}`}>
                    <span className="flex min-h-10 items-center gap-2 rounded-xl bg-foreground/[0.05] ps-3 pe-1 text-[15px]">
                      <span className="min-w-0 flex-1 py-2 leading-snug break-words" dir="auto">{a}</span>
                      {i >= kept.asks ? (
                        <button type="button" aria-label={`${t("common.delete")}: ${a}`} onClick={() => setAsks((all) => all.filter((_, j) => j !== i))} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08]">
                          <X size={14} strokeWidth={2.2} aria-hidden />
                        </button>
                      ) : null}
                    </span>
                  </Unfold>
                ))}
              </AnimatePresence>
            </ul>
          )}
          {asks.length < PLAN_ASKS_MAX && (
            <div className="flex items-center gap-2">
              <input
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    addAsk();
                  }
                }}
                placeholder={t("chats.plan.askHint")}
                aria-label={t("chats.plan.ask")}
                maxLength={PLAN_ASK_CHARS}
                enterKeyHint="done"
                dir="auto"
                className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <button type="button" aria-label={t("chats.plan.ask")} disabled={!ask.trim()} onClick={addAsk} className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/[0.07] transition-[opacity,scale] active:scale-95 disabled:opacity-40">
                <Plus size={18} strokeWidth={2} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="sheet-bar flex flex-col gap-2">
        {(past || failed) && (
          <p role="alert" className="text-center text-[12px] leading-snug text-(--danger)">
            {failed ? t("chats.plan.failed") : t("thread.event.past")}
          </p>
        )}
        <Button className="w-full" disabled={!valid} onClick={() => void submit()} data-plan-submit>
          {busy ? <Spinner size={16} /> : submitLabel}
        </Button>
      </div>
    </div>
  );
}
