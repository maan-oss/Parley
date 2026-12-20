"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { CalendarPlus, ImagePlus, Link2, MapPin, MessageCircleQuestion, Plus, ShoppingBasket, Ticket, UsersRound, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_ASKS_MAX, PLAN_ASK_CHARS, PLAN_BRING_MAX, PLAN_COVERS, PLAN_FONTS, PLAN_LINKS_MAX, type PlanLink, PLAN_SPOTS_MAX, PLAN_TIMES_MAX, type PlanBody } from "@/lib/plans";
import { deviceZone } from "@/lib/events";
import { useI18n } from "./i18n";
import { Button, Spinner, Switch, Unfold } from "./ui";
import { DateTimeCard } from "./schedule";
import { deviceCurrency } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { CoverSwatch, PlanCover, Stepper, dayWords, hoursWords, planFontClass, usePlanPhoto } from "./plan-parts";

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
  planRef,
  submitLabel,
  onSubmit,
}: {
  initial?: PlanBody;
  // The plan being changed (its id and key), so its own photo shows while it is.
  planRef?: { id: string; key: string };
  submitLabel: string;
  onSubmit: (plan: PlanBody, photo: PlanPhotoPick | null) => Promise<boolean>;
}) {
  const { t, locale, format } = useI18n();
  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState(initial?.title ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [place, setPlace] = useState(initial?.place ?? "");
  const [cover, setCover] = useState(initial?.cover ?? Math.floor(opened / 1000) % PLAN_COVERS);
  // The background: its own photo (kept as it was, or a new one picked here), or one of the covers.
  const [keepPhoto, setKeepPhoto] = useState(!!initial?.photo);
  const [picked, setPicked] = useState<{ pick: PlanPhotoPick; url: string } | null>(null);
  const [readying, setReadying] = useState(false);
  const pickPhoto = useRef<HTMLInputElement>(null);
  const keptUrl = usePlanPhoto(planRef?.id ?? "", planRef?.key, keepPhoto ? initial?.photo : undefined);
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
    } catch {
      setFailed(true);
    } finally {
      setReadying(false);
    }
  };
  const chooseCover = (i: number) => {
    setCover(i);
    setPicked(null);
    setKeepPhoto(false);
  };
  // Each time with a key of its own, so a card keeps its place in the list as others come and go.
  const nextKey = useRef(0);
  const keyed = (start: number) => ({ key: nextKey.current++, start });
  const [times, setTimes] = useState(() => (initial ? initial.times.map((x) => keyed(x.start)) : [keyed(Math.ceil((opened + HOUR / 2) / HOUR) * HOUR)]));
  const [bring, setBring] = useState<string[]>(initial?.bring ?? []);
  const [font, setFont] = useState(initial?.font ?? 0);
  const [links, setLinks] = useState<PlanLink[]>(initial?.links ?? []);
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
  const [party, setParty] = useState(initial ? !!initial.party : true);
  const [spots, setSpots] = useState<number | null>(initial?.spots ?? null);
  const [asks, setAsks] = useState<string[]>(initial?.asks ?? []);
  const [ask, setAsk] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const kept = { times: initial?.times.length ?? 0, bring: initial?.bring.length ?? 0, asks: initial?.asks?.length ?? 0 };

  // A time already in the plan stays where it is; one made now must not have passed.
  const past = times.some((x, i) => i >= kept.times && x.start < opened);
  const valid = title.trim().length > 0 && !past && !busy && !readying;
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

  const field = "glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground";
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-5 pb-4 md:px-6">
        {/* The cover as people will see it, the name on it as it's typed. */}
        <PlanCover cover={cover} photo={photoUrl} className="flex h-[148px] flex-col justify-end rounded-[24px] p-4 transition-[background] duration-500">
          <span className="text-[12.5px] font-semibold opacity-85" suppressHydrationWarning>
            {times.length > 1 ? t("chats.plan.finding") : `${dayWords(first, locale)} · ${hoursWords({ start: first }, format)}`}
          </span>
          <span className={cn("line-clamp-2 text-[24px] leading-[1.1] break-words", planFontClass(font), !title.trim() && "opacity-55")} dir="auto">
            {title.trim() || t("chats.plan.name")}
          </span>
        </PlanCover>
        <div role="radiogroup" aria-label={t("chats.plan.background")} className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pt-1.5 pb-2 [scrollbar-width:none]">
          {/* A photo of its maker's own first, as Apple Invites puts it: from the device's photos or its camera. */}
          <button
            type="button"
            role="radio"
            aria-checked={!!photoUrl}
            aria-label={t("chats.plan.ownPhoto")}
            onClick={() => pickPhoto.current?.click()}
            className={cn(
              "relative grid h-11 w-[68px] shrink-0 place-items-center overflow-hidden rounded-[12px] bg-foreground/[0.07] text-foreground/70 transition-transform active:scale-95",
              photoUrl && "ring-2 ring-foreground ring-offset-2 ring-offset-(--background)",
            )}
            style={photoUrl ? { backgroundImage: `url(${photoUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          >
            {readying ? <Spinner className="size-4" /> : !photoUrl && <ImagePlus className="size-[19px]" strokeWidth={1.8} />}
          </button>
          <input ref={pickPhoto} type="file" accept="image/*" className="hidden" onChange={(e) => { void choosePhoto(e.target.files?.[0]); e.target.value = ""; }} />
          {Array.from({ length: PLAN_COVERS }, (_, i) => (
            <CoverSwatch key={i} cover={i} on={!photoUrl && cover === i} label={`${t("chats.plan.cover")} ${format.number(i + 1)}`} onPick={() => chooseCover(i)} />
          ))}
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("chats.plan.name")} aria-label={t("chats.plan.name")} maxLength={120} dir="auto" className={field} />
        {/* The style the name is set in: each choice shows itself. */}
        <div role="radiogroup" aria-label={t("chats.plan.titleStyle")} className="-mt-0.5 grid grid-cols-4 gap-2">
          {Array.from({ length: PLAN_FONTS }, (_, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={font === i}
              aria-label={`${t("chats.plan.titleStyle")} ${format.number(i + 1)}`}
              onClick={() => setFont(i)}
              className={cn(
                "glass h-11 rounded-2xl text-[19px] leading-none transition-[transform,box-shadow] active:scale-95",
                planFontClass(i),
                font === i ? "shadow-[inset_0_0_0_2px_var(--foreground)]" : "text-foreground/70",
              )}
            >
              Aa
            </button>
          ))}
        </div>

        {/* The time, or a few for people to choose between (the cover then says it is finding one). Each card has room above
            it for its remove button, so the button is never cut off as a card folds in, and nothing moves when it appears. */}
        <ul className="-mt-1.5 flex flex-col gap-0.5">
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
        {/* Gone once there are as many times as a plan takes, back as soon as one is taken away. (The column's gap above it
            is its own, so it folds with it.) */}
        <AnimatePresence initial={false}>
          {times.length < PLAN_TIMES_MAX && (
            <Unfold key="add-time" className="-mt-3 flex pt-3">
              <button
                type="button"
                onClick={() => setTimes((all) => (all.length >= PLAN_TIMES_MAX ? all : [...all, keyed((all[all.length - 1]?.start ?? first) + 24 * HOUR)]))}
                className="flex h-11 items-center gap-2 rounded-full px-3 text-[14.5px] font-medium text-foreground/85 transition-[background-color] hover:bg-foreground/[0.06] active:bg-foreground/[0.09]"
              >
                <CalendarPlus size={17} strokeWidth={1.9} aria-hidden /> {t("chats.plan.addTime")}
              </button>
            </Unfold>
          )}
        </AnimatePresence>

        <label className="glass flex h-12 items-center gap-3 rounded-2xl px-4">
          <MapPin size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
          <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder={t("thread.event.place")} aria-label={t("thread.event.place")} maxLength={160} dir="auto" className="min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground" />
        </label>
        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={t("thread.event.details")}
          aria-label={t("thread.event.details")}
          maxLength={600}
          rows={2}
          dir="auto"
          className="glass min-h-12 resize-none rounded-2xl px-4 py-3 text-[15.5px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
        />

        {/* Things to bring: people say which they'll bring on the plan's page. */}
        <div className="glass flex flex-col gap-2.5 rounded-[22px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <ShoppingBasket size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.bring")}
          </p>
          {bring.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {bring.map((b, i) => (
                <li key={`${i}:${b}`} className="flex h-8 max-w-full items-center gap-1 rounded-full bg-foreground/[0.07] ps-3 pe-1 text-[13.5px] font-medium">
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
                className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[14.5px] outline-none placeholder:text-muted-foreground"
              />
              <button type="button" aria-label={t("chats.plan.bringItem")} disabled={!item.trim()} onClick={addItem} className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/[0.07] transition-[opacity,scale] active:scale-95 disabled:opacity-40">
                <Plus size={18} strokeWidth={2} aria-hidden />
              </button>
            </div>
          )}
        </div>

        {/* Links for everyone going: a playlist, tickets, a registry, where to park. */}
        <div className="glass flex flex-col gap-2.5 rounded-[22px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <Link2 size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.links")}
          </p>
          {links.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {links.map((l, i) => (
                <li key={`${i}:${l.url}`} className="flex min-h-10 items-center gap-2 rounded-xl bg-foreground/[0.05] ps-3 pe-1 text-[14px]">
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
                className="h-10 min-w-0 rounded-xl bg-foreground/[0.05] px-3 text-[14.5px] outline-none placeholder:text-muted-foreground"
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
                    className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[14.5px] outline-none placeholder:text-muted-foreground"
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
        <div className="glass flex flex-col rounded-[22px] px-4 py-1">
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

        <div className="glass flex flex-col gap-2.5 rounded-[22px] px-4 pt-3 pb-3.5">
          <p className="flex items-center gap-2 text-[15px]">
            <MessageCircleQuestion size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("chats.plan.ask")}
          </p>
          {asks.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {asks.map((a, i) => (
                  <Unfold as="li" key={`${i}:${a}`}>
                    <span className="flex min-h-10 items-center gap-2 rounded-xl bg-foreground/[0.05] ps-3 pe-1 text-[14.5px]">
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
                className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.05] px-3 text-[14.5px] outline-none placeholder:text-muted-foreground"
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
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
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
